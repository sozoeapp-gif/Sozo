do $verify$
begin
  if exists (select from pg_tables where schemaname in ('public','sozo_private'))
    or to_regnamespace('sozo_private') is not null
    or to_regprocedure('public.has_sozo_role(text)') is not null
    or to_regprocedure('public.start_driver_onboarding()') is not null
    or to_regprocedure('public.accept_staff_invitation(uuid)') is not null
    or exists (select from pg_trigger where tgrelid='auth.users'::regclass
      and tgname='sozo_create_profile')
  then raise exception 'Unexpected application objects';
  end if;
end
$verify$;
