-- Preserve existing directory permissions. Order roles by their last recorded change before paging.
create or replace function public.admin_directory(section text, search_text text default '', page_number integer default 1)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare
 q text:=lower(trim(coalesce(search_text,'')));
 allowed text[];
 result jsonb;
begin
 if not public.has_admin_permission('dashboard.view') then
   raise exception 'Dashboard access required' using errcode='42501';
 end if;
 select array_agg(distinct rp.permission_key) into allowed
 from sozo_private.admin_user_roles ur join sozo_private.admin_role_permissions rp using(role_key)
 where ur.user_id::text=auth.jwt()->>'sub';
 if section is null or section not in ('overview','customers','drivers','admins','roles')
    or page_number is null or page_number not between 1 and 1000000 or length(q)>100
 then raise exception 'Invalid directory request' using errcode='22023'; end if;
 if section <> 'overview' and not (case when section='roles' then 'roles.manage' else section||'.view' end = any(allowed))
 then raise exception 'Directory access required' using errcode='42501'; end if;
 if section='overview' then
   result:=jsonb_build_object('counts',jsonb_strip_nulls(jsonb_build_object(
    'customers',case when 'customers.view'=any(allowed) then (select count(*) from sozo_private.directory_profiles where app_name='customer') end,
    'drivers',case when 'drivers.view'=any(allowed) then (select count(*) from sozo_private.directory_profiles where app_name='driver') end,
    'admins',case when 'admins.view'=any(allowed) then (select count(*) from sozo_private.admin_users) end,
    'roles',case when 'roles.manage'=any(allowed) then (select count(*) from sozo_private.admin_roles) end
   )));
 elsif section='roles' then
   select jsonb_build_object(
     'roles',coalesce((select jsonb_agg(jsonb_build_object('key',r.role_key,'label',r.label,
        'changed_at',changes.latest,'members',(select count(*) from sozo_private.admin_user_roles ur join sozo_private.admin_users a using(user_id)
                    where ur.role_key=r.role_key and a.revoked_at is null),
        'permissions',array(select permission_key from sozo_private.admin_role_permissions rp where rp.role_key=r.role_key order by permission_key))
        order by changes.latest desc nulls last,r.label,r.role_key) from sozo_private.admin_roles r
        cross join lateral (select max(l.changed_at) latest from sozo_private.admin_access_log l
          where l.target=r.role_key and l.action in ('create','edit')) changes),'[]'::jsonb),
     'permissions',coalesce((select jsonb_agg(jsonb_build_object('key',permission_key,'label',label) order by label)
        from sozo_private.admin_permissions),'[]'::jsonb)) into result;
 else
   with entries as (
     select p.display_name as name,p.phone_end,p.status,p.application,p.created_at,p.last_seen,
        null::text[] as roles,p.firebase_uid as tie
     from sozo_private.directory_profiles p where p.app_name=case section when 'customers' then 'customer' when 'drivers' then 'driver' end
     union all
     select u.email,null,case when a.revoked_at is not null then 'Revoked'
       when u.banned_until>now() then 'Banned' when u.email_confirmed_at is null then 'Unconfirmed'
       when not exists(select 1 from sozo_private.admin_user_roles ur join sozo_private.admin_role_permissions rp using(role_key)
         where ur.user_id=a.user_id and rp.permission_key='dashboard.view') then 'No dashboard access' else 'Active' end,
       null,a.granted_at,u.last_sign_in_at,
       array(select r.label from sozo_private.admin_user_roles ur join sozo_private.admin_roles r using(role_key)
         where ur.user_id=a.user_id order by r.label),a.user_id::text
     from sozo_private.admin_users a join auth.users u on u.id=a.user_id where section='admins'
   ), filtered as (select * from entries where q='' or strpos(lower(name),q)>0),
   batch as (select * from filtered order by created_at desc,tie limit 15 offset (page_number-1)*15)
   select jsonb_build_object('total',(select count(*) from filtered),
      'rows',coalesce(jsonb_agg(to_jsonb(b)-'tie' order by b.created_at desc,b.tie),'[]'::jsonb)) into result from batch b;
 end if;
 return result||jsonb_build_object('allowed',allowed,'as_of',now());
end $$;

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
     select r.role_key, r.label, max(l.changed_at) latest from sozo_private.admin_roles r
     left join sozo_private.admin_access_log l on l.target=r.role_key and l.action in ('create','edit')
     where start_at is null or (l.changed_at>=start_at and l.changed_at<end_before)
     group by r.role_key,r.label
   ), batch as (select * from matches order by latest desc nulls last,label,role_key limit 50 offset (page_number-1)*50)
   select jsonb_build_object('total',(select count(*) from matches),
     'role_keys',array(select role_key from batch order by latest desc nulls last,label,role_key)) into result;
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
