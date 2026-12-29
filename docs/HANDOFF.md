# Step 6 · Identity and access

Use the Sozo repository root for all app and gallery work. See [setup](SETUP.md). The older sibling Sozo-App folder is a retained copy and does not sync. One lockfile covers both projects. App IDs are provisional.

Mubashir works across all areas on `dev/mubashir`. The Sozoe account owns the organization. Mubashir’s personal Supabase Developer invitation is pending acceptance. No additional team members have been invited. The free Sozo-Dev project in Mumbai is provisioned. All three local configurations passed the read-only Supabase Auth API check. The [second migration](../backend/README.md) retired all four empty app tables and associated functions. All three Auth settings checks passed and the retired endpoints returned 404. Use [Firebase Authentication](SETUP.md#firebase-authentication) for Google sign-in on all three apps. Supabase remains the database. Customer and Driver Android sign-in is verified. See the current session checks below. Live bookings are pending. Browser checks passed on C01, D11 and A01. See the S02 results below for native coverage.

- Development preview C01 has local pickup, drop-off, recent route, Now/Later and two booking previews. No scheduled date, persistence, real search or submission.
- Development preview D11 shows a sample truck and map with a local availability toggle. No live GPS, dispatch or earnings.
- A01 Admin has a responsive web queue, search, sorting, trip dialogs, overdue reviews and exceptions. The map is static. Secondary navigation includes placeholders.
- packages/ui owns components and artwork. packages/types holds roles, trips and vehicles. packages/api holds fictional records.

## Repository maintenance

Use the [documentation index](README.md) for the new locations of planning, prototype and research files. Run `node --test tests/docs.test.cjs` after moving documents. This checks local file targets without starting the application servers. Historical design comparisons and the local research log are retained.

## Verification

Migration 20261225000100 passed isolated and hosted SQL tests. All three configurations passed the public Auth and anonymous denial tests. The first development deployment was applied directly from dev/mubashir before independent review or merge. No application admin was created.

Chrome covered both customer previews, availability, search, empty results, dialog dismissal and exceptions. Admin widths tested at 320, 390, 768, 1024 and 1440 pixels. Expo Go 58.0.7 on Sozo_Android opened C01 pickup and switched D11 online. Keep Expo initialization before router imports in mobile index.ts to prevent the native EventEmitter startup error.

## P01.3 · Code quality

Use one Sozo-Dev environment. [Shared checks](SETUP.md#code-quality) now run from the root and are configured in GitHub Actions. The initial run detected seven files needing formatting. Applying Prettier corrected them. ESLint permits static PNG imports for Metro and recognizes the browser globals used by the Chrome test. A temporary clean installation passed lint, formatting and TypeScript. A fresh GitHub checkout on another laptop remains part of P01.6.

## P01.4 · Shared request handling

All three clients export [requests](SETUP.md#shared-requests). The 14 focused tests passed locally. The GitHub workflow includes them. Screen previews still use fictional data. P01.5 should display these safe messages and preserve drafts on retry. P02 must test real expired sessions and S11 recovery. Booking and payment modules need server-side duplicate protection.

## P01.5 · Shared components

Use the [original gallery](../gallery/index.html) as the sole visual reference. The separate preview and its test were removed. Keep [shared components](DESIGN.md#shared-components) and test them in each app screen, including keyboard, screen reader, text scaling and reduced motion checks.

## P01.6 verification

- A temporary copy of the current Git-visible files, including uncommitted work and excluding local credentials, passed npm ci, npm ls, gallery build, ESLint, Prettier, TypeScript and 18 tests. Chrome used the existing local servers. C01, D11 and A01 loaded without page errors or page-width overflow at 320, 390, 768, 1024 and 1440 px.
- Both Expo Android configs matched Sozo-Dev and contained Android and web OAuth clients. All three Supabase checks reached Auth and confirmed the retired endpoints were absent. The full hosted table count was last checked during cleanup. No new privileged database inspection was performed.
- The targeted credential scan found no matches in the current project files or main snapshot. Local environment and Android config files are ignored. No project cleanup was needed.
- Remote main and dev/mubashir both pointed to fb0d6d5. Later work remains local. Verify GitHub Actions and a second-laptop checkout after review and push. Real Google sessions, push and device checks remain pending.

## P02 · S01 Welcome · 26 December 2026

Customer and Driver start at [Welcome](../packages/ui/welcome.tsx). Get started opens S02. C01 and D11 remain [development previews](SETUP.md). Admin still starts at A01. The original gallery and database are unchanged.

Both roles passed cold opening through Expo Go, repeated taps, Android Back and resuming from recent apps on Sozo_Android. The Expo Go launcher opens its own project list. Use the direct development URLs in setup. All 19 local tests passed, including [Chrome navigation checks](../tests/screens.test.cjs). See the [roadmap](ROADMAP.md) for remaining installed-build and session cases.

## P02 · S02 Google sign-in · 26 December 2026

[Shared session handling](../packages/api/signIn.ts) uses Firebase Authentication. [Web](../packages/api/google.ts) opens a Google popup. [Android](../packages/api/google.native.ts) requests a Google ID token for the Web OAuth client and exchanges it with Firebase. Sessions use the SDK’s browser storage or Android AsyncStorage. The shared [account profile](../packages/api/profile.ts) reads Firebase and Google provider data for photo, initials, name and email. No Supabase role, profile or booking access is granted.

Both read-only Firebase project checks returned 200 and authorized localhost. Both web clients reached accounts.google.com, handled repeated clicks and recovered after closing Google. Expo Go on Sozo_Android displayed S02 for each role. Google account selection needs the native build or web. See the [setup](SETUP.md#firebase-authentication) and [test matrix](ROADMAP.md). Keep the legal text as labels until approved links exist.

Both Android debug builds installed successfully on Sozo_Android. Both APK signing certificates match Firebase. Both opened Google’s real account prompt. Back returned Driver to idle S02. On Windows use the SDK 58 pinned versions, the short CMake paths in scripts/android-paths.gradle and Gradle 9.4.1. This laptop has a verified copy under %TEMP%/sozo-pinned/gradle-9.4.1. Wait for Metro and use the app-specific debug host 127.0.0.1 on ports 8091 and 8092. The launcher now includes the fresh-install host fix tested manually.

Both Android apps signed in with the same authorized Google account. Driver initially required a separate sign-in. Each app reopened at S01 after a cold restart. Get started led to S02 with the saved photo, name and email. Customer also retained its session after a JavaScript reload. Driver sign-out left Customer signed in through a cold restart. Driver then signed in again. The reverse check also passed. After Customer signed out and both apps cold restarted, Customer offered Google sign-in and Driver still showed the saved profile. Choosing the same account restored Customer’s photo, name and email. Both sessions are active with Customer S02 visible. This verifies local session separation only. Database permissions still need their own tests.

Gboard stylus writing is off on Sozo_Android. The on-screen keys entered text in a temporary shared Field in each app. Both test fields were removed. See [keyboard setup](SETUP.md#android-emulator-keyboard) and [roadmap cases S02-05 through S02-11](ROADMAP.md).

## P02 · S03 Account selection

Use Sozo_Android for Customer and Driver and reserve browser tests for Admin. Run `npm run check:mobile`. Existing web-only results are historical.

Switch account opens Google’s real chooser from the signed-in sheet. The [selection helper](../packages/api/accountSelection.ts) clears the provider’s cached choice while keeping Firebase signed in until replacement succeeds. Fixed a Driver live-refresh module error by bundling the guarded Google import with the native app. Both apps passed repeated taps, Back and same-account selection on the emulator. Both remain signed in. No second account was added.

## P02 · S04 Sign-in return

[Shared authentication flow](../packages/api/authFlow.ts) keeps one request active across screen remounts. Android enters S04 after account selection. The Firebase exchange begins immediately. Slow responses get a message at 12 seconds. Retry opens the chooser again. No Google credential is cached in the flow. Back dismisses a failure without signing out.

Both Android apps returned from Google to the verified account. Temporary simulated network failures exercised help, retry and slow recovery. Driver recovered after closing the app with the chooser open and separately during S04. All 28 non-browser tests passed. Both apps remain signed in, with Driver visible. See [S04 evidence](ROADMAP.md). No database changes.

## S05 · Confirm profile

Customer and Driver use [ProfileEntry](../packages/ui/ProfileEntry.tsx). Continue writes the display name through Firebase Auth before remembering the confirmed name locally by UID. Back allows another account or a return to the form. The confirmation is specific to the app installation and grants no permissions.

Both apps saved the original account name and skipped S05 on cold restart. Customer is visible. All 31 mobile checks passed. Network failure and account change during save were covered in automated tests. The original gallery is unchanged.

## S02–S03 · Account row

Both apps use the gallery chevron beside the signed-in identity. The row and Switch account share the same guarded Google action. Android Back cancels selection.

## Mobile session routing

Firebase third-party auth and [mobile_access](../backend/README.md#current-mobile-access) are live on Sozo-Dev. Both apps share one private profile per UID. Recheck on launch, after authentication and on foreground. The signed-in sheet is accessible from Account. The [route mapping](../packages/api/destination.ts) rejects unknown responses. Neither approval nor restriction is editable from mobile.

- Android cold starts passed on C01 and D01 using one authorized account. Customer Account and Back passed. Driver sign-out and Google login returned to D01. A temporary simulated lookup failure blocked Driver and Retry reached the live database. The simulation was removed before the final cold starts. Both apps remain signed in with Customer visible.
- All 33 mobile suite tests passed. Hosted checks denied anonymous access for all three configurations. D08, D09, D11 and S10 mapping and database isolation used automated fixtures. No real approval changes or second live identity were used.
- Booking, D02 onward, document correction, approval actions and live availability are still pending. D01 Continue opens offline Work. Live availability is disabled. Signed-in views omit sample recent trips, truck and earnings. Development previews remain separate.

## S06 · Account Help

The shared [Account Help screen](../packages/ui/AccountHelp.tsx) replaces S04 inline help in Customer and Driver. The Android [preview links](SETUP.md#s06-account-help) open it directly. Both rows show guidance without collecting account information. Try another account uses the existing guarded native Google flow. No database or gallery changes.

Driver passed simulated failure → S04 → S06 → Back, then native selection and return to D01. Customer passed recovery guidance, guest help, Back and chooser cancellation with the existing session restored to C01. Customer S06 was left visible on the emulator. Both apps showed one chooser on rapid retry. The temporary failure was removed. The mobile suite passed 35 tests. No external browser tests were run.

## S07 · Google recovery

[GoogleRecovery](../packages/ui/GoogleRecovery.tsx) opens from S06 in Customer and Driver. The gallery panel launches Google without appending account data. Android resolved the handler. External pages and actual recovery were not tested. Both app screens passed emulator checks. Customer hardware Back and Driver header Back returned to S06. Driver Get help opened guest guidance. An old sign-in failure appeared on Customer return. Both apps now dismiss stale failures when leaving help. Retests reached C01 and D01 with existing sessions. Customer S07 was left visible. No database or original gallery changes.

## Current mobile authentication changes

Supabase confirmed the live [mobile login migration](../backend/migrations/20261226000200_mobile_logins.sql). The original public lookup is now private. Customer and Driver share [MobileSignIn](../apps/MobileSignIn.tsx) and [SecurityPage](../packages/ui/SecurityPage.tsx). S10 handles restrictions, S11 expiry, S19 lists Sozo logins with confirmed revocation and S20 confirms current sign-out. D01 Continue skips document entry for offline exploration only. Admin and billing are unchanged.

Local database fixtures passed before the request to skip further testing. No subsequent app build, type check, emulator run or live endpoint test was performed. Earlier pass counts refer to prior versions. Keep the open checks in [the tracker](TRACKER.md). Sign-ins in the same second can share one record. Offline sign-out may leave a stale server entry. Session revocation applies at the next Sozo access check.

## Latest small tasks · S08–S11, S14 and S16

- S08 uses hosted Supabase email and password. A confirmed Admin with a valid session and the `dashboard.view` permission can open the A01 account dashboard and sign out. There is no public signup, Google popup or second step. One Sozo-Dev Admin account is active. Chrome verified login, A01 after refresh, sign-out and S08 after refresh.
- [Mobile Account and Settings](../packages/ui/MobileAccount.tsx) connect both roles to Google account management, Security and Sign out. Tap the profile to switch identity. Full profile editing, notification inbox, privacy controls, approved legal copy, driver document management and live support are outstanding.
- No tests or live preview were requested in this follow-up. The latest app changes are unverified. Older results apply to earlier revisions.

## S08–S11 and S14–S18 · local changes awaiting verification

- [S15 Edit profile](../packages/ui/EditProfile.tsx) is wired from S14 in both apps. [00250](../backend/migrations/20261226000250_edit_profile.sql) deployed alone to Sozo-Dev. The committed receipt returned 20261226000250 edit_profile. The profile is shared across apps, separate from Google identity. The editor offers to load a newer revision without silently replacing a draft.
- The old Firebase staff migration has been withdrawn from the migration folder.
- Both apps use Account → Settings → Notifications or Location and privacy. [S17 and S18](../packages/ui/Preferences.tsx) use device settings on demand. S17 saves per Firebase UID and role on this install. Back discards pending edits. S18 reads Android permission state only. No GPS collection, deletion request, permission prompt or push delivery. The Account inbox is a separate pending screen.
- Driver and Customer S15 opened on Android after clearing stale Metro caches. Customer S17 previewed. Label taps and native switches share one update path. Save is enabled only for changed preferences. No profile values or saved preferences changed. Keep the current screen visible in the Android emulator during mobile work. No test suite run. Before release check both roles, account switching, storage failures, Back, settings return, revoked sessions and restricted access. Prior test results predate these changes.

## S15 photos, S18 permission and shared mobile motion

- Sozo-Dev returned 20261226000260 profile_photo after a guarded transaction on top of 00250. Staff access 00300 remains local. Account loads the current user's thumbnail on entry and profile revision changes. The existing Google image is the fallback. S15 offers a square preview before Save changes. No real image was selected or uploaded during development.
- The Android builds now require the Expo picker and image manipulator. Firebase authentication is unchanged. React receives only the RPC interface to avoid development tools inspecting the Supabase auth proxy.
- The mobile bell now has the same 20 point edge inset as the logo. Customer and Driver S14 and S15 previewed on Android. Both x86_64 builds installed. Customer stopped responding during development reload while Driver installed. Customer recovered on clean launch. Its S15 photo tap opened the empty Android picker and Cancel returned to the existing image. Restarting Metro after installing native modules resolved an unavailable picker in Driver. Change photo opened Android Photos and Cancel returned to S15. No upload performed. S18 offers an explicit approximate location request. No camera, microphone or background location added. No permissions were granted during preview.
- Before release check an authorized photo selection, offline retry, cross-role refresh, concurrent saves, denied access, latency, reduced motion and iOS. No automated tests in this pass. Keep live previews on the active Android screen.

## Next

[Sozo-Dev Spark](SETUP.md#firebase-authentication) remains on the free plan. Keep the existing registrations and web push certificate. Both Android packages match the laptop’s debug fingerprint. Staff authorization and push delivery are separate.

1. Verify non-admin denial and expired sessions before adding private operations.
2. Verify a different identity only when a second authorized test account is available. Verify role isolation and approval changes with dedicated test identities.
3. Check revoked sessions and S11 recovery. Test an installed build offline before closing S01.
4. Follow the [team workflow](../CONTRIBUTING.md). GitHub indicates branch protection cannot be enforced on this private repository under its current plan. Require one independent review and passing checks manually. Verify a fresh checkout on another laptop. Real-device GPS, push, performance, iOS and release builds remain untested.

Update this handoff and the tracker with the last tested screen, evidence, blockers and next screen after each change.
Navbar update · C01 ↔ S14 returned directly without the login flash on Android. Shared gallery tab layout and animation added. Orders initially showed the old sheet. Recheck fallback tab routing and Driver after restarting Metro. No live order or driver data added.

## S08 · Admin dashboard

S08 uses hosted Supabase email and password. A confirmed Admin with a valid session and the `dashboard.view` permission can open the A01 account dashboard and sign out. There is no public signup, Google popup or second step. One Sozo-Dev Admin account is active. Chrome verified login, A01 after refresh, sign-out and S08 after refresh. The former preview query cannot bypass login. Each directory query checks dashboard and page permissions in Supabase. The hosted user was created with email auto-confirmation and the Admin flag was verified for that user only. The original flag was imported once and no longer controls dashboard access. Replace the development password before adding sensitive data.

## A33 · Hosted Admin permissions rollout

The two [Admin membership and role migrations](../backend/README.md#a33--roles-and-permissions) were committed on Sozo-Dev with one Admin and two permissions. The database suite covers active membership, revoked access, invalid sessions, missing roles and removed permissions. S08 checks dashboard.view via has_admin_permission. Chrome verified a restored session, logout and fresh login to A01 after the switch. Denial scenarios were tested in isolation only. A33 editing and A34 auditing are separate future tasks.

## A01 and A33 · Live directory

Migration 20261226000420 applied on Sozo-Dev. Chrome showed one customer, one driver, one administrator and one role at verification. These may overlap. Tested separate pages, a no-match search and five grants in the read-only role matrix. Database checks cover pagination, shared identity, omitted fields and permission denial. No live user records were edited. Remove the weak development password before inviting more users. Keep future Admin pages hidden until they can display authorized server data. Next work includes protected role changes, a last-admin safeguard and A34 auditing.

## A33 · Access editor

Sozo-Dev returned 20261226000430 admin_management in migration history. Deployed create-dashboard-user through the Supabase Edge Function editor. The live Chrome role editor loaded the hosted permission catalog. Signed-out calls to the directory, editor, write RPC and account creation endpoint were rejected. Live write verification remains pending. Chrome preview uses the existing dashboard tab. Roles & permissions supports New role and Edit role. Administrators supports New user, Manage, assignment, suspension and restoration. No test account or production data was created. Local SQL and function tests cover role changes, invalid grants, stale edits, self-lockout, disabled access, assignment and account validation. Full TypeScript check still reports the pre-existing compact reference in GoogleRecovery.tsx.

### A33 · Roles and permissions redesign

The role list opens one role at a time. Compare roles keeps the old side-by-side workflow. Members reads authorized administrator pages on demand and excludes revoked memberships. No database changes were needed. Chrome verified two roles, active and empty member lists, comparison, the selection count and cancelling an edit without changing access. Saved changes and narrow screens still need separate verification.

### A01 and A33 · Date ranges and paging

Today is the default in the browser's time zone. Customer and Driver use the shared profile creation date. Administrators and Members use dashboard access grant date. Overview totals remain all-time. Pages hold 50 records. In Compare roles each page holds 50 roles and shows all permissions for comparison.

Chrome verified Today, Last 7 days, Show all dates, Members and all-date comparison on Sozo-Dev through the legacy query. 00440 is now live on Sozo-Dev for server paging and role change dates. Local checks cover time zones, date validation, search, authorization and a 51-row range split across two pages.

### A33 · Main Admin safeguard

00450 is live. Chrome confirmed Main Admin · Protected on the original account. Administrators can disable other dashboard users, including other Administrators, using the switch in Actions. Restore keeps their existing roles. The UI rechecks access on focus and every 15 seconds in a visible tab. Tests in isolated transactions covered another Administrator attempting to disable or demote the original, blocked reads on an existing session and restored access. No live users changed.

### A01 and A33 · Directory access

00460 is live on Sozo-Dev. Chrome verified the last Actions column on Customers, Drivers and Administrators. Use Show all dates for older accounts. Customer and Driver confirmations were opened and cancelled. The main Admin switch was locked. Compare roles loaded Today without an Actions column. No live account was disabled. Isolated database tests cover disabling, restoring, app separation and access checks. Manage still edits staff roles.

### A01 and A33 · Dashboard layout and filtering

The button beside the page title hides or restores navigation. The top-right button enters or exits browser full screen. Chrome verified both controls and the Administrators filter with Disabled, Enabled and All access. No account access was changed. Search and dates run on the server. Enabled and Disabled count matches across all returned pages in the dashboard. For large directories move this filter into the database query to reduce requests.

### Admin feedback · Sign-in, A01 and A33

Dashboard, Customers, Drivers, Administrators and Roles & permissions share Feedback.tsx and feedback.css. Search, dates, access filters, pagination, Members and Compare roles use the loading panel for network reads. Local role search stays immediate. Save, create, delete and access confirmations show progress until the server responds. Success toasts dismiss after 4.5 seconds. Errors remain visible with the failed operation. A timed-out write may have succeeded. Refresh and check before repeating it.

Live Chrome verified refresh against Sozo-Dev. With the Admin server on localhost port 8093, run node --test tests/adminFeedback.test.cjs for isolated Chrome coverage. External account requests are intercepted. The test exercises login failure, login, refresh, filters, read retry, switch failures and successes, user creation, assignments, role changes, reduced motion and logout. No live account changes were made.
