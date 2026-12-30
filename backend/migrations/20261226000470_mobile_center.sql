-- S12-S23. Only the verified session can read or change its own app data.
create table sozo_private.mobile_settings (
  uid text references sozo_private.profiles(firebase_uid) on delete cascade,
  app text check (app in ('customer','driver')),
  preferences jsonb not null,
  primary key(uid,app)
);
create table sozo_private.mobile_cases (
  id uuid primary key default gen_random_uuid(),
  uid text not null references sozo_private.profiles(firebase_uid) on delete cascade,
  app text not null check (app in ('customer','driver')),
  topic text not null check(topic in ('Account access','Payment issue','Delivery delay','Damaged item','Handover problem','Other','Account deletion')),
  status text not null default 'Under review' check(status in ('Under review','Waiting for you','Resolved')),
  updated timestamptz not null default now()
);
create index mobile_cases_owner on sozo_private.mobile_cases(uid,app,updated desc);
create unique index one_open_deletion on sozo_private.mobile_cases(uid) where topic='Account deletion' and status<>'Resolved';
create table sozo_private.mobile_notes (
  id uuid primary key default gen_random_uuid(),
  ticket uuid not null references sozo_private.mobile_cases on delete cascade,
  body text not null check(char_length(body) between 1 and 500),
  photo text,
  staff boolean not null default false,
  created timestamptz not null default clock_timestamp()
);
create index mobile_notes_ticket on sozo_private.mobile_notes(ticket,created);
create table sozo_private.mobile_notices (
  id uuid primary key default gen_random_uuid(),
  uid text not null references sozo_private.profiles(firebase_uid) on delete cascade,
  app text not null check(app in ('customer','driver')),
  title text not null, body text not null,
  ticket uuid references sozo_private.mobile_cases on delete cascade,
  created timestamptz not null default clock_timestamp(),
  seen boolean not null default false
);
create index mobile_notices_owner on sozo_private.mobile_notices(uid,app,created desc);
alter table sozo_private.mobile_notices enable row level security;
alter table sozo_private.mobile_settings enable row level security;
alter table sozo_private.mobile_cases enable row level security;
alter table sozo_private.mobile_notes enable row level security;
revoke all on sozo_private.mobile_notices,sozo_private.mobile_cases,sozo_private.mobile_notes,sozo_private.mobile_settings from public,anon,authenticated;

-- A status change by a trusted operator is visible in the user's inbox.
create function sozo_private.notice_case_status() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_op='INSERT' or old.status is distinct from new.status then
   insert into sozo_private.mobile_notices(uid,app,title,body,ticket)
   values(new.uid,new.app,case when tg_op='INSERT' then 'Request received' else 'Support update' end,
     new.topic||' · '||new.status,new.id);
 end if;
 return new;
end $$;
revoke all on function sozo_private.notice_case_status() from public,anon,authenticated;
create trigger mobile_case_notice after insert or update of status on sozo_private.mobile_cases
for each row execute function sozo_private.notice_case_status();

create function public.mobile_center(app_name text,operation text,payload jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u text:=auth.jwt()->>'sub'; ref uuid:=(payload->>'id')::uuid;
 kind text:=payload->>'topic'; note text:=btrim(payload->>'body'); image text:=payload->>'photo';
 prefs jsonb:=payload->'preferences'; answer jsonb; bytes bytea;
begin
 if sozo_private.mobile_session(null) in ('restricted','incomplete') or not exists(
   select from sozo_private.mobile_logins l where l.firebase_uid=u and l.login_time=(auth.jwt()->>'auth_time')::bigint
   and l.app_name=mobile_center.app_name and l.revoked_at is null
 ) then raise insufficient_privilege; end if;
 if operation='preferences' then
   if prefs is not null then
     if jsonb_typeof(prefs->'booking') is distinct from 'boolean' or jsonb_typeof(prefs->'payments') is distinct from 'boolean'
       or jsonb_typeof(prefs->'news') is distinct from 'boolean' or pg_column_size(prefs)>256 then raise invalid_parameter_value; end if;
     insert into sozo_private.mobile_settings values(u,app_name,prefs) on conflict(uid,app) do update set preferences=excluded.preferences;
   end if;
   return jsonb_build_object('preferences',(select preferences from sozo_private.mobile_settings where uid=u and app=app_name));
 elsif operation in ('inbox','read','read_all') then
   if operation<>'inbox' then
     update sozo_private.mobile_notices set seen=true where uid=u and app=app_name and (operation='read_all' or id=ref);
   end if;
   select jsonb_agg(to_jsonb(n) order by n.created desc) into answer from (
     select id,title,body,created,seen,ticket from sozo_private.mobile_notices where uid=u and app=app_name order by created desc limit 100
   ) n;
   return jsonb_build_object('notices',coalesce(answer,'[]'),'unread',exists(select from sozo_private.mobile_notices where uid=u and app=app_name and not seen));
 elsif operation='cases' then
   select jsonb_agg(to_jsonb(c) order by c.updated desc) into answer from (
     select id,topic,status,updated from sozo_private.mobile_cases where uid=u and app=app_name order by updated desc limit 100
   ) c;
   return jsonb_build_object('cases',coalesce(answer,'[]'));
 elsif operation in ('submit','append') then
   if note is null or note !~ '[^[:space:]]' or char_length(note)>500 then raise invalid_parameter_value; end if;
   if image is not null then
     if length(image)>524288 then raise invalid_parameter_value; end if;
     bytes:=decode(image,'base64');
     if substring(bytes from 1 for 3)<>decode('ffd8ff','hex') or substring(bytes from octet_length(bytes)-1)<>decode('ffd9','hex') then raise invalid_parameter_value; end if;
   end if;
   perform 1 from sozo_private.profiles where firebase_uid=u for update;
   if exists(select from sozo_private.mobile_notes m join sozo_private.mobile_cases c on m.ticket=c.id
      where c.uid=u and not m.staff and m.created>clock_timestamp()-interval '1 minute' offset 9) then raise exception 'Too many requests'; end if;
   if operation='submit' then
     if kind='Account deletion' and (payload->>'confirmed') is distinct from 'true' then raise invalid_parameter_value; end if;
     insert into sozo_private.mobile_cases(uid,app,topic) values(u,app_name,kind) returning id into ref;
   else
     update sozo_private.mobile_cases set updated=now(),status='Under review' where uid=u and app=app_name and id=ref and status<>'Resolved';
     if not found then raise insufficient_privilege; end if;
   end if;
   insert into sozo_private.mobile_notes(ticket,body,photo) values(ref,note,image);
 elsif operation not in ('detail','photo') or operation is null then raise invalid_parameter_value;
 end if;
 if operation='photo' then
   select m.photo into image from sozo_private.mobile_notes m join sozo_private.mobile_cases c on c.id=m.ticket where m.id=ref and c.uid=u and c.app=app_name;
   if not found then raise insufficient_privilege; end if;
   return jsonb_build_object('photo',image);
 end if;
 select jsonb_build_object('id',id,'topic',topic,'status',status,'updated',updated,'notes',
   (select coalesce(jsonb_agg(jsonb_build_object('id',m.id,'body',m.body,'staff',m.staff,'attached',m.photo is not null,'created',m.created) order by m.created),'[]')
    from sozo_private.mobile_notes m where m.ticket=ref)) into answer from sozo_private.mobile_cases where id=ref and uid=u and app=app_name;
 if not found then raise insufficient_privilege; end if;
 return jsonb_build_object('ticket',answer);
end $$;
revoke all on function public.mobile_center(text,text,jsonb) from public;
grant execute on function public.mobile_center(text,text,jsonb) to anon,authenticated;
