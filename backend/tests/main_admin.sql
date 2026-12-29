update auth.users set email='main@example.test' where id='11111111-1111-4111-8111-111111111111';
select set_config('request.jwt.claims','{"sub":"11111111-1111-4111-8111-111111111111","session_id":"22222222-2222-4222-8222-222222222222"}',true);
do $$
declare
 original jsonb:=auth.jwt();
 second uuid:=gen_random_uuid(); sid uuid:=gen_random_uuid(); secondary jsonb; member jsonb;
begin
 if public.admin_access_state()->>'main_email' is distinct from 'main@example.test' then raise exception 'Missing main identity'; end if;
 begin update sozo_private.admin_users set revoked_at=now() where is_main; raise exception 'Main admin disabled'; exception when check_violation then null; end;
 insert into auth.users(id,email,email_confirmed_at,raw_app_meta_data) values(second,'other@example.test',now(),jsonb_build_object('sozo_provision',jsonb_build_object('actor',auth.uid(),'roles',array['admin'])));
 insert into auth.sessions(id,user_id) values(sid,second);
 secondary:=jsonb_build_object('sub',second,'session_id',sid);
 perform set_config('request.jwt.claims',secondary::text,true);
 if not public.has_admin_permission('dashboard.view') then raise exception 'Second administrator missing'; end if;
 member:=public.admin_access_state('main@example.test')->'member';
 begin perform public.manage_admin_access('suspend','main@example.test','',array['admin'],member); raise exception 'Secondary admin disabled main'; exception when insufficient_privilege then null; end;
 begin perform public.manage_admin_access('assign','main@example.test','','{}',member); raise exception 'Main demoted'; exception when insufficient_privilege then null; end;
 perform set_config('request.jwt.claims',original::text,true);
 member:=public.admin_access_state('other@example.test')->'member';
 perform public.manage_admin_access('suspend','other@example.test','',array['admin'],member);
 perform set_config('request.jwt.claims',secondary::text,true);
 if public.has_admin_permission('dashboard.view') then raise exception 'Existing login still authorized'; end if;
 begin perform public.admin_directory('overview'); raise exception 'Disabled user read'; exception when insufficient_privilege then null; end;
 perform set_config('request.jwt.claims',original::text,true);
 perform public.manage_admin_access('restore','other@example.test','',array['admin'],public.admin_access_state('other@example.test')->'member');
 perform set_config('request.jwt.claims',secondary::text,true);
 if not public.has_admin_permission('dashboard.view') then raise exception 'Restore failed'; end if;
end $$;
