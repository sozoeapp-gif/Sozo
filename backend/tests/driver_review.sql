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
 details jsonb:='{"driver":{"name":"Test Driver","licence_number":"DEMO-DL-001","licence_expiry":"2099-12-31","date_of_birth":null},"vehicle":{"registration_number":"TEST 001","owner_name":"Test Driver","vehicle_type":"Mini truck","body_type":"Covered","engine_cc":2999,"payload_kg":750},"insurance":{"registration_number":"test-001","policy_number":"TEST-INS-001","provider":"Sample Insurance","expiry_date":"2099-10-04"},"permit":null}';
 imported jsonb; invalid jsonb;
begin
 if has_function_privilege('authenticated','sozo_private.admin_driver_review(text,jsonb)','execute') or
 has_table_privilege('authenticated','sozo_private.document_extractions','select') or has_function_privilege('anon','public.admin_driver_review(text,jsonb)','execute') or
 has_function_privilege('authenticated','sozo_private.driver_documents(text,jsonb)','execute')
 then raise exception 'Permissions';end if;
 set local role anon;
 perform set_config('request.jwt.claims',jwt::text,true);
 begin perform public.driver_account_documents(); raise exception 'No Driver login'; exception when insufficient_privilege then null; end;
 perform public.mobile_access('driver','Review Test');
 if public.driver_account_documents() <> '{"history":[],"drafts":[]}'::jsonb then raise exception 'Expected empty documents'; end if;
 set local role authenticated;
 perform set_config('request.jwt.claims',admin_claims,true);
 a:=public.admin_driver_review('list','{"include_drivers":true,"query":"review test","filter":"unverified"}');
 if a->>'total' is distinct from '1' or a#>>'{rows,0,outcome}' is distinct from 'not_submitted'
 or a#>>'{rows,0,id}' is not null or a#>>'{rows,0,submitted}' is not null or a#>>'{rows,0,activity}' is null
 or a::text like '%driver-review-test%' then raise exception 'Unsubmitted driver';end if;
 reset role;
 insert into sozo_private.profiles(firebase_uid,display_name,created_at)
 select 'queue-'||n,'Roster test',now()-n*interval '1 day' from generate_series(1,52) n;
 insert into sozo_private.driver_applications(firebase_uid,status)
 select 'queue-'||n,'draft' from generate_series(1,51) n;
 set local role authenticated;
 a:=public.admin_driver_review('list','{"include_drivers":true,"query":"Roster test","filter":"not_submitted","offset":50}');
 if a->>'total' is distinct from '51' or jsonb_array_length(a->'rows')<>1
 or (a#>>'{rows,0,activity}')::timestamptz is distinct from now()-interval '51 days'
 then raise exception 'Roster paging';end if;
 a:=public.admin_driver_review('list',jsonb_build_object('include_drivers',true,'query','Roster test',
   'start_at',now()-interval '2 days','end_before',now()-interval '1 day'));
 if a->>'total' is distinct from '1' then raise exception 'Roster date range';end if;
 reset role;
 delete from sozo_private.admin_role_permissions where permission_key='drivers.view' and role_key='admin';
 set local role authenticated;
 a:=public.admin_driver_review('list','{"include_drivers":true,"query":"review test"}');
 if a->>'total' is distinct from '0' then raise exception 'Unsubmitted profile exposed';end if;
 reset role;
 insert into sozo_private.admin_role_permissions values('admin','drivers.view');
 set local role anon;
 perform set_config('request.jwt.claims',jwt::text,true);
 a:=public.driver_documents();
 if public.driver_documents('submit',a)->>'error' is distinct from 'incomplete' then raise exception 'Missing files';end if;
 for r in select value from jsonb_array_elements(a->'rules') where value->>'requirement'='required' loop
  foreach slot in array (case when r->>'sides'='both' then array['front','back'] else array['single'] end) loop
   p:=jsonb_build_object('id',r->>'id','revision',r->'revision','side',slot,'mime','image/jpeg','content','/9j/2Q==');
   perform public.driver_documents('save',p);
   if r->>'name'='Driving Licence' and slot='front' then
    history:=public.driver_account_documents();
    if history#>>'{drafts,0,side}' is distinct from 'front' or history::text like '%content%'
     or public.driver_account_documents((history#>>'{drafts,0,version}')::uuid)->>'content' is distinct from '/9j/2Q=='
    then raise exception 'Driver saved upload'; end if;
    set local role authenticated;
    perform set_config('request.jwt.claims',admin_claims,true);
    history:=public.admin_driver_review('list','{"include_drivers":true,"include_documents":true,"query":"review test"}');
    if history#>'{rows,0,draft,0,files}' is distinct from '{"front":"saved"}'::jsonb
     or history#>>'{rows,0,draft,0,sides}' is distinct from 'both'
     or history#>>'{rows,0,documents}' is not null or history::text ~ 'content|version|mime|driver-review-test'
    then raise exception 'Partial draft checklist';end if;
    set local role anon;
    perform set_config('request.jwt.claims',jwt::text,true);
   end if;
  end loop;
 end loop;
 if public.driver_documents('submit',a)->>'error' is distinct from 'changed' then raise exception 'Stale list';end if;
 for i in 1..2 loop
  a:=public.driver_documents();
  if public.driver_documents('submit',a)->>'outcome' is distinct from 'pending' then raise exception 'Submission';end if;
  history:=public.driver_account_documents();
  if history->'drafts' is distinct from '[]'::jsonb or history#>>'{history,0,outcome}' is distinct from 'pending'
   or history#>'{history,0,rules}' is distinct from a->'rules' or history::text ~ 'reviewer|checked|content|extraction'
   or public.driver_account_documents((history#>>'{history,0,rules,0,files,front,version}')::uuid)->>'content' is distinct from '/9j/2Q=='
  then raise exception 'Driver submitted documents'; end if;
  begin perform public.driver_documents('submit',a);raise exception 'Double submit';exception when insufficient_privilege then null;end;
  begin perform public.driver_documents('save',p);raise exception 'Frozen';exception when insufficient_privilege then null;end;
  set local role authenticated;
  perform set_config('request.jwt.claims',admin_claims,true);
  a:=public.admin_driver_review('list','{"include_drivers":true,"include_documents":true,"query":"review test","filter":"pending"}');
  if a#>'{rows,0,documents,0,files}' is distinct from '{"front":"submitted","back":"submitted"}'::jsonb
   or a#>>'{rows,0,draft}' is not null or a::text ~ 'content|version|mime' then raise exception 'Submitted checklist';end if;
  if a->>'total'<>'1' or a::text like '%content%' or a::text like '%driver-review-test%' then raise exception 'List';end if;
  app:=jsonb_build_object('id',a#>>'{rows,0,id}');
  history:=public.admin_driver_review('detail',app)->'history';
  if jsonb_array_length(history)<>i then raise exception 'History';end if;
  if history#>'{0,extraction}' is distinct from 'null'::jsonb then raise exception 'Stale extraction reused';end if;
  begin perform public.admin_driver_review('decide',app||'{"outcome":"approved","revision":0}');raise exception 'No extraction';exception when invalid_parameter_value then null;end;
  imported:=app||'{"verified":true,"revision":0}';
  -- Check an older shape on attempt one and approve the reduced shape on attempt two.
  if i=1 then
   details:=jsonb_set(jsonb_set(details,'{driver,categories}','"LMV"'),'{vehicle}',
    (details->'vehicle')||'{"manufacturer":"Example","model":"Cargo","fuel_type":"Diesel"}');
  else
   details:=details #- '{driver,categories}' #- '{vehicle,manufacturer}' #- '{vehicle,model}' #- '{vehicle,fuel_type}';
  end if;
  foreach invalid in array array[
    details #- '{vehicle,vehicle_type}',details #- '{vehicle,body_type}',jsonb_set(details,'{vehicle,extra}','"extra"'),
    jsonb_set(details,'{driver,date_of_birth}','"2099-01-01"'),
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
   -- Keep legacy single-rule coverage below. Roll back this additional two-side journey.
   begin
    f:=history#>'{0,rules,0}';
    invalid:=app||jsonb_build_object('rule',f->'id','side','front','version',f#>'{files,front,version}');
    begin perform public.admin_driver_review('flag',invalid||'{"reason":" "}');raise exception 'Empty fix';exception when invalid_parameter_value then null; end;
    begin perform public.admin_driver_review('flag',invalid||'{"side":"back","reason":"Bad side"}');raise exception 'Wrong side';exception when invalid_parameter_value then null; end;
    perform public.admin_driver_review('flag',invalid||'{"reason":"Clear front"}');
    perform public.admin_driver_review('check',invalid);
    perform public.admin_driver_review('clear',invalid);
    perform public.admin_driver_review('flag',invalid||'{"reason":"Clear front"}');
    r:=history#>'{0,rules,2}';
    a:=public.admin_driver_review('flag',app||jsonb_build_object('rule',r->'id','side','single','version',r#>'{files,single,version}','reason','Insurance expired'));
    if jsonb_array_length(a->'fixes')<>2 then raise exception 'Two fixes';end if;
    begin perform public.admin_driver_review('decide',app||'{"outcome":"approved"}');raise exception 'Flagged approval';exception when invalid_parameter_value then null;end;
    begin perform public.admin_driver_review('decide',app||'{"outcome":"correction","fixes":[]}');raise exception 'Lost edits';exception when serialization_failure then null;end;
    perform public.admin_driver_review('decide',app||jsonb_build_object('outcome','correction','fixes',a->'fixes'));
    if public.admin_driver_review('detail',app)#>'{history,0,fixes}' is distinct from a->'fixes' then raise exception 'Missing history';end if;
    set local role anon;
    perform set_config('request.jwt.claims',jwt::text,true);
    a:=public.driver_documents();
    if jsonb_array_length(a->'fixes') is distinct from 2 then raise exception 'Driver fixes';end if;
    if public.driver_account_documents()#>'{history,0,fixes}' is distinct from a->'fixes' then raise exception 'Driver account corrections'; end if;
    begin perform public.driver_documents('remove',jsonb_build_object('id',f->'id','side','back','revision',f->'revision','version',f#>'{files,back,version}'));raise exception 'Back unlocked';exception when insufficient_privilege then null;end;
    perform public.driver_documents('save',p||jsonb_build_object('id',f->'id','side','front','revision',f->'revision','version',f#>'{files,front,version}'));
    if public.driver_documents('submit',public.driver_documents())->>'error' is distinct from 'replace' then raise exception 'Partial resubmission';end if;
    perform public.driver_documents('save',p||jsonb_build_object('version',r#>'{files,single,version}'));
    if public.driver_documents('submit',public.driver_documents())->>'outcome' is distinct from 'pending' then raise exception 'Resubmission';end if;
    a:=public.driver_account_documents()->'history';
    if a#>>'{0,outcome}' is distinct from 'pending' or a#>>'{1,outcome}' is distinct from 'correction'
     or a#>'{0,rules,0,files,front,version}' is not distinct from a#>'{1,rules,0,files,front,version}'
     or a#>'{0,rules,2,files,single,version}' is not distinct from a#>'{1,rules,2,files,single,version}'
     or a#>'{0,rules,0,files,back,version}' is distinct from a#>'{1,rules,0,files,back,version}'
     or a#>'{0,rules,1,files}' is distinct from a#>'{1,rules,1,files}'
    then raise exception 'Only requested files should change after resubmission';end if;
    raise sqlstate 'Z0002';
   exception when sqlstate 'Z0002' then null; end;
   old:=file_ref;
   perform public.admin_driver_review('decide',app||jsonb_build_object('outcome','correction','correction',p->'id','reason','New insurance'));
   history:=public.admin_driver_review('list','{"include_drivers":true,"include_documents":true,"query":"review test"}');
   if history#>>'{rows,0,documents,2,files,single}' is distinct from 'submitted'
    or history#>>'{rows,0,draft,2,files,single}' is distinct from 'saved' then raise exception 'Correction snapshot'; end if;
   reset role;
   delete from sozo_private.admin_role_permissions where permission_key='drivers.view' and role_key='admin';
   set local role authenticated;
   history:=public.admin_driver_review('list','{"include_drivers":true,"include_documents":true,"query":"review test"}');
   if history#>>'{rows,0,draft}' is not null or history#>>'{rows,0,documents,2,files,single}' is distinct from 'submitted'
   then raise exception 'Reviewer-only access';end if;
   reset role;
   insert into sozo_private.admin_role_permissions values('admin','drivers.view');
   set local role authenticated;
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
    if public.driver_account_documents()#>>'{history,0,reason}' is distinct from 'Invalid RC' then raise exception 'Rejected documents'; end if;
    raise sqlstate 'Z0001';
   exception when sqlstate 'Z0001' then null;end;
   perform public.admin_driver_review('decide',app||'{"outcome":"approved","cc":2999}');
   imported:=app||jsonb_build_object('verified',true,'details',jsonb_set(details,'{vehicle,body_type}','"Open"'));
   begin perform public.admin_driver_review('amend',jsonb_set(imported,'{details,insurance,registration_number}','"OTHER"'));
    raise exception 'Invalid amendment';exception when invalid_parameter_value then null;end;
   a:=public.admin_driver_review('amend',imported);
   if a#>>'{extraction,revision}' is distinct from '2' then raise exception 'Amendment revision';end if;
   begin perform public.admin_driver_review('amend',imported);raise exception 'Stale amendment';exception when serialization_failure then null;end;
  end if;
 end loop;
 a:=public.admin_driver_review('list','{"include_drivers":true,"query":"review test","filter":"approved"}');
 if a->>'total' is distinct from '1' or a#>>'{rows,0,attempt}' is distinct from '2'
 then raise exception 'Latest approved driver';end if;
 a:=public.admin_driver_review('list','{"include_drivers":true,"query":"review test","filter":"unverified"}');
 if a->>'total' is distinct from '0' then raise exception 'Old attempt visible';end if;
 reset role;
 if not exists(select from sozo_private.document_extractions e where e.submission=(app->>'id')::uuid and e.revision=1 and e.details#>>'{vehicle,body_type}'='Covered') then raise exception 'Missing prior revision';end if;
 delete from sozo_private.admin_role_permissions where permission_key='applications.review';
 set local role authenticated;
 begin perform public.admin_driver_review('file',file_ref);raise exception 'Forbidden';exception when insufficient_privilege then null;end;
 set local role anon;
 perform set_config('request.jwt.claims',jwt::text,true);
 if public.mobile_access('driver')->>'status' is distinct from 'approved' then raise exception 'Approval'; end if;
 history:=public.driver_account_documents();
 if history#>>'{history,0,outcome}' is distinct from 'approved' or history#>>'{history,1,outcome}' is distinct from 'correction'
  or public.driver_account_documents((history#>>'{history,1,rules,2,files,single,version}')::uuid)->>'content' is distinct from '/9j/2Q=='
 then raise exception 'Driver account history'; end if;
 a:=public.driver_verified_details();
 if a#>'{details,vehicle,manufacturer}' is distinct from 'null'::jsonb
  or a#>'{details,vehicle,model}' is distinct from 'null'::jsonb
  or a#>>'{details,vehicle,body_type}' is distinct from 'Open'
  or a#>>'{details,vehicle,vehicle_type}' is distinct from 'Mini truck'
 then raise exception 'Reduced vehicle details';end if;
 if a#>>'{details,driver,name}' is distinct from 'Test Driver' or a#>>'{details,vehicle,registration_number}' is distinct from 'TEST001'
 or a::text like '%owner_name%' then raise exception 'D02-D03';end if;
 perform set_config('request.jwt.claims',(jwt||'{"sub":"other-test"}')::text,true);
 perform public.mobile_access('driver','Other');
 if public.driver_account_documents() <> '{"history":[],"drafts":[]}'::jsonb then raise exception 'Cross-driver metadata'; end if;
 begin perform public.driver_account_documents((history#>>'{history,0,rules,0,files,front,version}')::uuid);
  raise exception 'Cross-driver file'; exception when insufficient_privilege then null; end;
 if public.driver_verified_details()->'details' is distinct from 'null'::jsonb then raise exception 'Cross-driver leak';end if;
 reset role;
 begin perform sozo_private.validate_extraction(details,'[]',true);raise exception 'Duplicate'; exception when unique_violation then null;end;
 if (select count(*) from sozo_private.mobile_notices where uid='driver-review-test' and mobile_notices.app='driver')<>2 then raise exception 'Inbox';end if;
end $test$;

