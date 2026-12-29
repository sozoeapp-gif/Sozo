-- Separate, reversible access by mobile app. A global profile restriction always wins.
alter table sozo_private.profiles add column access_ref uuid unique not null default gen_random_uuid();
create table sozo_private.app_restrictions(
 firebase_uid text references sozo_private.profiles on delete cascade,
 app text check(app in ('customer','driver')),
 disabled_at timestamptz not null default now(),
 primary key(firebase_uid,app)
);
alter table sozo_private.app_restrictions enable row level security;
revoke all on sozo_private.app_restrictions from public,anon,authenticated;

-- Enforce app restrictions before registration and for already registered logins.
alter function sozo_private.mobile_session(text) rename to verified_mobile_profile;
create function sozo_private.mobile_session(confirmed_name text default null)
returns text language plpgsql security definer set search_path='' as $$
declare state text:=sozo_private.verified_mobile_profile(confirmed_name);
begin
 if exists(select from sozo_private.mobile_logins m join sozo_private.app_restrictions r
 on r.firebase_uid=m.firebase_uid and r.app=m.app_name
 where m.firebase_uid=auth.jwt()->>'sub' and m.login_time=(auth.jwt()->>'auth_time')::bigint)
 then return 'restricted'; end if;
 return state;
end $$;
revoke all on function sozo_private.mobile_session(text) from public,anon,authenticated;
alter function public.mobile_access(text,text,bigint) rename to mobile_access_with_profile;
alter function public.mobile_access_with_profile(text,text,bigint) set schema sozo_private;
revoke all on function sozo_private.mobile_access_with_profile(text,text,bigint) from public,anon,authenticated;
create function public.mobile_access(app_name text,confirmed_name text default null,revoke_login bigint default null)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if sozo_private.mobile_session(null)='restricted' or exists(
   select from sozo_private.app_restrictions r where r.firebase_uid=auth.jwt()->>'sub' and r.app=app_name
 ) then return jsonb_build_object('status','restricted'); end if;
 return sozo_private.mobile_access_with_profile(app_name,confirmed_name,revoke_login);
end $$;
revoke all on function public.mobile_access(text,text,bigint) from public;
grant execute on function public.mobile_access(text,text,bigint) to anon,authenticated;

create function public.set_directory_access(section text, account_ref uuid, enable_access boolean)
returns boolean language plpgsql security definer set search_path='' as $$
declare actor uuid; person text; mobile_app text; email text; member jsonb; prior boolean;
begin
 if section is null or section not in ('customers','drivers','admins') or account_ref is null or enable_access is null
 then raise exception 'Invalid access change' using errcode='22023'; end if;
 perform pg_advisory_xact_lock(33420430);
 if not public.has_admin_permission('dashboard.view') or not public.has_admin_permission('roles.manage')
 or not public.has_admin_permission(section||'.view') or not exists(
 select from sozo_private.admin_user_roles where user_id=auth.uid() and role_key='admin')
 then raise exception 'Administrator required' using errcode='42501'; end if;
 actor:=auth.uid();
 if section='admins' then
 select u.email into email from sozo_private.admin_users a join auth.users u on u.id=a.user_id
 where a.user_id=account_ref and not a.is_main and a.user_id<>actor and u.email_confirmed_at is not null
 and (u.banned_until is null or u.banned_until<=now()) for update of a;
 if email is null then raise exception 'Account protected' using errcode='42501'; end if;
 member:=public.admin_access_state(email)->'member';
 if member->>'id' is distinct from account_ref::text or (member->>'revoked')::boolean is distinct from enable_access
 then raise exception 'Access changed. Refresh and try again.'; end if;
 perform public.manage_admin_access(case when enable_access then 'restore' else 'suspend' end,
 email,'',array(select jsonb_array_elements_text(member->'keys')),member);
 else
 mobile_app:=case section when 'customers' then 'customer' else 'driver' end;
 select p.firebase_uid into person from sozo_private.profiles p
 where p.access_ref=account_ref and not p.restricted and exists(
   select from sozo_private.directory_profiles dp where dp.firebase_uid=p.firebase_uid and dp.app_name=mobile_app)
 for update;
 if person is null then raise exception 'Account unavailable' using errcode='42501'; end if;
 prior:=not exists(select from sozo_private.app_restrictions where firebase_uid=person and app=mobile_app);
 if prior=enable_access then raise exception 'Access changed. Refresh and try again.'; end if;
 if enable_access then delete from sozo_private.app_restrictions where firebase_uid=person and app=mobile_app;
 else insert into sozo_private.app_restrictions(firebase_uid,app) values(person,mobile_app); end if;
 insert into sozo_private.admin_access_log(actor,action,target,previous,current_value)
 values(actor,case when enable_access then 'restore' else 'suspend' end,mobile_app||':'||account_ref::text,
 jsonb_build_object('enabled',prior),jsonb_build_object('enabled',enable_access));
 end if;
 return enable_access;
end $$;
revoke all on function public.set_directory_access(text,uuid,boolean) from public,anon,authenticated;
grant execute on function public.set_directory_access(text,uuid,boolean) to authenticated;

create or replace function public.admin_directory_page(section text, search_text text, page_number integer,
 start_at timestamptz, end_before timestamptz, member_role text default null)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare
 q text:=lower(trim(coalesce(search_text,'')));
 allowed text[];
 result jsonb;
 manager boolean;
begin
 if not public.has_admin_permission('dashboard.view') then
   raise exception 'Dashboard access required' using errcode='42501';
 end if;
 select array_agg(distinct rp.permission_key) into allowed
 from sozo_private.admin_user_roles ur join sozo_private.admin_role_permissions rp using(role_key)
 where ur.user_id::text=auth.jwt()->>'sub';
 if section is null or section not in ('customers','drivers','admins','roles')
    or page_number is null or page_number not between 1 and 1000000 or length(q)>100
 then raise exception 'Invalid directory request' using errcode='22023'; end if;
 if not (case when section='roles' then 'roles.manage' else section||'.view' end = any(allowed))
 then raise exception 'Directory access required' using errcode='42501'; end if;
 if (start_at is null) <> (end_before is null) or start_at>=end_before then
   raise exception 'Invalid time interval' using errcode='22023';
 end if;
 if member_role is not null and (section <> 'admins' or not public.has_admin_permission('roles.manage'))
 then raise exception 'Role access required' using errcode='42501'; end if;
 if section='roles' then
   with matches as (
     select r.role_key, r.label from sozo_private.admin_roles r
     where start_at is null or exists (
       select from sozo_private.admin_access_log l where l.target=r.role_key and l.action in ('create','edit')
       and l.changed_at>=start_at and l.changed_at<end_before
     )
   ), batch as (select * from matches order by (role_key='admin') desc,label,role_key limit 50 offset (page_number-1)*50)
   select jsonb_build_object('total',(select count(*) from matches),
     'role_keys',array(select role_key from batch order by (role_key='admin') desc,label,role_key)) into result;
 else
   manager:='roles.manage'=any(allowed) and exists(select from sozo_private.admin_user_roles where user_id=auth.uid() and role_key='admin');
   with entries as (
     select p.display_name as name,p.phone_end,case when p.status='Active' and b.app is not null then 'Disabled' else p.status end as status,p.application,p.created_at,p.last_seen,
        null::text[] as roles,p.firebase_uid as tie,
        case when manager and p.status='Active' then mp.access_ref end as access_ref, false as protected
     from sozo_private.directory_profiles p join sozo_private.profiles mp using(firebase_uid)
     left join sozo_private.app_restrictions b on b.firebase_uid=p.firebase_uid and b.app=p.app_name where p.app_name=case section when 'customers' then 'customer' when 'drivers' then 'driver' end
     union all
     select u.email,null,case when a.revoked_at is not null then 'Revoked'
       when u.banned_until>now() then 'Banned' when u.email_confirmed_at is null then 'Unconfirmed'
       when not exists(select 1 from sozo_private.admin_user_roles ur join sozo_private.admin_role_permissions rp using(role_key)
         where ur.user_id=a.user_id and rp.permission_key='dashboard.view') then 'No dashboard access' else 'Active' end,
       null,a.granted_at,u.last_sign_in_at,
       array(select r.label from sozo_private.admin_user_roles ur join sozo_private.admin_roles r using(role_key)
         where ur.user_id=a.user_id order by r.label),a.user_id::text,
       case when manager and not a.is_main and a.user_id<>auth.uid() and u.email_confirmed_at is not null and (u.banned_until is null or u.banned_until<=now()) then a.user_id end,a.is_main
     from sozo_private.admin_users a join auth.users u on u.id=a.user_id where section='admins'
       and (member_role is null or (a.revoked_at is null and exists(select from sozo_private.admin_user_roles mr where mr.user_id=a.user_id and mr.role_key=member_role)))
   ), filtered as (select * from entries where (q='' or strpos(lower(name),q)>0)
     and (start_at is null or (created_at>=start_at and created_at<end_before))),
   batch as (select * from filtered order by created_at desc,tie limit 50 offset (page_number-1)*50)
   select jsonb_build_object('total',(select count(*) from filtered),
      'rows',coalesce(jsonb_agg(to_jsonb(b)-'tie' order by b.created_at desc,b.tie),'[]'::jsonb)) into result from batch b;
 end if;
 return result||jsonb_build_object('allowed',allowed,'as_of',now());
end $$;
revoke all on function public.admin_directory_page(text,text,integer,timestamptz,timestamptz,text) from public,anon,authenticated;
grant execute on function public.admin_directory_page(text,text,integer,timestamptz,timestamptz,text) to authenticated;
