-- S15. Client identity always comes from the verified Firebase token.
alter table sozo_private.profiles
  add column contact_number text check (contact_number ~ '^[0-9]{10}$'),
  add column edit_version integer not null default 0;

alter function public.mobile_access(text,text,bigint) set schema sozo_private;
revoke all on function sozo_private.mobile_access(text,text,bigint) from public,anon,authenticated;

create function public.mobile_access(app_name text, confirmed_name text default null, revoke_login bigint default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  result jsonb := sozo_private.mobile_access(app_name,confirmed_name,revoke_login);
  own_profile jsonb;
begin
  if not (result ? 'devices') then return result; end if;
  select jsonb_build_object('name',display_name,'phone',coalesce(contact_number,''),'revision',edit_version)
    into own_profile from sozo_private.profiles
    where firebase_uid=auth.jwt()->>'sub' and not restricted;
  if own_profile is null then return jsonb_build_object('status','restricted'); end if;
  return result || jsonb_build_object('profile',own_profile);
end;
$$;

create function public.edit_mobile_profile(full_name text, phone text, expected_revision integer)
returns text language plpgsql security definer set search_path='' as $$
declare
  uid text:=auth.jwt()->>'sub';
  stamp bigint:=(auth.jwt()->>'auth_time')::bigint;
  clean text:=btrim(regexp_replace(full_name,'[[:space:]]+',' ','g'));
begin
  if sozo_private.mobile_session(null) in ('restricted','incomplete') then return 'denied'; end if;
  perform 1 from sozo_private.profiles where firebase_uid=uid and not restricted for update;
  if not found or not exists(select from sozo_private.mobile_logins
    where firebase_uid=uid and login_time=stamp and revoked_at is null)
    then return 'denied'; end if;
  if clean is null or length(clean) not between 1 and 60 or clean !~ '[[:alpha:]]'
    or phone is null or (phone<>'' and phone !~ '^[0-9]{10}$')
    then return 'invalid'; end if;
  update sozo_private.profiles set display_name=clean,contact_number=nullif(phone,''),edit_version=edit_version+1
    where firebase_uid=uid and edit_version=expected_revision and not restricted;
  if not found then return 'conflict'; end if;
  return 'saved';
end;
$$;
revoke all on function public.mobile_access(text,text,bigint),public.edit_mobile_profile(text,text,integer) from public;
grant execute on function public.mobile_access(text,text,bigint),public.edit_mobile_profile(text,text,integer) to anon,authenticated;
