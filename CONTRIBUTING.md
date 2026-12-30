# Working on Sozo

Use [First day on Sozo](docs/NEW-DEVELOPER.md) for a fresh setup. Confirm the agreed base commit with the maintainer before branching from work that has yet to merge into main.

Mubashir is the current developer and works on `dev/mubashir`. Every developer can work on Customer, Driver, Admin, shared packages, backend, tests and documentation. Claim a task before editing and coordinate shared changes. Assign one person per migration deployment. Project permissions and independent reviews still apply.

Start from an up-to-date `main`. Create a short-lived branch for each change, such as `feature/customer-pickup`. Avoid committing directly to `main`.

1. Follow [setup](docs/SETUP.md). Run `npm run check:mobile` and verify mobile changes on Android. For Admin changes, start Admin and run `node --test tests/adminFeedback.test.cjs`. Run `npm run build` after gallery changes.
2. Push your branch and open a pull request to `main`. Include the screen IDs, test results and any changes to shared data or migrations.
3. Ask another developer to review. Wait for one approval, resolved conversations and a green **Sozo checks** result. Request another review after changing approved code.
4. Merge only after these conditions are met. Follow this process manually whenever GitHub cannot enforce repository rules.

Before review, run `npm run lint` and `npm run format:check`. Use `npm run format` to fix formatting and review the diff. See [code quality](docs/SETUP.md#code-quality).

Use the [shared request rules](docs/SETUP.md#shared-requests) for new API calls. Test both error responses and thrown failures, including retries after a lost connection.

GitHub Actions runs ESLint, Prettier, TypeScript, local documentation links, isolated database and request tests, the gallery build and Chrome tests for C01, D11 and A01 on pull requests to main and pushes to main. This does not test native devices or production services.
