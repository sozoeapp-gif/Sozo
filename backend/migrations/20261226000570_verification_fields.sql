-- Earlier approvals retain their recorded values. New reviews omit these columns.
alter table sozo_private.vehicles
 alter column manufacturer drop not null,
 alter column model drop not null;

-- Revalidate existing pending revisions with the same licence, owner, insurance,
-- capacity and permit checks. The retired fields are no longer required.
create or replace function sozo_private.validate_extraction(d jsonb,rules jsonb,checked_owner boolean)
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
   if field in ('date_of_birth','categories','manufacturer','model','fuel_type') and (raw is null and (grp->field is null or grp->field='null')) then continue;end if;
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
