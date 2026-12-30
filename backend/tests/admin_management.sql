-- Isolated, rolled back by tests/database.test.cjs.
update auth.users set email='owner@example.test' where id='11111111-1111-4111-8111-111111111111';
select set_config('request.jwt.claims','{"sub":"11111111-1111-4111-8111-111111111111","session_id":"22222222-2222-4222-8222-222222222222"}',true);
do $$
declare k text; original jsonb; member jsonb; second uuid:=gen_random_uuid();
begin
 if not (public.admin_access_state()->>'owner')::boolean then raise exception 'Owner missing'; end if;
 k:=public.manage_admin_access('create','','Support',array['dashboard.view'],'{}');
 begin perform public.manage_admin_access('create','',' support ',array['dashboard.view'],'{}'); raise exception 'Duplicate name'; exception when unique_violation then null; end;
 original:='{"label":"Support","permissions":["dashboard.view"]}';
 perform public.manage_admin_access('edit',k,'Support team',array['dashboard.view','drivers.view'],original);
 begin perform public.manage_admin_access('edit',k,'Overwrite',array['dashboard.view'],original);
 raise exception 'Stale write'; exception when raise_exception then if sqlerrm not like 'Role changed%' then raise; end if; end;
 insert into auth.users(id,email,email_confirmed_at,raw_app_meta_data) values(second,'staff@example.test',now(),jsonb_build_object('sozo_provision',jsonb_build_object('actor',auth.uid(),'roles',array[k])));
 member:=public.admin_access_state('staff@example.test')->'member';
 if member->'keys'<>to_jsonb(array[k]) then raise exception 'Missing assignment'; end if;
 perform public.manage_admin_access('suspend','staff@example.test','',array[k],member);
 if cardinality(sozo_private.effective_access(second))<>0 then raise exception 'Suspension failed'; end if;
 perform public.manage_admin_access('restore','staff@example.test','',array[k],public.admin_access_state('staff@example.test')->'member');
 perform public.manage_admin_access('assign','staff@example.test','',array[k,'admin'],member);
 perform public.manage_admin_access('assign','staff@example.test','',array['admin'],public.admin_access_state('staff@example.test')->'member');
 perform public.manage_admin_access('delete',k,'','{}','{"label":"Support team","permissions":["dashboard.view","drivers.view"]}');
 begin perform public.manage_admin_access('suspend','owner@example.test','',array['admin'],public.admin_access_state('owner@example.test')->'member');
 raise exception 'Self lockout'; exception when raise_exception then if sqlerrm not like 'Keep your own%' then raise; end if; end;
 if (select count(*) from sozo_private.admin_access_log)<>8 then raise exception 'Audit mismatch'; end if;
 perform set_config('request.jwt.claims','{}',true);
 begin perform public.manage_admin_access('create','','Denied',array['dashboard.view'],'{}'); raise exception 'Unauthorized write'; exception when insufficient_privilege then null; end;
end $$;
