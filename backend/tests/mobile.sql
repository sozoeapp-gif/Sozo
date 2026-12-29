do $test$
declare
  jwt jsonb := '{"iss":"https://securetoken.google.com/sozo-dev-a6125","aud":"sozo-dev-a6125","sub":"test-A","firebase":{"sign_in_provider":"google.com"},"email_verified":true}';
  bad jsonb;
  stage text;
begin
  if has_schema_privilege('anon','sozo_private','usage') or has_schema_privilege('authenticated','sozo_private','usage')
  then raise exception 'App role can access private schema'; end if;
  foreach bad in array array['{}'::jsonb, jwt - 'sub', jwt - 'email_verified',jwt - 'firebase',jwt || '{"aud":"other"}',jwt || '{"iss":"other"}'] loop
    perform set_config('request.jwt.claims',bad::text,true);
    begin
      perform public.mobile_session('Test');
      raise exception 'Invalid identity allowed';
    exception when insufficient_privilege then null;
    end;
  end loop;
  perform set_config('request.jwt.claims',jwt::text,true);
  set local role anon;
  if public.mobile_session()<>'incomplete' then raise exception 'Missing profile'; end if;
  if public.mobile_session('Test')<>'new' then raise exception 'Create profile'; end if;
  if public.mobile_session('Other')<>'new' then raise exception 'Duplicate'; end if;
  reset role;
  if (select display_name from sozo_private.profiles where firebase_uid='test-A')<>'Test' then raise exception 'Overwrite'; end if;
  foreach stage in array array['draft','pending','rejected','approved'] loop
    insert into sozo_private.driver_applications values ('test-A',stage)
    on conflict(firebase_uid) do update set status=excluded.status;
    if public.mobile_session()<>stage then raise exception 'Wrong stage'; end if;
  end loop;
  update sozo_private.profiles set restricted=true where firebase_uid='test-A';
  if public.mobile_session('Other')<>'restricted' then raise exception 'Restriction lost'; end if;
  perform set_config('request.jwt.claims',(jwt || '{"sub":"test-B"}')::text,true);
  if public.mobile_session()<>'incomplete' then raise exception 'Cross account access'; end if;
end
$test$;
