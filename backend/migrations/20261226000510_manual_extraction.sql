-- A08 manual import. Only confirmed, validated fields are retained.
create table sozo_private.document_extractions (
 submission uuid references sozo_private.driver_submissions on delete cascade,
 revision integer check(revision>0),
 reviewer uuid not null,
 recorded timestamptz not null default clock_timestamp(),
 owner_checked boolean not null,
 details jsonb not null,
 primary key(submission,revision)
);
create table sozo_private.driver_profiles (
 uid text primary key references sozo_private.profiles(firebase_uid) on delete cascade,
 submission uuid unique not null,
 revision integer not null,
 licence_name text not null,
 licence_number text unique not null,
 expiry date not null,
 foreign key(submission,revision) references sozo_private.document_extractions on delete cascade
);
create table sozo_private.vehicles (
 registration text primary key,
 uid text unique not null references sozo_private.driver_profiles on delete cascade,
 manufacturer text not null, model text not null, vehicle_type text not null, body_type text not null,
 engine_cc integer not null, payload_kg integer not null
);
create table sozo_private.vehicle_insurance (
 registration text primary key references sozo_private.vehicles on delete cascade,
 policy_number text not null, provider text not null, expiry date not null
);
create table sozo_private.vehicle_permits (
 registration text primary key references sozo_private.vehicles on delete cascade,
 permit_number text not null, permit_type text not null, expiry date not null
);
alter table sozo_private.document_extractions enable row level security;
alter table sozo_private.driver_profiles enable row level security;
alter table sozo_private.vehicles enable row level security;
alter table sozo_private.vehicle_insurance enable row level security;
alter table sozo_private.vehicle_permits enable row level security;
revoke all on sozo_private.document_extractions,sozo_private.driver_profiles,sozo_private.vehicles,
 sozo_private.vehicle_insurance,sozo_private.vehicle_permits from public,anon,authenticated;

create function sozo_private.document_id(raw text) returns text language sql immutable strict set search_path='' as $$
 select upper(regexp_replace(raw,'[ -]','','g'))
$$;
create function sozo_private.validate_extraction(d jsonb,rules jsonb,checked_owner boolean)
returns void language plpgsql set search_path='' as $$
declare
 spec jsonb:='{"driver":["name","licence_number","licence_expiry","date_of_birth","categories"],"vehicle":["registration_number","owner_name","manufacturer","model","vehicle_type","body_type","fuel_type","engine_cc","payload_kg"],"insurance":["registration_number","policy_number","provider","expiry_date"],"permit":["permit_number","permit_type","expiry_date"]}';
 section text; field text; grp jsonb; raw text; due date;
 today date:=(clock_timestamp() at time zone 'Asia/Kolkata')::date;
begin
 if jsonb_typeof(d) is distinct from 'object' or octet_length(d::text)>12000 then raise invalid_parameter_value; end if;
 if d-array['driver','vehicle','insurance','permit']<>'{}' then raise invalid_parameter_value;end if;
 for section in select jsonb_object_keys(spec) loop
  grp:=d->section;
  if section='permit' and grp='null' then continue;end if;
  if jsonb_typeof(grp) is distinct from 'object' then raise invalid_parameter_value; end if;
  if grp-array(select jsonb_array_elements_text(spec->section))<>'{}' then raise invalid_parameter_value;end if;
  for field in select jsonb_array_elements_text(spec->section) loop
   raw:=grp->>field;
   if field in ('date_of_birth','categories','fuel_type') and (raw is null and (grp->field is null or grp->field='null')) then continue;end if;
   if field in ('engine_cc','payload_kg') then
    if jsonb_typeof(grp->field) is distinct from 'number' or raw!~'^[1-9][0-9]{0,4}$' then raise invalid_parameter_value;end if;
   else
    if jsonb_typeof(grp->field) is distinct from 'string' or length(raw) not between 1 and 120
     or raw<>btrim(raw) or raw~'[[:cntrl:]]' or lower(raw) in ('unknown','null','n/a','none') then raise invalid_parameter_value;end if;
    if field in ('registration_number','licence_number') and (raw!~'^[A-Za-z0-9 -]+$' or length(sozo_private.document_id(raw)) not between 4 and 32) then raise invalid_parameter_value;end if;
    if field in ('licence_expiry','expiry_date','date_of_birth') then
     if raw!~'^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then raise invalid_parameter_value;end if;
     due:=raw::date;
     if (field='date_of_birth' and due>=today) or (field<>'date_of_birth' and due<today) then raise invalid_parameter_value; end if;
    end if;
   end if;
  end loop;
 end loop;
 if sozo_private.document_id(d#>>'{vehicle,registration_number}')<>sozo_private.document_id(d#>>'{insurance,registration_number}')
 or (lower(d#>>'{driver,name}')<>lower(d#>>'{vehicle,owner_name}') and checked_owner is not true)
 then raise invalid_parameter_value;end if;
 if d->'permit'='null' and exists(select from jsonb_array_elements(rules) r where lower(r->>'name')='permit'
  and (r->>'requirement'='required' or (r->>'min_cc')::int<=(d#>>'{vehicle,engine_cc}')::int or r->'files'<>'{}'))
 then raise invalid_parameter_value;end if;
 if exists(select from sozo_private.driver_profiles where licence_number=sozo_private.document_id(d#>>'{driver,licence_number}'))
 or exists(select from sozo_private.vehicles where registration=sozo_private.document_id(d#>>'{vehicle,registration_number}'))
 then raise unique_violation;end if;
exception when datetime_field_overflow or invalid_datetime_format then raise invalid_parameter_value;
end $$;
revoke all on function sozo_private.document_id(text),sozo_private.validate_extraction(jsonb,jsonb,boolean) from public,anon,authenticated;

-- Keep 00500's permission, file check, decision and messaging logic behind the new gate.
alter function public.admin_driver_review(text,jsonb) set schema sozo_private;
revoke all on function sozo_private.admin_driver_review(text,jsonb) from public,anon,authenticated;
create function public.admin_driver_review(operation text,payload jsonb default '{}')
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
revoke all on function public.admin_driver_review(text,jsonb) from public,anon;
grant execute on function public.admin_driver_review(text,jsonb) to authenticated;

create function public.driver_verified_details()
returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb;
begin
 -- Validates Firebase, active Driver login, session revocation and restrictions.
 perform public.driver_documents('status');
 select jsonb_build_object('driver',jsonb_build_object('name',p.licence_name,'licence_number',p.licence_number,
 'licence_expiry',p.expiry),'vehicle',jsonb_build_object('registration_number',v.registration,
 'manufacturer',v.manufacturer,'model',v.model,'vehicle_type',v.vehicle_type,'body_type',v.body_type,
 'payload_kg',v.payload_kg,'engine_cc',v.engine_cc),'insurance_expiry',i.expiry,'permit_expiry',m.expiry)
 into result from sozo_private.driver_profiles p join sozo_private.vehicles v using(uid)
 join sozo_private.vehicle_insurance i using(registration) left join sozo_private.vehicle_permits m using(registration)
 join sozo_private.driver_applications a on a.firebase_uid=p.uid
 where p.uid=auth.jwt()->>'sub' and a.status='approved';
 return jsonb_build_object('details',result);
end $$;
revoke all on function public.driver_verified_details() from public;
grant execute on function public.driver_verified_details() to anon,authenticated;
