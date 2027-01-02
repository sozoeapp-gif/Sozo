# Sozo-Dev · Identity and access

## 00580 · Driver availability

[00580](migrations/20261226000580_driver_availability.sql) is applied on Sozo-Dev through the SQL editor. Reconcile the CLI migration history before pushing. Only approved drivers with an active Driver login can call `driver_availability`. The server identifies the caller and accepts `status`, `online`, `offline` or `heartbeat`. Only the login that went online can renew availability. An offline or expired session needs a new swipe.

The Android Driver service renews every 20 seconds, including while minimized or with the screen off. Clients without the service renew only in the foreground. A driver goes offline 75 seconds after the last successful renewal. The authorized Admin directory reads the computed `online` flag for driver rows. Account restrictions, lost approval and login revocation take effect on the next read. No coordinates are stored.

## 00570 · Verification fields

[00570](migrations/20261226000570_verification_fields.sql) is applied on Sozo-Dev. New Admin reviews use 17 fields. The approval validator accepts existing revisions with licence categories, manufacturer, model and fuel type as well as new revisions without them. The vehicle table allows manufacturer and model to be empty. Existing records are unchanged.

## 00560 · Driver account documents

[00560](migrations/20261226000560_driver_account_documents.sql) is applied on Sozo-Dev. Account → Documents calls `driver_account_documents()` for the current driver's saved drafts and submission history, including released feedback. Passing `file_version` loads one of that driver's files for preview. Both calls reuse the Driver session checks. The upload checklist and review decisions remain unchanged.

## 00550 · Per-file corrections

[00550](migrations/20261226000550_review_files.sql) is applied on Sozo-Dev. The public review endpoint keeps its permission and extraction checks. The private table stores reasons by submission, reviewer, rule and side. Opening a submitted version precedes check or flag. Clear removes a mark. The final correction compares the complete saved list, validates all submitted decisions, and creates one inbox notice. Driver list returns fixes and frozen rule IDs. Unchanged rules lock all unrequested sides. New versions are required on each requested side. Older single corrections retain their existing behaviour.

The hosted migration log ended at 00470 before 00550. Verified the file checks, extraction table and 00540 checklist in the live database. Do not reapply the intervening scripts. Audit each version before repairing history. New projects apply migrations in order.


## 00540 · Verification checklist

[00540](migrations/20261226000540_verification_checklist.sql) is live on Sozo-Dev. A07 adds `include_documents: true` to the existing driver listing. Submitted metadata comes from the latest frozen attempt. Current enabled rules and side availability appear for unsubmitted or correction rows only when the reviewer also holds `drivers.view`. The list returns no draft bytes, versions, MIME types or paths. Universal search omits the checklist. Reasons remain in the existing decision message, subject to the 180-character limit. No new roles or uploads are needed.

## 00530 · A07 driver listing

[00530](migrations/20261226000530_verification_drivers.sql) is live on Sozo-Dev. Verification and universal search request `admin_driver_review` with operation `list` and `include_drivers: true`. Existing dashboard and review gates apply. Only viewers with `drivers.view` can see drivers without a submission. The server joins the Driver directory to the latest attempt and omits internal profile IDs and draft files. Search, status and date conditions apply before counting and paging. Activity uses submission time or profile creation for profiles without a submission. Older clients still receive submitted applications only. No grants or records change.

## 00510 · Manual extraction

Applied after 00500 through the Sozo-Dev SQL editor. The private schema adds document_extractions, driver_profiles, vehicles, vehicle_insurance and vehicle_permits. Direct access is revoked. The existing review function is private behind the updated public admin_driver_review function. The same dashboard.view and applications.review permissions apply.

The import operation saves only confirmed structured fields against a pending submission with an expected revision. Each save adds a revision with reviewer and timestamp. The owner confirmation is required on name differences. The server validates required fields, normalized licence and vehicle identifiers, matching RC and insurance registration, integer capacities and document validity using the India calendar date. Birth date, categories and fuel type may be unknown. Expiry dates include their last day. The configured Permit rule retains its original disabled default.

An approval checks revision, reviewer, files and verified engine capacity, then publishes the private records in the same transaction as the decision and inbox notice. A conflicting identifier rolls back the transaction. The current schema allows one approved vehicle per driver. The driver_verified_details function checks the Firebase-backed Driver session, then returns only the caller’s approved licence, vehicle and expiry fields. It never returns another owner’s details or unapproved extractions. Existing approvals are not backfilled. Make changes through a forward migration. Do not restore the old public approval function without an equivalent check.


Migration 00500 is applied on Sozo-Dev. The public driver_documents wrapper serializes changes by profile, validates the session, compares the reviewed rules and attempt with server state and freezes file versions at submission. Only pending applications can receive decisions. Corrections return the driver to draft with a named replacement. Unchanged unrelated rules stay locked. Every attempt has its own id, timestamps, outcome and reviewer. Submitted versions persist in private submitted_files even when the draft file is replaced.

The admin_driver_review function requires dashboard.view and applications.review, granted initially to the Administrator role. List returns at most 50 latest submissions per page. Detail returns version metadata and history. File returns only the requested submitted version. Check requires a prior open by the same reviewer. Approval requires all checks and any applicable conditional evidence. Decision writes the resulting driver status and Driver inbox notice in one transaction. No push service or external AI processing is invoked. Use a forward migration for changes and preserve historical evidence.

Migration 00490 adds `sozo_private.driver_files` and `public.driver_documents`. RLS and revoked direct grants protect the table. The function accepts Firebase-backed requests through the project’s existing API roles, checks the verified identity, active Driver login, restrictions and application status, and derives ownership from the session. List returns enabled rule metadata and the owner's slot versions. Read returns only the selected file. Save and remove compare rule revision and file version before changing that slot. Disabling a rule hides it and retains existing files.

The current implementation stores binary data in private Postgres rows, up to 4 MiB per file. The API uses base64 in transit. No public URLs are issued. Admin file access is limited to the review function in 00500. Format and signature checks are limited. Before production, review malware scanning, quotas, retention, backups and the costs of moving large collections to private object storage. Use synthetic fixtures until then.

Migration 00480 stores only configuration in `sozo_private.driver_document_rules`. RLS is enabled with no direct browser access. The authenticated `admin_document_rules` function checks both dashboard and document management permissions. Omit change to list, send a null ID and revision zero to create, or the current ID and revision to update. Changes are recorded in the private Admin audit log. Revert a setting through Edit or disable the rule. Retain records and history. No storage bucket, identity file or mobile permission is included.

## Current mobile access

[Migration 20261226000200](migrations/20261226000200_mobile_logins.sql) was applied on Sozo-Dev in a transaction that also recorded the version. The previous public mobile_session function moved to sozo_private. Deploy the updated mobile client with this change. Older builds cannot use the previous lookup.

The mobile_access function accepts an app label, an optional confirmed name and an optional sign-in time to revoke. It validates the Firebase claims through the private helper. The private mobile_logins table has RLS and no direct client privileges. Only sessions belonging to the verified Firebase UID are returned or revoked. The app label is descriptive and never grants permissions. Sessions are grouped by signed Firebase auth_time in seconds, so simultaneous sign-ins for one UID in the same second share a record. The list describes observed Sozo sign-ins, not hardware identifiers. Offline sign-out and abandoned installs may leave stale entries. Revocation denies that login on the next Sozo check. It does not revoke the Google account or every Firebase refresh token. Future protected operations must also enforce restrictions and revocation.

[Migration 20261226000100](migrations/20261226000100_mobile_session.sql) is deployed to Sozo-Dev. The dashboard transaction recorded its version after checking both previous versions. Firebase third-party authentication is enabled for sozo-dev-a6125.

- sozo_private.profiles uses the Firebase UID as its text primary key and stores the confirmed name and restriction flag. The optional driver_applications row references that key and holds the review state. Both tables have RLS enabled with direct client access revoked.
- The private mobile_session helper derives the UID only from the validated token. It checks issuer, audience, verified email and Google provider. Firebase tokens without a PostgreSQL role run as anon. Only the public mobile_access wrapper accepts both anon and authenticated callers and it rejects missing or invalid identities. No service key, custom role assignment or dashboard token is needed on mobile.
- The optional confirmed_name creates a missing profile once. Repeat calls cannot change an existing profile, restriction or approval. The function returns only the current status. New protected operations must enforce their own permissions server-side.
- Run npm run test:database for isolated identity, restriction and driver state checks. Run npm run check:backend to confirm unauthenticated requests are denied.

## Historical reset

 [Migration 20261225000200](migrations/20261225000200_retire_empty_identity.sql) retired the empty schema through the dashboard and recorded its version in the same transaction. The dashboard showed zero Auth users and zero rows in all four tables before cleanup. No backup was taken. The project name, URL, keys and managed tables remain unchanged. Keep the two historical migrations in order. The first migration is [20261225000100](migrations/20261225000100_identity_access.sql). The local CLI targets this project directly over verified TLS. No dashboard token or linked production project is needed.

## Historical access model · retired

| Resource | Access |
| --- | --- |
| public.profiles | Auth signup creates one profile with a blank name. Existing identities are backfilled. Signed-in users read their own profile and edit only their display name. Restricted users retain self-read for S10. |
| public.role_memberships | Read only your active grants. Customers are the baseline. A completed, unrestricted profile can start driver onboarding. This does not approve a driver or vehicle. |
| sozo_private.staff_invitations | Only trusted operators can issue invitations. Verified matching email, completed profile, active account, unexpired unused invitation and MFA level aal2 are required. The invitation supplies reviewer or admin. No mail is sent by the migration. |
| sozo_private.audit_events | Server-side change trail with IDs, operation and role. Client reads and writes are blocked. No raw names, credentials or email copies. |

Staff grants are hidden below aal2. Revoke a membership to remove accepted access. Revoking an unused invitation blocks acceptance. A restricted account has no usable roles. A staff grant alone does not expose other profiles. The dashboard team and app staff are separate. Add narrowly scoped operations and fresh verification for sensitive staff actions in later migrations.

## Migration workflow

Use Node 22 and the locked CLI via npm ci. Keep ordered SQL in backend/migrations. The [runner](migrate.cjs) stages copies in a temporary supabase/migrations directory for each command. This avoids a second versioned history. Use one deployer at a time.

1. Run npm run test:database. Local PostgreSQL tests simulate Auth functions and run from empty and seeded databases. Review SQL and grants before deployment.
2. For hosted commands, provide PGPASSWORD privately in the deployment session and set PGSSLROOTCERT to the path of the official [Supabase database certificate](https://supabase.com/docs/guides/platform/ssl-enforcement). Never use EXPO_PUBLIC variables for these. Clear credentials after use.
3. Run npm run db:list and npm run db:plan. Stop if the project or pending files differ from the expected change. Only run npm run db:apply for an approved batch. It confirms automatically and skips Vault and seed data.
4. Repeat list and plan, then run npm run db:verify. This runs [login checks](tests/logins.sql) inside a transaction rolled back on success or failure. Never run this SQL directly without a rollback wrapper. Use only the designated development database.
5. Run npm run check:backend to verify public API access boundaries, then npm run check with all three servers. Keep [client types](../packages/types/database.ts), API helpers and checks aligned with future migrations. The old helpers and types in backend/history are reference examples only.

## Recovery

Keep existing history intact. The retirement migration rejects populated databases and must never be used to clear live data. The [old role tests](tests/identity.sql) run only against the historical schema in isolated tests.

## Verification before retirement

On Sozo-Dev, the initial dry run listed only identity_access. The hosted rollback rehearsal passed, followed by application and a second successful rollback suite. Four tables had RLS enabled. Auth users, profiles and audit events were empty after testing. CLI history matched the local version with no pending migration. The authenticated tests simulate database roles and JWT claims. They do not substitute for Google OAuth, real MFA enrollment, or session tests.

## Admin dashboard login

S08 uses hosted Supabase email and password. A confirmed Admin with a valid session and the `dashboard.view` permission can open the A01 account dashboard and sign out. There is no public signup, Google popup or second step. One Sozo-Dev Admin account is active. Chrome verified login, A01 after refresh, sign-out and S08 after refresh. The unshipped Firebase draft 00300 was retired. Migrations 00400 and 00410 are deployed on Sozo-Dev. Future private data must be protected with server-side authorization.

After approval, trusted operators would issue a normalized Google email invitation with an expiry and reviewer or admin role. No mail is sent. A fresh verified Google session with the expected [Firebase second factor claim](https://firebase.google.com/docs/reference/admin/node/firebase-admin.auth.decodedidtoken) must accept before expiry. The first acceptance binds the UID. The invitation expiry governs first use only. Set revoked_at to withdraw access before reissuing. The session window is eight hours. Recheck the private helper and required role inside each future protected operation. No dashboard data is granted by this lookup.

## S15 profile editing · deployed

[20261226000250](migrations/20261226000250_edit_profile.sql) was deployed alone to Sozo-Dev through the SQL editor. The transaction checked the previous version, applied the schema and function changes, recorded migration history and requested a PostgREST reload. The committed result returned 20261226000250 edit_profile. Staff migration 00300 remains local. No profile write was tested.

The wrapper returns name, contact and revision only to the active account. The write uses the verified identity, locks its profile, requires an existing active login and compares the revision. Both roles share these fields. An empty contact clears the number. Treat this number as unverified and never use it for recovery or authorization. Do not log profile payloads. Google identity, driver approval and account restrictions remain separate.

## S15 private profile photo · deployed

[20261226000260](migrations/20261226000260_profile_photo.sql) was applied alone to Sozo-Dev after checking 00250. The committed result returned 20261226000260 profile_photo. my_profile_photo returns only the current verified account's thumbnail with an active Sozo login. edit_mobile_profile_photo uses the S15 edit guard and transaction for both changes. No public image URL. The app re-encodes a square 320 px JPEG. The database limits it to 96 KiB and checks JPEG markers. Never log image data. Keep full documents out of this field.

## S08 · Dedicated Admin membership

[Migration 20261226000400](migrations/20261226000400_admin_users.sql) creates `sozo_private.admin_users`. Each row references the existing Supabase Auth UUID. Membership is active while `revoked_at` is null. Email and password hashes stay in Auth. Only trusted database operators manage rows. The migration imports confirmed accounts carrying the old server-managed flag once. Never use that flag to grant or revoke access after migration.

Call `public.is_sozo_admin()` with the signed-in user's token. It checks the caller's session, confirmed account, ban status and active membership. Enforce this check on future protected operations as well as dashboard entry.

### Moving servers

A migration recreates structure. To keep existing logins, restore Supabase Auth and the private schema together, preserving user IDs and revoked rows. Restore migration history and check the latest version before applying any outstanding migrations. Avoid replaying the initial import over restored data. For a new installation with empty Auth, create a confirmed user and have a trusted operator grant membership by UUID. Configure the new endpoint, publishable key and auth settings. The current app URL checks and deployment helper target managed Supabase and need adapting for a custom Hostinger domain. Verify access, logout and denial before changing traffic.

## A33 · Roles and permissions

[Migration 20261226000410](migrations/20261226000410_admin_roles.sql) adds four private tables alongside admin_users. Define roles in admin_roles and capabilities in admin_permissions. Link users to roles in admin_user_roles and roles to capabilities in admin_role_permissions. The initial admin role includes dashboard.view and roles.manage. Other users receive nothing by default.

Check `public.has_admin_permission('dashboard.view')` for A01. The membership check alone does not establish permission. Restrict writes to trusted operators until A33 management APIs enforce roles.manage, preserve the final active administrator and record changes for A34. Client accounts cannot edit these tables directly. No role editor is included in these migrations.

## A01 and A33 · Live account directory

[00420](migrations/20261226000420_admin_directory.sql) is deployed to Sozo-Dev. admin_directory checks dashboard.view and the requested page permission on every read. The initial Administrator role has customers.view, drivers.view, admins.view, dashboard.view and roles.manage. Each overview total requires its own permission. A33 uses roles.manage to show the role matrix. Changes use separate protected operations from 00430.

The private directory_profiles view groups recorded mobile logins by profile and app, including previous sessions. A driver application also establishes driver membership. Dual-app users count once in each app. A profile without an app login or driver application cannot be classified. Only the last four contact digits are returned. Profile creation is shared across apps. The app refreshes when navigating or searching and on manual Refresh. The legacy API returns 15 records per batch. The Admin UI displays 50 per page.

## A33 · Dashboard access changes

Deployed on Sozo-Dev. For another environment apply [00430](migrations/20261226000430_admin_management.sql) after 00420, then publish [create-dashboard-user](functions/create-dashboard-user/index.ts) to the same Supabase project. Use Supabase Auth for passwords. Keep service credentials inside the hosted function. The function calls the Auth Admin API only after checking the caller identity and current access. It creates a confirmed login without sending email. The Auth insert trigger uses server-managed metadata to assign roles and record provisioning atomically. Include that trigger in a future self-hosted restore.

The built-in Administrator role can assign accounts and requires dashboard.view, admins.view and roles.manage. Custom role managers can maintain custom roles within their permission set. Every role requires dashboard.view. Existing assignments must be removed before deleting a custom role. Suspend dashboard membership to block future reads and writes. Session tokens may still exist. User deletion and password changes are outside A33.

The database serializes writes, compares the previous grant set for stale edits and records changes in sozo_private.admin_access_log. Protected operations must check the applicable permission each time. The separate A34 history viewer remains pending. Rotate the original weak development credential before adding users.

## Directory date filters

[Migration 00440](migrations/20261226000440_directory_dates.sql) adds admin_directory_page. Deployed on Sozo-Dev. The query checks dashboard and section access before filtering and counting. Use local midnight as the inclusive start and the following local midnight as the exclusive end. Null bounds mean All dates. A33 filters current role columns by recorded creation and edit events. It does not reconstruct historical grants. Undated roles are available under All dates. Members filters access grant dates.

While the new function is missing, existing approved directory batches are filtered in the client. This can be slower on large data sets. No fallback runs for denied database access. The older API has no role change dates.

## A33 · Main Admin protection

[00450](migrations/20261226000450_main_admin.sql) is deployed on Sozo-Dev. It identifies the original confirmed Administrator from the initial server-managed grant exactly once. The migration rejects ambiguous existing installations. In an empty installation the trusted bootstrap operator must mark the first Administrator is_main. The unique index permits one protected membership. The private table rejects a revoked timestamp for that user. Only the guarded public management function is callable by authenticated clients.

Disabling another dashboard membership sets revoked_at and keeps credentials and assigned roles. Protected calls reject that session immediately. Restoring access permits valid sessions again. This is a dashboard access control, separate from banning a Supabase Auth identity or disabling a mobile profile.

### A33 · Latest role changes

[00520](migrations/20261226000520_admin_role_order.sql) is live on Sozo-Dev. It preserves the directory access checks. `admin_directory` returns the most recent role creation or edit as `changed_at`. `admin_directory_page` orders comparisons by the newest change in the selected period before selecting 50 roles. Role label and key break ties. Undated entries come last under All dates. Admin date filters use local month boundaries by default. No account, role assignment or permission records change.

## A01 and A33 · Access switches

[00460](migrations/20261226000460_access_switches.sql) is deployed on Sozo-Dev after 00440 and 00450. The set_directory_access function requires an authorized Administrator with dashboard, section and role management permissions. It rejects stale changes and protects the main Admin and the caller. Dashboard changes preserve assigned roles. Customer and Driver restrictions apply independently to the selected app. They leave Google and Firebase accounts unchanged. A global profile restriction still takes precedence. See [access tests](tests/access_switches.sql).

### 00470 · Mobile account data

The mobile_center function checks the Firebase identity and current, unrevoked Sozo login for the selected app. Four private tables hold settings, notifications, cases and notes. Case creation and status changes add inbox events. The inbox and case list each return up to 100 recent records. Detail reads omit attachment bytes. Photo retrieval checks ownership separately. Notes are limited to 500 characters and optional compressed JPEGs to 384 KiB. Deletion requests are cases, with at most one open per identity. The function grants no staff administration and does not send push notifications. See tests/mobile_center.sql for rollback-only checks.
