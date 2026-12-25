# Step 6 · Identity and access

Use the Sozo repository root for all app and gallery work. See [setup](SETUP.md). The older sibling Sozo-App folder is a retained copy and does not sync. One lockfile covers both projects. App IDs are provisional.

Mubashir works across all areas on `dev/mubashir`. The Sozoe account owns the organization. Mubashir’s personal Supabase Developer invitation is pending acceptance. No additional team members have been invited. The free Sozo-Dev project in Mumbai is provisioned. All three local configurations passed the read-only Supabase Auth API check. The [second migration](../backend/README.md) retired all four empty app tables and associated functions. All three Auth settings checks passed and the retired endpoints returned 404. Use [Firebase Authentication](SETUP.md#firebase-authentication) for Google sign-in on all three apps. Supabase remains the database. App sign-in, persistent sessions and live bookings are still pending. Browser checks passed on C01, D11 and A01. Recheck native clients after adding authentication.

- C01 Customer has local pickup, drop-off, recent route, Now/Later and two booking previews. No scheduled date, persistence, real search or submission.
- D11 Driver shows a sample truck and map with a local availability toggle. No live GPS, dispatch or earnings.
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

## Next

Firebase console setup is complete for web and Android on [Sozo-Dev Spark](SETUP.md#firebase-authentication). Both local Android files include the debug OAuth clients and are excluded from Git. Keep the existing registrations and web push certificate. SDK integration, actual Google sessions and push delivery remain untested and pending in P02 and P08. No billing enabled.

1. Proceed to P02 in the [roadmap](ROADMAP.md) when ready. Use the [original gallery](../gallery/index.html) for visual decisions. Use Chrome at 390 × 844 for daily work. Finalize names, relationships and new migrations in P02 authentication. Historical examples in backend/history are inactive.
2. Start with S01 Welcome. Record cold start, resume, expired session, offline and repeated Continue results. Follow section 3.1 in order, using section 5 for every feature.
3. Continue S02–S11 for real authentication and recovery before vehicle and booking work. Keep pending native checks separate from browser passes.
4. Follow the [team workflow](../CONTRIBUTING.md). GitHub indicates branch protection cannot be enforced on this private repository under its current plan. Require one independent review and passing checks manually. Verify a fresh checkout on another laptop. Real-device GPS, push, performance, iOS and release builds remain untested.

Only the three entry screens have been started. The roadmap now covers installation through deployment. Update this handoff and the tracker with the last tested screen, evidence, blockers and next screen after each change.
