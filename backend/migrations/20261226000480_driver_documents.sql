-- Driver registration configuration only. No applicant data or files.
insert into sozo_private.admin_permissions values ('documents.manage','Manage driver documents');
insert into sozo_private.admin_role_permissions values ('admin','documents.manage');

create table sozo_private.driver_document_rules (
 id uuid primary key default gen_random_uuid(),
 name text not null check (length(name) between 1 and 80 and name=btrim(name) and name !~ '[[:cntrl:]]'),
 requirement text not null check (requirement in ('required','optional','conditional')),
 min_cc integer check (min_cc between 1 and 99999),
 sides text not null check (sides in ('single','front','back','both')),
 formats text not null check (formats in ('images','pdf','either')),
 position integer not null check (position between 1 and 9999),
 enabled boolean not null,
 revision integer not null default 1,
 updated_at timestamptz not null default now(),
 check ((requirement='conditional')=(min_cc is not null))
);
create unique index driver_document_names on sozo_private.driver_document_rules(lower(name));
alter table sozo_private.driver_document_rules enable row level security;
revoke all on sozo_private.driver_document_rules from public,anon,authenticated;
insert into sozo_private.driver_document_rules(name,requirement,min_cc,sides,formats,position,enabled) values
 ('Driving Licence','required',null,'both','either',1,true),
 ('Registration Certificate (RC)','required',null,'both','either',2,true),
 ('Vehicle Insurance','required',null,'single','either',3,true),
 ('Permit','conditional',3000,'single','either',4,false);

create function public.admin_document_rules(change jsonb default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 old_rule sozo_private.driver_document_rules;
 saved sozo_private.driver_document_rules;
 incoming sozo_private.driver_document_rules;
begin
 if change is not null then perform pg_advisory_xact_lock(33420430); end if;
 if public.has_admin_permission('dashboard.view') is not true or public.has_admin_permission('documents.manage') is not true
 then raise exception 'Access denied' using errcode='42501'; end if;
 if change is not null then
   if jsonb_typeof(change)<>'object' or jsonb_typeof(change->'name') is distinct from 'string'
     or jsonb_typeof(change->'enabled') is distinct from 'boolean'
     or not (change ?& array['id','revision','name','requirement','min_cc','sides','formats','position','enabled'])
   then raise exception 'Invalid rule' using errcode='22023'; end if;
   incoming:=jsonb_populate_record(null::sozo_private.driver_document_rules,change-'updated_at');
   incoming.name:=btrim(regexp_replace(incoming.name,'[[:space:]]+',' ','g'));
   if incoming.id is null then
     if incoming.revision<>0 or incoming.revision is null then raise exception 'Invalid revision' using errcode='22023'; end if;
     insert into sozo_private.driver_document_rules(name,requirement,min_cc,sides,formats,position,enabled)
     values(incoming.name,incoming.requirement,incoming.min_cc,incoming.sides,incoming.formats,incoming.position,incoming.enabled) returning * into saved;
   else
     select * into old_rule from sozo_private.driver_document_rules where id=incoming.id for update;
     if not found or old_rule.revision is distinct from incoming.revision then raise exception 'Rule changed' using errcode='40001'; end if;
     update sozo_private.driver_document_rules set name=incoming.name,requirement=incoming.requirement,min_cc=incoming.min_cc,
       sides=incoming.sides,formats=incoming.formats,position=incoming.position,enabled=incoming.enabled,revision=revision+1,updated_at=clock_timestamp()
       where id=incoming.id returning * into saved;
   end if;
   insert into sozo_private.admin_access_log(actor,action,target,previous,current_value)
     values(auth.uid(),'document_rule',saved.id::text,to_jsonb(old_rule),to_jsonb(saved));
 end if;
 return jsonb_build_object('allowed',sozo_private.effective_access(auth.uid()),'as_of',clock_timestamp(),
   'rows',coalesce((select jsonb_agg(r order by r.position,lower(r.name)) from sozo_private.driver_document_rules r),'[]'::jsonb));
end $$;
revoke all on function public.admin_document_rules(jsonb) from public,anon;
grant execute on function public.admin_document_rules(jsonb) to authenticated;
