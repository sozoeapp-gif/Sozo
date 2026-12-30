-- Only the original dashboard membership is protected. Assigning the admin role never transfers this flag.
alter table sozo_private.admin_users add column is_main boolean not null default false;
create unique index single_main_admin on sozo_private.admin_users(is_main) where is_main;
alter table sozo_private.admin_users add constraint main_admin_active check (not is_main or revoked_at is null);
do $$
declare original_id uuid;
begin
 if exists(select from sozo_private.admin_users) then
   select a.user_id into strict original_id from sozo_private.admin_users a
   join auth.users u on u.id=a.user_id
   join sozo_private.admin_user_roles ur using(user_id)
   where ur.role_key='admin' and a.revoked_at is null and u.email_confirmed_at is not null
     and u.raw_app_meta_data @> '{"sozo_admin":true}'::jsonb;
   update sozo_private.admin_users set is_main=true where user_id=original_id;
 end if;
end $$;

create or replace function public.admin_access_state(target_email text default null)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare person uuid; result jsonb;
begin
 if not public.has_admin_permission('roles.manage') or not public.has_admin_permission('dashboard.view')
 then raise exception 'Access denied' using errcode='42501'; end if;
 result:=public.admin_directory('roles')||jsonb_build_object('owner',exists(
 select from sozo_private.admin_user_roles where user_id=auth.uid() and role_key='admin'));
 if public.has_admin_permission('admins.view') and (result->>'owner')::boolean then
   result:=result||jsonb_build_object('main_email',(select u.email from auth.users u
      join sozo_private.admin_users a on a.user_id=u.id where a.is_main));
 end if;
 if target_email is not null then
 if not public.has_admin_permission('admins.view') or not (result->>'owner')::boolean
 then raise exception 'Access denied' using errcode='42501'; end if;
 select a.user_id into person from sozo_private.admin_users a join auth.users u on u.id=a.user_id where lower(u.email)=lower(target_email);
 if person is null then raise exception 'Account no longer available'; end if;
 result:=result||jsonb_build_object('member',jsonb_build_object('id',person,'self',person=auth.uid(),
 'main',(select is_main from sozo_private.admin_users where user_id=person),
 'revoked',(select revoked_at is not null from sozo_private.admin_users where user_id=person),
 'keys',array(select role_key from sozo_private.admin_user_roles where user_id=person order by role_key)));
 end if;
 return result;
end $$;


-- Protect the main account even if an older client submits an assignment or disable request.
alter function public.manage_admin_access(text,text,text,text[],jsonb) set schema sozo_private;
revoke all on function sozo_private.manage_admin_access(text,text,text,text[],jsonb) from public,anon,authenticated;
create function public.manage_admin_access(operation text,target text,title text,selected text[],expected jsonb)
returns text language plpgsql security definer set search_path='' as $$
declare member jsonb;
begin
 if operation in ('suspend','restore','assign') then
   member:=public.admin_access_state(target)->'member';
   if member is null or member is distinct from expected then raise exception 'Account changed. Refresh and try again.'; end if;
   if (member->>'main')::boolean then
     if (member->>'self')::boolean and operation='suspend' then raise exception 'Keep your own Administrator access'; end if;
     if operation<>'assign' or not (member->>'self')::boolean or not coalesce(selected @> array['admin'],false)
     then raise exception 'Main Admin access is protected' using errcode='42501'; end if;
   end if;
 end if;
 return sozo_private.manage_admin_access(operation,target,title,selected,expected);
end $$;
revoke all on function public.manage_admin_access(text,text,text,text[],jsonb) from public,anon,authenticated;
grant execute on function public.manage_admin_access(text,text,text,text[],jsonb) to authenticated;
