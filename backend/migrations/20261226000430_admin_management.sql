-- A33. Serialize authorization changes, including Auth provisioning.
create unique index admin_role_names on sozo_private.admin_roles(lower(btrim(label)));
create table sozo_private.admin_access_log (
 id bigint generated always as identity primary key,
 changed_at timestamptz not null default now(),
 actor uuid not null, action text not null, target text not null,
 previous jsonb, current_value jsonb
);
alter table sozo_private.admin_access_log enable row level security;
revoke all on sozo_private.admin_access_log from public,anon,authenticated;

create function sozo_private.effective_access(person uuid)
returns text[] language sql stable set search_path='' as $$
 select array(select distinct p.permission_key from sozo_private.admin_user_roles ur
 join sozo_private.admin_role_permissions p using(role_key)
 join sozo_private.admin_users a using(user_id)
 join auth.users u on u.id=a.user_id
 where a.user_id=person and a.revoked_at is null and u.email_confirmed_at is not null
 and (u.banned_until is null or u.banned_until<=now()) order by 1)
$$;

create function sozo_private.check_assignment(actor uuid,selected text[])
returns void language plpgsql set search_path='' as $$
declare rights text[]:=sozo_private.effective_access(actor);
begin
 if not rights @> array['dashboard.view','roles.manage','admins.view']
 or not exists (select from sozo_private.admin_user_roles where user_id=actor and role_key='admin')
 then raise exception 'Only an Administrator can manage users' using errcode='42501'; end if;
 if selected is null or cardinality(selected)=0 or cardinality(selected)>100
 or (select count(*) from sozo_private.admin_roles where role_key=any(selected))<>cardinality(selected)
 or not exists(select from sozo_private.admin_role_permissions where role_key=any(selected) and permission_key='dashboard.view')
 then raise exception 'Select valid roles with dashboard access'; end if;
 
end $$;

create function public.admin_access_state(target_email text default null)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare person uuid; result jsonb;
begin
 if not public.has_admin_permission('roles.manage') or not public.has_admin_permission('dashboard.view')
 then raise exception 'Access denied' using errcode='42501'; end if;
 result:=public.admin_directory('roles')||jsonb_build_object('owner',exists(
 select from sozo_private.admin_user_roles where user_id=auth.uid() and role_key='admin'));
 if target_email is not null then
 if not public.has_admin_permission('admins.view') or not (result->>'owner')::boolean
 then raise exception 'Access denied' using errcode='42501'; end if;
 select a.user_id into person from sozo_private.admin_users a join auth.users u on u.id=a.user_id where lower(u.email)=lower(target_email);
 if person is null then raise exception 'Account no longer available'; end if;
 result:=result||jsonb_build_object('member',jsonb_build_object('id',person,'self',person=auth.uid(),
 'revoked',(select revoked_at is not null from sozo_private.admin_users where user_id=person),
 'keys',array(select role_key from sozo_private.admin_user_roles where user_id=person order by role_key)));
 end if;
 return result;
end $$;

create function public.manage_admin_access(operation text, target text, title text, selected text[], expected jsonb)
returns text language plpgsql security definer set search_path='' as $$
declare actor uuid; rights text[]; before_value jsonb; after_value jsonb; person uuid; role_id text; suspended boolean; owner boolean;
begin
 if not public.has_admin_permission('roles.manage') then raise exception 'Access denied' using errcode='42501'; end if;
 perform pg_advisory_xact_lock(33420430);
 if not public.has_admin_permission('roles.manage') or not public.has_admin_permission('dashboard.view')
 then raise exception 'Access denied' using errcode='42501'; end if;
 actor:=auth.uid(); rights:=sozo_private.effective_access(actor);
 owner:=exists(select from sozo_private.admin_user_roles where user_id=actor and role_key='admin');
 if operation in ('create','edit','delete') then
 role_id:=target;
 if operation='create' then
 role_id:='role_'||replace(gen_random_uuid()::text,'-','');
 else
 select jsonb_build_object('label',r.label,'permissions',array(select permission_key from sozo_private.admin_role_permissions where role_key=r.role_key order by permission_key))
 into before_value from sozo_private.admin_roles r where r.role_key=role_id for update;
 if before_value is null or before_value is distinct from expected then raise exception 'Role changed. Refresh and try again.'; end if;
 if role_id='admin' and not owner or not owner and exists(select from sozo_private.admin_role_permissions where role_key=role_id and not permission_key=any(rights))
 then raise exception 'Access denied' using errcode='42501'; end if;
 end if;
 if operation='delete' then
 if role_id='admin' or exists(select from sozo_private.admin_user_roles where role_key=role_id)
 then raise exception 'Only unassigned custom roles can be deleted'; end if;
 delete from sozo_private.admin_role_permissions where role_key=role_id;
 delete from sozo_private.admin_roles where role_key=role_id;
 else
 if title is null or length(btrim(title)) not between 1 and 60 or title~'[[:cntrl:]]' then raise exception 'Invalid role name'; end if;
 if selected is null or (not owner and not selected <@ rights) or not selected @> array['dashboard.view']
 or cardinality(selected)<>(select count(*) from sozo_private.admin_permissions where permission_key=any(selected))
 then raise exception 'Invalid permission selection'; end if;
 if role_id='admin' and not selected @> array['roles.manage','admins.view'] then raise exception 'Keep Administrator management permissions'; end if;
 if operation='create' then insert into sozo_private.admin_roles values(role_id,btrim(title));
 else update sozo_private.admin_roles set label=btrim(title) where role_key=role_id;
 delete from sozo_private.admin_role_permissions where role_key=role_id; end if;
 insert into sozo_private.admin_role_permissions select role_id,unnest(selected);
 after_value:=jsonb_build_object('label',btrim(title),'permissions',selected);
 end if;
 target:=role_id;
 elsif operation in ('assign','suspend','restore') then
 before_value:=public.admin_access_state(target)->'member';
 if before_value is distinct from expected then raise exception 'Account changed. Refresh and try again.'; end if;
 person:=(before_value->>'id')::uuid;
 suspended:=case operation when 'suspend' then true when 'restore' then false else (before_value->>'revoked')::boolean end;
 if person=actor and (suspended or not selected @> array['admin']) then raise exception 'Keep your own Administrator access'; end if;
 perform sozo_private.check_assignment(actor,selected);
 if operation<>'assign' and to_jsonb(selected) is distinct from before_value->'keys' then raise exception 'Save role changes separately'; end if;
 if operation='assign' then
 delete from sozo_private.admin_user_roles where user_id=person;
 insert into sozo_private.admin_user_roles select person,unnest(selected);
 else
 update sozo_private.admin_users set revoked_at=case when suspended then now() else null end where user_id=person;
 end if;
 target:=person::text; after_value:=jsonb_build_object('keys',selected,'revoked',suspended);
 else raise exception 'Unknown action'; end if;
 if not exists(select from sozo_private.admin_user_roles ur where ur.role_key='admin'
 and sozo_private.effective_access(ur.user_id) @> array['dashboard.view','roles.manage','admins.view'])
 then raise exception 'Keep an active Administrator'; end if;
 insert into sozo_private.admin_access_log(actor,action,target,previous,current_value)
 values(actor,operation,target,before_value,after_value);
 return target;
end $$;

-- Only the server Auth Admin API can supply raw_app_meta_data. No role data comes from user metadata.
create function sozo_private.provision_admin()
returns trigger language plpgsql security definer set search_path='' as $$
declare actor uuid; selected text[];
begin
 perform pg_advisory_xact_lock(33420430);
 actor:=(new.raw_app_meta_data#>>'{sozo_provision,actor}')::uuid;
 selected:=array(select jsonb_array_elements_text(new.raw_app_meta_data#>'{sozo_provision,roles}'));
 perform sozo_private.check_assignment(actor,selected);
 insert into sozo_private.admin_users(user_id) values(new.id);
 insert into sozo_private.admin_user_roles select new.id,unnest(selected);
 insert into sozo_private.admin_access_log(actor,action,target,current_value)
 values(actor,'provision',new.id::text,jsonb_build_object('keys',selected));
 return new;
end $$;
create trigger sozo_provision_admin after insert on auth.users for each row
 when (new.raw_app_meta_data ? 'sozo_provision') execute function sozo_private.provision_admin();
revoke all on function sozo_private.provision_admin(),sozo_private.check_assignment(uuid,text[]),sozo_private.effective_access(uuid) from public,anon,authenticated;
revoke all on function public.admin_access_state(text),public.manage_admin_access(text,text,text,text[],jsonb) from public,anon,authenticated;
grant execute on function public.admin_access_state(text),public.manage_admin_access(text,text,text,text[],jsonb) to authenticated;
