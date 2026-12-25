# Sozo development roadmap

**Goal** — Run both booking paths privately on two Android phones and an admin browser, backed by one test database. A customer and an approved driver must agree on the load, help, time and price, verify both handovers and see the same payment outcome as the operator.

**Status** — The [workspace](SETUP.md) includes early C01, D11 and A01 screens with fictional data. The [gallery](../gallery/index.html) demonstrates 131 screens with fictional data. It is the visual reference. The [screen checklist](TRACKER.md) tracks new implementation work separately. No store registration, subscriptions, production deployment or real customer data are part of this milestone.

## 1. Start tomorrow

| Day | Developer 1 · Customer | Developer 2 · Driver | Developer 3 · Admin and backend | Team checkpoint |
|---|---|---|---|---|
| 1 | Use the shared Sozo repository, npm workspaces and Customer entry | Add Driver entry, verify phone connection | Add Admin web entry, configure checks and development environment example | Everyone clones the same commit, runs npm ci and starts their own app. Document commands and versions. |
| 2 | Build shared text, buttons, inputs and colour tokens | Add shared sheets, loading, empty and error states | Define role, vehicle and booking types and sample records with both app owners | All three import the same components and types. Agree on field names, IDs, units and errors. |
| 3 | Build C01 with the two booking actions using fixtures | Build D11 with availability and a sample vehicle | Build A01 with sample queues. Prepare the first reviewed migration | Compare against the original at 390 × 844. Record any differences. |
| 4 | Test C01 navigation and draft persistence | Prove a development build can run on a phone. Test a short location sample with permission | Link the development project, apply reviewed migrations, seed fictional users and test access rules | Show each user can read their own profile and cannot read another user's private record. Report blockers. |
| 5 | Demonstrate both C01 entry paths | Demonstrate D11 and report device limits | Demonstrate A01 and the access test results | Review together, fix blockers and estimate the next phase from measured progress. |

This is a proposed first sprint for three available developers. Carry incomplete tasks forward. A mock screen or a scheduled date does not count as a passed test.

## 2. Architecture and ownership

Use the **Sozo** repository for the three app entry points and the original gallery. Keep gallery sources in gallery-src and app sources in apps and packages. This plan replaces the earlier Angular/Ionic recommendation for new development. Retain the [business rules](prototype/APP-LOGIC.md), [screen inventory](prototype/SCREEN-OVERVIEW.md) and [design reference](prototype/DESIGN.md).

| Area | Choice and responsibility |
|---|---|
| Customer and Driver | React Native, Expo, Expo Router and TypeScript. Separate app identifiers, sessions and builds. Developer 1 owns Customer, Developer 2 owns Driver. |
| Admin | Developer 3 owns a responsive Expo Web app. Validate tables, keyboard navigation and file review in a desktop browser early. |
| Shared | npm workspaces with apps/customer, apps/driver, apps/admin and packages/ui, packages/types, packages/api. Add tests, docs and backend/migrations, backend/functions. Share UI, validation, API calls and types. Keep role-specific routes in their apps. |
| Backend | Supabase Auth, PostgreSQL, private Storage, Realtime and TypeScript Edge Functions. SQL migrations for database rules and atomic writes. Developer 3 owns shared deployments. Each feature owner writes tests and can propose migrations. |
| Tooling | VS Code, GitHub, Node LTS compatible with the selected Expo SDK, npm and one committed lockfile. Record versions and environment setup. Use a standalone Android emulator or a team phone for daily development and a browser for Admin. |
| External services | Start with manual landmarks, test locations, in-app inbox and cash simulation. Use adapters for maps, Expo Push, file uploads and payments. Retain provider-independent booking IDs. |

Keep Mubashir’s layout, spacing, type, icons, artwork, animations, screen numbers and control positions. Rebuild the components in React Native. Use Citron in the app while preserving the gallery palette. The [Citron study](../design/review/citrus.html) remains a preview. Preserve the original scrolling behaviour. Exclude gallery role switching, scenario overrides and fake Google screens from real builds.

**Before parallel feature work** agree on the shared booking states, request and response examples, errors, retry behaviour, time zones, money units and who can change each field. Use fictional users in different sessions. Avoid waiting for Developer 3 by building against the same fixtures and then replacing each fixture with the real service.

## 3. Delivery phases

Each phase ends with a demonstration and a recorded test result. The screen checklist assigns each screen to its main delivery phase. Early demonstrations may use a smaller part of a later screen.

| Phase | Screens and work | Evidence required to finish |
|---|---|---|
| P01 · Foundation | First sprint above. Establish the three entry points, shared UI and continuous checks. Test native location and push feasibility early. | Fresh checkout runs on another laptop. Customer and Driver open on phones and Admin opens in a browser. Record any unsupported native features. |
| P02 · Access and settings | S01–S11, S14–S20, A27–A34. Real Google sign-in and return, profile, invited staff MFA, permissions, configuration, audit and sign-out. | Cancelled sign-in and expired sessions recover. Uninvited users cannot gain staff access. Settings versions affect new work only. |
| P03 · Driver approval | D01–D10, D40, A03–A11. Vehicle payload, dimensions and units, private documents, review, corrections, suspension and renewal. | Approve one vehicle, return another for correction, replace a file and simulate expiry. An unapproved or expired driver cannot publish or accept. |
| P04 · Supply and discovery | D11–D21, A12–A16, C01–C10. Availability, directional routes, listings, pickup, receiver, load, timing, helpers, list and map filters. | Only approved, available matches appear. Map and list return the same IDs. Test oversize, overweight, missing dimensions, opposite direction, stale availability and zero results. |
| P05 · Booking and quotes | C11–C17, C27–C31, D22–D29, A17–A19. Direct request and posted load, timed offers, counteroffers, confirmation, history, edits, cancellation and reassignment. | Complete both paths across independent accounts. Two simultaneous accepts yield one assignment. Stale quotes fail. A material change needs fresh agreement. |
| P06 · Trip execution | C18–C21, D30–D35, A20–A22. Pickup, navigation, authorised tracking, delivery, failed handovers and operator resolution. | Wrong, expired or reused codes fail. Delivery cannot precede pickup. Loss of signal shows the last update. Location sharing stops when the trip ends. |
| P07 · Money and receipts | C22–C26, C32, D36–D39, A23–A26. Direct payment reports, collection confirmation, reconciliation, receipts, ledger, earnings, issues and rating. | A customer report alone never credits earnings. Confirmation credits once. Mismatches remain open until an audited resolution. All three views agree. |
| P08 · Communications and operations | S12–S13, S21–S23, A01–A02, A35–A36. Persistent inbox, push, deep links, support, alerts and operational counts. | A denied push permission still leaves an inbox entry. Repeated events do not duplicate messages. One issue ID persists through resolution across all roles. |
| P09 · Private Android pilot | Rehearse the eight journeys below, test on physical devices, restore a test backup, distribute private APKs and record defects. | Two clean end-to-end runs per booking path on the release candidate. No unresolved access, data-loss, payment, assignment or handover failures. Team signs off. |
| P10 · Later release decision | Evaluate pilot results, operational support, costs, data retention, privacy, live provider setup, iOS hardware tests and store requirements. | Separate approval for production resources, real dispatch, fees and publication. No automatic launch. |

**First working booking before full coverage** — After P02, connect a small path through P03–P07 first. Use one test driver, one vehicle, one route and one customer. Approve in A07–A11, go online in D11, submit via C01–C10, respond in D26–D27, confirm in C16, verify in D31 and D33 and confirm cash in D36–D37. Check A17 and A23. Then complete remaining variations including posted loads. Keep this rehearsal green after each merge.

## 4. Database roadmap

Use a single hosted development project for shared tests. Keep experiments in fixtures or a disposable local database. Before any real pilot create a separate environment with its own credentials. Never copy live personal data into development.

| Order | Proposed migration group | Checks |
|---|---|---|
| 01 | Profiles, staff invitations, memberships, roles and audit events | Link profiles to Auth user IDs. Signup cannot assign admin. Test permitted and denied reads and writes. |
| 02 | Vehicle types, units, settings versions, document requirements and payment methods | Validate positive dimensions and supported units. Preserve old settings references. |
| 03 | Drivers, vehicles, applications, document versions, review decisions and private file policies | Restrict upload and review by owner and role. Use temporary access links. Record who reviewed which version. |
| 04 | Availability, routes, stops, listings, load requests, load items and helper requirements | Index common search fields. Check time overlaps, payload, allowed orientation, access and both helper requirements. Unknowns need clarification. |
| 05 | Offers, quote revisions, bookings, assignments and events | Reserve in one transaction. Enforce one active assignment per request and no overlapping vehicle slots. Freeze the accepted price, terms and settings version. |
| 06 | Trips, handover challenges, authorised location samples and exceptions | Separate pickup and delivery. Enforce expiry, retry limits, cooldown, one-time use and server acknowledgement. Never log codes. |
| 07 | Payment reports, ledger entries, receipts, disputes, ratings and adjustments | Store currency and integer amounts in minor units. Deduplicate retries. Correct by audited adjustment. |
| 08 | Notification outbox, inbox, device tokens, preferences, issues and replies | Write booking events and pending notifications together. Retry safely. Restrict issue visibility. |

### Everyday migration procedure

1. Pull the latest main branch and create a short feature branch. Check which project is linked. Use a fresh development project or baseline an existing schema before the first push.
2. Create one descriptive migration file. Add the SQL, constraints, indexes, permissions, Row Level Security policies and tests together. Include a recovery plan for changes affecting existing rows.
3. Have a teammate review the change. On a designated machine or CI with a disposable database, replay migrations from empty, upgrade seeded data and test both allowed and forbidden operations. A dry run only lists pending files.
4. Merge the approved change. Developer 3 applies it from the merged commit to the linked development project. Allow only one deployment at a time. Recheck history, regenerate shared types, test the affected screens and record results.
5. Fix an applied migration with a new migration. Avoid editing the shared schema manually. Never reset a shared or production database. For risky changes, back up and verify recovery first. Add new fields before retiring old ones so installed apps keep working.

**Once for the repository** — Install and pin the Supabase CLI as a development dependency and initialise the supabase directory if it does not exist.

~~~sh
npm install --save-dev supabase
npx supabase init
~~~

**On the designated deployment machine** — Substitute the actual development project reference. Keep credentials out of Git.

~~~sh
npx supabase login
npx supabase link --project-ref YOUR_DEV_PROJECT_REF
npx supabase migration list
~~~

**Example on a feature branch** — The command creates an empty SQL file. Write and test the migration before review.

~~~sh
npx supabase migration new add_vehicle_capacity
~~~

**After review and merge** — Confirm the target and pending files before running the write command.

~~~sh
npx supabase migration list
npx supabase db push --dry-run
npx supabase db push
npx supabase migration list
~~~

For a shared database, apply reviewed batches when needed. There is no need to redeploy a migration for a layout change. See [Supabase migrations](https://supabase.com/docs/guides/deployment/database-migrations) and [access policies](https://supabase.com/docs/guides/database/postgres/row-level-security).

## 5. Tests before private distribution

Use two phones and an admin browser with independent sessions. Record build, device, screen IDs, fictional account, expected result, actual result and evidence in each test ticket. Never attach secrets or real documents.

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

Run TypeScript checks, lint, unit tests and database policy tests in CI. Test the web dashboard with Playwright. Use physical Android devices for camera, files, Google sign-in, background GPS, push, keyboards, text scaling, screen readers and reduced motion. Test slow responses, empty results, failures, retries and app restarts. Compare UI with gallery references. Check iOS separately before promising iOS readiness.

## 6. Daily team routine and definition of done

- Pull main, take one ticket, branch by screen or workflow, commit related changes and push the branch daily. Use a pull request and one independent review. Coordinate edits to shared components and schema.
- Report what passed, what comes next and what is blocked. Include screen IDs. Update the [tracker](TRACKER.md), relevant Markdown, design assets and test evidence with each change.
- Mark a screen done only after it matches the reference, uses real test services where needed, handles failure states, passes role checks and device or browser tests, and has a reviewed merge. Give incomplete screens a linked issue. A prototype interaction alone earns no development checkmark.
- Keep environment examples free of secrets. Store privileged keys only on the server. Use personal accounts, MFA and least privilege. Keep signing credentials and recovery access under team control.
- For a failed deployment, pause dependent work, preserve logs without private information, revert the application if compatible and apply a reviewed database correction. Rehearse restoring test data before accepting real records.

## 7. Costs and decisions to revisit

Begin with free allowances, an Android emulator or a team phone, and browser testing. Expo Go is useful for early UI. Use development builds for native features including background location and Android remote push. Reuse builds for compatible TypeScript changes. Track the shared build allowance before scheduling new binaries. Keep updates and push behind separate integrations. No paid upgrade without approval.

Before live dispatch, agree on service area, vehicle classes, operating hours, goods restrictions, driver checks, cancellation and dispute rules, who pays, supported languages and location retention. Confirm whether continuous GPS and a payment gateway are required. Start private tests with simulated money. A payment report is never proof of gateway settlement. Verify provider events on the server before enabling online payments.

Review [Expo workspaces](https://docs.expo.dev/guides/monorepos/), [location limitations](https://docs.expo.dev/versions/latest/sdk/location/), [notifications](https://docs.expo.dev/versions/latest/sdk/notifications/), [Expo allowances](https://expo.dev/pricing), [Supabase allowances](https://supabase.com/pricing) and the [pilot decisions](research/PILOT.md) before allocating resources.
