do $cleanup$
begin
  set local lock_timeout = '4s';
  lock table public.profiles, public.role_memberships,
    sozo_private.staff_invitations, sozo_private.audit_events in access exclusive mode;
  if exists (select from auth.users)
    or exists (select from public.profiles)
    or exists (select from public.role_memberships)
    or exists (select from sozo_private.staff_invitations)
    or exists (select from sozo_private.audit_events)
  then raise exception 'Sozo cleanup requires empty tables';
  end if;
  drop trigger sozo_create_profile on auth.users;
  drop function public.has_sozo_role(text), public.start_driver_onboarding(),
    public.accept_staff_invitation(uuid);
  drop table public.role_memberships, public.profiles,
    sozo_private.staff_invitations, sozo_private.audit_events;
  drop function sozo_private.touch_profile(), sozo_private.audit_change(),
    sozo_private.create_profile();
  drop schema sozo_private;
end
$cleanup$;
