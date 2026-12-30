select set_config('request.jwt.claims','{"sub":"11111111-1111-4111-8111-111111111111","session_id":"22222222-2222-4222-8222-222222222222"}',true);
insert into sozo_private.profiles(firebase_uid,display_name,created_at)
select 'p'||n,'Customer '||n,case when n=52 then '2026-10-03 00:00:00+05:30'::timestamptz else '2026-10-02 00:00:00+05:30'::timestamptz end from generate_series(1,52)n;
insert into sozo_private.mobile_logins(firebase_uid,login_time,app_name) select firebase_uid,1,'customer' from sozo_private.profiles;
insert into sozo_private.driver_applications(firebase_uid,status) values ('p52','pending');
insert into sozo_private.admin_access_log(actor,action,target) values(auth.uid(),'edit','admin');
insert into sozo_private.admin_roles(role_key,label) select 'order_'||n,'Sort '||n from generate_series(1,51)n;
insert into sozo_private.admin_access_log(actor,action,target,changed_at)
select auth.uid(),'create','order_'||n,'2025-01-01 00:00+00'::timestamptz+n*interval '1 minute' from generate_series(1,51)n;
set local role authenticated;
do $$
declare
 d1 timestamptz:='2026-10-02 00:00:00+05:30'; d2 timestamptz:='2026-10-03 00:00:00+05:30';
 first_page jsonb:=public.admin_directory_page('customers','',1,d1,d2);
 next_page jsonb:=public.admin_directory_page('customers','',2,d1,d2);
begin
 if public.admin_directory_page('roles','',1,'2025-01-01','2025-02-01')#>>'{role_keys,0}' is distinct from 'order_51'
 or public.admin_directory_page('roles','',2,'2025-01-01','2025-02-01')#>>'{role_keys,0}' is distinct from 'order_1'
 or public.admin_directory('roles')#>>'{roles,1,key}' is distinct from 'order_51'
 or public.admin_directory('roles')#>>'{roles,1,changed_at}' is null then raise exception 'Role order';end if;
 if first_page->>'total'<>'51' or jsonb_array_length(first_page->'rows')<>50 or jsonb_array_length(next_page->'rows')<>1 or (first_page->'rows') @> (next_page->'rows') then raise exception 'Paging failed'; end if;
 if public.admin_directory_page('customers','',1,null,null)->>'total'<>'52' or public.admin_directory_page('customers','Customer 52',1,d1,d2)->>'total'<>'0' then raise exception 'Range failed'; end if;
 if public.admin_directory_page('drivers','',1,d1,d2)->>'total'<>'0' or public.admin_directory_page('drivers','',1,null,null)->>'total'<>'1' then raise exception 'Drivers failed'; end if;
 if public.admin_directory_page('admins','',1,null,null,'admin')->>'total'<>'1' or public.admin_directory_page('admins','',1,null,null,'none')->>'total'<>'0' then raise exception 'Members failed'; end if;
 if public.admin_directory_page('roles','',1,d1,d2)->>'total'<>'0' or public.admin_directory_page('roles','',1,now()-interval '1 day',now()+interval '1 day')->'role_keys'<>'["admin"]'::jsonb then raise exception 'Role dates failed'; end if;
 begin perform public.admin_directory_page('admins','',1,d2,d1); raise exception 'Invalid range accepted'; exception when invalid_parameter_value then null; end;
 perform set_config('request.jwt.claims','{}',true);
 begin perform public.admin_directory_page('admins','',1,null,null); raise exception 'Unauthorized access'; exception when insufficient_privilege then null; end;
end $$;
