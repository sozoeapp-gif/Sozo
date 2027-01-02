-- Keep existing review operations unchanged. Corrections require an explicit
-- operation so a pending draft cannot overwrite a concurrent approval.
alter function public.admin_driver_review(text,jsonb) rename to review_before_amendment;
alter function public.review_before_amendment(text,jsonb) set schema sozo_private;
revoke all on function sozo_private.review_before_amendment(text,jsonb) from public,anon,authenticated;

create function public.admin_driver_review(operation text,payload jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 app sozo_private.driver_submissions;
 saved sozo_private.document_extractions;
 d jsonb:=payload->'details';
 owner_ok boolean:=coalesce(payload->'owner_checked'='true'::jsonb,false);
 plate text;
 capacity integer;
begin
 if operation is distinct from 'amend' then
  return sozo_private.review_before_amendment(operation,payload);
 end if;
 if public.has_admin_permission('dashboard.view') is not true or public.has_admin_permission('applications.review') is not true
 then raise insufficient_privilege;end if;
 if payload->'verified' is distinct from 'true'::jsonb then raise invalid_parameter_value;end if;
 select * into app from sozo_private.driver_submissions where id=(payload->>'id')::uuid for update;
 if not found or app.outcome<>'approved' then raise serialization_failure;end if;
 select * into saved from sozo_private.document_extractions where submission=app.id order by revision desc limit 1;
 if not found or payload->'revision' is distinct from to_jsonb(saved.revision) then raise serialization_failure;end if;

 -- Replace only this published projection (including its vehicle, insurance
 -- and permit). Any error rolls back the replacement. All revisions survive.
 delete from sozo_private.driver_profiles where uid=app.uid and submission=app.id and revision=saved.revision;
 if not found then raise serialization_failure;end if;
 perform sozo_private.validate_extraction(d,app.rules,owner_ok);
 capacity:=(d#>>'{vehicle,engine_cc}')::int;
 if exists(select from jsonb_array_elements(app.rules) r where r->>'requirement'='conditional'
  and capacity>=(r->>'min_cc')::int and r->'files'='{}') then raise invalid_parameter_value;end if;
 insert into sozo_private.document_extractions(submission,revision,reviewer,owner_checked,details)
 values(app.id,saved.revision+1,auth.uid(),owner_ok,d) returning * into saved;
 update sozo_private.driver_submissions set engine_cc=capacity where id=app.id;
  plate:=sozo_private.document_id(d#>>'{vehicle,registration_number}');
  insert into sozo_private.driver_profiles values(app.uid,app.id,saved.revision,d#>>'{driver,name}',
   sozo_private.document_id(d#>>'{driver,licence_number}'),(d#>>'{driver,licence_expiry}')::date);
  insert into sozo_private.vehicles values(plate,app.uid,d#>>'{vehicle,manufacturer}',d#>>'{vehicle,model}',
   d#>>'{vehicle,vehicle_type}',d#>>'{vehicle,body_type}',(d#>>'{vehicle,engine_cc}')::int,(d#>>'{vehicle,payload_kg}')::int);
  insert into sozo_private.vehicle_insurance values(plate,d#>>'{insurance,policy_number}',d#>>'{insurance,provider}',(d#>>'{insurance,expiry_date}')::date);
  if d->'permit'<>'null' then
   insert into sozo_private.vehicle_permits values(plate,d#>>'{permit,permit_number}',d#>>'{permit,permit_type}',(d#>>'{permit,expiry_date}')::date);
  end if;
 return jsonb_build_object('ok',true,'extraction',jsonb_build_object('details',d,'revision',saved.revision,'mine',true,'owner_checked',owner_ok));
end $$;
revoke all on function public.admin_driver_review(text,jsonb) from public,anon;
grant execute on function public.admin_driver_review(text,jsonb) to authenticated;
