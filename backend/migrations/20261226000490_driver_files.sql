-- D04-D06. Keep file bytes out of checklist responses and public URLs.
create table sozo_private.driver_files (
 uid text references sozo_private.profiles(firebase_uid) on delete cascade,
 rule_id uuid references sozo_private.driver_document_rules(id),
 side text check(side in ('single','front','back')),
 version uuid not null default gen_random_uuid(),
 mime text not null check(mime in ('image/jpeg','image/png','application/pdf')),
 content bytea not null check(octet_length(content) between 4 and 4194304),
 changed_at timestamptz not null default now(),
 primary key(uid,rule_id,side)
);
alter table sozo_private.driver_files enable row level security;
revoke all on sozo_private.driver_files from public,anon,authenticated;

create function public.driver_documents(operation text default 'list', payload jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 owner_id text:=auth.jwt()->>'sub';
 state text:=sozo_private.mobile_session(null);
 rule sozo_private.driver_document_rules;
 slot text:=payload->>'side';
 prior sozo_private.driver_files;
 body bytea;
 kind text:=payload->>'mime';
begin
 if state is null or state not in ('new','draft') or not exists (
   select from sozo_private.mobile_logins l where l.firebase_uid=owner_id
   and l.login_time=(auth.jwt()->>'auth_time')::bigint and l.app_name='driver' and l.revoked_at is null
 ) then raise insufficient_privilege; end if;
 if operation is null or operation not in ('list','read','save','remove') then raise invalid_parameter_value; end if;
 if operation<>'list' then
   select * into rule from sozo_private.driver_document_rules where enabled and id=(payload->>'id')::uuid for share;
   if not found or rule.revision is distinct from (payload->>'revision')::integer then
     return jsonb_build_object('error','changed');
   end if;
   if slot is null or not (case when rule.sides='both' then slot in ('front','back') else slot=rule.sides end)
   then raise invalid_parameter_value; end if;
   perform 1 from sozo_private.profiles where firebase_uid=owner_id for update;
   select * into prior from sozo_private.driver_files where uid=owner_id and rule_id=rule.id and side=slot;
   if prior.version is distinct from (payload->>'version')::uuid then return jsonb_build_object('error','changed'); end if;
   if operation='read' then
     if prior.version is null then return jsonb_build_object('error','changed'); end if;
     return jsonb_build_object('mime',prior.mime,'content',replace(encode(prior.content,'base64'),chr(10),''));
   elsif operation='remove' then
     if prior.version is null then raise invalid_parameter_value; end if;
     delete from sozo_private.driver_files where uid=owner_id and rule_id=rule.id and side=slot and version=prior.version;
   else
     if kind is null or kind not in ('image/jpeg','image/png','application/pdf')
        or (rule.formats='pdf' and kind<>'application/pdf') or (rule.formats='images' and kind='application/pdf')
        or coalesce(length(payload->>'content'),0) not between 4 and 5592408 then raise invalid_parameter_value; end if;
     body:=decode(payload->>'content','base64');
     if octet_length(body)>4194304 or not (case kind
       when 'image/jpeg' then substring(body,1,3)=decode('ffd8ff','hex') and substring(body,octet_length(body)-1,2)=decode('ffd9','hex')
       when 'image/png' then substring(body,1,8)=decode('89504e470d0a1a0a','hex') and substring(body,octet_length(body)-7,8)=decode('49454e44ae426082','hex')
       else substring(body,1,5)=convert_to('%PDF-','UTF8') and position(convert_to('%%EOF','UTF8') in substring(body,greatest(1,octet_length(body)-1023)))>0 end)
       then raise invalid_parameter_value; end if;
     insert into sozo_private.driver_files(uid,rule_id,side,mime,content) values(owner_id,rule.id,slot,kind,body)
     on conflict(uid,rule_id,side) do update set content=excluded.content,mime=excluded.mime,version=gen_random_uuid(),changed_at=clock_timestamp();
   end if;
 end if;
 return jsonb_build_object('rules',coalesce((
   select jsonb_agg(jsonb_build_object('id',r.id,'revision',r.revision,'name',r.name,'sides',r.sides,
     'formats',r.formats,'requirement',r.requirement,'min_cc',r.min_cc,'files',coalesce((
       select jsonb_object_agg(f.side,jsonb_build_object('version',f.version,'mime',f.mime,
         'valid',r.formats='either' or (r.formats='pdf')=(f.mime='application/pdf')))
       from sozo_private.driver_files f where f.uid=owner_id and f.rule_id=r.id and
       (case when r.sides='both' then f.side in ('front','back') else f.side=r.sides end)
     ),'{}'::jsonb)) order by r.position,lower(r.name)) from sozo_private.driver_document_rules r where r.enabled
 ),'[]'::jsonb));
end $$;
revoke all on function public.driver_documents(text,jsonb) from public;
grant execute on function public.driver_documents(text,jsonb) to anon,authenticated;
