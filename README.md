# Sozo

[Team workflow and code review](CONTRIBUTING.md) · [Automated checks](.github/workflows/checks.yml)

Sozo connects customers, goods carriers and operations staff. The Expo apps currently use fictional data. No live dispatch, payment or sign-in is connected.

## Run the apps

Install Node.js 22.22.3 and npm 10.9.8 or compatible versions. From the repository root, run `npm ci` once, then start each app in its own terminal.

| App | Entry screen | Command | Local preview |
| --- | --- | --- | --- |
| Customer | C01 · Home | `npm run customer` | [Customer](http://localhost:8091) |
| Driver | D11 · Work | `npm run driver` | [Driver](http://localhost:8092) |
| Admin | A01 · Operations | `npm run admin` | [Web dashboard](http://localhost:8093) |

See [Android and browser setup](docs/SETUP.md) and [current handoff](docs/HANDOFF.md). With Chrome installed and all three servers running, use `npm run check` for ESLint, Prettier, TypeScript, documentation links, isolated database tests and browser tests.

## Explore the prototype

Open the [offline gallery](gallery/index.html) to review all 131 screens, [assets](gallery/index.html#assets) and the [guided walkthrough](gallery/index.html#flow). The gallery includes more flows than the working apps. Edit the prototype in `gallery-src/`, run `npm run build` to regenerate the HTML and `npm run preview` to serve it locally.

## Find your way around

| Location | Purpose |
| --- | --- |
| [apps](apps/) | Customer, Driver and Admin entry points |
| [packages](packages/) | Shared UI, [request handling](docs/SETUP.md#shared-requests), sample API data and types |
| [backend](backend/README.md) | Development database, migrations and access tests |
| [tests](tests/) | Workspace checks |
| [docs](docs/README.md) | Setup, decisions, roadmap and research |
| [design](design/REFERENCES.md) | Artwork, reference screens and visual reviews |
| [gallery-src](gallery-src/README.md) | Prototype source and regression checks |

Use [the roadmap](docs/ROADMAP.md) for milestones and [the tracker](docs/TRACKER.md) for individual screens. Keep credentials and private research out of Git.
