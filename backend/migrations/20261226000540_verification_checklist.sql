-- A07. Page-scoped file presence only. Submitted rules remain frozen.
-- Draft progress requires Drivers access. Never return draft content, versions or URLs.
create or replace function public.admin_driver_review(operation text,payload jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 actor uuid:=auth.uid();
 app sozo_private.driver_submissions;
 saved sozo_private.document_extractions;
 res jsonb;
 d jsonb:=payload->'details';
 owner_ok boolean:=payload->'owner_checked'='true'::jsonb;
 plate text;
begin
 if public.has_admin_permission('dashboard.view') is not true or public.has_admin_permission('applications.review') is not true
 then raise insufficient_privilege;end if;
 if operation='list' and payload->'include_drivers'='true'::jsonb then
  with latest as (
   select distinct on (s.uid) s.uid,s.id,s.attempt,s.submitted,s.outcome
   from sozo_private.driver_submissions s order by s.uid,s.attempt desc
  ), roster as (
   select p.firebase_uid as tie,p.display_name as name,l.id,l.attempt,l.submitted,
     coalesce(l.submitted,p.created_at) as activity,
     coalesce(l.outcome,case when p.application in ('approved','pending','rejected')
       then p.application else 'not_submitted' end) as outcome
   from sozo_private.directory_profiles p left join latest l on l.uid=p.firebase_uid
   where p.app_name='driver' and (l.id is not null or (select public.has_admin_permission('drivers.view')))
  ), matches as (
   select * from roster
   where (payload->>'filter' is null or outcome=payload->>'filter'
     or (payload->>'filter'='unverified' and outcome<>'approved'))
   and (payload->>'start_at' is null or activity>=(payload->>'start_at')::timestamptz)
   and (payload->>'end_before' is null or activity<(payload->>'end_before')::timestamptz)
   and strpos(lower(name||' '||coalesce(id::text,'')),lower(trim(coalesce(payload->>'query',''))))>0
  ), batch as (
   select * from matches order by activity desc,tie limit 50 offset greatest(0,(payload->>'offset')::integer)
  )
  select jsonb_build_object('allowed',sozo_private.effective_access(actor),'as_of',clock_timestamp(),
    'total',(select count(*) from matches),
    'rows',coalesce(jsonb_agg((to_jsonb(b)-'tie') ||
      case when payload->'include_documents'='true'::jsonb then jsonb_build_object(
       'documents',case when b.id is not null then (
        select coalesce(jsonb_agg(jsonb_build_object(
          'name',rule->'name','sides',rule->'sides','requirement',rule->'requirement','min_cc',rule->'min_cc',
          'needed',case when rule->>'requirement'='conditional' then
            coalesce(s.engine_cc,(select (e.details#>>'{vehicle,engine_cc}')::integer
             from sozo_private.document_extractions e where e.submission=s.id order by e.revision desc limit 1))
            >=(rule->>'min_cc')::integer else rule->>'requirement'='required' end,
          'files',coalesce((select jsonb_object_agg(k,'submitted'::text)
            from jsonb_object_keys(rule->'files') k),'{}'::jsonb)
        ) order by n),'[]'::jsonb)
        from sozo_private.driver_submissions s,jsonb_array_elements(s.rules) with ordinality t(rule,n)
        where s.id=b.id
       ) end,
       'draft',case when (b.id is null or b.outcome='correction') and (select public.has_admin_permission('drivers.view')) then (
        select coalesce(jsonb_agg(jsonb_build_object(
          'name',r.name,'sides',r.sides,'requirement',r.requirement,'min_cc',r.min_cc,
          'needed',case when r.requirement='conditional' then null else r.requirement='required' end,
          'files',coalesce((select jsonb_object_agg(f.side,case
            when r.formats<>'either' and (r.formats='pdf')<>(f.mime='application/pdf') then 'invalid'
            else 'saved' end)
            from sozo_private.driver_files f where f.uid=b.tie and f.rule_id=r.id
            and (case when r.sides='both' then f.side in ('front','back') else f.side=r.sides end)
          ),'{}'::jsonb)
        ) order by r.position,lower(r.name),r.id),'[]'::jsonb)
        from sozo_private.driver_document_rules r where r.enabled
       ) end
      ) else '{}'::jsonb end order by b.activity desc,b.tie),'[]'::jsonb))
  into res from batch b;
  return res;
 end if;
 if operation='detail' then
  res:=sozo_private.admin_driver_review(operation,payload);
  return jsonb_build_object('history',(select jsonb_agg(item||jsonb_build_object('extraction',(
    select jsonb_build_object('details',e.details,'revision',e.revision,'mine',e.reviewer=actor,'owner_checked',e.owner_checked)
    from sozo_private.document_extractions e where e.submission=(item->>'id')::uuid order by revision desc limit 1
   )) order by n) from jsonb_array_elements(res->'history') with ordinality as h(item,n)));
 end if;
 if operation='import' or (operation='decide' and payload->>'outcome'='approved') then
  select * into app from sozo_private.driver_submissions where id=(payload->>'id')::uuid for update;
  if not found or app.outcome<>'pending' then raise serialization_failure;end if;
  select * into saved from sozo_private.document_extractions where submission=app.id order by revision desc limit 1;
  if payload->'revision' is distinct from to_jsonb(coalesce(saved.revision,0)) then raise serialization_failure;end if;
  if operation='import' then
   if payload->'verified' is distinct from 'true'::jsonb then raise invalid_parameter_value; end if;
   perform sozo_private.validate_extraction(d,app.rules,owner_ok);
   insert into sozo_private.document_extractions(submission,revision,reviewer,owner_checked,details)
   values(app.id,coalesce(saved.revision,0)+1,actor,coalesce(owner_ok,false),d)
   returning * into saved;
   return jsonb_build_object('ok',true,'extraction',jsonb_build_object('details',d,'revision',saved.revision,'mine',true,'owner_checked',saved.owner_checked));
  end if;
  if saved.reviewer is distinct from actor then raise invalid_parameter_value;end if;
  d:=saved.details;
  perform sozo_private.validate_extraction(d,app.rules,saved.owner_checked);
  res:=sozo_private.admin_driver_review(operation,payload||jsonb_build_object('cc',d#>'{vehicle,engine_cc}'));
  plate:=sozo_private.document_id(d#>>'{vehicle,registration_number}');
  insert into sozo_private.driver_profiles values(app.uid,app.id,saved.revision,d#>>'{driver,name}',
   sozo_private.document_id(d#>>'{driver,licence_number}'),(d#>>'{driver,licence_expiry}')::date);
  insert into sozo_private.vehicles values(plate,app.uid,d#>>'{vehicle,manufacturer}',d#>>'{vehicle,model}',
   d#>>'{vehicle,vehicle_type}',d#>>'{vehicle,body_type}',(d#>>'{vehicle,engine_cc}')::int,(d#>>'{vehicle,payload_kg}')::int);
  insert into sozo_private.vehicle_insurance values(plate,d#>>'{insurance,policy_number}',d#>>'{insurance,provider}',(d#>>'{insurance,expiry_date}')::date);
  if d->'permit'<>'null' then
   insert into sozo_private.vehicle_permits values(plate,d#>>'{permit,permit_number}',d#>>'{permit,permit_type}',(d#>>'{permit,expiry_date}')::date);
  end if;
  return res;
 end if;
 return sozo_private.admin_driver_review(operation,payload);
end $$;
