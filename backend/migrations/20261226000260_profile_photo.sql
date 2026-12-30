-- Small profile thumbnails only. Never return image bytes in the periodic session check.
alter table sozo_private.profiles add column avatar_jpeg bytea
  check (octet_length(avatar_jpeg) between 4 and 98304);

create function public.my_profile_photo()
returns text language plpgsql security definer set search_path='' as $$
declare
  uid text:=auth.jwt()->>'sub';
  stamp bigint:=(auth.jwt()->>'auth_time')::bigint;
begin
  if sozo_private.mobile_session(null) in ('restricted','incomplete') then return null; end if;
  return (select replace(encode(p.avatar_jpeg,'base64'),chr(10),'')
    from sozo_private.profiles p join sozo_private.mobile_logins m using(firebase_uid)
    where p.firebase_uid=uid and not p.restricted and m.login_time=stamp and m.revoked_at is null);
end;
$$;

create function public.edit_mobile_profile_photo(full_name text,phone text,expected_revision integer,photo_base64 text)
returns text language plpgsql security definer set search_path='' as $$
declare
  photo bytea;
  outcome text;
begin
  if photo_base64 is null or octet_length(photo_base64) not between 8 and 131072 then return 'invalid'; end if;
  begin
    photo:=decode(photo_base64,'base64');
  exception when data_exception then return 'invalid';
  end;
  if octet_length(photo) not between 4 and 98304 or substring(photo from 1 for 3)<>decode('ffd8ff','hex')
    or substring(photo from octet_length(photo)-1)<>decode('ffd9','hex') then return 'invalid'; end if;
  -- Reuse the S15 verified identity, row lock, active login and revision guard.
  outcome:=public.edit_mobile_profile(full_name,phone,expected_revision);
  if outcome='saved' then
    update sozo_private.profiles set avatar_jpeg=photo where firebase_uid=auth.jwt()->>'sub';
  end if;
  return outcome;
end;
$$;
revoke all on function public.my_profile_photo(), public.edit_mobile_profile_photo(text,text,integer,text) from public;
grant execute on function public.my_profile_photo(), public.edit_mobile_profile_photo(text,text,integer,text) to anon,authenticated;
