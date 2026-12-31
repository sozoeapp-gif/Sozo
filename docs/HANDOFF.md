# Step 6 · Identity and access

## Current · Verification board and multiple corrections

00550 is live in Sozo-Dev. Admin A07–A11 shows up to five previews per row. The board replaces the table and review dialog. Choose a driver, check each file and use the actions below the cards. Enter details manually or import JSON in place. No additional migration, new access or mobile changes are required for this layout. Driver D04–D07 and D09 list reasons by side. See [the test steps](SETUP.md#verification-checklist-and-reasons). The log gap between 00470 and 00550 needs reconciliation before a CLI push.

Chrome verified both real historical submissions and the two-page PDF read-only. Isolated Chrome tests covered two reasons in one correction and decision checks. Android used temporary sample responses for D09, D04, D05 and the D07 resubmission block. Removed the fixture and restarted Driver. Transactional database tests covered replacement and resubmission. No new live decision, notification or upload was made. A full live multi-file return trip still needs a pending test driver.


### Using the board

Open [Verification](http://localhost:8093/?section=verification). The approved development application is read-only. **History (2)** shows the earlier licence correction and the later approval. Expand **Previous issue** for the old reason. Use a pending synthetic application to see the card actions. The isolated Chrome test includes a five-file layout and narrow widths. See [review controls](SETUP.md#verification-checklist-and-reasons).

## Driver Android and Admin Chrome checks · 31 December 2026

**Current state** · With the owner's approval, the existing Sozo-Dev driver completed two submissions with synthetic data. The first received a licence correction. The second was approved after five file checks and manual JSON validation. A07 showed Approved under Verified and excluded the driver from All unverified. View history retains the earlier correction. Driver reached D11 offline. This is a development test only. Do not treat the sample profile as a verified real identity. Keep the test files in Android Downloads and the ignored local folder `private/driver-test/SozoQA4884662/` including `sample-details.json`.

After approval, S12 showed both the correction and approval notifications. Both remain unread for inspection. Account → Vehicle and documents opened D02 with the sample licence details, then D03 showed the verified mini truck, 750 kg payload, 2999 CC and insurance expiry. The account name and contact details stayed separate from the synthetic licence identity.

Earlier checks before the first submission:

- **D01–D07** · Checked read-only personal and vehicle details, checklist refresh, both review entry points, the file picker, image and PDF saves, page navigation and reopening after restart. Cancelling replacement and removal preserved the image. D04 counts one complete document out of three. D07 blocks submission until the remaining requirements are met.
- **A07** · After each save, Refresh showed first one and then two of five files. Both licence sides show Saved in draft. RC front, RC back and insurance are missing. The driver appeared under Not submitted and All unverified and was excluded by Verified. Restored All statuses. No decision or notification was sent.
- **D11** · Continue opens offline Work. Go online showed the approval requirement. My routes, Find jobs, Listings, Jobs and Earnings still show placeholders. The map is an illustration.
- **S06–S07, S12, S14–S22** · Checked account help and recovery screens, empty inbox and refresh, profile keyboard and cancel, settings, notices, permission status, device refresh, both sign-out cancellation paths and an unsent issue draft. No settings, sessions or profile data were changed. S13 and S23 need populated isolated records.
- **A07–A11 isolated checks** · The Chrome suite passed approval, correction and rejection with simulated responses. The local folder above includes `A08-manual.png`, `A07-reason-form.png` and `A07-rejection.png` from those sample records. D10 rejection remains isolated because approval is final.

**Shared mobile fixes** · Signed-in S06 account access now stays within Help. Verified the header arrow and Android Back returned to S21 on Driver. S16 now explains required approximate Android location and optional notifications. Restart Driver with a fresh Metro cache if shared changes appear stale. The mobile checks and four targeted test suites passed (58 tests).

## New developer handoff

Share [First day on Sozo](NEW-DEVELOPER.md) and the pushed branch and commit. Before sending the project, check that the intended revision includes the app files, Driver PDF module, dependency lockfile and migrations through 00540. The database and the GitHub checkout are separate. Provide the public development configuration privately, register each developer's own Android debug fingerprints and issue individual staff logins when needed. No database setup is required on a new laptop.

## A07–A11 · File checklist and rejection reasons · 00540

Applied [00540](../backend/migrations/20261226000540_verification_checklist.sql) to Sozo-Dev. The initial empty draft showed 0 of 5 before the Android upload checks above. Isolated database tests covered partial uploads, file privacy, access and correction history. The Chrome test uses synthetic records for the review and rejection flows.

The Documents column expands in place. Driver names retain submitted IDs and attempt numbers. The review dialog separates file inspection from decisions. Reasons use the existing driver-visible message and history. See [testing instructions](SETUP.md#verification-checklist-and-reasons).

## A07 · Driver visibility · 00530

Applied [00530](../backend/migrations/20261226000530_verification_drivers.sql) on Sozo-Dev. Chrome showed the same real driver under Drivers and Verification after refresh. Before D07 the driver has no application ID or attempt and shows Not submitted and Awaiting submission. Review becomes available when the driver submits. Universal search uses the same listing.

Isolated tests covered directory access, date boundaries, 51 drivers across two pages, resubmission, approval and the absence of review actions before submission. No live decisions or role changes were made.

## A01, A07–A11 and A33 · Admin filters and controls · 00520

Sozo-Dev accepted [00520](../backend/migrations/20261226000520_admin_role_order.sql). The catalogue and Compare roles now sort by latest recorded creation or edit before paging. The catalogue keeps all roles available for editing. Undated roles remain discoverable in search and appear under All dates in comparisons. Document rules sort by last update in Admin. D04 still uses the configured checklist order.

Enabled and Disabled sit inside account, document and permission switches. Protected access and required permissions stay locked. Live Chrome showed the monthly Drivers and Documents lists, both switch states and a matching role for `import JSON`. The isolated Chrome suite exercised changes without saving to live accounts. Isolated database checks included 51 roles across two pages.

## A07–A10 and D02–D03 · Manual extraction · 00510

Applied migration 00510 to Sozo-Dev through the SQL editor. No new roles, secrets or AI services. [Manual extraction steps](SETUP.md#manual-extraction) cover the prompt, import, validation, approval and Driver views. New approvals require the latest verified details saved by the deciding reviewer. A corrected submission starts a new review. The licence number and registration must be unique among approved records. Permit remains disabled pending verification. Existing approvals were left unchanged.

Live Chrome confirmed access to the empty Verification queue and Copy prompt. Live Android confirmed the D01 → D02 → D03 → D04 flow, saved photo, contact number, email and pending state. Restarting the Driver Metro server with a clean cache resolved stale shared profile props. No live application, inbox or customer data was changed. Isolated Chrome covered import, manual comparison, validation, conditional CC thresholds, ownership confirmation, decision guard and all three outcomes. SQL tests covered protected reads, stale revisions, wrong reviewer, expired and mismatched records, correction, approval and publication.

Remaining verification needs disposable hosted identities and synthetic documents to test an entire hosted submission through to the approved D02 and D03. The live queue was empty. No external AI service received documents. Before real identity collection, agree on permitted processing, retention, scanning and device testing.

## D07–D10 and A07–A11 · Driver verification · 00500

Applied 00500 on Sozo-Dev through the SQL editor after isolated SQL checks. Driver setup → Review and Documents → Review application both open D07. No manual driver data entry. Pending locks uploads. A correction reopens the flagged requirement with a reason and requires a new version. A rejected application shows D10 and an approved driver routes to D11. Decisions create a private Driver inbox notice. Check status or reopen after a decision.

Admin → Verification uses the new applications.review permission with dashboard.view. The queue starts at This month and shows 50 drivers per page, newest activity first. Reviewers can inspect submitted versions and earlier attempts. Approval needs individual checks by the deciding reviewer. Corrections and rejection require reasons. Conditional evidence is evaluated against the submitted rules. Permit remains disabled pending policy verification.

Live Android verified D01 → D07, the three required rows, incomplete guard, licence front/back and return. Chrome verified Today and All dates on the signed-in live queue. Both were empty. No live submissions, decisions, messages or synthetic records were created. Isolated database tests cover submission, correction and resubmission, checks, historical versions, rejection, approval, CC limits, stale requests and permission revocation.

The isolated Chrome test passed history, image preview, opening a generated PDF in the viewer, individual checks, the 2,999/3,000 CC boundary, confirmation, correction, approval and rejection. The PDF frame loaded, but its printed contents were not visually inspected. All 60 non-browser tests, TypeScript and targeted lint passed. A second reviewer cannot reuse someone else’s checks. On an uncertain submission Driver reads back the status before a retry. A complete hosted round trip with a disposable identity remains unverified.

## D04–D06 · Driver files · 00490

Live on Sozo-Dev. D01 opens the checklist through Documents. Continue still opens the existing offline Work view. D04 shows current enabled Admin rules, D05 lets the driver select one file per configured side and D06 previews and saves the file. Saved previews support replacement and confirmed removal. Android PDF rendering is local. Rebuild Driver when the module changes.

On the Android 15 emulator the checklist contained three required documents and excluded disabled Permit. A truncated image was rejected. A synthetic PNG and two-page PDF filled the two empty licence slots. D01 and D04 showed one completed document after restart. Both saved previews reopened from Supabase. Removed only these synthetic uploads and their emulator test copies. The refreshed checklist returned to zero of three. No Admin rules or real files were changed.

Next, verify the full round trip with disposable hosted identities. Manual JSON import and D02–D03 are covered by 00510. iOS PDF rendering remains separate. Test physical devices and complete privacy, retention and file safety review before real identity collection.

## Admin Documents · 00480

Applied 20261226000480 through the Sozo-Dev SQL editor. The existing Administrator role now has documents.manage. Dashboard → Documents uses the authenticated admin_document_rules function. Licence and RC default to front and back, insurance to one file. Permit is disabled with a provisional inclusive 3,000 CC threshold. The setting is a draft business rule pending verification. No Aadhaar rule was added. No mobile changes or file storage in this step.

Chrome verified the live four-row list, search, conditional editor, duplicate rejection and direct URL reload. Isolated Chrome verified create, edit, disable, re-enable and feedback. Transactional database tests cover permissions, validation, audit-path writes and stale revisions. No test rule was left in Sozo-Dev. The default This month filter uses last update time. Choose All dates for older requirements. D04 reads all enabled rules regardless of the Admin date filter.

## Android permissions after S05

Customer and Driver share one permission screen. Grant permissions asks for missing approximate location first, then missing notification access on Android 13+ at signup. There is no skip action. Denied items stay visible, and blocked requests lead to system settings. Subsequent verified launches ask only for missing location. S17 and S18 remain the manual controls. No background permission, push delivery, GPS collection or live driver availability was added.

On Android 15, isolated signup previews in both apps verified the actual Android dialogs, opposite allow/deny combinations, remaining items and Driver’s blocked retry. The previews were removed. Restored the emulator’s original location grants and left notifications undecided. With existing sessions Customer reached C01 and Driver showed only location. No new account was created. Still verify fresh S05 completion end to end, physical devices and iOS. TypeScript, targeted lint, formatting and 55 non-browser tests passed. Three Chrome tests failed in the broader suite and are outside Android verification.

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

This month spans the first through the last calendar day in the browser's time zone. Each table shows the latest matching dates first. Customer and Driver use the shared profile creation date. Administrators and Members use dashboard access grant date. Overview totals remain all-time. Pages hold 50 records. In Compare roles each page holds 50 roles and shows all permissions for comparison.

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

Admin web cleanup · Removed the disabled verification screen, native status bar and deep-link scheme. Admin uses browser SVG with shared gallery paths and keeps its own sign-in artwork. The web export dropped from 5.55 MB to 1.99 MB. Mobile artwork stays in the shared package for Customer and Driver.

Admin · Customers, Drivers and Administrators share the updated access picker. Date presets also cover Members and Compare roles. Role and permission checkboxes retain their existing locks. The isolated Chrome feedback suite passed. No database changes.

Admin universal search · DashboardSearch.tsx starts on This month. All dates includes older records. Opening a result carries the selected period to the destination table. Customers and Drivers match names, Administrators match email and roles match labels or granted permission names, keys and descriptions. Verification searches the queue and Documents searches rule names. Suggestions never fetch uploaded files. Search waits 240 ms after typing and cancels stale queries. All shows up to four suggestions per category. A scoped account search shows up to 50, with a link to the paginated directory for more. Selecting a name opens matching rows, including duplicate names. Role selection opens permission details. Search values stay out of URLs and browser storage. Chrome verified the live Administrator suggestion.

Admin search polish · Refined the header shortcut, popup transition, category controls and responsive result cards. Verified the search flow with isolated Chrome responses. Preview captures use sample records.

## Shared mobile account work · S06–S07 and S12–S23

Migration 20261226000470_mobile_center was applied to Sozo-Dev and verified in hosted migration history. Signed-in Customer and Driver use the same shared screens. The bell opens S12, a notification opens S13, and case notifications open S23. Account → Help and support opens S21. New reports and follow-ups share S22. S17 reads the server first and uses existing per-account local settings only if no saved preferences exist. S18 creates a request after confirmation. It never deletes an account.

Live Android checks used existing sessions. Both inboxes and case lists were empty. No cases or deletion requests were sent to Sozo-Dev, no photos were uploaded, no credentials were changed and no live sessions were revoked. Test cases must remain isolated. The signed-out help address is for development only. Confirm production contact details, notices, A35–A36 staff triage, push delivery and iOS permissions before release.

Verification · Both Android apps reached S07, S12, S14–S19 and the issue form. Customer sign-out cancellation returned to Security. Driver guest help showed Email support. No draft was sent. The isolated S12 preview opened S13 and S23, displayed a reply and accepted draft input. The temporary preview route was removed. SQL tests exercised follow-up writes, role separation, individual reads, mark-all-read, resolution, thumbnail sharing, conflicting edits and duplicate deletion requests. TypeScript and targeted lint passed. 49 tests passed including tests/mobileCenter.test.cjs. Test native push and staff reply handling separately.
