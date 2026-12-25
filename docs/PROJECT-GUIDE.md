# Sozo · Project guide

**Development** · Use this Sozo root for both the [app workspace](SETUP.md) and the gallery. See the [app handoff](HANDOFF.md).

**New application** · [Development roadmap](ROADMAP.md) · [131-screen checklist](TRACKER.md)

Updated 23 December 2026. Start each session with [Sozo context and progress](../SOZO.md#progress) and the [handoff checklist](#maintenance-and-handoff). Earlier planning documents use the name Carriage.

## Open the project

Open the **Sozo** folder that contains this guide and the hidden Git directory. On the original Windows computer it is under `Desktop\Project\Sozo`. Keep the folders together. All paths below start at the project root.

| What to do | Where to start |
|---|---|
| Review the app without installing anything | Open [gallery/index.html](../gallery/index.html) in a browser |
| Find a specific screen | [Screen map](../gallery/index.html#map) or [clickable inventory](prototype/SCREEN-OVERVIEW.md) |
| Examine or download the artwork | [Assets](../gallery/index.html#assets) |
| Rehearse a sample delivery | [Try flow](../gallery/index.html#flow) and [walkthrough instructions](../gallery-src/README.md) |
| Review intended behavior and edge cases | [Interaction and state specification](prototype/APP-LOGIC.md) |
| Review earlier visual comparisons | [Comparison sheet](../design/review/index.html) and [audit notes](../design/review/README.md) |

The gallery has 23 shared and authentication screens, 32 customer screens, 40 driver screens and 36 admin screens. Gallery controls use in-memory examples. The guided walkthrough implements a smaller connected flow. Use one browser tab and fictional data. Switching roles simulates different people on the same device.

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

Refresh the browser after each build. There is no automatic build watcher. Direct edits to the generated [HTML](../gallery/index.html) are overwritten.

| Source file | Responsibility |
|---|---|
| [gallery.template.html](../gallery-src/gallery.template.html) | Gallery shell, phone presets, focus mode, common styles, base screens, SVG icons, maps and illustrations |
| [inventory.js](../gallery-src/inventory.js) | Screen IDs, role groupings, alternate states, next screens and cross-role links |
| [screens.js](../gallery-src/screens.js) and [screens.css](../gallery-src/screens.css) | Shared layouts, booking selection panels (`bookingPicker` and `bindPicker`), checkboxes, home screens, interactive pickup, map, receiver, load and vehicle forms (C02–C06), sample vehicle limits and fit estimates |
| [check_compact.cjs](../gallery-src/check_compact.cjs) | Keyboard space simulation, C05/D03 validation, accessible control names and A28 picker focus. |
| [check_vehicle.cjs](../gallery-src/check_vehicle.cjs) | D02–D11 → A08–A11 → C05 and C08–C10. Chrome checks for eligibility, dimensions and filters. |
| [check_shared.cjs](../gallery-src/check_shared.cjs) | Local Chrome tests for new booking settings, payment reconciliation, support privacy, driver replacement and exceptions. |
| [check_admin.cjs](../gallery-src/check_admin.cjs) | Local Chrome walkthroughs at 320 and 390 pixels for A01–A36 |
| [sign-in.js](../gallery-src/sign-in.js) | Shared S02–S05 sample screens and name validation. No external login or credentials. |
| [driver-listings.js](../gallery-src/driver-listings.js) | D16–D21 · Create a listing, edit payload and prices, preview, publish, pause, resume and close. |
| [driver-jobs.js](../gallery-src/driver-jobs.js) | D22–D28 · Filter open loads, review access, send or revise an itemised quote, withdraw, decline and reopen jobs. |
| [driver-trip.js](../gallery-src/driver-trip.js) | D29–D35 · C18–C21 and driver pickup, tracking, delivery and handover problems share the guided booking. Delivery leaves payment pending. |
| [payment.js](../gallery-src/payment.js) | D36–D39 · C22–C26, C32 and driver collections support cash and direct UPI reports, mismatches, local review, receipts, ratings and earnings. |
| [orders.js](../gallery-src/orders.js) | C27–C31 · Orders, history, request edits and repeat bookings are interactive. C30 retains its original cancellation controls. |
| [support.js](../gallery-src/support.js) | S21–S23 · Help links the current booking to a local case with a topic, description, optional photo check and follow-up notes. |
| [account.js](../gallery-src/account.js) | S12–S15 · Role-specific read status, current booking links and editable sample profile with name validation, initials and a read-only sign-in identity. |
| [settings.js](../gallery-src/settings.js) | S16–S20 · Settings, notification preferences, location mode, sample sessions and sign-out are interactive. |
| [sign-in.js](../gallery-src/sign-in.js) | S06–S07, S10–S11 · Account recovery, restricted access and session expiry use sample sign-in and support paths. |
| [driver-work.js](../gallery-src/driver-work.js) | Driver routes, availability, overlap checks and shared gallery controls. |
| [check_driver.cjs](../gallery-src/check_driver.cjs) | Optional isolated Chrome checks using playwright-core. See the [driver checks](../gallery-src/README.md#driver-checks). |
| [driver-status.js](../gallery-src/driver-status.js) | D08–D11 and D40 connect local submissions to A08–A11, document renewal and eligibility. |
| [driver-setup.js](../gallery-src/driver-setup.js) | Shared D01–D07 application forms, validation, sample attachment states and submission review. Try flow persists the draft. Gallery changes last until reload. |
| [driver-review.js](../gallery-src/driver-review.js) | Sample submission versions, India-time document deadlines, renewal, pickup eligibility and continued access during an assigned job. Tested by check_booking_state.cjs and check_phase1.cjs. |
| [journey.js](../gallery-src/journey.js) | Guided entry, role switcher, stop, load and vehicle navigation, driver setup, sample review and work dashboards |
| [timing.js](../gallery-src/timing.js) | C07 shared pickup sheet, sample India time windows, validation and gallery return paths |
| [carriers.js](../gallery-src/carriers.js) | C08 listing search, map positions, C09 filter sheet, C10 listing details, C11 handoff, gallery request comparison and C13 elapsed time, response previews and retry state. Keep the marker IDs aligned with the driver IDs in request.js. Vehicle class determines artwork. DEMO 17 uses the reviewed vehicle and any lower listing payload. |
| [request.js](../gallery-src/request.js) | C11 editable summary, missing details, shared C12 review and submission checks, customer draft, vehicle matching, handling fees, load and access summaries, pickup times, carrier selection, open requests and confirmation |
| [quotes.js](../gallery-src/quotes.js) | C14–C17 quote comparison, ten-minute expiry, revisions and assignment. |
| [check_phase1.cjs](../gallery-src/check_phase1.cjs) | Runs both booking paths against the built gallery with isolated browser storage. See [test steps](../gallery-src/README.md#phase-1-checks). |
| [booking-state.js](../gallery-src/booking-state.js) | Shared rules for moving between booking steps. Run `node gallery-src/check_booking_state.cjs` to check sample paths, rejected transitions, quote totals and expiry boundaries. |
| [flow.js](../gallery-src/flow.js) and [flow.css](../gallery-src/flow.css) | Booking transitions, local data, validation, exceptions, handover and payment demo |
| [assets.js](../gallery-src/assets.js) and [assets.css](../gallery-src/assets.css) | Asset previews and SVG and WebP downloads. The C08 portrait map uses the default search, fares and pin positions from [carriers.js](../gallery-src/carriers.js). Check the SVG alongside C08 after changing the map crop or marker styling. |
| [admin-review.js](../gallery-src/admin-review.js) | A07–A11 · Filter applications by status, check each document and confirm the decision. Open a past file version from the read-only history. |
| [operations.js](../gallery-src/operations.js) | A01–A06 · The admin dashboard links alerts and searchable accounts. Staff can record a reason for a local restriction without removing an active delivery. A34 records these changes. |
| [admin-listings.js](../gallery-src/admin-listings.js) | A12–A16 · Staff can search sample listings and loads, preview moderation notices, check route maps and review today’s reserved times. |
| [admin-dispatch.js](../gallery-src/admin-dispatch.js) | A17–A22 · Booking queues link to replacement requests, trip events, simulated GPS states and verified sample delivery and return outcomes. |
| [admin-ledger.js](../gallery-src/admin-ledger.js) | A23–A26 · J016 is the delivered cash mismatch. Staff can flag a dispute, append a supported resolution and filter sample receipts by driver and day. J017 starts unpaid. The ledger also accepts direct UPI and cash reports from customer and driver screens. |
| [admin-cases.js](../gallery-src/admin-cases.js) | A35–A36 · Support staff can claim cases, add private notes, request details, inspect public S23 messages and resolve a case with a reason. |
| [admin.js](../gallery-src/admin.js) | A27–A33 · Configuration previews cover vehicle units, checklists, booking rules, direct payments, notification copy and reviewer permissions. Each change requires review and creates a revision in A34. |
| [presentation.css](../gallery-src/presentation.css) and [presentation.js](../gallery-src/presentation.js) | Shared phone spacing, type, motion, confirmation and connectivity messages. Reuses the existing Assets artwork and icons. |
| [motion.css](../gallery-src/motion.css) and [motion-assets.js](../gallery-src/motion-assets.js) | Screen and control motion plus 28 replay examples in Assets. Tile styling lives in assets.css. |
| [skeleton.css](../gallery-src/skeleton.css) and [check_skeleton.cjs](../gallery-src/check_skeleton.cjs) | Loading placeholders for maps, rows, cards and totals. The markRecords helper in presentation.js selects the data regions. Location suggestions and carrier results also mark newly created rows. |
| [check_navigation.cjs](../gallery-src/check_navigation.cjs) | Exercise enabled controls from fresh default and alternate samples. See [audit coverage](../gallery-src/README.md#navigation-audit). |
| [check_returns.cjs](../gallery-src/check_returns.cjs) | Touch checks for Back, Cancel, filter retention, entry points and role-specific navigation at two phone sizes. |
| [check_layout.cjs](../gallery-src/check_layout.cjs) | Check each of the 131 focused screens at two phone sizes. |
| [check_motion.cjs](../gallery-src/check_motion.cjs) | Verify Back, panel transitions, confirmations, offline recovery, reduced motion and two replays of every example. |
| [build.cjs](../gallery-src/build.cjs) | Embeds the scripts, CSS and four artwork files into one portable HTML file |
| [preview.cjs](../gallery-src/preview.cjs) | Local server on port 5173 with optional Wi-Fi access |

When adding a screen, assign a stable ID in the inventory, implement its layout and navigation, update the screen overview and decision rules, then rebuild. Change walkthrough behavior separately. Keep placeholder records consistent across roles. Use the desktop phone menu for layout comparisons. Redmi previews are approximate. Actual device browser chrome and Android scaling can change the usable space.

## Documentation and artwork

| Topic | Files |
|---|---|
| Product context and design rules | [PRODUCT.md](research/PRODUCT.md), [DESIGN.md](prototype/DESIGN.md) |
| Screens and implementation decisions | [Screen overview](prototype/SCREEN-OVERVIEW.md), [app logic](prototype/APP-LOGIC.md), [gallery planning history](prototype/GALLERY-PLAN.md) |
| Technical proposals and dependencies | [Technical plan](prototype/TECHNICAL-PLAN.md), [pilot notes](research/PILOT.md), [earlier technical research](research/TECH.md), [capacity notes](research/COST-AND-CAPACITY.md) |
| Visual research | [References](../design/REFERENCES.md), [moodboard](../design/Carriage-board.svg), original screenshots in the local `Reference Folder/`, [prompt book](prototype/SCREEN-PROMPTS.md) |
| Design source material | [Original scene PNGs](../design/art/), [concept screens](../design/screens/README.md), [review captures](../design/review/). Earlier images show prior revisions. |
| Historical material | [Original project research](research/FIELD-PLAN.md), [research log template](../research.example.csv) |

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

1. Update [Progress](../SOZO.md#progress) with the date, affected screen IDs or files, what changed, what was actually checked and what remains open. Keep earlier verification results tied to their original revision.
2. For UI or navigation changes, check the [screen overview](prototype/SCREEN-OVERVIEW.md) and [implementation ledger and routes](prototype/APP-LOGIC.md#11--implementation-ledger). Distinguish gallery behavior, Try flow behavior and planned features.
3. Update the [walkthrough](../gallery-src/README.md) when review steps, sample data or limitations change. Update this guide for changes to setup, source files or build steps. Update design or product specifications when an agreed requirement changes.
4. Rebuild the portable gallery after source or artwork edits, check the affected links and compare the documentation with the resulting behavior. Leave historical research and earlier review captures intact.

### Prototype regression checks

After rebuilding, run `node gallery-src/check_booking_state.cjs` for booking transitions, pricing, approval revisions and document expiry. Run `node gallery-src/check_phase1.cjs` with [the optional test dependency](../gallery-src/README.md#phase-1-checks) for both booking paths, sign-in, application review and renewal. This second check uses the built HTML in isolated storage. Use the [manual checklist](../gallery-src/README.md#phase-2-checks) to verify the visible controls in Chrome.

### Optional browser checks

The two optional Python checks use Playwright and Chromium. Run these commands in a Python environment with pip available.

```powershell
python -m pip install playwright
python -m playwright install chromium
python gallery-src/check_flow.py
python gallery-src/check_journey.py
```

The first script checks booking, counteroffers, failed codes and cash disputes. The second checks driver approval, corrections, tracking and payment. Both run at three viewport sizes and refresh selected images in `design/review/`. Inspect those changes before staging. Preserve the original comparison images. See [compare.py](../gallery-src/compare.py) for the comparison tool.

The [blank field log](../research.example.csv) contains headers only. Use a separate `research.csv` for local notes. Git ignores that file, `Reference Folder/`, local credentials covered by `.gitignore` and installed dependencies. Keep real records outside the repository and back up local-only material separately. Use `git status --ignored --short` to check exclusions.

### Live screen preview

From the project root run `npm run build`, then `node gallery-src/watch.cjs`. Open [the live preview](http://127.0.0.1:5194/) in one panel. The viewer uses `gallery-src/watch.html` and the actual built gallery. The 390 × 844 phone preview opens the page selected in watch.html. Show 100% displays it at full browser size. Fit phone scales the entire screen. Set the page ID in watch.html to preview the screen being edited. It refreshes on each build and has no automated clicks. Stop the local server with Ctrl+C. The viewer stays outside the distributable gallery.

The [dispatch illustration](../design/art/admin.png) appears on S08, S09 and the staff versions of S10 and S11. Rebuild to embed it in the gallery and the Assets sheet.

S08 shares the local Google sign-in controls with S02–S04. Choose Sozo Reviewer and Continue to open S09. Select Use code and Verify. No external sign-in occurs.
