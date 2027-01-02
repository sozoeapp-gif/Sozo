-- One short-lived availability record per approved driver. Neither device
-- clocks nor client-supplied identities participate in the decision.
create table sozo_private.driver_availability (
 firebase_uid text primary key,
 login_time bigint not null,
 expires_at timestamptz not null,
 foreign key (firebase_uid, login_time)
   references sozo_private.mobile_logins(firebase_uid, login_time) on delete cascade
);
alter table sozo_private.driver_availability enable row level security;
revoke all on sozo_private.driver_availability from public, anon, authenticated;

-- Re-evaluate access at read time, including revocation and account switches.
create view sozo_private.online_drivers as
 select a.firebase_uid, a.login_time
 from sozo_private.driver_availability a
 join sozo_private.mobile_logins l using (firebase_uid, login_time)
 join sozo_private.profiles p using (firebase_uid)
 join sozo_private.driver_applications d using (firebase_uid)
 where a.expires_at > now() and l.app_name='driver' and l.revoked_at is null
   and not p.restricted and d.status='approved'
   and not exists (select from sozo_private.app_restrictions r
     where r.firebase_uid=a.firebase_uid and r.app='driver');
revoke all on sozo_private.online_drivers from public, anon, authenticated;

create function public.driver_availability(operation text default 'status')
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 owner_id text:=auth.jwt()->>'sub';
 stamp bigint:=(auth.jwt()->>'auth_time')::bigint;
 active_login bigint;
begin
 if sozo_private.mobile_session(null) is distinct from 'approved'
   or not exists(select from sozo_private.mobile_logins l
     where l.firebase_uid=owner_id and l.login_time=stamp
       and l.app_name='driver' and l.revoked_at is null)
 then raise insufficient_privilege; end if;

 if operation='online' then
   insert into sozo_private.driver_availability(firebase_uid,login_time,expires_at)
   values(owner_id,stamp,clock_timestamp()+interval '75 seconds')
   on conflict(firebase_uid) do update set login_time=excluded.login_time,expires_at=excluded.expires_at;
 elsif operation='offline' then
   update sozo_private.driver_availability set expires_at='-infinity' where firebase_uid=owner_id;
 elsif operation='heartbeat' then
   -- A stale device or delayed heartbeat cannot restart an offline driver.
   update sozo_private.driver_availability set expires_at=clock_timestamp()+interval '75 seconds'
    where firebase_uid=owner_id and login_time=stamp and expires_at>clock_timestamp();
 elsif operation is distinct from 'status' then
   raise invalid_parameter_value;
 end if;
 select login_time into active_login from sozo_private.online_drivers where firebase_uid=owner_id;
 return jsonb_build_object('online',active_login is not null,'mine',coalesce(active_login=stamp,false));
end $$;
revoke all on function public.driver_availability(text) from public,anon,authenticated;
grant execute on function public.driver_availability(text) to anon,authenticated;

-- Keep 00520 directory checks, filters and paging. Resolve only the visible
-- driver rows, before stripping the internal identity from the response.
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
      'rows',coalesce(jsonb_agg((to_jsonb(b)-'tie') ||
        case when section='drivers' then jsonb_build_object('online',
          exists(select from sozo_private.online_drivers a where a.firebase_uid=b.tie))
        else '{}'::jsonb end order by b.created_at desc,b.tie),'[]'::jsonb)) into result from batch b;
 end if;
 return result||jsonb_build_object('allowed',allowed,'as_of',now());
end $$;
