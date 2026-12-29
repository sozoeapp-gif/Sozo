-- A01 and A33. Read-only directory. The client cannot supply an identity.
insert into sozo_private.admin_permissions values
 ('customers.view','View customers'), ('drivers.view','View drivers'),
 ('admins.view','View administrators');
insert into sozo_private.admin_role_permissions values
 ('admin','customers.view'), ('admin','drivers.view'), ('admin','admins.view');

create view sozo_private.directory_profiles as
with activity as (
 select firebase_uid, app_name, max(last_seen) last_seen
 from sozo_private.mobile_logins group by firebase_uid, app_name
), membership as (
 select firebase_uid,app_name,last_seen from activity
 union all
 select d.firebase_uid,'driver',null::timestamptz from sozo_private.driver_applications d
 where not exists (select 1 from activity a where a.firebase_uid=d.firebase_uid and a.app_name='driver')
)
select m.app_name,p.firebase_uid,p.display_name,p.created_at,m.last_seen,
 case when p.contact_number is not null then right(p.contact_number,4) end as phone_end,
 case when p.restricted then 'Restricted' else 'Active' end as status,
 case when m.app_name='driver' then coalesce(d.status,'Not started') end as application
from membership m join sozo_private.profiles p using(firebase_uid)
left join sozo_private.driver_applications d using(firebase_uid);
revoke all on sozo_private.directory_profiles from public,anon,authenticated;

create function public.admin_directory(section text, search_text text default '', page_number integer default 1)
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
        'members',(select count(*) from sozo_private.admin_user_roles ur join sozo_private.admin_users a using(user_id)
                    where ur.role_key=r.role_key and a.revoked_at is null),
        'permissions',array(select permission_key from sozo_private.admin_role_permissions rp where rp.role_key=r.role_key order by permission_key))
        order by r.label) from sozo_private.admin_roles r),'[]'::jsonb),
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
revoke all on function public.admin_directory(text,text,integer) from public,anon,authenticated;
grant execute on function public.admin_directory(text,text,integer) to authenticated;
