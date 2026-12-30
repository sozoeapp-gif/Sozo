-- D07-D10 and A07-A11. A submission freezes the rules and exact file versions.
insert into sozo_private.admin_permissions values ('applications.review','Review driver applications');
insert into sozo_private.admin_role_permissions values ('admin','applications.review');

create table sozo_private.driver_submissions (
 id uuid primary key default gen_random_uuid(),
 uid text not null references sozo_private.profiles(firebase_uid) on delete cascade,
 attempt integer not null,
 submitted timestamptz not null default clock_timestamp(),
 rules jsonb not null,
 outcome text not null default 'pending' check(outcome in ('pending','correction','approved','rejected')),
 decided timestamptz,
 reviewer uuid,
 reason text,
 correction uuid,
 engine_cc integer,
 unique(uid,attempt)
);
create unique index driver_pending on sozo_private.driver_submissions(uid) where outcome='pending';
create table sozo_private.submitted_files (
 version uuid primary key,
 uid text not null references sozo_private.profiles(firebase_uid) on delete cascade,
 mime text not null,
 content bytea not null
);
create table sozo_private.driver_file_checks (
 submission uuid references sozo_private.driver_submissions on delete cascade,
 version uuid references sozo_private.submitted_files on delete cascade,
 reviewer uuid,
 opened timestamptz not null default clock_timestamp(),
 checked timestamptz,
 primary key(submission,version,reviewer)
);
alter table sozo_private.driver_submissions enable row level security;
alter table sozo_private.submitted_files enable row level security;
alter table sozo_private.driver_file_checks enable row level security;
revoke all on sozo_private.driver_submissions,sozo_private.submitted_files,sozo_private.driver_file_checks from public,anon,authenticated;

alter function public.driver_documents(text,jsonb) set schema sozo_private;
revoke all on function sozo_private.driver_documents(text,jsonb) from public,anon,authenticated;
create function public.driver_documents(operation text default 'list',payload jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 owner_id text:=auth.jwt()->>'sub';
 last_row sozo_private.driver_submissions;
 data jsonb;
 item jsonb;
 prior jsonb;
 info jsonb;
 state text;
 attached boolean:=false;
begin
 perform 1 from sozo_private.profiles where firebase_uid=owner_id for update;
 state:=sozo_private.mobile_session(null);
 if state is null or state not in ('new','draft','pending','approved','rejected') or not exists (
  select from sozo_private.mobile_logins l where l.firebase_uid=owner_id and l.app_name='driver'
  and l.login_time=(auth.jwt()->>'auth_time')::bigint and l.revoked_at is null
 ) then raise insufficient_privilege; end if;
 select * into last_row from sozo_private.driver_submissions where uid=owner_id order by attempt desc limit 1;
 info:=jsonb_build_object('outcome',last_row.outcome,'reason',last_row.reason,'correction',last_row.correction,
   'attempt',coalesce(last_row.attempt,0),'submitted',last_row.submitted);
 if operation='status' then return info; end if;
 if state not in ('draft','new') then raise insufficient_privilege; end if;
 if operation in ('save','remove') and last_row.correction is not null and exists(
  select from jsonb_array_elements(last_row.rules) old_rule join sozo_private.driver_document_rules r
  on r.id=(old_rule->>'id')::uuid where r.id=(payload->>'id')::uuid and r.id<>last_row.correction
  and r.revision=(old_rule->>'revision')::int
 ) then raise insufficient_privilege; end if;
 if operation='submit' then lock table sozo_private.driver_document_rules in share mode; end if;
 data:=sozo_private.driver_documents(case when operation='submit' then 'list' else operation end,payload);
 if operation='read' or data ? 'error' then return data; end if;
 if last_row.correction is not null then
  select value into prior from jsonb_array_elements(last_row.rules) where value->>'id'=last_row.correction::text;
  info:=info||jsonb_build_object('previous',prior->'files','locked',coalesce((
    select jsonb_agg(r.id) from jsonb_array_elements(last_row.rules) o join sozo_private.driver_document_rules r
    on r.id=(o->>'id')::uuid where r.id<>last_row.correction and r.revision=(o->>'revision')::int
  ),'[]'::jsonb));
 end if;
 if operation<>'submit' then return data||info; end if;
 if payload->'rules' is distinct from data->'rules' or payload->'attempt' is distinct from info->'attempt'
 then return '{"error":"changed"}'; end if;
 for item in select value from jsonb_array_elements(data->'rules') loop
  if item->'files'<>'{}' then attached:=true; end if;
  if item->>'requirement'='required' or item->'files'<>'{}' or item->>'id'=last_row.correction::text then
   if (select count(*) from jsonb_each(item->'files') where value->>'valid'='true')
     <>(case when item->>'sides'='both' then 2 else 1 end)
   then return '{"error":"incomplete"}'; end if;
  end if;
  if item->>'id'=last_row.correction::text and item->'files'=prior->'files' then return '{"error":"replace"}'; end if;
 end loop;
 if not attached then return '{"error":"incomplete"}'; end if;
 insert into sozo_private.submitted_files(version,uid,mime,content)
 select f.version,f.uid,f.mime,f.content from sozo_private.driver_files f where f.uid=owner_id and exists(
  select from jsonb_array_elements(data->'rules') r, jsonb_each(r->'files') e where e.value->>'version'=f.version::text
 ) on conflict do nothing;
 insert into sozo_private.driver_submissions(uid,rules,attempt) values(owner_id,data->'rules',coalesce(last_row.attempt,0)+1);
 insert into sozo_private.driver_applications(firebase_uid,status) values(owner_id,'pending')
 on conflict(firebase_uid) do update set status='pending',updated_at=clock_timestamp();
 return '{"outcome":"pending"}';
end $$;
revoke all on function public.driver_documents(text,jsonb) from public;
grant execute on function public.driver_documents(text,jsonb) to anon,authenticated;

create function public.admin_driver_review(operation text,payload jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 actor uuid:=auth.uid();
 sub sozo_private.driver_submissions;
 target uuid:=(payload->>'version')::uuid;
 result jsonb;
 choice text:=payload->>'outcome';
 note text:=btrim(regexp_replace(payload->>'reason','[[:space:]]+',' ','g'));
 fix uuid:=(payload->>'correction')::uuid;
 cc integer:=(payload->>'cc')::integer;
begin
 if public.has_admin_permission('dashboard.view') is not true or public.has_admin_permission('applications.review') is not true
 then raise insufficient_privilege; end if;
 if operation='list' then
  with latest as (
   select distinct on (s.uid) s.uid,s.id,s.attempt,s.submitted,s.outcome from sozo_private.driver_submissions s order by s.uid,s.attempt desc
  ), matches as (
   select l.id,l.attempt,l.submitted,l.outcome,p.display_name as name from latest l join sozo_private.profiles p on p.firebase_uid=l.uid
   where (payload->>'filter' is null or l.outcome=payload->>'filter')
   and (payload->>'start_at' is null or l.submitted>=(payload->>'start_at')::timestamptz)
   and (payload->>'end_before' is null or l.submitted<(payload->>'end_before')::timestamptz)
   and strpos(lower(p.display_name||' '||l.id::text),lower(coalesce(payload->>'query','')))>0
  ) select jsonb_build_object('allowed',sozo_private.effective_access(actor),'as_of',clock_timestamp(),
    'total',(select count(*) from matches),'rows',coalesce((select jsonb_agg(m order by submitted desc,id) from
     (select * from matches order by submitted desc,id limit 50 offset greatest(0,(payload->>'offset')::integer)) m),'[]'::jsonb))
   into result;
  return result;
 end if;
 select * into sub from sozo_private.driver_submissions where id=(payload->>'id')::uuid for update;
 if not found then raise invalid_parameter_value; end if;
 if operation='detail' then
  return jsonb_build_object('history',(
   select jsonb_agg(jsonb_build_object('id',s.id,'attempt',s.attempt,'submitted',s.submitted,'rules',s.rules,
    'outcome',s.outcome,'decided',s.decided,'correction',s.correction,'reason',s.reason,'cc',s.engine_cc,
    'checked',coalesce((select jsonb_agg(c.version) from sozo_private.driver_file_checks c where c.submission=s.id
     and c.reviewer=coalesce(s.reviewer,actor) and c.checked is not null),'[]'::jsonb)) order by s.attempt desc)
   from sozo_private.driver_submissions s where s.uid=sub.uid));
 end if;
 if operation in ('file','check') then
  if not exists(select from jsonb_array_elements(sub.rules) r,jsonb_each(r->'files') e where e.value->>'version'=target::text)
  then raise insufficient_privilege; end if;
  if operation='file' then
   select jsonb_build_object('mime',f.mime,'content',replace(encode(f.content,'base64'),chr(10),'')) into result
   from sozo_private.submitted_files f where f.uid=sub.uid and f.version=target;
   if result is null then raise invalid_parameter_value; end if;
   if sub.outcome='pending' then
    insert into sozo_private.driver_file_checks(submission,version,reviewer) values(sub.id,target,actor) on conflict do nothing;
   end if;
   return result;
  end if;
 end if;
 if sub.outcome<>'pending' then raise exception 'Decision already recorded' using errcode='40001'; end if;
 if operation='check' then
  update sozo_private.driver_file_checks set checked=clock_timestamp() where submission=sub.id and version=target and reviewer=actor;
  if not found then raise invalid_parameter_value; end if;
  return '{"ok":true}';
 end if;
 if operation is distinct from 'decide' or choice is null or choice not in ('correction','approved','rejected')
 then raise invalid_parameter_value; end if;
 if choice='approved' then
  if exists(select from jsonb_array_elements(sub.rules) r,jsonb_each(r->'files') e where not exists(
    select from sozo_private.driver_file_checks c where c.submission=sub.id and c.version=(e.value->>'version')::uuid
    and c.reviewer=actor and c.checked is not null))
   or exists(select from jsonb_array_elements(sub.rules) r where r->>'requirement'='conditional' and
     (cc is null or cc not between 1 and 99999 or (cc>=(r->>'min_cc')::int and r->'files'='{}')))
   then raise invalid_parameter_value; end if;
  note:=null;
 elsif coalesce(length(note),0) not between 1 and 180 then raise invalid_parameter_value;
 end if;
 if choice='correction' and not exists(select from jsonb_array_elements(sub.rules) r
  join sozo_private.driver_document_rules d on d.id=(r->>'id')::uuid where d.id=fix and d.enabled)
 then raise invalid_parameter_value; end if;
 if choice<>'correction' then fix:=null; end if;
 perform 1 from sozo_private.profiles where firebase_uid=sub.uid and not restricted for update;
 if not found or exists(select from sozo_private.app_restrictions where firebase_uid=sub.uid and app='driver')
 then raise exception 'Driver unavailable' using errcode='40001'; end if;
 update sozo_private.driver_applications set status=case when choice='correction' then 'draft' else choice end,
 updated_at=clock_timestamp() where firebase_uid=sub.uid and status='pending';
 if not found then raise exception 'Status changed' using errcode='40001'; end if;
 update sozo_private.driver_submissions set outcome=choice,reviewer=actor,decided=clock_timestamp(),reason=note,
 correction=fix,engine_cc=case when choice='approved' then cc end where id=sub.id;
 insert into sozo_private.mobile_notices(uid,app,title,body) values(sub.uid,'driver',
 case choice when 'approved' then 'Application approved' when 'correction' then 'One document needs a fix' else 'Application rejected' end,
 coalesce(note,'Your documents are verified. You can now go online.'));
 return '{"ok":true}';
end $$;
revoke all on function public.admin_driver_review(text,jsonb) from public,anon;
grant execute on function public.admin_driver_review(text,jsonb) to authenticated;
