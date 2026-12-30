-- Sozo 01. Only the Auth service establishes identity. Client metadata is untrusted.
create schema sozo_private;
revoke all on schema sozo_private from public, anon, authenticated;
grant usage on schema sozo_private to authenticated;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (display_name is null or
    (display_name = btrim(display_name) and char_length(display_name) between 1 and 80
     and display_name !~ '[[:cntrl:]]' and display_name ~ '[^[:space:]]')),
  restricted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- A driver membership allows onboarding only. Vehicle and driver approval are separate.
create table public.role_memberships (
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null check (role in ('customer','driver','reviewer','admin')),
  granted_at timestamptz not null default now(),
  revoked_at timestamptz,
  primary key (user_id, role)
);

create table sozo_private.staff_invitations (
  id uuid primary key default gen_random_uuid(),
  email text not null check (email = lower(btrim(email)) and email like '_%@_%'),
  role text not null check (role in ('reviewer','admin')),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '48 hours',
  revoked_at timestamptz,
  accepted_at timestamptz,
  accepted_by uuid,
  check (expires_at > created_at and expires_at <= created_at + interval '7 days'),
  check ((accepted_at is null) = (accepted_by is null)),
  check (accepted_at is null or revoked_at is null)
);
create index staff_invite_pending on sozo_private.staff_invitations(email)
  where accepted_at is null and revoked_at is null;

-- No copies of names, emails, tokens, passwords or raw user metadata.
create table sozo_private.audit_events (
  id bigint generated always as identity primary key,
  occurred_at timestamptz not null default clock_timestamp(),
  actor_id uuid,
  subject_id uuid,
  source text not null,
  operation text not null,
  role text,
  invitation_id uuid
);
create index audit_subject_time on sozo_private.audit_events(subject_id, occurred_at desc);

alter table public.profiles enable row level security;
alter table public.role_memberships enable row level security;
alter table sozo_private.staff_invitations enable row level security;
alter table sozo_private.audit_events enable row level security;
revoke all on public.profiles, public.role_memberships, sozo_private.staff_invitations,
  sozo_private.audit_events from public, anon, authenticated, service_role;
grant select on public.profiles, public.role_memberships to authenticated;
grant update (display_name) on public.profiles to authenticated;

create function sozo_private.touch_profile() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := clock_timestamp();
  return new;
end;
$$;
create trigger profile_timestamp before update on public.profiles
  for each row execute function sozo_private.touch_profile();

create function sozo_private.audit_change() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  item jsonb;
  action text := tg_op;
begin
  if tg_op = 'DELETE' then item := to_jsonb(old); else item := to_jsonb(new); end if;
  if tg_op = 'UPDATE' then
    if tg_table_name = 'profiles' then
      if new.restricted_at is distinct from old.restricted_at then
        action := case when new.restricted_at is null then 'RESTORE' else 'RESTRICT' end;
      end if;
    elsif item->>'revoked_at' is not null then action := 'REVOKE';
    elsif item->>'accepted_at' is not null then action := 'ACCEPT';
    elsif tg_table_name = 'role_memberships' then action := 'GRANT';
    end if;
  end if;
  insert into sozo_private.audit_events(actor_id,subject_id,source,operation,role,invitation_id)
  values (auth.uid(), (case tg_table_name when 'profiles' then item->>'id'
    when 'role_memberships' then item->>'user_id' else item->>'accepted_by' end)::uuid,
    tg_table_name,action,item->>'role',
    case when tg_table_name='staff_invitations' then (item->>'id')::uuid end);
  return null;
end;
$$;
create trigger profile_audit after insert or update or delete on public.profiles
  for each row execute function sozo_private.audit_change();
create trigger membership_audit after insert or update or delete on public.role_memberships
  for each row execute function sozo_private.audit_change();
create trigger invitation_audit after insert or update or delete on sozo_private.staff_invitations
  for each row execute function sozo_private.audit_change();

create function sozo_private.create_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles(id) values (new.id);
  insert into public.role_memberships(user_id,role) values (new.id,'customer');
  return new;
end;
$$;
create trigger sozo_create_profile after insert on auth.users
  for each row execute function sozo_private.create_profile();

insert into public.profiles(id) select id from auth.users on conflict do nothing;
insert into public.role_memberships(user_id,role)
  select id,'customer' from public.profiles on conflict do nothing;

create policy profile_self_read on public.profiles for select to authenticated
  using (id = (select auth.uid()));
create policy profile_self_edit on public.profiles for update to authenticated
  using (id = (select auth.uid()) and restricted_at is null)
  with check (id = (select auth.uid()) and restricted_at is null);
create policy active_self_memberships on public.role_memberships for select to authenticated
  using (user_id = (select auth.uid()) and revoked_at is null
    and (role in ('customer','driver') or (select auth.jwt()->>'aal') = 'aal2')
    and exists (select 1 from public.profiles p where p.id = user_id and p.restricted_at is null));

-- Recheck live membership and restriction on every authorization decision.
create function public.has_sozo_role(requested_role text) returns boolean
language sql stable security invoker set search_path = '' as $$
  select exists(select 1 from public.role_memberships
    where user_id=auth.uid() and role=requested_role and revoked_at is null);
$$;

create function public.start_driver_onboarding() returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  perform 1 from public.profiles where id=uid and restricted_at is null
    and display_name is not null for update;
  if not found then raise insufficient_privilege using message='Active completed profile required'; end if;
  insert into public.role_memberships(user_id,role) values(uid,'driver') on conflict do nothing;
  if exists(select 1 from public.role_memberships where user_id=uid and role='driver'
    and revoked_at is not null) then raise insufficient_privilege; end if;
end;
$$;

-- Only a trusted operator issues invitations. Never accept a role or email from the caller.
create function public.accept_staff_invitation(invitation uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); verified text; assigned text;
begin
  if (auth.jwt()->>'aal') is distinct from 'aal2' then raise insufficient_privilege; end if;
  select lower(u.email) into verified from auth.users u join public.profiles p on p.id=u.id
    where u.id=uid and u.email_confirmed_at is not null and p.restricted_at is null
    and p.display_name is not null for update of p;
  update sozo_private.staff_invitations set accepted_at=clock_timestamp(), accepted_by=uid
    where id=invitation and email=verified and accepted_at is null and revoked_at is null
      and expires_at>clock_timestamp() returning role into assigned;
  if not found then raise insufficient_privilege using message='Invitation unavailable'; end if;
  insert into public.role_memberships(user_id,role) values(uid,assigned)
    on conflict(user_id,role) do update set revoked_at=null,granted_at=now()
    where public.role_memberships.revoked_at is not null;
end;
$$;

revoke all on all functions in schema sozo_private from public, anon, authenticated, service_role;
revoke all on function public.has_sozo_role(text), public.start_driver_onboarding(),
  public.accept_staff_invitation(uuid) from public, anon, authenticated, service_role;
grant execute on function public.has_sozo_role(text), public.start_driver_onboarding(),
  public.accept_staff_invitation(uuid) to authenticated;
