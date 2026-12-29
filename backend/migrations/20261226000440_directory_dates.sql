-- The client supplies local midnight boundaries as absolute instants.
-- Preserve the original directory API for existing clients and the A33 editor.
create function public.admin_directory_page(section text, search_text text, page_number integer,
 start_at timestamptz, end_before timestamptz, member_role text default null)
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
