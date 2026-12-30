-- Run only in a rollback-only test transaction. All identities are fictional.
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data)
values ('10000000-0000-4000-8000-000000000001','one@example.invalid',now(),'{"role":"admin","display_name":"fake"}'),
       ('10000000-0000-4000-8000-000000000002','two@example.invalid',now(),'{}'),
       ('10000000-0000-4000-8000-000000000003','three@example.invalid',null,'{}');

insert into sozo_private.staff_invitations(id,email,role,created_at,expires_at,revoked_at) values
 ('20000000-0000-4000-8000-000000000001','one@example.invalid','reviewer',now(),now()+interval '1 hour',null),
 ('20000000-0000-4000-8000-000000000002','two@example.invalid','admin',now(),now()+interval '1 hour',null),
 ('20000000-0000-4000-8000-000000000003','one@example.invalid','admin',now()-interval '2 hours',now()-interval '1 hour',null),
 ('20000000-0000-4000-8000-000000000004','one@example.invalid','admin',now(),now()+interval '1 hour',now()),
 ('20000000-0000-4000-8000-000000000005','three@example.invalid','admin',now(),now()+interval '1 hour',null);

set local role anon;
do $$
begin
  begin perform 1 from public.profiles; raise exception 'anonymous read'; exception when insufficient_privilege then null; end;
  begin perform public.start_driver_onboarding(); raise exception 'anonymous onboarding'; exception when insufficient_privilege then null; end;
end; $$;
reset role;
set local role authenticated;
set local request.jwt.claims = '{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated","aal":"aal1"}';
do $$
begin
  if (select count(*) from public.profiles) <> 1 or not public.has_sozo_role('customer')
    or exists(select from public.profiles where display_name is not null)
    or public.has_sozo_role('admin') then raise exception 'profile isolation or metadata escalation'; end if;
  begin perform public.start_driver_onboarding(); raise exception 'incomplete profile'; exception when insufficient_privilege then null; end;
  update public.profiles set display_name='Intruder' where id='10000000-0000-4000-8000-000000000002';
  if found then raise exception 'cross-account write'; end if;
  begin update public.profiles set restricted_at=null; raise exception 'restriction bypass'; exception when insufficient_privilege then null; end;
  begin update public.profiles set display_name='   '; raise exception 'blank name'; exception when check_violation then null; end;
  begin update public.profiles set display_name=repeat('a',81); raise exception 'oversized name'; exception when check_violation then null; end;
  begin delete from public.profiles; raise exception 'profile deletion'; exception when insufficient_privilege then null; end;
  begin insert into public.role_memberships(user_id,role) values(auth.uid(),'admin'); raise exception 'role injection'; exception when insufficient_privilege then null; end;
  begin update public.role_memberships set role='admin'; raise exception 'role escalation'; exception when insufficient_privilege then null; end;
  begin perform 1 from sozo_private.audit_events; raise exception 'audit leak'; exception when insufficient_privilege then null; end;
  begin perform 1 from sozo_private.staff_invitations; raise exception 'invite leak'; exception when insufficient_privilege then null; end;
  update public.profiles set display_name='Sample one' where id=auth.uid();
  if not found then raise exception 'self edit'; end if;
  perform public.start_driver_onboarding();
  perform public.start_driver_onboarding();
  if not public.has_sozo_role('driver') or (select count(*) from public.role_memberships)<>2 then raise exception 'driver membership'; end if;
  begin perform public.accept_staff_invitation('20000000-0000-4000-8000-000000000001'); raise exception 'MFA bypass'; exception when insufficient_privilege then null; end;
end; $$;

set local request.jwt.claims = '{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated","aal":"aal2"}';
do $$
declare denied uuid;
begin
  foreach denied in array array['20000000-0000-4000-8000-000000000002','20000000-0000-4000-8000-000000000003','20000000-0000-4000-8000-000000000004']::uuid[] loop
    begin perform public.accept_staff_invitation(denied); raise exception 'invalid invite'; exception when insufficient_privilege then null; end;
  end loop;
  perform public.accept_staff_invitation('20000000-0000-4000-8000-000000000001');
  if not public.has_sozo_role('reviewer') or public.has_sozo_role('admin') then raise exception 'reviewer scopes'; end if;
  begin perform public.accept_staff_invitation('20000000-0000-4000-8000-000000000001'); raise exception 'replayed invite'; exception when insufficient_privilege then null; end;
end; $$;
set local request.jwt.claims = '{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated","aal":"aal1"}';
do $$ begin if public.has_sozo_role('reviewer') then raise exception 'staff without MFA'; end if; end; $$;

set local request.jwt.claims = '{"sub":"10000000-0000-4000-8000-000000000003","role":"authenticated","aal":"aal2"}';
update public.profiles set display_name='Unverified';
do $$ begin
  begin perform public.accept_staff_invitation('20000000-0000-4000-8000-000000000005'); raise exception 'unconfirmed invite'; exception when insufficient_privilege then null; end;
end; $$;

set local request.jwt.claims = '{"sub":"10000000-0000-4000-8000-000000000002","role":"authenticated","aal":"aal2"}';
update public.profiles set display_name='Sample two';
select public.accept_staff_invitation('20000000-0000-4000-8000-000000000002');
do $$ begin
 if not public.has_sozo_role('admin') or (select count(*) from public.profiles)<>1 or (select count(*) from public.role_memberships)<>2 then raise exception 'admin isolation'; end if;
end; $$;
reset role;
update public.role_memberships set revoked_at=now() where user_id='10000000-0000-4000-8000-000000000001' and role in ('driver','reviewer');
set local role authenticated;
set local request.jwt.claims = '{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated","aal":"aal2"}';
do $$ begin
 if public.has_sozo_role('driver') or public.has_sozo_role('reviewer') then raise exception 'revoked role'; end if;
 begin perform public.start_driver_onboarding(); raise exception 'revoked rejoin'; exception when insufficient_privilege then null; end;
end; $$;
reset role;
update public.profiles set restricted_at=now() where id='10000000-0000-4000-8000-000000000001';
set local role authenticated;
do $$ begin
 update public.profiles set display_name='Bypass';
 if found or public.has_sozo_role('customer') then raise exception 'restricted write or role'; end if;
 begin perform public.start_driver_onboarding(); raise exception 'restricted onboarding'; exception when insufficient_privilege then null; end;
end; $$;
reset role;
delete from auth.users where id='10000000-0000-4000-8000-000000000001';
do $$ begin
 if exists(select 1 from public.profiles where id='10000000-0000-4000-8000-000000000001') or
 exists(select 1 from public.role_memberships where user_id='10000000-0000-4000-8000-000000000001') then raise exception 'cascade'; end if;
 if not exists(select from sozo_private.audit_events where operation='ACCEPT' and invitation_id='20000000-0000-4000-8000-000000000001' and actor_id='10000000-0000-4000-8000-000000000001')
 or not exists(select from sozo_private.audit_events where operation='RESTRICT' and subject_id='10000000-0000-4000-8000-000000000001') then raise exception 'missing audit'; end if;
end; $$;
