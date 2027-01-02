# Sozo app setup

**New laptop** · Follow [First day on Sozo](NEW-DEVELOPER.md) for downloads, GitHub access, configuration paths and Android build instructions. The existing Sozo-Dev database is already configured. Database deployment notes below apply to maintainers provisioning a separate environment.

## Standalone Android previews

Run the full preview command after installing dependencies so Android includes the native WebView and themed launch resources. Check a cold start in both apps. The white parcel should stay on green for Customer and orange for Driver as the native splash hands off to the animation. Check that the final “o” opens onto the correct signed-in or signed-out screen. Reduced motion displays the final mark briefly and fades. Screen navigation must not replay the animation.

Use [the Windows setup guide](NEW-DEVELOPER.md) first. Install the project Android tools including Build Tools 37.0.0. Each app needs its own local environment file and current Firebase Android configuration. Register the local test certificate for both package names in Sozo-Dev before building.

From the repository root, run these commands one at a time. Customer and Driver share native build outputs.

```powershell
.\scripts\android-preview.ps1 customer
.\scripts\android-preview.ps1 driver
```

The preview build embeds the app and assets, disables debugging and uses the registered development identity. The script checks the package, runtime libraries, embedded public configuration and signing certificate before copying each APK. Use `-VerifyOnly` to repeat these checks on an existing build. Keep generated packages, environment files and signing credentials out of Git.

Share only `private/Android-APKs/Sozo-Customer.apk` and `private/Android-APKs/Sozo-Driver.apk` with trusted development testers. They can open the APK on Android and follow the device's installation prompts. Expo Go, a computer and a local development server are unnecessary. Google sign-in requires Google Play services. Accounts, changes and uploads use the shared Sozo-Dev project. Use test accounts and synthetic documents.

Preview and emulator builds share app IDs. Installing one over the other with the same certificate replaces the installed build. Use the original debug script to return to local development. Keep the same signing identity for in-place updates. Stop if Android reports a signature conflict, as uninstalling can remove local data. Store distribution requires a separate production signing and backend setup.

## Manual extraction

Use the current 17-field template for new reviews. It keeps date of birth optional, both vehicle and body type, and the three permit fields. Older saved reviews open with their current fields. If you paste an older JSON response, remove `driver.categories`, `vehicle.manufacturer`, `vehicle.model` and `vehicle.fuel_type` before validating.

**Copy for AI** appears by History on a submitted application. Open the intended submission and wait for the previews to load. On HTTPS or localhost, choose **Copy for AI** and paste with Ctrl+V into an approved tool. The combined PNG includes the prompt, template, side labels and every PDF page. The same prompt is available as plain text. Draft files, empty slots, review notes and files from other submissions are excluded.

Check that one image appears before sending. ChatGPT can discard attachments if the clipboard also contains text. Use **Copy prompt only** after pasting the image if you need editable instructions. Each copy replaces the previous clipboard contents. If a preview fails, retry it first. Allow clipboard access if prompted. A submission over 16 pages fails as a whole to bound browser memory. Use the separate extraction prompt with approved synthetic files in that case.

PDF conversion runs in the browser. After installing dependencies, Expo generates local PDF.js assets in `apps/admin/public/pdfjs` when starting Metro or exporting the Admin site. Serve these alongside the dashboard, including both JavaScript modules with a JavaScript MIME type. No AI keys or backend configuration are required.

1. Open [Admin → Verification](http://localhost:8093/?section=verification). The **Extraction prompt** button is available even when there are no applications. **Copy prompt** copies the instructions and an empty JSON template. If clipboard access fails, select the prompt and copy it manually.
2. Work with one synthetic application at a time. Use only an approved tool with the prompt and the matching synthetic files. Sozo has no AI integration or provider credentials. Never send real identity documents to an external tool during development.
3. Paste the complete JSON reply into **AI response**. A valid paste opens the first document and fills all field groups. If you correct JSON by hand, choose **Validate JSON**. To start without AI, choose **Enter details**. Use YYYY-MM-DD dates and positive whole numbers for CC and kg. Never guess payload from gross weight.
4. **Expand review** gives the preview and fields the whole screen. Select a thumbnail or use the left and right arrows while the strip has focus. Check each side against its fields. Use **Accept & next** to advance to the next unchecked file or **Needs fix** to leave feedback. Use the field tabs to compare other groups. For custom rule names check that the correct original is selected. Edits stay in memory while switching files. Closing the review discards unsaved changes.
5. Select the field warning to jump to a group that needs attention. Confirm permission to use the vehicle if the names differ. After comparison, check the confirmation box and choose **Save verified details**. The same reviewer must save the latest revision and accept all supplied files before approval. Review and confirm the decision separately. Rejection and correction remain available without an import.
6. D01 → Personal details → Vehicle → Documents shows read-only D02 and D03. Account contact details come from the signed-in profile. Account → Vehicle shows only vehicle details. Existing approved accounts with no verified record remain approved and show an unavailable message. Account → Documents shows saved uploads and review history. Open a file to preview it and use Back to return to the list.
7. Run `node --test tests/extraction.test.cjs tests/database.test.cjs`. The dashboard regression command below also exercises the import using isolated fixtures. No AI account, new keys, packages or native modules are needed. Restart the Driver server with a clean Metro cache if a shared screen change appears stale.

## Verification checklist and reasons

Open [A07](http://localhost:8093/?section=verification) and select a driver’s name. The first driver is expanded automatically. Required sides count separately. Optional and conditional documents stay visible. An empty optional document does not count as missing. For correction requests compare the submitted attempt with the current draft.

The open driver loads previews of submitted files. Opening a preview does not accept it. Select any preview to enlarge it, move between files, zoom images or read a multi-page PDF. Escape returns to the board. **History** switches submissions in place. Use **Back to latest** to return. Earlier and completed submissions are read-only.

1. **A07–A08** · Choose **Accept** (green) or **Needs fix** (orange) on each file. For a correction, choose a shortcut or enter a reason of up to 120 characters and select **Save fix**. Request missing files where necessary. These checks are private to the reviewer until confirmed. In full screen a saved decision advances to the next unchecked file.
2. **A09–A11** · After checking all supplied files, choose **Request correction**, review the reasons and use **Confirm decision** to send them together. For approval, accept all files and save the verified details, then choose **Approve driver** and confirm. The permit and reviewer checks still apply. Permanent rejection is a separate decision.
3. **D09 → D04–D07** · Open View documents, follow each reason, preview and replace only the requested sides, then review and resubmit. Verify that one replacement alone cannot satisfy two requests. Previous single-document requests remain supported.

Use isolated records to test decisions. Choose Reject application and a reason, or enter a custom message. Select the whole application or the exact document side. The complete message must fit 180 characters. Review decision shows the message before Confirm decision records it and sends it to the Driver inbox. Use Edit decision to change it. Choose Request correction instead when the driver should replace a document.

## Driver application review

1. Sozo-Dev has 00550. The migration log skips 00480–00540 despite manually installed changes. Compare the actual schema and migration files before reconciling history. Do not push the missing range blindly. Check remote migration history before any CLI push. Never rerun the scripts on an existing installation. Use the existing Firebase and Supabase configuration.
2. Run Driver as described below and start Admin on port 8093. Sign in with separate Driver and Admin identities. Verification requires both `dashboard.view` and `applications.review`. The additional `drivers.view` permission includes profiles that have no submission. Configuring document rules is a separate permission.
3. On an isolated test account, open Documents → Review application. Check that missing sides block submission. After adding synthetic files, confirm submission once. D08 should persist after restarting. Never use real IDs in development.
4. In [Verification](http://localhost:8093/?section=verification), choose All dates for older drivers. Activity is the latest D07 submission date or the profile creation date. Check All unverified and Verified (approved). Only submitted entries have previews. Inspect each file and select **Accept** when correct. The same reviewer must check every supplied file for this attempt. Complete manual extraction above before approval. Enabled conditional rules use the verified CC from the RC. Missing documents at or above the configured threshold block approval.
5. Request a correction with a document and reason. On Driver, check status and replace the flagged file. Submit again and view the earlier submission in **History**. Verify rejection and approval with separate isolated records. Both are final for that application. Check Driver inbox and access after refresh.
6. Run `node --test tests/database.test.cjs tests/driverDocuments.test.cjs tests/signIn.test.cjs` and, with Admin running, `node --test tests/adminFeedback.test.cjs`. These tests use isolated database transactions and intercepted Chrome responses. They do not approve real drivers.

## Driver document uploads

On a new project, apply the ordered migrations once. No new secrets, public file links or storage bucket are needed. Files are private database records.

1. Run `npm ci` from the repository root on a fresh checkout. Follow the Firebase Android setup below. Start the Driver server with `npm run driver` on port 8092 and start one Android emulator.
2. Rebuild with `./scripts/android-debug.ps1 driver` after changing the local PDF module or Android availability service. Wait for Metro to finish starting. Use the installed Sozo Driver debug app. Expo Go lacks these native modules.
3. Use a test Driver with a verified session and new or draft application. Open D01 → Documents. Pull current Admin rules with Refresh on D04. Disabled rules are omitted. Optional and conditional rows are labelled separately from the required count.
4. Use synthetic JPG, PNG or PDF files up to 4 MiB per slot. Check picker cancellation, front and back, PDF paging, replacement, reopen after restart and removal confirmation. Never use real identity documents for development tests.
5. Run `node --test tests/database.test.cjs tests/driverDocuments.test.cjs`. The SQL fixtures run in isolated transactions. A changed rule or file version requires a fresh checklist before saving.

## Admin search and date filters

Apply [00520](../backend/migrations/20261226000520_admin_role_order.sql) after 00510 on a new environment. Sozo-Dev already has it. Sign in to Admin and press Ctrl+K. Search starts on **This month**. Select **All dates** for older records. Choosing a result carries the date choice to the matching table. Search for `import JSON` under Roles & permissions to find roles with driver review access.

To check both switch states without changing real access, open a new role and close the form without saving. Use isolated data for changes to users, permissions and document rules.

## Driver document configuration

Start Admin with `npm run admin` from the repository root. Sign in with an active account holding `dashboard.view` and `documents.manage`. Open Documents under Drivers. Last updated defaults to This month, newest first. Use All dates for the complete checklist, then search by name or filter by status. Each page shows up to 50 rules.

Choose New document or Edit. Set the name, display order, required or optional status, or an inclusive minimum engine capacity in CC. Single file, front only and back only each expect one file. Front and back expects two. Formats are JPG/PNG, PDF or either. Disable a rule to retain it without requiring it. Refresh before retrying a conflicting edit.

Migration 20261226000480 is already applied to Sozo-Dev via the SQL editor. Check migration history before CLI deployment. Apply it only once on a new database after 00470. No new secrets or environment variables are needed. Run `node --test tests/database.test.cjs` and, with Admin running and Chrome installed, `node --test tests/adminFeedback.test.cjs`.

## Android permission checks

Rebuild each native app after changing permissions in app.json. Start the Customer and Driver preview servers on 8091 and 8092. Run `./scripts/android-debug.ps1 customer` and then `./scripts/android-debug.ps1 driver` sequentially because they share build outputs. Use the installed apps on Android 13+ to verify the system notification dialog. Older Android versions skip this runtime question.

On an isolated Android test account, complete S05. Confirm the permissions screen lists missing approximate location and, on Android 13+, notifications. Tap Grant permissions once. Check Android asks for location first, then notifications. Decline, retry and verify Open settings when Android blocks another request. Relaunch. Both apps should offer only missing location. Try revoking location externally and returning, then verify S17 and S18 let you manage permissions manually. Do not clear live app data.

## Start the apps

Run commands from the Sozo repository root. The apps and prototype share one npm workspace. Node 22.22.3, npm 10.9.8, Expo SDK 58, Expo Router and TypeScript. Run `npm ci` in the root, then use a separate terminal for each command. Starting the servers is possible without credentials. Sign-in and protected data need the [local configuration](NEW-DEVELOPER.md#2-connect-the-apps-you-need).

| App | Screen | Command | Preview |
| --- | --- | --- | --- |
| Customer | S01 Send a load | `npm run customer` | [Customer](http://localhost:8091) |
| Driver | S01 Drive with Sozo | `npm run driver` | [Driver](http://localhost:8092) |
| Admin | S08 Admin sign-in | `npm run admin` | [Sign in](http://localhost:8093) |

Tap **Get started** twice quickly. One Back action should return from S02 to S01. Use [C01](http://localhost:8091/?preview=home) and [D11](http://localhost:8092/?preview=home) for fictional data in development only. Keep these previews independent of real user data.

### Testing by app

Use the installed Android builds on Sozo_Android for Customer and Driver. Keep the active screen visible during testing. Use a desktop browser for Admin only. Earlier Customer and Driver web results are historical.

### Android emulator

Start the [configured emulator](NEW-DEVELOPER.md#4-prepare-android-once) with `emulator.exe -avd Sozo_Android` or the existing laptop shortcut. Wait for the home screen. Install the [native debug builds](#s02-native-google-sign-in) once. Repeat the port connections after restarting Android.

```powershell
adb -e reverse tcp:8091 tcp:8091
adb -e reverse tcp:8092 tcp:8092
```

Open the installed Sozo Customer or Sozo Driver icon. Save TypeScript changes for Fast Refresh. Restart Metro after entry changes. Stop each server with Ctrl+C.

## Code quality

Run these from the repository root after `npm ci`. No editor extensions or global installs are required.

| Command | Purpose |
| --- | --- |
| `npm run lint` | Find JavaScript and TypeScript mistakes with ESLint. |
| `npm run format:check` | Check formatting without editing files. |
| `npm run format` | Apply Prettier defaults. Review the changes before committing. |
| `npm run check:mobile` | Run ESLint, Prettier, TypeScript, documentation, database, request and sign-in tests without a browser. Check the actual UI on Android separately. |
| `npm run check` | Existing full suite includes mobile browser checks. Do not use it for mobile verification. |

The first three commands cover JS, CJS, MJS, TS and TSX in apps, packages, backend and tests, plus the [ESLint configuration](../eslint.config.mjs). The prototype, artwork, SQL and Markdown are outside this scope. GitHub Actions checks formatting without rewriting files. Temporary browser screenshots go to Windows TEMP.

See [handoff](HANDOFF.md), [design](DESIGN.md) and [backend](../backend/README.md).

## Shared requests

Each app's `client.ts` exports `requests` backed by the [same TypeScript helper](../packages/api/requests.ts). Use it for new Supabase operations that return data and error fields. Pass the supplied signal to the query with `.abortSignal(signal)` when supported.

- Use `requests.read(operation)` only for side-effect-free queries. A network, timeout or server failure gets one more attempt after 300 ms. Each attempt has a 15-second deadline. A known offline device waits for a user retry after reconnection. No background queue runs.
- Use `requests.write(key, operation)` for changes. Give the same logical submission a stable key scoped to the account and draft. Repeated taps return `pending`. An ambiguous failure returns `uncertain` and blocks more attempts for that key. Fetch authoritative status first. Show a confirmed result if already saved. Only call `requests.confirmNotSaved(key)` after the server confirms the original request cannot commit.
- The lock lives in one app instance. Protect real bookings and payments with unique server-side request IDs and reconciliation across restarts and devices. Never use a read for an action that changes data.
- Check `result.ok` before using `result.data`. On failure, use the safe `message` and `code`. On `session`, the mobile client routes protected sessions through S11. Keep `denied` separate. Avoid displaying raw provider errors. The optional reporting hook receives only role, operation and code. No external reporting service is configured.

Run `node --test tests/requests.test.cjs` without servers. Tests simulate failures, including mocked network responses through the installed Supabase client. Run `npm run check:backend` separately for the real read-only development checks.

## Optional development backend

Copy the root `.env.example` to `.env.local` inside each of apps/customer, apps/driver and apps/admin. Use the same development project URL and publishable key from the Supabase Connect panel. Both values are public in a compiled app. Never use database credentials or a secret key. Restart the servers after changing settings.

Run `npm run check:backend` with all three configured to verify Auth API reachability and absence of retired identity endpoints without writing data. The apps still run offline with both variables omitted. Firebase restores the mobile session. Supabase receives a current Firebase ID token per request. Missing configuration blocks protected screens.

See [database migrations and local tests](../backend/README.md#migration-workflow). No hosted credentials are needed for npm run test:database.

## Firebase Authentication

The shared [Sozo-Dev Firebase project](https://console.firebase.google.com/project/sozo-dev-a6125/overview) uses Spark with billing off. Google and localhost are enabled. Customer and Driver use the shared Firebase JS SDK. Supabase trusts the development Firebase project. Admin uses Supabase Auth and staff roles. Push delivery remains pending.

| Client | Firebase registration |
| --- | --- |
| Sozo Customer Web | `1:378368556706:web:03a0f042e95b650798e1fb` |
| Sozo Driver Web | `1:378368556706:web:f3607a79571e4ad098e1fb` |
| Sozo Admin Web | `1:378368556706:web:5b769aaf79ea0d7598e1fb` |
| Sozo Customer Android | `app.sozo.customer` |
| Sozo Driver Android | `app.sozo.driver` |

Firebase Cloud Messaging v1 is enabled and a web push certificate was generated. Keep the private key in Firebase. Use the existing public certificate for browser token registration. No Admin SDK private key is needed in any client.

1. Android uses the registered client in each app's `google-services.json`. The optional web fallback reads `EXPO_PUBLIC_FIREBASE_API_KEY` and `EXPO_PUBLIC_FIREBASE_APP_ID` from the matching mobile workspace. Restart Metro after changes. Admin on 8093 uses only the Supabase settings.
2. Both Android clients have this laptop’s debug SHA-1 registered. The updated configuration contains both clients. On a fresh checkout download the current google-services.json into apps/customer and apps/driver. Expo loads it when present. Both files are ignored by Git. Verify the actual signing fingerprint of each development or release build and register any different fingerprint before testing. Never commit signing keys.
3. Keep the [Supabase Firebase integration](https://supabase.com/docs/guides/auth/third-party/firebase-auth) enabled for sozo-dev-a6125. The [mobile session migration](../backend/README.md#current-mobile-access) checks verified claims even when no role claim is present. Never ship service-account credentials.
4. Verify cancelled login, account switching, token refresh, sign-out and access denial across users and projects using designated development accounts.
5. In P08 implement permission prompts, browser service workers, device tokens, token rotation, server-side sending and sign-out cleanup. Test Android builds and browser delivery in foreground and background. Apple app registration and APNs remain separate before iOS testing.

### Android emulator keyboard

If tapping an editable field brings up a narrow toolbar, open its menu → Settings → Write in text fields and turn off **Use stylus to write in text fields**. This Gboard setting applies across the emulator. Tap the field again to show the full keyboard. S02 displays read-only account details. Google provides its own login fields.

### S02 native Google sign-in

Expo Go displays the layout and explains when a native build is needed. Use an x86_64 Android emulator with Google Play services and one running Metro server per app. Install the project Android SDK, NDK and CMake. The [debug script](../scripts/android-debug.ps1) runs Expo prebuild, builds a debug APK with the registered user debug keystore, forwards the matching port, installs and launches the app. Run each separately from the project root.

```powershell
.\scripts\android-debug.ps1 customer
.\scripts\android-debug.ps1 driver
```

Use the Gradle wrapper or set `SOZO_GRADLE_HOME` to a verified local Gradle 9.4.1 installation. Gradle 9.8.1 produced Kotlin metadata errors. Keep generated native folders and local credentials out of Git. Use a test account for successful login. Check cancel, retry, email, restart, sign-out, switching account and isolation between apps. Never paste ID tokens or credentials in reports.

To repeat the Android session check, start with Customer signed in and Driver signed out. Open Driver and confirm it still offers Google sign-in. Sign in with the same authorized account. Close and relaunch Driver without clearing app data. Tap Get started and verify the profile appears without another Google prompt. Sign out of Driver, restart Customer and verify its profile is still present. Sign back in to Driver. Sign out of Customer, then cold restart each app without clearing its data. On S02 confirm Customer offers Google sign-in and Driver still shows the saved profile. Sign Customer back in with the same account and verify the photo, name and email. Record results without account details.

### S03 account selection

Signed out, choose Continue with Google. Signed in, tap Switch account below Sign out. Check the app name in the native chooser. Press Android Back to cancel and confirm the previous state remains. Repeat and select the same account. A second authorized account is needed to verify changing identities. Do not add another account without permission.

### S04 return and recovery

Run `npm run check:mobile` from the root. On Sozo_Android select the authorized account and check the loading sheet, then S05 or the authorized destination. Cancelling the chooser should skip S04. Retry opens a new account choice, including when a previous account is still signed in. Back from the failure returns to S02. Get help opens S06. Back from S06 returns to the sign-in flow. A message after 12 seconds advises checking the connection. The original request stays active until Firebase settles.

To check interruption, close the test app while S04 is visible, reopen it and tap Get started. Confirm the last persisted Firebase state appears without automatically reopening Google. Avoid recording account details or tokens. Temporary error simulation was removed after verification.

### S05 profile confirmation

Use an unconfirmed test account in each Android installation. After Google sign-in check the suggested name and read-only email. Reject blank and numeric-only input. Back returns to the account sheet where Confirm profile reopens the form. Continue with the authorized name, then restart. A matching server profile skips S01 and S05 in either app. Test an incomplete profile before creating its first record in either app.

The Firebase display name is shared by the identity. Each app stores its own last confirmed name in AsyncStorage under a UID-specific key. A failed write leaves the form available for retry. A matching local confirmation from the previous build can initialize a missing server profile. Only the server supplies restriction and application status. On Android, check C01 → Account → Back and D01 → account icon → Sign out → confirm → Google → D01. A failed lookup must offer Retry without showing Work or Home.

### S06 Account Help

On the installed Android builds, open S04 Get help after a failed sign-in. For a direct preview with Metro running, use either command below. These links open public guidance and grant no session.

~~~powershell
adb -e shell am start -a android.intent.action.VIEW -d sozo-customer://account-help app.sozo.customer
adb -e shell am start -a android.intent.action.VIEW -d sozo-driver://account-help app.sozo.driver
~~~

Check Recover account, Get help, both Back controls and Back to sign-in. Try another account must open a single Google chooser even after a double tap. Cancel to retain the previous session or return to signed-out S02. A successful selection must pass through Firebase and the Supabase session check. Only one real test identity is available. Opening S06 sends no recovery request or support case.

### S07 Google Account Recovery

On Customer and Driver, use S06 → Recover account. The arrow and Android Back return to S06. Get help opens guest guidance. Back to sign-in clears an old failure and returns through session checks. Expect S02 when signed out or the authorized destination when already signed in.

Continue with Google opens [Google Account recovery](https://accounts.google.com/signin/recovery) through Android. The URL contains no Sozo identifiers or credentials. Sozo neither collects a password nor infers success from opening a link. See [Google recovery guidance](https://support.google.com/accounts/answer/7682439). If Android cannot launch it, the user can retry or copy the address. Network errors after handoff belong to the external handler.

Use npm run check:mobile for launch failures, duplicate taps, retry and navigation tests. The emulator handler can be checked without starting a recovery request with adb -e shell cmd package resolve-activity --brief -a android.intent.action.VIEW -d https://accounts.google.com/signin/recovery.

## Mobile session management

Both Android apps require [migration 20261226000200](../backend/migrations/20261226000200_mobile_logins.sql), deployed to Sozo-Dev. Reload the current code if a development build still calls the old endpoint. Sign in with Firebase as before. The server uses the verified UID and sign-in time. No new client key is required.

- S10 restricted access offers account switching and help. S11 prompts a fresh sign-in after expiry or Sozo revocation. A network failure offers Retry.
- Open Account → Settings → Security for S19. Select another session and confirm to end its Sozo access. The current session is handled through S20. Online status is checked on launch, foreground return and about once a minute during active use. A failed lookup blocks protected views until retry.
- S20 confirms before ending the current session. Local Firebase sign-out can proceed if the server is unreachable. A stale entry can be removed later from another login. No booking cancellation or Google password change is involved.
- D01 → Continue opens a limited Work view for new and draft drivers. Tap the setup reminder to return. Pending, rejected and restricted accounts keep their own destinations. Driver documents and approval are still required for dispatch.

## Admin identity setup

Run `npm run admin` with only the Supabase URL and publishable key in apps/admin/.env.local. S08 uses hosted Supabase email and password. A confirmed Admin with a valid session and the `dashboard.view` permission can open the A01 account dashboard and sign out. There is no public signup, Google popup or second step. One Sozo-Dev Admin account is active. Chrome verified login, A01 after refresh, sign-out and S08 after refresh. The browser keeps the session in this tab. Apply migrations 00400, 00410 and 00420 for dashboard access. Manage assignments in the private tables. Never embed admin secrets.

## Pending settings and access integrations

S17 uses private Supabase settings per app and UID. Existing local settings are a fallback before the first confirmed cloud save. S18 and S17 open native settings only on demand. No new manifest permissions or background services were added. Android notification permission is checked on API 33 and later. Other platforms may require checking device settings manually. Permission status alone cannot confirm delivery. See [backend notes](../backend/README.md) for Admin access.

The [S15 migration](../backend/README.md#s15-profile-editing--deployed) is already on Sozo-Dev. Use Account → Edit profile in either app. If Metro cannot resolve apps/MobileSignIn.tsx after adding shared files, restart the affected workspace start script with --clear and reopen the installed Android app on its existing port. Do not apply 00300 without separate approval.

### S15 and S18 native dependencies

Run npm ci and rebuild both Android apps with scripts/android-debug.ps1 after adding expo-image-picker, expo-image-manipulator or the approximate location permission. Restart both Metro servers after changing native dependencies so Expo refreshes module resolution. Keep the picker camera and microphone settings disabled. The emulator may have no photos. Use only an authorized image for future upload checks. S18 only requests approximate foreground permission on tap. No location collection or trip tracking is implemented.

### A33 deployment

See [dashboard access changes](../backend/README.md#a33--dashboard-access-changes) for the migration and Edge Function deployed on Sozo-Dev. Run npm run check:backend to verify the development endpoints deny anonymous requests. Never copy the service credential into apps/admin.

Admin is web-only. Keep the Expo Router app folder. Admin uses the Supabase URL and publishable key only. Firebase configuration belongs to the mobile apps. Run the web export from apps/admin.

### Mobile account verification

Apply 00470 after 00460 in a fresh environment. It is already live on Sozo-Dev. Use native Android builds on ports 8091 and 8092. Check Account → Notifications and Help and support. Run node --test tests/database.test.cjs for isolated writes and authorization tests. The guest email link opens a draft only. No additional keys are needed. Use isolated fixtures for live-looking inbox previews and never submit a test deletion or issue on a real user account.
