-- The separate main_admin suite checks protected membership. Exercise ordinary revocation here.
update sozo_private.admin_users set is_main=false;
do $$ begin
  if (select count(*) from sozo_private.admin_users) <> 1
     or has_function_privilege('anon','public.is_sozo_admin()','execute')
     or has_table_privilege('authenticated','sozo_private.admin_users','insert,select,update,delete')
  then raise exception 'Unexpected admin permissions'; end if;
end $$;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"11111111-1111-4111-8111-111111111111","session_id":"22222222-2222-4222-8222-222222222222"}',true);
do $$ begin
 if not public.is_sozo_admin() then raise exception 'Active admin denied'; end if;
end $$;
reset role;
update sozo_private.admin_users set revoked_at=now();
do $$ begin
 if public.is_sozo_admin() then raise exception 'Revoked admin admitted'; end if;
end $$;
update sozo_private.admin_users set revoked_at=null;
select set_config('request.jwt.claims','{"sub":"11111111-1111-4111-8111-111111111111","session_id":"wrong"}',true);
do $$ begin
 if public.is_sozo_admin() then raise exception 'Invalid session admitted'; end if;
end $$;
select set_config('request.jwt.claims','{"sub":"firebase-user","user_metadata":{"sozo_admin":true}}',true);
do $$ begin
 if public.is_sozo_admin() then raise exception 'Untrusted metadata admitted'; end if;
end $$;
select set_config('request.jwt.claims','{"sub":"11111111-1111-4111-8111-111111111111","session_id":"22222222-2222-4222-8222-222222222222"}',true);
set local role authenticated;
do $$ begin
 if not public.has_admin_permission('dashboard.view')
    or not public.has_admin_permission('roles.manage')
    or public.has_admin_permission('unknown')
    or has_function_privilege('anon','public.has_admin_permission(text)','execute')
    or has_schema_privilege('authenticated','sozo_private','usage')
 then raise exception 'Unexpected permission result'; end if;
end $$;
reset role;
delete from sozo_private.admin_role_permissions where permission_key='roles.manage';
do $$ begin
 if public.has_admin_permission('roles.manage') or not public.has_admin_permission('dashboard.view')
 then raise exception 'Permission removal failed'; end if;
end $$;
delete from sozo_private.admin_user_roles;
do $$ begin
 if public.has_admin_permission('dashboard.view') then raise exception 'Missing role admitted'; end if;
end $$;
insert into sozo_private.profiles(firebase_uid,display_name,contact_number) values ('both','Dual account','1234567890'),('only','Applicant',null);
insert into sozo_private.mobile_logins(firebase_uid,login_time,app_name) values ('both',1,'customer'),('both',2,'customer'),('both',3,'driver');
insert into sozo_private.driver_applications(firebase_uid,status) values('only','pending');
insert into sozo_private.admin_user_roles values ('11111111-1111-4111-8111-111111111111','admin');
set local role authenticated;
do $$
declare data jsonb;
begin
 data:=public.admin_directory('overview');
 if data->'counts' <> '{"customers":1,"drivers":2,"admins":1}'::jsonb then raise exception 'Counts %',data; end if;
 data:=public.admin_directory('customers','DuAl');
 if data->>'total'<>'1' or data#>>'{rows,0,phone_end}'<>'7890' or data::text like '%1234567890%' or data::text like '%firebase_uid%' then raise exception 'Customer projection'; end if;
 if public.admin_directory('drivers','Applicant')#>>'{rows,0,application}'<>'pending' or public.admin_directory('drivers','',2)->'rows'<>'[]'::jsonb then raise exception 'Driver filter'; end if;
 if public.admin_directory('admins')#>>'{rows,0,roles,0}'<>'Administrator' then raise exception 'Missing role'; end if;
 begin perform public.admin_directory('roles'); raise exception 'Missing role permission admitted'; exception when insufficient_privilege then null; end;
 begin perform public.admin_directory('customers','',0); raise exception 'Invalid page admitted'; exception when invalid_parameter_value then null; end;
end $$;
reset role;
insert into sozo_private.admin_role_permissions values ('admin','roles.manage');
do $$ begin
 if jsonb_array_length(public.admin_directory('roles')->'permissions')<>7 then raise exception 'Roles missing'; end if;
end $$;
update sozo_private.admin_users set revoked_at=now();
do $$ begin
 begin perform public.admin_directory('overview'); raise exception 'Revoked admin read'; exception when insufficient_privilege then null; end;
end $$;
