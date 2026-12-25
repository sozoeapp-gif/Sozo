# Sozo app setup

Run commands from the Sozo repository root. The apps and prototype share one npm workspace. Node 22.22.3, npm 10.9.8, Expo SDK 58, Expo Router and TypeScript. Run `npm ci` in the root, then use a separate terminal for each command. No credentials required.

| App | Screen | Command | Preview |
| --- | --- | --- | --- |
| Customer | C01 Home | `npm run customer` | [Customer](http://localhost:8091) |
| Driver | D11 Work | `npm run driver` | [Driver](http://localhost:8092) |
| Admin | A01 Operations | `npm run admin` | [Web dashboard](http://localhost:8093) |

### Browser first · no emulator or phone required

Open the preview links in Chrome. Press F12 then Ctrl+Shift+M and set 390 × 844 for Customer or Driver. Use desktop width for Admin. Keep the active page visible while editing. Run all three servers for automated checks. See the [roadmap](ROADMAP.md) for physical-device testing before release.

### Optional Android emulator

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
| `npm run check` | Run both checks, TypeScript, documentation links, isolated database tests and Chrome tests. Start all three servers first. |

The first three commands cover JS, CJS, MJS, TS and TSX in apps, packages, backend and tests, plus the [ESLint configuration](../eslint.config.mjs). The prototype, artwork, SQL and Markdown are outside this scope. GitHub Actions checks formatting without rewriting files. Temporary browser screenshots go to Windows TEMP.

See [handoff](HANDOFF.md), [design](DESIGN.md) and [backend](../backend/README.md).

## Shared requests

Each app's `client.ts` exports `requests` backed by the [same TypeScript helper](../packages/api/requests.ts). Use it for new Supabase operations that return data and error fields. Pass the supplied signal to the query with `.abortSignal(signal)` when supported.

- Use `requests.read(operation)` only for side-effect-free queries. A network, timeout or server failure gets one more attempt after 300 ms. Each attempt has a 15-second deadline. A known offline device waits for a user retry after reconnection. No background queue runs.
- Use `requests.write(key, operation)` for changes. Give the same logical submission a stable key scoped to the account and draft. Repeated taps return `pending`. An ambiguous failure returns `uncertain` and blocks more attempts for that key. Fetch authoritative status first. Show a confirmed result if already saved. Only call `requests.confirmNotSaved(key)` after the server confirms the original request cannot commit.
- The lock lives in one app instance. Protect real bookings and payments with unique server-side request IDs and reconciliation across restarts and devices. Never use a read for an action that changes data.
- Check `result.ok` before using `result.data`. On failure, use the safe `message` and `code`. On `session`, P02 will route protected sessions through S11. Keep `denied` separate. Avoid displaying raw provider errors. The optional reporting hook receives only role, operation and code. No external reporting service is configured.

Run `node --test tests/requests.test.cjs` without servers. Tests simulate failures, including mocked network responses through the installed Supabase client. Run `npm run check:backend` separately for the real read-only development checks.

## Optional development backend

Copy the root `.env.example` to `.env.local` inside each of apps/customer, apps/driver and apps/admin. Use the same development project URL and publishable key from the Supabase Connect panel. Both values are public in a compiled app. Never use database credentials or a secret key. Restart the servers after changing settings.

Run `npm run check:backend` with all three configured to verify Auth API reachability and absence of retired identity endpoints without writing data. The apps still run offline with both variables omitted. Client sessions are deliberately nonpersistent until authentication is implemented.

See [database migrations and local tests](../backend/README.md#migration-workflow). No hosted credentials are needed for npm run test:database.

## Firebase Authentication

The shared [Sozo-Dev Firebase project](https://console.firebase.google.com/project/sozo-dev-a6125/overview) uses the Spark plan with billing off. Google is enabled, the public name is Sozo and localhost is authorized. Supabase remains the application database. The provider is ready in the console. Client login and push delivery are still pending.

| Client | Firebase registration |
| --- | --- |
| Sozo Customer Web | `1:378368556706:web:03a0f042e95b650798e1fb` |
| Sozo Driver Web | `1:378368556706:web:f3607a79571e4ad098e1fb` |
| Sozo Admin Web | `1:378368556706:web:5b769aaf79ea0d7598e1fb` |
| Sozo Customer Android | `app.sozo.customer` |
| Sozo Driver Android | `app.sozo.driver` |

Firebase Cloud Messaging v1 is enabled and a web push certificate was generated. Keep the private key in Firebase. Use the existing public certificate for browser token registration. No Admin SDK private key is needed in any client.

1. In P02 use each registered web app’s SDK configuration from Project settings → General for [Google sign-in](https://firebase.google.com/docs/auth/web/google-signin). Test localhost on ports 8091–8093. Supabase reachability checks do not verify Firebase login.
2. Both Android clients have this laptop’s debug SHA-1 registered. The updated configuration contains both clients. On a fresh checkout download the current google-services.json into apps/customer and apps/driver. Expo loads it when present. Both files are ignored by Git. Verify the actual signing fingerprint of each development or release build and register any different fingerprint before testing. Never commit signing keys.
3. In P02 follow the [Supabase Firebase integration](https://supabase.com/docs/guides/auth/third-party/firebase-auth). Verify the expected project, supply fresh Firebase ID tokens to Supabase and assign the authenticated claim from a trusted server. Use Firebase UID as text. Keep Sozo staff roles separate and server-controlled. Never ship service-account credentials in a client.
4. Verify cancelled login, account switching, token refresh, sign-out and access denial across users and projects. Test staff invitations and MFA separately. Keep application schema changes deferred until P02.
5. In P08 implement permission prompts, browser service workers, device tokens, token rotation, server-side sending and sign-out cleanup. Test Android builds and browser delivery in foreground and background. Apple app registration and APNs remain separate before iOS testing.
