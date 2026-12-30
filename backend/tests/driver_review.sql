-- Runs in a rollback-only local test transaction.
update sozo_private.driver_document_rules set enabled=true where requirement='conditional';
insert into auth.users(id,email_confirmed_at) values('55555555-5555-4555-8555-555555555555',now());
insert into auth.sessions values('66666666-6666-4666-8666-666666666666','55555555-5555-4555-8555-555555555555',null);
insert into sozo_private.admin_users(user_id) values('55555555-5555-4555-8555-555555555555');
insert into sozo_private.admin_user_roles(user_id,role_key) values('55555555-5555-4555-8555-555555555555','admin');
do $test$
declare
 jwt jsonb:='{"iss":"https://securetoken.google.com/sozo-dev-a6125","aud":"sozo-dev-a6125","sub":"driver-review-test","firebase":{"sign_in_provider":"google.com"},"email_verified":true,"auth_time":123}';
 admin_claims text:='{"sub":"11111111-1111-4111-8111-111111111111","session_id":"22222222-2222-4222-8222-222222222222"}';
 a jsonb; r jsonb; p jsonb; f jsonb; history jsonb; app jsonb; old jsonb; file_ref jsonb;
 i int; slot text;
 details jsonb:='{"driver":{"name":"Test Driver","licence_number":"DEMO-DL-001","licence_expiry":"2099-12-31","date_of_birth":null,"categories":null},"vehicle":{"registration_number":"TEST 001","owner_name":"Test Driver","manufacturer":"Example","model":"Cargo","vehicle_type":"Mini truck","body_type":"Covered","fuel_type":null,"engine_cc":2999,"payload_kg":750},"insurance":{"registration_number":"test-001","policy_number":"TEST-INS-001","provider":"Sample Insurance","expiry_date":"2099-10-04"},"permit":null}';
 imported jsonb; invalid jsonb;
begin
 if has_function_privilege('authenticated','sozo_private.admin_driver_review(text,jsonb)','execute') or
 has_table_privilege('authenticated','sozo_private.document_extractions','select') or has_function_privilege('anon','public.admin_driver_review(text,jsonb)','execute') or
 has_function_privilege('authenticated','sozo_private.driver_documents(text,jsonb)','execute')
 then raise exception 'Permissions';end if;
 set local role anon;
 perform set_config('request.jwt.claims',jwt::text,true);
 perform public.mobile_access('driver','Review Test');
 a:=public.driver_documents();
 if public.driver_documents('submit',a)->>'error' is distinct from 'incomplete' then raise exception 'Missing files';end if;
 for r in select value from jsonb_array_elements(a->'rules') where value->>'requirement'='required' loop
  foreach slot in array (case when r->>'sides'='both' then array['front','back'] else array['single'] end) loop
   p:=jsonb_build_object('id',r->>'id','revision',r->'revision','side',slot,'mime','image/jpeg','content','/9j/2Q==');
   perform public.driver_documents('save',p);
  end loop;
 end loop;
 if public.driver_documents('submit',a)->>'error' is distinct from 'changed' then raise exception 'Stale list';end if;
 for i in 1..2 loop
  a:=public.driver_documents();
  if public.driver_documents('submit',a)->>'outcome' is distinct from 'pending' then raise exception 'Submission';end if;
  begin perform public.driver_documents('submit',a);raise exception 'Double submit';exception when insufficient_privilege then null;end;
  begin perform public.driver_documents('save',p);raise exception 'Frozen';exception when insufficient_privilege then null;end;
  set local role authenticated;
  perform set_config('request.jwt.claims',admin_claims,true);
  a:=public.admin_driver_review('list','{"query":"review test","filter":"pending"}');
  if a->>'total'<>'1' or a::text like '%content%' or a::text like '%driver-review-test%' then raise exception 'List';end if;
  app:=jsonb_build_object('id',a#>>'{rows,0,id}');
  history:=public.admin_driver_review('detail',app)->'history';
  if jsonb_array_length(history)<>i then raise exception 'History';end if;
  if history#>'{0,extraction}' is distinct from 'null'::jsonb then raise exception 'Stale extraction reused';end if;
  begin perform public.admin_driver_review('decide',app||'{"outcome":"approved","revision":0}');raise exception 'No extraction';exception when invalid_parameter_value then null;end;
  imported:=app||'{"verified":true,"revision":0}';
  foreach invalid in array array[
    details-'vehicle',details||'{"secret":true}',jsonb_set(details,'{driver,licence_expiry}','"2000-01-01"'),
    jsonb_set(details,'{vehicle,payload_kg}','0'),jsonb_set(details,'{insurance,registration_number}','"OTHER"'),
    jsonb_set(details,'{vehicle,owner_name}','"Other"'),jsonb_set(details,'{vehicle,engine_cc}','3000'),
    jsonb_set(details,'{insurance,expiry_date}','"2099-02-30"'),jsonb_set(details,'{driver,licence_number}','null')
   ] loop
   begin perform public.admin_driver_review('import',imported||jsonb_build_object('details',invalid));raise exception 'Invalid extraction';exception when invalid_parameter_value then null;end;
  end loop;
  imported:=imported||jsonb_build_object('details',details);
  begin perform public.admin_driver_review('import',imported-'verified');raise exception 'Unconfirmed';exception when invalid_parameter_value then null;end;
  a:=public.admin_driver_review('import',imported);
  if a#>>'{extraction,revision}' is distinct from '1' then raise exception 'Import';end if;
  begin perform public.admin_driver_review('import',imported);raise exception 'Stale edit';exception when serialization_failure then null;end;
  app:=app||'{"revision":1}';
  begin perform public.admin_driver_review('decide',app||'{"outcome":"approved","cc":1000}');raise exception 'Unchecked';exception when invalid_parameter_value then null;end;
  begin perform public.admin_driver_review('decide',app||'{"outcome":"rejected","reason":"   "}');raise exception 'Empty reason';exception when invalid_parameter_value then null;end;
  for f in select e.value from jsonb_array_elements(history#>'{0,rules}') rule,jsonb_each(rule->'files') e loop
   file_ref:=app||jsonb_build_object('version',f->'version');
   begin perform public.admin_driver_review('check',file_ref); raise exception 'Unopened';exception when invalid_parameter_value then null;end;
   if public.admin_driver_review('file',file_ref)->>'content' is distinct from '/9j/2Q==' then raise exception 'File';end if;
   perform public.admin_driver_review('check',file_ref);
  end loop;
  begin
   invalid:=jsonb_set(details,'{vehicle,engine_cc}','3000')||'{"permit":{"permit_number":"P123","permit_type":"local","expiry_date":"2099-01-01"}}';
   perform public.admin_driver_review('import',app||jsonb_build_object('verified',true,'details',invalid));
   perform public.admin_driver_review('decide',app||'{"revision":2,"outcome":"approved","cc":1000}');
   raise exception 'Threshold';exception when invalid_parameter_value then null;end;
  perform set_config('request.jwt.claims','{"sub":"55555555-5555-4555-8555-555555555555","session_id":"66666666-6666-4666-8666-666666666666"}',true);
  begin perform public.admin_driver_review('decide',app||'{"outcome":"approved","cc":1000}');raise exception 'Checks shared across reviewers';exception when invalid_parameter_value then null;end;
  perform set_config('request.jwt.claims',admin_claims,true);
  if i=1 then
   old:=file_ref;
   perform public.admin_driver_review('decide',app||jsonb_build_object('outcome','correction','correction',p->'id','reason','New insurance'));
   begin perform public.admin_driver_review('decide',app||'{"outcome":"rejected","reason":"Old"}');raise exception 'Stale decision';exception when serialization_failure then null;end;
   set local role anon;
   perform set_config('request.jwt.claims',jwt::text,true);
   if public.driver_verified_details()->'details' is distinct from 'null'::jsonb then raise exception 'Draft visible';end if;
   a:=public.driver_documents();
   if public.driver_documents('submit',a)->>'error' is distinct from 'replace' then raise exception 'Unchanged';end if;
   begin perform public.driver_documents('save',p||jsonb_build_object('id',a#>>'{rules,0,id}'));raise exception 'Unrelated file';exception when insufficient_privilege then null;end;
   perform public.driver_documents('save',p||jsonb_build_object('version',a#>'{rules,2,files,single,version}'));
  else
   perform public.admin_driver_review('file',old);
   begin perform public.admin_driver_review('file',old||app);raise exception 'Wrong version';exception when insufficient_privilege then null;end;
   begin
    perform public.admin_driver_review('decide',app||'{"outcome":"rejected","reason":"Invalid RC"}');
    set local role anon;
    perform set_config('request.jwt.claims',jwt::text,true);
    if public.driver_documents('status')->>'reason' is distinct from 'Invalid RC' then raise exception 'Reason';end if;
    raise sqlstate 'Z0001';
   exception when sqlstate 'Z0001' then null;end;
   perform public.admin_driver_review('decide',app||'{"outcome":"approved","cc":2999}');
  end if;
 end loop;
 reset role;
 delete from sozo_private.admin_role_permissions where permission_key='applications.review';
 set local role authenticated;
 begin perform public.admin_driver_review('file',file_ref);raise exception 'Forbidden';exception when insufficient_privilege then null;end;
 set local role anon;
 perform set_config('request.jwt.claims',jwt::text,true);
 if public.mobile_access('driver')->>'status' is distinct from 'approved' then raise exception 'Approval'; end if;
 a:=public.driver_verified_details();
 if a#>>'{details,driver,name}' is distinct from 'Test Driver' or a#>>'{details,vehicle,registration_number}' is distinct from 'TEST001'
 or a::text like '%owner_name%' then raise exception 'D02-D03';end if;
 perform set_config('request.jwt.claims',(jwt||'{"sub":"other-test"}')::text,true);
 perform public.mobile_access('driver','Other');
 if public.driver_verified_details()->'details' is distinct from 'null'::jsonb then raise exception 'Cross-driver leak';end if;
 reset role;
 begin perform sozo_private.validate_extraction(details,'[]',true);raise exception 'Duplicate'; exception when unique_violation then null;end;
 if (select count(*) from sozo_private.mobile_notices where uid='driver-review-test' and mobile_notices.app='driver')<>2 then raise exception 'Inbox';end if;
end $test$;

