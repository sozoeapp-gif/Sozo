-- One row per dashboard administrator. Credentials stay in Supabase Auth.
create table sozo_private.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  granted_at timestamptz not null default now(),
  revoked_at timestamptz
);
alter table sozo_private.admin_users enable row level security;
revoke all on sozo_private.admin_users from public, anon, authenticated;

-- Import the previous server-managed grants once. Never trust editable user metadata.
insert into sozo_private.admin_users(user_id)
select id from auth.users
where email_confirmed_at is not null
  and raw_app_meta_data @> '{"sozo_admin":true}'::jsonb;

create function public.is_sozo_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from sozo_private.admin_users a
    join auth.users u on u.id = a.user_id
    join auth.sessions s on s.user_id = a.user_id
    where a.user_id::text = auth.jwt()->>'sub'
      and s.id::text = auth.jwt()->>'session_id'
      and (s.not_after is null or s.not_after > now())
      and u.email_confirmed_at is not null
      and (u.banned_until is null or u.banned_until <= now())
      and a.revoked_at is null
  );
$$;
revoke all on function public.is_sozo_admin() from public,anon,authenticated;
grant execute on function public.is_sozo_admin() to authenticated;
