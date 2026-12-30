do $test$
declare
  jwt jsonb := '{"iss":"https://securetoken.google.com/sozo-dev-a6125","aud":"sozo-dev-a6125","sub":"test-session-A","firebase":{"sign_in_provider":"google.com"},"email_verified":true,"auth_time":101}';
  state jsonb;
begin
  if has_schema_privilege('anon','sozo_private','usage') or has_schema_privilege('authenticated','sozo_private','usage') then raise exception 'Private tables exposed'; end if;
  set local role anon;
  perform set_config('request.jwt.claims','{}',true);
  begin
    perform public.mobile_access('customer');
    raise exception 'Anonymous login allowed';
  exception when insufficient_privilege then null;
  end;
  perform set_config('request.jwt.claims',jwt::text,true);
  if public.mobile_access('driver')->>'status'<>'incomplete' then raise exception 'Missing profile';end if;
  state:=public.mobile_access('driver','Test');
  if state->>'status'<>'new' or jsonb_array_length(state->'devices')<>1 then raise exception 'Initial session'; end if;
  perform set_config('request.jwt.claims',(jwt||'{"auth_time":102}')::text,true);
  state:=public.mobile_access('customer');
  if jsonb_array_length(state->'devices')<>2 or state#>>'{devices,0,app}'<>'customer' then raise exception 'Second session';end if;
  perform set_config('request.jwt.claims',(jwt||'{"sub":"test-session-B","auth_time":103}')::text,true);
  state:=public.mobile_access('customer','Other',101);
  if jsonb_array_length(state->'devices')<>1 then raise exception 'Isolation';end if;
  perform set_config('request.jwt.claims',jwt::text,true);
  if jsonb_array_length(public.mobile_access('driver')->'devices')<>2 then raise exception 'Cross-account revoke'; end if;
  state:=public.mobile_access('driver',null,102);
  if jsonb_array_length(state->'devices')<>1 then raise exception 'Revoke failed';end if;
  perform set_config('request.jwt.claims',(jwt||'{"auth_time":102}')::text,true);
  if public.mobile_access('driver','Test',101)->>'status'<>'expired' then raise exception 'Revoked token accepted';end if;
  perform set_config('request.jwt.claims',jwt::text,true);
  reset role;
  update sozo_private.profiles set restricted=true where firebase_uid='test-session-A';
  if public.mobile_access('customer')<> '{"status":"restricted"}'::jsonb then raise exception 'Restricted user';end if;
  update sozo_private.profiles set restricted=false where firebase_uid='test-session-A';
  if public.mobile_access('driver',null,101)->>'status'<>'expired' then raise exception 'Sign out';end if;
  perform set_config('request.jwt.claims',(jwt||'{"auth_time":104}')::text,true);
  if public.mobile_access('driver')->>'status'<>'new' then raise exception 'Fresh sign-in';end if;
end
$test$;
