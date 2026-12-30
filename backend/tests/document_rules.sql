do $$ begin
 if has_function_privilege('anon','public.admin_document_rules(jsonb)','execute')
 or has_table_privilege('authenticated','sozo_private.driver_document_rules','select,insert,update,delete')
 then raise exception 'Unsafe permissions'; end if;
end $$;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"11111111-1111-4111-8111-111111111111","session_id":"22222222-2222-4222-8222-222222222222"}',true);
do $$
declare r jsonb; data jsonb; invalid jsonb;
begin
 data:=public.admin_document_rules()->'rows';
 if jsonb_array_length(data)<>4 or data->3->>'enabled'<>'false' or data->3->>'min_cc'<>'3000' then raise exception 'Seed'; end if;
 r:='{"id":null,"revision":0,"name":"  Test   card ","position":5,"sides":"front","formats":"images","requirement":"optional","min_cc":null,"enabled":true}';
 data:=public.admin_document_rules(r)->'rows';
 if data->4->>'name'<>'Test card' then raise exception 'Create'; end if;
 begin perform public.admin_document_rules(r||'{"name":"test CARD"}'); raise exception 'Duplicate'; exception when unique_violation then null; end;
 r:=data->4;
 foreach invalid in array array['{"name":" "}'::jsonb,'{"position":0}','{"requirement":"conditional"}','{"min_cc":3000}','{"sides":"any"}','{"formats":"exe"}'] loop
 begin perform public.admin_document_rules(r||invalid); raise exception 'Invalid accepted'; exception when check_violation then null; end;
 end loop;
 data:=public.admin_document_rules(r||'{"enabled":false,"sides":"back","formats":"pdf","requirement":"conditional","min_cc":2000}')->'rows';
 if data->4->>'enabled'<>'false' or data->4->>'revision'<>'2' then raise exception 'Edit'; end if;
 begin perform public.admin_document_rules(r); raise exception 'Stale edit'; exception when serialization_failure then null; end;
 perform public.admin_document_rules((data->4)||'{"enabled":true}');
end $$;
reset role;
delete from sozo_private.admin_role_permissions where permission_key='documents.manage';
set local role authenticated;
do $$ begin
 begin perform public.admin_document_rules(); raise exception 'Forbidden read'; exception when insufficient_privilege then null; end;
 begin perform public.admin_document_rules('{}'); raise exception 'Forbidden write'; exception when insufficient_privilege then null; end;
end $$;
