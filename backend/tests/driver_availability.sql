-- Local fixtures use the same identities as the existing mobile and admin tests.
do $tests$
declare
 jwt jsonb:='{"iss":"https://securetoken.google.com/sozo-dev-a6125","aud":"sozo-dev-a6125","sub":"work-test","firebase":{"sign_in_provider":"google.com"},"email_verified":true,"auth_time":101}';
 staff text:='{"sub":"11111111-1111-4111-8111-111111111111","session_id":"22222222-2222-4222-8222-222222222222"}';
 row_data jsonb;
begin
 if has_table_privilege('anon','sozo_private.driver_availability','select')
 or has_table_privilege('authenticated','sozo_private.driver_availability','update')
 or has_table_privilege('authenticated','sozo_private.online_drivers','select')
 then raise exception 'Direct availability access'; end if;
 set local role anon;
 perform set_config('request.jwt.claims','{}',true);
 begin perform public.driver_availability('online'); raise exception 'No identity'; exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',jwt::text,true);
 perform public.mobile_access('driver','Work test');
 begin perform public.driver_availability('online'); raise exception 'Unapproved'; exception when insufficient_privilege then null;end;
 reset role;
 insert into sozo_private.driver_applications(firebase_uid,status) values('work-test','approved');
 insert into sozo_private.mobile_logins(firebase_uid,login_time,app_name) values('work-test',102,'customer'),('work-test',103,'driver');
 set local role anon;
 if public.driver_availability() <> '{"online":false,"mine":false}' then raise exception 'Default'; end if;
 begin perform public.driver_availability('toggle'); raise exception 'Invalid action'; exception when invalid_parameter_value then null;end;
 perform public.driver_availability('online');
 if public.driver_availability('heartbeat') <> '{"online":true,"mine":true}' then raise exception 'Renewal'; end if;
 perform set_config('request.jwt.claims',(jwt||'{"auth_time":102}')::text,true);
 begin perform public.driver_availability('offline'); raise exception 'Customer login'; exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',(jwt||'{"auth_time":103}')::text,true);
 if public.driver_availability('heartbeat') <> '{"online":true,"mine":false}' then raise exception 'Other device'; end if;
 set local role authenticated;
 begin perform public.admin_directory_page('drivers','',1,null,null);raise exception 'Not staff';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',staff,true);
 row_data:=public.admin_directory_page('drivers','Work test',1,null,null)#>'{rows,0}';
 if row_data->>'online' is distinct from 'true' or row_data::text ~ 'work-test|login_time|firebase_uid' then raise exception 'Directory';end if;
 if (public.admin_directory_page('customers','Work test',1,null,null)#>'{rows,0}') ? 'online' then raise exception 'Customer leak';end if;
 reset role;
 insert into sozo_private.app_restrictions(firebase_uid,app) values('work-test','driver');
 if public.admin_directory_page('drivers','Work test',1,null,null)#>>'{rows,0,online}' is distinct from 'false' then raise exception 'Disabled driver';end if;
 perform set_config('request.jwt.claims',jwt::text,true);
 begin perform public.driver_availability('online');raise exception 'Disabled login';exception when insufficient_privilege then null;end;
 delete from sozo_private.app_restrictions where firebase_uid='work-test';
 if public.driver_availability('offline')->>'online'<>'false' or public.driver_availability('heartbeat')->>'online'<>'false' then raise exception 'Offline';end if;
 perform public.driver_availability('online');
 update sozo_private.driver_availability set expires_at=now()-interval '1 second' where firebase_uid='work-test';
 if public.driver_availability('heartbeat')->>'online'<>'false' then raise exception 'Expired';end if;
 perform public.driver_availability('online');
 update sozo_private.mobile_logins set revoked_at=now() where firebase_uid='work-test' and login_time=101;
 begin perform public.driver_availability('online');raise exception 'Revoked';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claims',staff,true);
 if public.admin_directory_page('drivers','Work test',1,null,null)#>>'{rows,0,online}' is distinct from 'false' then raise exception 'Revocation';end if;
end $tests$;
