-- Account > Documents. Never unlock the upload checklist for submitted applications.
create function public.driver_account_documents(file_version uuid default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 owner_id text := auth.jwt()->>'sub';
 result jsonb;
begin
 -- Reuse Firebase, restriction, active Driver login and revocation checks.
 perform public.driver_documents('status');
 if file_version is not null then
  select jsonb_build_object('mime',f.mime,'content',replace(encode(f.content,'base64'),chr(10),''))
  into result from (
   select mime,content from sozo_private.submitted_files where uid=owner_id and version=file_version
   union all
   select mime,content from sozo_private.driver_files where uid=owner_id and version=file_version
  ) f limit 1;
  if result is null then raise insufficient_privilege; end if;
  return result;
 end if;

 -- Current unsubmitted files and frozen attempts are separate. Never expose
 -- reviewer identities, provisional checks, private notes or extraction data.
 return jsonb_build_object(
  'drafts',coalesce((
   select jsonb_agg(jsonb_build_object('name',r.name,'side',f.side,'version',f.version,
     'mime',f.mime,'saved',f.changed_at) order by r.position,r.name,f.side desc)
   from sozo_private.driver_files f join sozo_private.driver_document_rules r on r.id=f.rule_id
   where f.uid=owner_id and not exists (
    select from sozo_private.submitted_files sf where sf.uid=owner_id and sf.version=f.version
   )
  ),'[]'::jsonb),
  'history',coalesce((
   select jsonb_agg(jsonb_build_object('attempt',s.attempt,'submitted',s.submitted,
    'outcome',s.outcome,'decided',s.decided,'rules',s.rules,
    'reason',case when s.outcome in ('correction','rejected') then s.reason end,
    'correction',s.correction,'fixes',case when s.outcome='correction' and s.correction is null
      then sozo_private.review_fixes(s.id,s.reviewer) else '[]'::jsonb end
   ) order by s.attempt desc)
   from sozo_private.driver_submissions s where s.uid=owner_id
  ),'[]'::jsonb)
 );
end $$;
revoke all on function public.driver_account_documents(uuid) from public;
grant execute on function public.driver_account_documents(uuid) to anon,authenticated;
