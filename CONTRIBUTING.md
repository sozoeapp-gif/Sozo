# Working on Sozo

Start from an up-to-date `main`. Create a short-lived branch for each change, such as `feature/customer-pickup`. Avoid committing directly to `main`.

1. Follow [setup](docs/SETUP.md). Run `npm run check` with the three servers running. Run `npm run build` after gallery changes.
2. Push your branch and open a pull request to `main`. Include the screen IDs, test results and any changes to shared data or migrations.
3. Ask another developer to review. Wait for one approval, resolved conversations and a green **Sozo checks** result. Request another review after changing approved code.
4. Merge only after these conditions are met. Follow this process manually whenever GitHub cannot enforce repository rules.

GitHub Actions runs TypeScript, local documentation links, the gallery build and Chrome tests for C01, D11 and A01 on pull requests to main and pushes to main. This does not test native devices or production services.
