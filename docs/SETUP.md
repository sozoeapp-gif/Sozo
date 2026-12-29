# Sozo app setup

Run commands from the Sozo repository root. The apps and prototype share one npm workspace. Node 22.22.3, npm 10.9.8, Expo SDK 58, Expo Router and TypeScript. Run `npm ci` in the root, then use a separate terminal for each command. No credentials required.

| App | Screen | Command | Preview |
| --- | --- | --- | --- |
| Customer | S01 Send a load | `npm run customer` | [Customer](http://localhost:8091) |
| Driver | S01 Drive with Sozo | `npm run driver` | [Driver](http://localhost:8092) |
| Admin | S08 Admin sign-in | `npm run admin` | [Sign in](http://localhost:8093) |

Tap **Get started** twice quickly. One Back action should return from S02 to S01. Use [C01](http://localhost:8091/?preview=home) and [D11](http://localhost:8092/?preview=home) for fictional data in development only. Keep these previews independent of real user data.

### Testing by app

Use the installed Android builds on Sozo_Android for Customer and Driver. Keep the active screen visible during testing. Use a desktop browser for Admin only. Earlier Customer and Driver web results are historical.

### Android emulator

Open **Sozo Android** and wait for the home screen. Use Expo Go 58 on the single emulator. Repeat the port connections after restarting Android.

```powershell
adb -e reverse tcp:8091 tcp:8091
adb -e reverse tcp:8092 tcp:8092
adb -e shell am start -a android.intent.action.VIEW -d exp://127.0.0.1:8091 host.exp.exponent
```

Use 8092 in the last command for Driver. Save edits in app/index.tsx for Fast Refresh. Restart Metro after entry changes. Stop each server with Ctrl+C.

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

The shared [Sozo-Dev Firebase project](https://console.firebase.google.com/project/sozo-dev-a6125/overview) uses Spark with billing off. Google and localhost are enabled. Customer and Driver use the shared Firebase JS SDK. Supabase trusts the development Firebase project. Admin uses Supabase Auth. Staff authorization and push delivery remain pending.

| Client | Firebase registration |
| --- | --- |
| Sozo Customer Web | `1:378368556706:web:03a0f042e95b650798e1fb` |
| Sozo Driver Web | `1:378368556706:web:f3607a79571e4ad098e1fb` |
| Sozo Admin Web | `1:378368556706:web:5b769aaf79ea0d7598e1fb` |
| Sozo Customer Android | `app.sozo.customer` |
| Sozo Driver Android | `app.sozo.driver` |

Firebase Cloud Messaging v1 is enabled and a web push certificate was generated. Keep the private key in Firebase. Use the existing public certificate for browser token registration. No Admin SDK private key is needed in any client.

1. For each mobile web client, copy its public web API key and app ID from Firebase Project settings → General to the matching ignored `.env.local` as `EXPO_PUBLIC_FIREBASE_API_KEY` and `EXPO_PUBLIC_FIREBASE_APP_ID`. Restart Metro after changes. Open `/sign-in` on localhost ports 8091 and 8092. [Google sign-in](https://firebase.google.com/docs/auth/web/google-signin) uses a popup. Missing settings must never grant a session. Admin on 8093 is separate.
2. Both Android clients have this laptop’s debug SHA-1 registered. The updated configuration contains both clients. On a fresh checkout download the current google-services.json into apps/customer and apps/driver. Expo loads it when present. Both files are ignored by Git. Verify the actual signing fingerprint of each development or release build and register any different fingerprint before testing. Never commit signing keys.
3. Keep the [Supabase Firebase integration](https://supabase.com/docs/guides/auth/third-party/firebase-auth) enabled for sozo-dev-a6125. The [mobile session migration](../backend/README.md#current-mobile-access) checks verified claims even when no role claim is present. Never ship service-account credentials.
4. Verify cancelled login, account switching, token refresh, sign-out and access denial across users and projects. Test staff invitations and MFA separately. Keep application schema changes deferred until P02.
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

S17 uses existing AsyncStorage by UID and role. S18 and S17 open native settings only on demand. No new manifest permissions or background services were added. Android notification permission is checked on API 33 and later. Other platforms may require checking device settings manually. Permission status alone cannot confirm delivery. See [backend notes](../backend/README.md) for Admin access.

The [S15 migration](../backend/README.md#s15-profile-editing--deployed) is already on Sozo-Dev. Use Account → Edit profile in either app. If Metro cannot resolve apps/MobileSignIn.tsx after adding shared files, restart the affected workspace start script with --clear and reopen the installed Android app on its existing port. Do not apply 00300 without separate approval.

### S15 and S18 native dependencies

Run npm ci and rebuild both Android apps with scripts/android-debug.ps1 after adding expo-image-picker, expo-image-manipulator or the approximate location permission. Restart both Metro servers after changing native dependencies so Expo refreshes module resolution. Keep the picker camera and microphone settings disabled. The emulator may have no photos. Use only an authorized image for future upload checks. S18 only requests approximate foreground permission on tap. No location collection or trip tracking is implemented.

### A33 deployment

See [dashboard access changes](../backend/README.md#a33--dashboard-access-changes) for the migration and Edge Function deployed on Sozo-Dev. Run npm run check:backend to verify the development endpoints deny anonymous requests. Never copy the service credential into apps/admin.
