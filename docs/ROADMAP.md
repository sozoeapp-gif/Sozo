# Sozo development roadmap

**Android testing** · Use [standalone previews](SETUP.md#standalone-android-previews) for private Customer and Driver feedback. Keep production signing, production services and store submission separate from Sozo-Dev.

## Driver registration · Manual extraction milestone

A07–A11 support [one-click preparation of the extraction prompt and submission](SETUP.md#manual-extraction). The reviewer controls external sharing, checks the returned JSON against the originals and decides the application separately.

D04–D10 and Admin A07–A11 use Sozo-Dev through 00550. Reviewers can request several file replacements together. D09 shows remaining corrections before resubmission. A07–A11 now show submission history, file checks, verified details and the decision directly on a responsive five-column board. Reviewers can enter details by hand or import JSON, then confirm the final decision inline. Admin can inspect file progress by side and choose a rejection reason or write a custom one. A07 lists verified and unverified drivers, including those awaiting submission, subject to directory access. Submission is document-only. Admin checks submitted files, requests corrections, rejects or approves, and can view history. Conditional rules require RC capacity at approval. Permit stays disabled until the policy is verified.

Migration 00510 adds manual JSON import in A08. Approval in A10 requires the reviewer’s current verified extraction and file checks. D02–D03 show the approved driver and vehicle details without dimensions. No automatic AI processing is enabled.

Android D01–D07 and Chrome A07 passed the partial-draft check. One complete two-sided licence counts as one of three documents on Driver and two of five files in Admin. D11 kept the unapproved driver offline. See the [handoff](HANDOFF.md) for retained files and open issues.

The current Sozo-Dev driver completed D07 → D08 → D09 → D07 → D08 → D11 with synthetic files. Admin reviewed the corrected licence, saved verified sample details and approved attempt two. Keep D10 rejection on a separate test record. Confirm retention, scanning, iOS preview and physical-device behaviour before onboarding real drivers. Customer C05 is unchanged.

**Start here** · P01 checks the workspace. The first feature is [S01 Welcome](../gallery/index.html#role=customer&id=S01&focus=1). Follow the numbered rows in section 3, one screen at a time. Use the [131-screen tracker](TRACKER.md) for completion and the [handoff](HANDOFF.md) to resume. P09 is a private pilot. P10 covers separately approved production deployment and monitoring.

**Where we are** · The three workspaces, shared packages, GitHub checks and development migration history exist. Sozo-Dev has private profiles, driver applications and mobile login records. Signed-in destinations are partial screens. Development previews use sample data. The [gallery](../gallery/index.html) is the design reference. Customer and Driver Google sign-in works on Android. Admin account directories are live. End-to-end bookings and deployment remain pending. This plan does not authorize a database reset, purchase or launch.

**P02 progress** · Both Android apps use S04 loading and failure recovery. S05 name confirmation passed on both Android apps. S06 Account Help is connected on Android. S07 is implemented in both mobile apps. S10, S11, S19 and S20 mobile code is implemented and awaits verification. Admin email and password login passed in Chrome on Sozo-Dev. Firebase and Supabase now route restored sessions. See [current evidence](HANDOFF.md#mobile-session-routing).

## 1. P01 · Installation through development readiness

### 1.1 Reproduce the workspace on a clean laptop

Use [First day on Sozo](NEW-DEVELOPER.md) for Windows downloads, Android SDK versions, per-app configuration and startup commands. Confirm which branch contains the requested work before cloning.

1. Install Git, Node 22.22.3 with npm 10.9.8, VS Code and Chrome. Verify `git --version`, `node -v` and `npm -v`. Confirm private GitHub access and SSH setup. Android Studio, a phone and an emulator are optional for browser work.
2. On a new laptop run `git clone git@github.com:masoodimubashir/Sozo.git`, then `cd Sozo`. On an existing checkout inspect `git status` first. Preserve local edits. Confirm the intended commit with `git log -1 --oneline`. Local changes need review and merging before another laptop can reproduce them from main.
3. From a clean main run `git pull --ff-only` and create a task branch such as `git switch -c feature/s01-welcome`. Mubashir also has `dev/mubashir`. Keep one root lockfile.
4. Run `npm ci` at the root to install the locked packages for all apps and shared workspaces. Check `npm ls --depth=0`, `npm run typecheck`, `npm run test:database` and `node --test tests/docs.test.cjs`. Resolve missing packages or version conflicts before feature work.
5. For a new dependency, check existing workspace packages first. Use `npx expo install <package>` inside the relevant Expo app for SDK dependencies or `npm install <package> -w <workspace>` at the root for shared libraries. Review manifest and lockfile changes, rerun checks and rebuild the native client when native dependencies change.
6. Follow [setup](SETUP.md) for each ignored local environment file. Preserve existing values. Use fictional data and development credentials only. Run `npm run check:backend` with all three apps configured. This verifies Auth reachability and absence of retired endpoints. Signed-in checks come in P02.

### 1.2 Choose how to see the work

| Method | Steps | What it proves |
|---|---|---|
| Customer and Driver | Run the selected app’s Metro server and the [Android debug build](SETUP.md#s02-native-google-sign-in) on Sozo_Android. | Use `npm run check:mobile` and verify the screen, keyboard, navigation and provider on the emulator. |
| Admin | Start `npm run admin` and open [staff sign-in](http://localhost:8093). | Use a desktop browser for dashboard checks. |
| No emulator · native verification | Have a tester install a private development build on a team device or arrange a real-device lab. Use separate Customer and Driver builds, test accounts and a desktop Admin session. | Test provider callbacks, permissions, camera, file access, push, background GPS and app restarts. Mark unsupported tests blocked until a suitable device is available. |

For a slower laptop start just the app being edited during development. Start all three for the full checks. A browser viewport simulates size only. [Expo web guide](https://docs.expo.dev/workflow/web/).

### 1.3 Pending foundation work before S01

- [x] Keep Sozo-Dev, its URL and keys unchanged. Retire the four empty application tables. Finalize naming, relationships and permissions during P02 authentication.
- [x] P01.2 · Use one development environment and the existing Sozo-Dev connection across all apps. Revisit staging and production at pilot and release time.
- [x] P01.3 · Shared ESLint and Prettier checks for all workspaces, backend scripts and tests. Run [the local checks](SETUP.md#code-quality) before review. GitHub Actions runs both on the next pull request.
- [x] P01.4 · [Shared request handling](SETUP.md#shared-requests) for Customer, Driver and Admin. Classify errors, retry temporary read failures once, prevent repeated submissions while pending or uncertain and expose only safe error labels. Test offline recovery and simulated expiry. Connect visible feedback in P01.5 and real session recovery in P02.
- [x] P01.5 · [Shared controls](DESIGN.md#shared-components). Compare each app screen with the [original gallery](../gallery/index.html) at 390 × 844. Cover dynamic sections with skeletons and test validation, focus, keyboard interaction, reduced motion and larger text in context.
- [x] P01.6 · [Local verification recorded](HANDOFF.md#p016-verification). Keep the second-laptop checkout, remote CI and native tests open separately.


## 2. Architecture and ownership

Use the **Sozo** repository for the three app entry points and the original gallery. Keep gallery sources in gallery-src and app sources in apps and packages. This plan replaces the earlier Angular/Ionic recommendation for new development. Retain the [business rules](prototype/APP-LOGIC.md), [screen inventory](prototype/SCREEN-OVERVIEW.md) and [design reference](prototype/DESIGN.md).

| Area | Choice and responsibility |
|---|---|
| Customer and Driver | React Native, Expo, Expo Router and TypeScript. Separate app identifiers, sessions and builds. Both apps share contributors. |
| Admin | Build a responsive Expo Web dashboard. Validate tables, keyboard navigation and file review in a desktop browser early. |
| Shared | npm workspaces with apps/customer, apps/driver, apps/admin and packages/ui, packages/types, packages/api. Add tests, docs and backend/migrations, backend/functions. Share UI, validation, API calls and types. Keep role-specific routes in their apps. |
| Backend | Firebase Authentication for Google sign-in across Customer, Driver and Admin. Supabase PostgreSQL, private Storage, Realtime and TypeScript Edge Functions. SQL migrations for database rules and atomic writes. Choose one deployer per release. All developers write tests and can propose migrations. |
| Tooling | VS Code, GitHub, Node LTS compatible with the selected Expo SDK, npm and one committed lockfile. Record versions and environment setup. Use Chrome for daily development and team devices for native verification. |
| External services | Start with manual landmarks, test locations, in-app inbox and cash simulation. Use adapters for maps, Firebase Cloud Messaging for Android notifications, file uploads and payments. Retain provider-independent booking IDs. |

Keep Mubashir’s layout, spacing, type, icons, artwork, animations, screen numbers and control positions. Rebuild the components in React Native. Use the rendered [original gallery](../gallery/index.html) as the sole design reference for all three apps and P01.5 shared components. Follow the [gallery palette](DESIGN.md). Preserve the original scrolling behaviour. Exclude gallery role switching, scenario overrides and fake Google screens from real builds.

**Before parallel feature work** agree on the shared booking states, request and response examples, errors, retry behaviour, time zones, money units and who can change each field. Use fictional users in different sessions. Build against the same fixtures and then replace each fixture with the real service.

## 3. Delivery phases

[Firebase setup](SETUP.md#firebase-authentication) is complete in the development console for web and Android. P02 covers actual Google sign-in and Supabase access. P08 covers push delivery using the existing FCM v1 and web push certificate.

Each phase ends with a demonstration and a recorded test result. The screen checklist assigns each screen to its main delivery phase. Early demonstrations may use a smaller part of a later screen.

| Phase | Screens and work | Evidence required to finish |
|---|---|---|
| P01 · Foundation | Installation and readiness in section 1. Establish the three entry points, shared UI and continuous checks. Test native location and push feasibility early. | Fresh checkout runs on another laptop. All three open in Chrome. Record native checks separately for P09. Record any unsupported native features. |
| P02 · Access and settings | S01–S11, S14–S20, A27–A34. Real Google sign-in and return, profile, invited staff MFA, permissions, configuration, audit and sign-out. | Cancelled sign-in and expired sessions recover. Uninvited users cannot gain staff access. Settings versions affect new work only. |
| P03 · Driver approval | D01–D10, D40, A03–A11. Vehicle payload, dimensions and units, private documents, review, corrections, suspension and renewal. | Approve one vehicle, return another for correction, replace a file and simulate expiry. An unapproved or expired driver cannot publish or accept. |
| P04 · Supply and discovery | D11–D21, A12–A16, C01–C10. Availability, directional routes, listings, pickup, receiver, load, timing, helpers, list and map filters. | Only approved, available matches appear. Map and list return the same IDs. Test oversize, overweight, missing dimensions, opposite direction, stale availability and zero results. |
| P05 · Booking and quotes | C11–C17, C27–C31, D22–D29, A17–A19. Direct request and posted load, timed offers, counteroffers, confirmation, history, edits, cancellation and reassignment. | Complete both paths across independent accounts. Two simultaneous accepts yield one assignment. Stale quotes fail. A material change needs fresh agreement. |
| P06 · Trip execution | C18–C21, D30–D35, A20–A22. Pickup, navigation, authorised tracking, delivery, failed handovers and operator resolution. | Wrong, expired or reused codes fail. Delivery cannot precede pickup. Loss of signal shows the last update. Location sharing stops when the trip ends. |
| P07 · Money and receipts | C22–C26, C32, D36–D39, A23–A26. Direct payment reports, collection confirmation, reconciliation, receipts, ledger, earnings, issues and rating. | A customer report alone never credits earnings. Confirmation credits once. Mismatches remain open until an audited resolution. All three views agree. |
| P08 · Communications and operations | S12–S13, S21–S23, A01–A02, A35–A36. Persistent inbox, push, deep links, support, alerts and operational counts. | A denied push permission still leaves an inbox entry. Repeated events do not duplicate messages. One issue ID persists through resolution across all roles. |
| P09 · Private Android pilot | Rehearse the eight journeys below, test on physical devices, restore a test backup, distribute private APKs and record defects. | Two clean end-to-end runs per booking path on the release candidate. No unresolved access, data-loss, payment, assignment or handover failures. Team signs off. |
| P10 · Production deployment | Evaluate pilot results, operational support, costs, data retention, privacy, live provider setup, iOS hardware tests and store requirements. | Separate approval for production resources, real dispatch, fees and publication. No automatic launch. |

### 3.1 Development order and feature tests

Read down the table. Each row is a work sequence, not a single completion checkbox. Apply section 5 to every control on every screen. Test the successful route and the variations listed here. Follow [the interaction rules](prototype/APP-LOGIC.md) for branches. A user only sees screens relevant to their state. Prepare the corresponding migration group from section 4 before its first dependent write.

| Order | Build and demonstrate | Edge cases and expected outcome |
|---|---|---|
| 01 · P02 | S01 Welcome first. Launch Customer and Driver, restore session and open the correct next route. | Cold start, resume, corrupt or expired session, offline launch, repeated Continue and protected deep link. No protected content flash or duplicate navigation. |
| 02 | Configure [Firebase Google sign-in](SETUP.md#firebase-authentication), development Google clients, callback URLs and session storage. S02 sign-in → S03 provider choice → S04 return → S05 incomplete profile only. | Cancel, wrong account, lost connection, repeated callback, restart, empty or long name, returning user. One identity, one profile, correct destination. |
| 03 | S06 account help → S07 provider recovery. | Missing provider, abandoned recovery, retry or Back. Return safely without revealing account existence. |
| 04 | S08 email and password → A01 or access denied. S09 deferred. | Check wrong credentials, non-admin denial, refresh, expiry and sign out. |
| 05 | S14 account → S15 edit → S16 settings → S17 notifications → S18 location → S19 sessions → S20 sign-out. | Discard edits, concurrent saves, denied or revoked permissions, sign out and switch accounts. Persist valid choices and remove private cached data. |
| 06 | A27 configuration → A28 units → A29 documents → A30 rules → A31 methods → A32 templates → A33 permissions → A34 audit. | Invalid units, missing fields, disabled payment method, broken template, conflicting edits or unauthorized change. Preserve history and existing booking terms. |
| 07 · P03 | D01 registration → D02 driver → D03 vehicle → D04 checklist → D05 upload → D06 preview → D07 review → D08 pending. | Duplicate vehicle, invalid payload, mixed units, missing or oversized file, failed replacement, repeated submit. Preserve draft, keep files private and create one application. |
| 08 | A03–A04 customer and A05–A06 driver records → A07 queue → A08 review → A09 file → A10 decision → A11 history. D09 corrections → resubmit → D10 decision → D40 renewals. | Wrong owner, expired link, two reviewers, replaced file during review, rejection, expiry or suspension. Only the latest approved vehicle can work. |
| 09 · P04 | D11 availability → D12–D14 route creation and preview → D15 schedule → D16–D21 publish, inspect requests and pause. A12–A14 moderation and A15–A16 route inspection. | Reverse route, repeated stops, overlapping windows, midnight, offline driver, duplicate publish or moderation during search. Exclude unavailable inventory. |
| 10 | Configure maps and manual fallback. C01 choose path → C02 pickup search → C03 pin and landmark → C04 destination and receiver. | Location denied, stale search results, invalid contact, identical stops or unsupported area. Retain valid draft values and allow correction. |
| 11 | C05 load → C06 vehicle and helpers → C07 pickup time. | Exact capacity and just over, unknown dimensions, restricted rotation, missing help at either end, past time and timezone boundaries. Clarify unknowns and reject incompatible choices. |
| 12 | C08 results ↔ C09 filters → C10 detail. | Zero or many results, reset filters, changed price, stale vehicle. Map-only view and List show the same eligible IDs and totals. Recheck before requesting. |
| 13 · P05 | Direct path from C10 → C12 review → C13 waiting. D20 → D26 incoming → D27 response. | Decline, no response, expiry, changed help or rate. Show alternatives or a new offer. Driver acceptance alone cannot commit a booking. |
| 14 | Posted path from C07 → C11 post → C12 → C13. D22 jobs → D23 detail → D24 quote → D25 status. C14 compare. | No bids, multiple bids, withdrawal, counteroffer, late response and duplicate post. Only current eligible offers are selectable. |
| 15 | Both paths → C15 terms → C16 explicit confirmation → C17 assigned. D28–D29 jobs and A17–A18 queue and control. | Race two accepts for one slot, timeout after commit, price revision and retry. One booking ID and agreed amount across roles. Close losing offers only after success. |
| 16 | C27 orders → C28 detail → C29 edit, C30 cancel or C31 repeat. A19 reassignment. | Edit after quote, cancellation during acceptance, unavailable repeat, reassignment after pickup. Revalidate terms, revoke old access and escalate custody conflicts. |
| 17 · P06 | D30 arrival → C18 pickup ↔ D31 verification → D32 transit ↔ C19 tracking → C20 instructions ↔ D33 verification → D34 outcome → C21 completion. A20–A21 monitor events. | Wrong, expired, reused or swapped codes, offline confirmation, stale GPS, locked screen. Require server acknowledgement in order. Stop tracking when finished. |
| 18 | D35 exception → A22 resolution → refresh trip for all roles. | Missing receiver, damage, failed delivery, repeated resolution. Preserve custody history and prevent false completion. |
| 19 · P07 | C22 method → C23 report → C24 status ↔ D36 collection → D37 outcome → C25 receipt → C26 rating. D38–D39 earnings and A23–A24 ledger. | Wrong amount, double tap, delayed confirmation, duplicate rating. Credit once after verified collection. Reconcile amount, currency and receipt ID. |
| 20 | C32 dispute → A25 reconcile → A26 summary. If approved, integrate gateway sandbox before live use. | Denied receipt, partial adjustment, invalid, duplicate or out-of-order provider event. Keep mismatches open and audit every correction. |
| 21 · P08 | Configure push and inbox delivery. S12 inbox → S13 detail. S21 help → S22 report → S23 status ↔ A35 issues → A36 resolution. | Push off, stale token, duplicate event, wrong-account link, failed attachment, concurrent replies. Retain one authorized case and inbox history. |
| 22 | A01 operations dashboard → A02 alerts. Repeat both booking paths from S01 with independent sessions. | Empty queue, stale counts, reconnect, dismissed alert and restricted staff role. Compare totals and links against underlying records. |


## 4. Database roadmap

The [mobile session migration](../backend/README.md#current-mobile-access) starts groups 01 and 03. Staff, audit, documents and review workflows remain planned. Preserve existing migration history.

Use a single hosted development project for shared tests. Keep experiments in fixtures or a disposable local database. Before any real pilot create a separate environment with its own credentials. Never copy live personal data into development.

| Order | Proposed migration group | Checks |
|---|---|---|
| 01 | Profiles, staff invitations, memberships, roles and audit events | Map verified Firebase user IDs as text to Sozo profiles. Test distinct accounts and reject tokens from other projects. Signup cannot assign admin. Test permitted and denied reads and writes. |
| 02 | Vehicle types, units, settings versions, document requirements and payment methods | Validate positive dimensions and supported units. Preserve old settings references. |
| 03 | Drivers, vehicles, applications, document versions, review decisions and private file policies | Restrict upload and review by owner and role. Use temporary access links. Record who reviewed which version. |
| 04 | Availability, routes, stops, listings, load requests, load items and helper requirements | Index common search fields. Check time overlaps, payload, allowed orientation, access and both helper requirements. Unknowns need clarification. |
| 05 | Offers, quote revisions, bookings, assignments and events | Reserve in one transaction. Enforce one active assignment per request and no overlapping vehicle slots. Freeze the accepted price, terms and settings version. |
| 06 | Trips, handover challenges, authorised location samples and exceptions | Separate pickup and delivery. Enforce expiry, retry limits, cooldown, one-time use and server acknowledgement. Never log codes. |
| 07 | Payment reports, ledger entries, receipts, disputes, ratings and adjustments | Store currency and integer amounts in minor units. Deduplicate retries. Correct by audited adjustment. |
| 08 | Notification outbox, inbox, device tokens, preferences, issues and replies | Write booking events and pending notifications together. Retry safely. Restrict issue visibility. |

### Everyday migration procedure

1. Pull the latest main branch and create a short feature branch. Verify the explicit development target with `npm run db:list` and review `npm run db:plan`.
2. Create one descriptive migration file. Add the SQL, constraints, indexes, permissions, Row Level Security policies and tests together. Include a recovery plan for changes affecting existing rows.
3. Have a teammate review the change. On a designated machine or CI with a disposable database, replay migrations from empty, upgrade seeded data and test both allowed and forbidden operations. A dry run only lists pending files.
4. Merge the approved change. The designated deployer applies it from the merged commit to the verified development project. Allow only one deployment at a time. Recheck history, regenerate shared types, test the affected screens and record results.
5. Fix an applied migration with a new migration. Avoid editing the shared schema manually. Never reset a shared or production database. For risky changes, back up and verify recovery first. Add new fields before retiring old ones so installed apps keep working.

Use the [pinned CLI workflow](../backend/README.md#migration-workflow) for planning, applying and verifying changes from backend/migrations.

For a shared database, apply reviewed batches when needed. There is no need to redeploy a migration for a layout change. See [Supabase migrations](https://supabase.com/docs/guides/deployment/database-migrations) and [access policies](https://supabase.com/docs/guides/database/postgres/row-level-security).

## 5. Tests before private distribution

### 5.1 Repeat for each screen, feature and module

1. **Define** the actor, starting record, entry route, every action, expected next route, persisted fields and forbidden transitions. List each field rule and every known edge case before coding. Record unanswered business rules as blocked.
2. **Build one screen** using the reference, shared components and typed API. Add unit tests for each business rule, component tests for interaction and database tests for authorized and denied changes. Include a failing test for each bug before fixing it.
3. **Exercise every control** including Back, close, cancel, retry, disabled actions, links, filters, toggles, sheets, keyboard and focus. Test blank, whitespace, Unicode, malformed, minimum, maximum and just outside each bound. Check loading, empty, one, many, pagination, error and success. Compare small phones, 390 × 844, larger text and desktop Admin.
4. **Interrupt the flow** with slow or lost network, refresh, background, restart, duplicate tap, stale response, session expiry, revoked permissions, simultaneous users and server failure before and after a write. Verify recovery, privacy, correct data after reload and no duplicate events. Record why a case is inapplicable.
5. **Verify the handoff** from the previous screen through this screen to each exit. Verify mobile screens on Android and Admin in a browser. Check backend records and other affected roles. If a destination is unfinished, record that integration as pending. Run the module from its entry after each new connection. Repeat related earlier tests after shared changes.
6. **Record and review** one result per case in the linked ticket. Run `npm run check:mobile` for mobile work, plus `npm run check:backend` for development integration. Add new feature tests to CI. Rerun failed cases after fixes. Keep browser, database and physical-device results separate. A missing test stays pending. Complete the module only after all applicable tests pass and review is recorded.

| Screen / case | Build, environment, role and starting state | Action | Expected UI and stored result | Actual / evidence / defect | Status |
|---|---|---|---|---|---|
| S01-01 | Expo Go, Sozo_Android, both roles signed out | Cold open, double tap Get started, Android Back, Home and recent apps | Correct heading, one S02 preview, one Back to S01, resume at S01 | Both roles passed on Android. No profile writes implemented. | Passed |
| S01-02 | Driver, expired session | Resume protected link | Recover through S11 without exposing job data | Implementation present, live verification pending | Pending |
| S01-03 | Chrome, both roles, reduced motion | Check 320, 390, 430 and landscape 844 px, repeated press, keyboard and Back, direct sign-in URL, unknown link | Action fits, unknown route returns to Welcome | [Screen tests](../tests/screens.test.cjs) passed with malformed local storage ignored | Passed |
| S01-04 | Chrome, both roles, routes already loaded | Go offline, open S02 and return | Both screens usable | [Screen tests](../tests/screens.test.cjs) passed | Passed |
| S01-05 | Installed build, both roles | First run offline, restart with valid and corrupt credentials | Local artwork loads, only verified sessions reach protected data | Requires standalone build and auth integration | Pending |
| S02-01 | Customer and Driver, local Chrome | Open Google twice quickly and close without selecting an account | Single provider flow and usable button after cancellation | Both reached accounts.google.com and recovered | Passed |
| S02-02 | Both web apps | Block pop-ups, check narrow and landscape layouts | Action remains accessible and retryable | [Screen tests](../tests/screens.test.cjs) passed | Passed |
| S02-03 | Provider errors | Map cancellations, network errors, disabled user, bad config, missing token and rate limits | Actionable messages without provider details | [Unit tests](../tests/signIn.test.cjs) cover error mapping only | Passed |
| S02-04 | Sozo_Android with Expo Go | Open S02 and check the native-build notice | No fake login | Both layouts inspected, Driver notice checked | Passed |
| S02-05 | Android callback | Restart during account selection and return | No stuck loading or repeat chooser | Driver passed both restarts with the same signed-in identity. See S04-04 | Passed for Driver |
| S02-06 | Sozo_Android, Customer and Driver APKs | Verify signing certificates and tap Continue with Google | Real Google sign-in | Both matched Firebase and opened Google. Driver returned to S02 on Back. | Passed |
| S02-07 | Customer and Driver Android | Sign in, close the app process, relaunch and tap Get started | S02 shows the saved photo, display name and email without a new prompt | Verified on both APKs using the same Google account. Customer also passed JS reload | Passed |
| S02-08 | Emulator keyboard | Disable stylus writing, focus a temporary shared Field and tap Gboard keys | Full keyboard opens and text appears | Both apps accepted text. Test fields removed | Passed |
| S02-09 | Customer signed in, Driver initially signed out | Open Driver, sign in with the same account, sign out of Driver and cold restart Customer | Driver requires its own login and its sign-out leaves Customer signed in | Verified on Sozo_Android | Passed |
| S02-10 | Driver after sign-out | Choose the same Google account again | S02 shows the profile again | Verified. Both apps left signed in | Passed |
| S02-11 | Both Android apps signed in | Sign out of Customer, cold restart each app, open S02 and sign Customer back in | Customer stays signed out until reauthentication and Driver keeps its session | Passed on Sozo_Android. Google restored the Customer photo, name and email after repeat sign-in | Passed |
| S03-01 | Both signed-in Android apps | Tap Switch account twice and press Back | One native chooser for the correct app, old session retained | Passed on both builds | Passed |
| S03-02 | Customer and Driver | Reopen and choose the same account | Profile returns, controls enabled | Verified on both after the native import fix | Passed |
| S03-03 | Different Google account | Choose a second approved identity | Firebase updates only the initiating app | Simulated credential handoff passed. One real account available | Pending |
| S03-04 | Unit tests | Cancel with and without cached choice, reject missing token, fail exchange and retry | No exchange on cancel, retry works | [Selection tests](../tests/signIn.test.cjs) | Passed |
| S04-01 | Both Android builds | Select the authorized Google account | Loading followed by the verified profile | Observed on both apps | Passed |
| S04-02 | Customer, simulated network error | Open Get help and double-tap Retry | Original inline help verified before S06, one chooser, real account returns | Verified on emulator | Passed |
| S04-03 | Driver, simulated slow failure | Wait for slow message, then press Back on error | Message after 12 seconds, original profile restored | Verified on emulator | Passed |
| S04-04 | Driver, signed in | Stop process at Google chooser and separately while S04 is visible, reopen each time | Last persisted profile accessible, no stuck spinner | Verified with one account. Firebase commit timing unknown | Passed |
| S04-05 | Automated tests | Repeat callbacks, remount, retry, cancel, dismiss, sign-out failure | Only one operation in flight and safe errors | [Sign-in tests](../tests/signIn.test.cjs) | Passed |
| S04-06 | Profile routing | Restore both apps, reject invalid identities and test restrictions | C01 for Customer, D01/D08/D09/D11 by application, S10 restricted | C01 and D01 passed on Android. Other states passed in fixtures. Dedicated live review accounts pending | Partial |

### 5.2 Cross-app release tests


Use two team phones and an admin browser with independent sessions. Record build, device, screen IDs, fictional account, expected result, actual result and evidence in each test ticket. Never attach secrets or real documents.

| Test | Scenario | Pass condition |
|---|---|---|
| T01 | Approval, correction and renewal | Only the reviewed vehicle and current document versions unlock work. Other drivers cannot access files. |
| T02 | Direct booking | Correct route and load match. Driver responds. Customer explicitly confirms even an unchanged price. The same booking ID appears in all three roles. |
| T03 | Posted load | Compare two quotes, counter and accept one. Competing offers close. Timeouts and duplicate taps do not create a second booking. |
| T04 | Settings and concurrency | Change rules after booking. Old terms remain intact. Race two requests for the same slot. Only one wins. |
| T05 | Reassignment and cancellation | Remove access from the old driver, invalidate old codes, require fresh consent where needed and avoid duplicate reservations. Escalate exceptions after pickup. |
| T06 | Delivery and tracking | Deny location, lose network, lock screen, resume, try wrong codes and fail delivery. No false completion. Show manual fallback and recover safely. |
| T07 | Payment dispute | Report payment, deny receipt, resolve through Admin and retry the same event. Ledger, receipt and earnings reconcile once. |
| T08 | Support and notifications | Submit a case, turn push off, reply in Admin and resolve. Test deep links under a different login. Private details remain protected. |

Keep ESLint, Prettier, TypeScript and database policy checks in CI. Add feature unit tests during implementation. Test the web dashboard with Playwright. Use physical Android devices for camera, files, Google sign-in, background GPS, push, keyboards, text scaling, screen readers and reduced motion. Test slow responses, empty results, failures, retries and app restarts. Compare UI with gallery references. Check iOS separately before promising iOS readiness.

## 6. Daily team routine and definition of done

- Pull main, take one ticket, branch by screen or workflow, commit related changes and push the branch daily. Use a pull request and one independent review. Coordinate edits to shared components and schema.
- Report what passed, what comes next and what is blocked. Include screen IDs. Update the [tracker](TRACKER.md), relevant Markdown, design assets and test evidence with each change.
- Mark a screen done only after it matches the reference, uses real test services where needed, handles failure states, passes role checks and device or browser tests, and has a reviewed merge. Give incomplete screens a linked issue. A prototype interaction alone earns no development checkmark.
- Keep environment examples free of secrets. Store privileged keys only on the server. Use personal accounts, MFA and least privilege. Keep signing credentials and recovery access under team control.
- For a failed deployment, pause dependent work, preserve logs without private information, revert the application if compatible and apply a reviewed database correction. Rehearse restoring test data before accepting real records.

## 7. Costs and decisions to revisit

Begin with free allowances and browser testing. Expo Go is useful for early UI. Use development builds for native features including background location and Android remote push. Reuse builds for compatible TypeScript changes. Track the shared build allowance before scheduling new binaries. Keep updates and push behind separate integrations. No paid upgrade without approval.

Before live dispatch, agree on service area, vehicle classes, operating hours, goods restrictions, driver checks, cancellation and dispute rules, who pays, supported languages and location retention. Confirm whether continuous GPS and a payment gateway are required. Start private tests with simulated money. A payment report is never proof of gateway settlement. Verify provider events on the server before enabling online payments.

Review [Expo workspaces](https://docs.expo.dev/guides/monorepos/), [location limitations](https://docs.expo.dev/versions/latest/sdk/location/), [notifications](https://docs.expo.dev/versions/latest/sdk/notifications/), [Expo allowances](https://expo.dev/pricing), [Supabase allowances](https://supabase.com/pricing) and the [pilot decisions](research/PILOT.md) before allocating resources.

## 8. P09 · Private pilot

1. Select a reviewed commit. Verify the lockfile, CI, migration history, API compatibility with older clients and documented restore procedure. Freeze the candidate and record versions.
2. Prepare isolated staging with test identities, storage policies, callback URLs, test provider keys and synthetic data. Rehearse migrations, restore a backup into an isolated environment and verify permissions. Check error reporting removes private data.
3. Finalize separate Customer and Driver app IDs, icons, splash, permissions, version numbers and signing access. Configure development, preview and production build profiles. Build signed private Android APKs and restrict tester access. See [Expo internal distribution](https://docs.expo.dev/build/internal-distribution/).
4. Publish the Admin preview to a restricted HTTPS staging host. Test direct URLs, refresh, staff MFA, denied access and sign-out. Install both mobile builds on team devices. Check clean installation and upgrade with a saved session.
5. Run T01–T08, including two clean runs of each booking path. Measure startup, slow searches, long lists, memory, crash reports and GPS battery use against agreed targets. Check accessibility and network recovery. Fix defects, rebuild and repeat affected tests.
6. Record the candidate, results, remaining risks and owner approval. Keep testing private until a separate launch decision.

## 9. P10 · Deployment and after launch

1. **Approve scope.** Decide Android, Admin and any iOS release separately. Confirm budget, store accounts, privacy disclosures, support contact, account deletion, retention, service area and operating procedures. Keep live payments disabled until separately verified.
2. **Prepare production.** Provision isolated backend, domain, HTTPS, backups and monitoring. Configure production OAuth redirects, map restrictions, push credentials and approved providers. Store secrets in deployment settings. Verify no test accounts, sample data or development endpoints ship.
3. **Deploy backend first.** Confirm target and backup, review migration plan, apply compatible changes through a separately configured production process, deploy functions and check storage, role policies and API health. Current repository migration commands target development. Stop if older clients fail.
4. **Deploy Admin.** From `apps/admin` run `npx expo export --platform web` for the planned static web deployment. Publish the verified output to the chosen HTTPS host with routing appropriate to the export. Test redirects, hard refresh, MFA, restricted routes and logs. Keep the previous export available.
5. **Build and submit each mobile app.** Produce signed Android app bundles for Play and, when approved and tested on iPhone, iOS builds for TestFlight and App Store review. Verify identifiers, signing, versions, screenshots, permission explanations, privacy forms and reviewer access. Test the exact builds on private tracks before submission. Follow [Expo submission guidance](https://docs.expo.dev/deploy/submit-to-app-stores/).
6. **Roll out gradually.** Verify sign-in, availability, both booking routes, handovers, receipts, support and cross-role visibility using controlled test accounts. Monitor crashes, API errors, booking conflicts, delayed alerts and payment discrepancies. Expand only after review.
7. **If checks fail**, pause rollout, disable affected features, restore the last compatible Admin deployment and maintain support for installed mobile versions. Ship a corrected signed build. Use a reviewed forward database fix and rehearse any restore in isolation. Reconcile affected bookings and money before resuming.
8. **After release**, review alerts and support reports daily during rollout. Assign owners for incidents, backup drills, dependency updates and regression tests. Record release versions, migration IDs, known issues, fixes and next tasks in the handoff and tracker.

## P02 · S05 profile confirmation

- Customer and Driver passed on Sozo_Android with one authorized identity. Both saved the existing Firebase name and skipped confirmation on restart after Get started.
- Customer rejected an empty name and normalized repeated spaces on keyboard submission. Driver rejected digits, reopened after Back and handled repeated Continue taps.
- Automated coverage includes missing letters, Unicode names, 60 and 61 characters, changed account, failed save and confirmation matching.
- S04-06 uses the hosted Firebase connection and migration 20261226000100. A missing profile goes to S05 unless a previous matching confirmation can initialize it. Repeated initialization preserves existing status.

## P02 · S06 Account Help

| Check | Result |
|---|---|
| Driver simulated connection failure → S04 Get help → S06 → Android Back | Returned to signed-out S02. Temporary fault removed. |
| Customer Recover account and Get help | Guidance displayed. Hardware and header Back returned to S06. |
| Double-tap Try another account on both apps | One native chooser per attempt. Driver selected the existing account and reached D01. Customer cancelled. |
| Remaining | Verify S21 mail handoff with a configured email client. Test a second identity and missing Play services on suitable devices. |

## P02 · S07 Google recovery

- Customer and Driver use one shared recovery screen. Both returned through the session check to C01 and D01 respectively. Back and guest help navigation passed on Android.
- The launcher uses one fixed URL. Automated tests cover overlapping taps, rapid repeats, retry after a rejected launch and clearing a prior failure.
- Android resolved a handler. External browser steps and a real account reset were deliberately excluded. S21 opens signed-in case history or a guest email draft. Staff triage is still pending.

## P02 · Customer and Driver access follow-up

The real Sozo-Dev mobile_access migration is deployed. Both apps have restriction and expiry handling, session management and confirmed sign-out. Keep S10, S11, S19 and S20 open for verification. Remaining checks include distinct Google identities, simultaneous sessions, invalid credentials, failed revocation, no connectivity and actual restriction changes. Guest account access help uses a user-controlled email draft.

D01 keeps registration visible and allows Continue for limited offline exploration. Continue does not submit an application or approve a driver. Keep availability and jobs gated.

## P02 · Small task handoff

- S08 uses hosted Supabase email and password. A confirmed Admin with a valid session and the `dashboard.view` permission can open the A01 account dashboard and sign out. There is no public signup, Google popup or second step. One Sozo-Dev Admin account is active. Chrome verified login, A01 after refresh, sign-out and S08 after refresh.
- S14 and S16 now link both mobile account menus to S19 and S20. S15 uses a shared Sozo name and optional unverified phone. Migrations 00250 and 00260 are deployed. S15 includes a private photo, preview and explicit save. 00470 enables the inbox, support cases and preference sync. Isolated SQL verifies profile saves and conflicts. Live photo replacement, vehicle onboarding, push delivery and production content remain open.
- S17 saves changed preferences per account and app in Supabase. Check label taps, native switch gestures and reverting edits. S18 manages approximate Android access and links to device settings. Confirm Android permissions after return and plan deletion requests separately. Review the staff migration before deployment. Before enabling A01, verify role removal, expired invitations, cancelled selection, invalid or reused codes, stale sessions and direct access. These changes were not tested in this round.

## Mobile navigation

Customer Home, Orders and Account and Driver Work, Listings, Jobs, Earnings and Account share a persistent tab bar. Closing Account no longer forces a session lookup. Keep resume, expiry, restriction and periodic verification. C27, D16, D28 and D38 require their own data and workflows. Tab selection alone does not complete those screens or grant Driver approval.

### A33 access management

00430 and create-dashboard-user are deployed to Sozo-Dev. The role detail, member list and comparison views are implemented. Verify saved role changes, user creation, assignment and suspension in Sozo-Dev. Test with an approved account only. A34 audit viewer remains separate.

A01 and A33 · 00440 deployed. Use This month by default with 50 records per page. 00520 orders role changes newest first before pagination. Chrome verified Compare roles and isolated tests verified paging.

A01 and A33 · 00450 and 00460 deployed. The original Admin is protected. Customers, Drivers and Administrators have separate access switches in Actions. Use isolated accounts for disable and restore tests.

A01 and A33 · Dashboard layout controls and access filters complete. All access is the default. Changing access filters returns to page one and keeps search and dates.

Admin sign-in, A01 and A33 · Feedback pass complete. Reuse the shared feedback components and extend the isolated Chrome test when adding new Admin actions.

Admin dashboard · Universal search covers Customers, Drivers, Administrators, Roles & permissions, Verification and Documents according to access. The role editor, document rules and account controls share labelled switches.

### S12–S23 · Shared mobile progress

After S05, both Android apps explain missing location and notification permissions. On sign-in and reopening, only missing location is requested through a dedicated screen. Grant permissions runs the requests sequentially. No skip button is provided. D11 still checks location on Go online. S17 and S18 support manual changes. Pending work includes iOS, physical device coverage, push delivery, GPS and live driver availability.

00470 is deployed. The apps support a private inbox, read states, per-app notification preferences, support cases, replies and deletion requests. Shared S15 saves and conflicts are covered in isolated SQL. Continue with A35–A36 staff review, event producers for booking and payment notifications, native push registration and delivery, real-device permission tests and approved production content. Verify actual deletion separately from submitting a request.
