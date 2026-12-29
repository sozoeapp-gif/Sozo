create schema sozo_private;
revoke all on schema sozo_private from public, anon, authenticated;
create table sozo_private.profiles (
  firebase_uid text primary key,
  display_name text not null check (length(display_name) between 1 and 60),
  restricted boolean not null default false,
  created_at timestamptz not null default now()
);
create table sozo_private.driver_applications (
  firebase_uid text primary key references sozo_private.profiles,
  status text not null check (status in ('draft','pending','rejected','approved')),
  updated_at timestamptz not null default now()
);
alter table sozo_private.profiles enable row level security;
alter table sozo_private.driver_applications enable row level security;
revoke all on all tables in schema sozo_private from public, anon, authenticated;

-- Firebase ID tokens without a Postgres role arrive as anon.
-- Authentication is mandatory even for that role. Never accept a client UID.
create function public.mobile_session(confirmed_name text default null)
returns text language plpgsql security definer set search_path = '' as $$
declare
  claims jsonb := auth.jwt();
  subject text := claims->>'sub';
  result text;
begin
  if claims->>'iss' is distinct from 'https://securetoken.google.com/sozo-dev-a6125'
    or claims->>'aud' is distinct from 'sozo-dev-a6125'
    or claims#>>'{firebase,sign_in_provider}' is distinct from 'google.com'
    or claims->>'email_verified' is distinct from 'true'
    or coalesce(length(subject),0) not between 1 and 128
  then raise exception 'Verified Firebase identity required' using errcode='42501';
  end if;
  if confirmed_name is not null then
    if length(confirmed_name) not between 1 and 60 or confirmed_name !~ '[[:alpha:]]'
    then raise exception 'Invalid name' using errcode='22023';
    end if;
    insert into sozo_private.profiles(firebase_uid, display_name)
      values (subject, confirmed_name) on conflict (firebase_uid) do nothing;
  end if;
  select case when p.restricted then 'restricted' else coalesce(d.status,'new') end
    into result from sozo_private.profiles p
    left join sozo_private.driver_applications d using(firebase_uid)
    where p.firebase_uid=subject;
  return coalesce(result,'incomplete');
end;
$$;
revoke all on function public.mobile_session(text) from public;
grant execute on function public.mobile_session(text) to anon, authenticated;
