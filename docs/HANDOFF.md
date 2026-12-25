# Step 3 · Local foundation

Use the Sozo repository root for all app and gallery work. See [setup](SETUP.md). The older sibling Sozo-App folder is a retained copy and does not sync. One lockfile covers both projects. No app deployment or database connection. App IDs are provisional.

- C01 Customer has local pickup, drop-off, recent route, Now/Later and two booking previews. No scheduled date, persistence, real search or submission.
- D11 Driver shows a sample truck and map with a local availability toggle. No live GPS, dispatch or earnings.
- A01 Admin has a responsive web queue, search, sorting, trip dialogs, overdue reviews and exceptions. The map is static. Secondary navigation includes placeholders.
- packages/ui owns components and artwork. packages/types holds roles, trips and vehicles. packages/api holds fictional records.

## Repository maintenance

Use the [documentation index](README.md) for the new locations of planning, prototype and research files. Run `node --test tests/docs.test.cjs` after moving documents. This checks local file targets without starting the application servers. Historical design comparisons and the local research log are retained.

## Verification

Chrome covered both customer previews, availability, search, empty results, dialog dismissal and exceptions. Admin widths tested at 320, 390, 768, 1024 and 1440 pixels. Expo Go 58.0.7 on Sozo_Android opened C01 pickup and switched D11 online. Keep Expo initialization before router imports in mobile index.ts to prevent the native EventEmitter startup error.

## Next

1. Complete shared inputs, feedback states, skeletons, motion and accessibility. Review fidelity at 390 × 844.
2. Agree on booking contracts and permissions. Replace preview sheets with routes including C02, C04, C07, C11 and D12.
3. Review the first migration, authentication and access tests before connecting a development database.
4. Follow the [team workflow](../CONTRIBUTING.md). GitHub indicates branch protection cannot be enforced on this private repository under its current plan. Require one independent review and passing checks manually. Verify a fresh checkout on another laptop. Real-device GPS, push, performance, iOS and release builds remain untested.

Only the three entry screens have been started. Follow the original roadmap and update this handoff after changes.
