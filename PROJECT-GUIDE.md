# Sozo · Project guide

Updated 23 December 2026. Start each session with [Sozo context and progress](SOZO.md#progress) and the [handoff checklist](#maintenance-and-handoff). Earlier planning documents use the name Carriage.

## Open the project

Open the **Sozo** folder that contains this guide and the hidden Git directory. On the original Windows computer it is under `Desktop\Project\Sozo`. Keep the folders together. All paths below start at the project root.

| What to do | Where to start |
|---|---|
| Review the app without installing anything | Open [gallery/index.html](gallery/index.html) in a browser |
| Find a specific screen | [Screen map](gallery/index.html#map) or [clickable inventory](SOZO-SCREEN-OVERVIEW.md) |
| Examine or download the artwork | [Assets](gallery/index.html#assets) |
| Rehearse a sample delivery | [Try flow](gallery/index.html#flow) and [walkthrough instructions](gallery-src/README.md) |
| Review intended behavior and edge cases | [Interaction and state specification](SOZO-APP-LOGIC.md) |
| Review earlier visual comparisons | [Comparison sheet](design/review/index.html) and [audit notes](design/review/README.md) |

The gallery has 23 shared and authentication screens, 32 customer screens, 40 driver screens and 36 admin screens. Each is a visual preview. The guided walkthrough implements a smaller connected flow. Use one browser tab and fictional data. Switching roles simulates different people on the same device.

The walkthrough covers sample Google entry, document review and corrections, availability, a single order, a counteroffer, pickup and delivery codes, simulated tracking and cash confirmation. Real authentication, private file uploads, dispatch, live GPS, transfers, push notifications and a shared backend remain future work. The service does not have a production deployment, APK or iOS build.

## Run locally on Windows

The portable HTML includes its artwork and runs offline. To use the local server, open PowerShell and run the following from the Desktop project folder.

```powershell
Set-Location -LiteralPath (Join-Path ([Environment]::GetFolderPath('DesktopDirectory')) 'Project\Sozo')
node gallery-src/preview.cjs
```

Open [the local preview](http://127.0.0.1:5173/). If it is already running, reuse it. To stop a foreground server press Ctrl+C in its terminal. For a phone on the same trusted Wi-Fi network, run the following instead.

```powershell
node gallery-src/preview.cjs --wifi
```

Open the printed Wi-Fi URL on the phone. The address can change. On the phone, localhost refers to the phone itself. The preview server only serves the generated HTML. It does not serve the documents, original images or Git folder. If no Wi-Fi URL appears, check the Wi-Fi adapter, private network and firewall settings. This HTTP preview is for synthetic data.

Browser demo state uses local storage on the browser and origin that created it. Opening the HTML from its new file path can start a new demo. Using the same local server address normally keeps the previous demo. The app does not synchronize between devices.

## Edit and rebuild

Previewing the saved gallery needs no build tools. To edit it, install Node.js with npm. The clean build was verified with Node.js 22.22.3 and sharp 0.34.5. Run `npm ci` on a fresh clone or after the lockfile changes. For later builds, run only `npm run build`.

```powershell
npm ci
npm run build
```

Refresh the browser after each build. There is no automatic build watcher. Direct edits to the generated [HTML](gallery/index.html) are overwritten.

| Source file | Responsibility |
|---|---|
| [gallery.template.html](gallery-src/gallery.template.html) | Gallery shell, phone presets, focus mode, common styles, base screens, SVG icons, maps and illustrations |
| [inventory.js](gallery-src/inventory.js) | Screen IDs, role groupings, alternate states, next screens and cross-role links |
| [screens.js](gallery-src/screens.js) and [screens.css](gallery-src/screens.css) | Shared layouts, booking selection panels (`bookingPicker` and `bindPicker`), checkboxes, home screens, interactive pickup, map, receiver, load and vehicle forms (C02–C06), sample vehicle limits and fit estimates |
| [admin.js](gallery-src/admin.js) | Compact admin screen previews |
| [sign-in.js](gallery-src/sign-in.js) | Shared S02–S05 sample screens and name validation. No external login or credentials. |
| [driver-setup.js](gallery-src/driver-setup.js) | Shared D01–D07 application forms, validation, sample attachment states and submission review. Try flow persists the draft. Gallery changes last until reload. |
| [driver-review.js](gallery-src/driver-review.js) | Sample submission versions, India-time document deadlines, renewal, pickup eligibility and continued access during an assigned job. Tested by check_booking_state.cjs and check_phase1.cjs. |
| [journey.js](gallery-src/journey.js) | Guided entry, role switcher, stop, load and vehicle navigation, driver setup, sample review and work dashboards |
| [timing.js](gallery-src/timing.js) | C07 shared pickup sheet, sample India time windows, validation and gallery return paths |
| [carriers.js](gallery-src/carriers.js) | C08 listing search, map positions, C09 filter sheet, C10 listing details, C11 handoff, gallery request comparison and C13 elapsed time, response previews and retry state. Keep the marker IDs aligned with the driver IDs in request.js. Vehicle class determines artwork and capacity. |
| [request.js](gallery-src/request.js) | C11 editable summary, missing details, shared C12 review and submission checks, customer draft, vehicle matching, handling fees, load and access summaries, pickup times, carrier selection, open requests and confirmation |
| [quotes.js](gallery-src/quotes.js) | C14–C17 quote comparison, ten-minute expiry, revisions and assignment. |
| [check_phase1.cjs](gallery-src/check_phase1.cjs) | Runs both booking paths against the built gallery with isolated browser storage. See [test steps](gallery-src/README.md#phase-1-checks). |
| [booking-state.js](gallery-src/booking-state.js) | Shared rules for moving between booking steps. Run `node gallery-src/check_booking_state.cjs` to check sample paths, rejected transitions, quote totals and expiry boundaries. |
| [flow.js](gallery-src/flow.js) and [flow.css](gallery-src/flow.css) | Booking transitions, local data, validation, exceptions, handover and payment demo |
| [assets.js](gallery-src/assets.js) and [assets.css](gallery-src/assets.css) | Asset previews and SVG and WebP downloads. The C08 portrait map uses the default search, fares and pin positions from [carriers.js](gallery-src/carriers.js). Check the SVG alongside C08 after changing the map crop or marker styling. |
| [build.cjs](gallery-src/build.cjs) | Embeds the scripts, CSS and three artwork files into one portable HTML file |
| [preview.cjs](gallery-src/preview.cjs) | Local server on port 5173 with optional Wi-Fi access |

When adding a screen, assign a stable ID in the inventory, implement its layout and navigation, update the screen overview and decision rules, then rebuild. Change walkthrough behavior separately. Keep placeholder records consistent across roles. Use the desktop phone menu for layout comparisons. Redmi previews are approximate. Actual device browser chrome and Android scaling can change the usable space.

## Documentation and artwork

| Topic | Files |
|---|---|
| Product context and design rules | [PRODUCT.md](PRODUCT.md), [DESIGN.md](DESIGN.md) |
| Screens and implementation decisions | [Screen overview](SOZO-SCREEN-OVERVIEW.md), [app logic](SOZO-APP-LOGIC.md), [gallery planning history](SOZO-GALLERY-PLAN.md) |
| Technical proposals and dependencies | [Technical plan](SOZO-TECHNICAL-PLAN.md), [pilot notes](SOZO-PILOT.md), [earlier technical research](TECH.md), [capacity notes](COST-AND-CAPACITY.md) |
| Visual research | [References](design/REFERENCES.md), [moodboard](design/Carriage-board.svg), original screenshots in the local `Reference Folder/`, [prompt book](SOZO-SCREEN-PROMPTS.md) |
| Design source material | [Original scene PNGs](design/art/), [concept screens](design/screens/README.md), [review captures](design/review/). Earlier images show prior revisions. |
| Historical material | [Original project research](README.md), [research log template](research.example.csv) |

The sibling DreamCabs project remains separate. Some historical notes point to its source files on the original computer. Those links are for context only. Its files are not required by the gallery. Keep external reference images separate from interface assets.

## Keep the project in sync

Run Git commands from the project root. Check the current branch and working tree before you edit. On a clean `main` branch with its upstream configured, bring in remote commits with a fast-forward pull.

```powershell
git status --short --branch
git pull --ff-only
```

After editing, rebuild if you changed gallery code or artwork. Stage only the files you intend to share. For example, a change to the booking flow and its progress note might use the commands below. Review the staged changes before committing.

```powershell
git add -- gallery-src/flow.js gallery/index.html SOZO.md
git diff --cached --stat
git diff --cached -- gallery-src/flow.js SOZO.md
git commit -m "Update the booking flow and progress notes"
git push
git status --short --branch
```

If a pull or push reports diverging histories, inspect `git log --oneline --graph --all -15` and reconcile the changes before trying again. GitHub receives commits when you push. Browser demo state stays on the device.

## Maintenance and handoff

Update the relevant documentation in the same change as every Sozo UI, behavior, code or setup change. Keep Mubashir’s existing design unless a redesign is requested. Preserve the original heights of rows, illustrations, panels and buttons on future screens. Leave spare vertical space free instead of stretching content to fill it. Check the current working tree alongside the latest notes when resuming work.

1. Update [Progress](SOZO.md#progress) with the date, affected screen IDs or files, what changed, what was actually checked and what remains open. Keep earlier verification results tied to their original revision.
2. For UI or navigation changes, check the [screen overview](SOZO-SCREEN-OVERVIEW.md) and [implementation ledger and routes](SOZO-APP-LOGIC.md#11--implementation-ledger). Distinguish gallery behavior, Try flow behavior and planned features.
3. Update the [walkthrough](gallery-src/README.md) when review steps, sample data or limitations change. Update this guide for changes to setup, source files or build steps. Update design or product specifications when an agreed requirement changes.
4. Rebuild the portable gallery after source or artwork edits, check the affected links and compare the documentation with the resulting behavior. Leave historical research and earlier review captures intact.

### Prototype regression checks

After rebuilding, run `node gallery-src/check_booking_state.cjs` for booking transitions, pricing, approval revisions and document expiry. Run `node gallery-src/check_phase1.cjs` with [the optional test dependency](gallery-src/README.md#phase-1-checks) for both booking paths, sign-in, application review and renewal. This second check uses the built HTML in isolated storage. Use the [manual checklist](gallery-src/README.md#phase-2-checks) to verify the visible controls in Chrome.

### Optional browser checks

The two optional Python checks use Playwright and Chromium. Run these commands in a Python environment with pip available.

```powershell
python -m pip install playwright
python -m playwright install chromium
python gallery-src/check_flow.py
python gallery-src/check_journey.py
```

The first script checks booking, counteroffers, failed codes and cash disputes. The second checks driver approval, corrections, tracking and payment. Both run at three viewport sizes and refresh selected images in `design/review/`. Inspect those changes before staging. Preserve the original comparison images. See [compare.py](gallery-src/compare.py) for the comparison tool.

The [blank field log](research.example.csv) contains headers only. Use a separate `research.csv` for local notes. Git ignores that file, `Reference Folder/`, local credentials covered by `.gitignore` and installed dependencies. Keep real records outside the repository and back up local-only material separately. Use `git status --ignored --short` to check exclusions.
