create table sozo_private.mobile_logins (
  firebase_uid text not null references sozo_private.profiles,
  login_time bigint not null,
  app_name text not null check (app_name in ('customer','driver')),
  last_seen timestamptz not null default now(),
  revoked_at timestamptz,
  primary key (firebase_uid, login_time)
);
alter table sozo_private.mobile_logins enable row level security;
revoke all on sozo_private.mobile_logins from public, anon, authenticated;

alter function public.mobile_session(text) set schema sozo_private;
revoke all on function sozo_private.mobile_session(text) from public, anon, authenticated;

create function public.mobile_access(app_name text, confirmed_name text default null, revoke_login bigint default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  state text := sozo_private.mobile_session(null);
  uid text := auth.jwt()->>'sub';
  stamp bigint := (auth.jwt()->>'auth_time')::bigint;
  devices jsonb;
begin
  if stamp is null or stamp <= 0 or app_name is null or app_name not in ('customer','driver')
  then raise exception 'Invalid session' using errcode='42501'; end if;
  if state='incomplete' and confirmed_name is not null then
    state := sozo_private.mobile_session(confirmed_name);
  end if;
  if state='incomplete' then return jsonb_build_object('status',state); end if;
  perform 1 from sozo_private.profiles where firebase_uid=uid for update;
  if exists(select from sozo_private.mobile_logins where firebase_uid=uid and login_time=stamp and revoked_at is not null)
  then return jsonb_build_object('status','expired'); end if;
  if state='restricted' then return jsonb_build_object('status',state); end if;
  insert into sozo_private.mobile_logins(firebase_uid,login_time,app_name)
    values(uid,stamp,app_name) on conflict(firebase_uid,login_time) do update set last_seen=now();
  if revoke_login is not null then
    update sozo_private.mobile_logins set revoked_at=now()
      where firebase_uid=uid and login_time=revoke_login and revoked_at is null;
    if stamp=revoke_login then return jsonb_build_object('status','expired'); end if;
  end if;
  select jsonb_agg(jsonb_build_object('login',login_time,'app',m.app_name,'current',login_time=stamp,'seen',last_seen)
    order by (login_time=stamp) desc,last_seen desc) into devices
    from sozo_private.mobile_logins m where firebase_uid=uid and revoked_at is null;
  return jsonb_build_object('status',state,'devices',devices);
end;
$$;
revoke all on function public.mobile_access(text,text,bigint) from public;
grant execute on function public.mobile_access(text,text,bigint) to anon,authenticated;
