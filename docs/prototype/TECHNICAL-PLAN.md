# Sozo · Web prototype and technical plan

**New application** · [Development roadmap](../ROADMAP.md) · [131-screen checklist](../TRACKER.md) · React Native, Expo and Supabase are the current direction. Angular and Ionic below describe the earlier proposal.

**Current screen decisions** — [Screen prompt book](SCREEN-PROMPTS.md) maps the 135 destinations. Google is the working login choice. Contact verification and freight handover codes are separate.

Planning only • Proposed first deliverable after approval — one self-contained **index.html**. No app install, backend, API key, real document, payment or cloud account. The responsive page itself is the preview. A laptop and phone can load the same file from one development server.

## 1 · What to carry forward from DreamCabs

| Inspected reference | Apply to Sozo |
|---|---|
| Carpool tree (`DreamCabs/Saqib/docs/carpool/mockups/carpool-tree.html`) and mockup strips (`DreamCabs/Saqib/docs/carpool/mockups/carpool-mockup.html`) | Keep role branches, named screens, visual grouping and adjustable overview scale. Select any node to open a working screen, then return to the same tree position. |
| Carpool specification (`DreamCabs/Saqib/docs/carpool/Carpool.md`), admin pages (`DreamCabs/Saqib/docs/Admin-Pages.md`), decisions (`DreamCabs/myProject/docs/carpool/DECISIONS.md`) and assumptions (`DreamCabs/myProject/docs/carpool/ASSUMPTIONS.md`) | Keep numbered rules and separate unresolved choices. Include a navigable admin branch alongside the mobile views. Each screen ID maps to a route, incoming condition, action, next state and acceptance test. |
| Module structure (`DreamCabs/myProject/docs/carpool/README.md`), development milestones (`DreamCabs/Saqib/docs/Dev-Plan.md`) and phone setup (`DreamCabs/Saqib/docs/Phone-Setup.md`) | Preserve feature boundaries, scenario checks, local iteration and regression comparisons. Use browser URLs for daily Wi-Fi review. Share types and components through workspace packages once the app is built. |

Review was read-only. Existing HTML and written workflows informed this plan. No reference application was run or modified.

## 2 · Single-file prototype contract

- **App mode** fills the actual viewport. Customer and driver use bottom navigation on phones. Admin uses a sidebar on desktop and a drawer with stacked records on phones. Role switching sits in a collapsible review toolbar outside the product navigation.
- **Tree mode** shows the complete inventory below. Expand a role, filter screens, inspect allowed transitions or jump into an isolated sample state. Deep links use URL fragments such as #/driver/jobs/J17. Switching roles follows the same booking. A direct link to a restricted action explains the prerequisite and offers a valid route.
- **Scenario mode** offers fresh registration, correction required, approved driver, published route, no matches, competing quotes, active trip, failed payment and completed order. Include step forward through actual actions, event history, simulate expiry, reset with confirmation and return to live scenario. Previewing a branch must not silently change the current scenario.
- **One state model** holds fictional users, vehicle, document revisions, route, listing, request, quote, booking, trip, payment and inbox. Inline styles, JavaScript, icons and a schematic map. No CDN, analytics, background worker or external requests. Store versioned demo data and drafts in browser storage, keep the current role per tab and restore after reload. Use memory with a warning if storage is blocked.
- **Scope boundary** — simulate authentication, document review, map movement, payment responses, notification delivery and timeouts. No actual credentials or money. Local file picker previews only a test image/PDF in memory. Save fictional metadata only, release temporary previews, and offer built-in samples. Do not use personal documents.

## 3 · Complete proposed screen tree

Each ID is a reviewable destination or sheet. Arrows indicate the normal path. Branches and shared overlays follow the inventory. These names also define the initial test catalogue.

| Branch | Screens in navigation order |
|---|---|
| Review | P01 Role launcher → P02 Screen tree → P03 Scenario and state controls → P04 Event history and reset |
| Identity | S01 Welcome → S02 Continue with Google → S03 Provider account selection → S04 Session return → S05 Confirm profile when needed. S06 Account help → S07 Provider recovery. S08 Staff sign-in → S09 MFA. S10 Access denied or suspended. S11 Session expired |
| Shared account | S12 Notification inbox → S13 Notification detail → linked record. S14 Profile → S15 Edit profile. S16 Settings → S17 Notification preferences, S18 Location and privacy, S19 Security and sessions, S20 Sign-out confirmation. S21 Help → S22 Report issue → S23 Issue status |
| Customer · Search | C01 Home and active booking → C02 Pickup search → C03 Confirm pin and landmark → C04 Destination and receiver → C05 Load, dimensions and weight → C06 Vehicle and loading requirements → C07 Date and time → C08 Results list/map ↔ C09 Filters → C10 Listing and driver details |
| Customer · Request | C11 Create open request → C12 Review and submit → C13 Waiting for offers → C14 Compare quotes → C15 Quote detail. Direct listing requests enter C12 from C10 and wait for driver response at C13 |
| Customer · Booking | C16 Final terms and confirm → C17 Assigned driver and vehicle → C18 Pickup code and handover → C19 Trip timeline and map → C20 Delivery code and receiver instructions → C21 Delivery result |
| Customer · Payment | C22 Method and amount → C23 Payment confirmation → C24 Processing and result → C25 Receipt → C26 Rate and report |
| Customer · Orders | C27 Upcoming, active and past → C28 Order detail → C29 Edit unaccepted request, C30 Cancel and reason, C31 Repeat with fresh availability, or C32 Payment issue |
| Driver · Enrollment | D01 Registration progress → D02 Personal details → D03 Vehicle, capacity and photos → D04 Document checklist → D05 Select file and expiry → D06 Preview and replace → D07 Review and submit → D08 Pending review → D09 Corrections and resubmit or D10 Approval result |
| Driver · Availability | D11 Work home and availability → D12 Routes → D13 Create/edit stops, direction and time → D14 Route preview → D15 Availability calendar and conflicts |
| Driver · Publish | D16 My listings → D17 Select route and vehicle → D18 Departure, load limits, handling and price → D19 Preview and publish → D20 Listing detail and requests → D21 Edit, pause, resume or close |
| Driver · Find work | D22 Open customer requests → D23 Load and route detail → D24 Send or revise quote → D25 Offer status. D26 Incoming listing request → D27 Accept, counter or decline |
| Driver · Trips | D28 Assigned and past jobs → D29 Job detail → D30 Navigate and arrive at pickup → D31 Load check and pickup code → D32 In transit and route progress → D33 Arrive and verify delivery → D34 Completion. D35 Delay, mismatch, failed handover or return |
| Driver · Payments | D36 Record collection → D37 Payment status → D38 Earnings and outstanding amounts → D39 Transaction detail. D40 Vehicle and document renewals |
| Admin · Overview | A01 Dashboard → A02 Alerts and pending actions. A03 Customer list → A04 Customer detail, history and access. A05 Driver list → A06 Driver, vehicle and status |
| Admin · Verification | A07 Review queue → A08 Application and revision history → A09 Document viewer and per-file decision → A10 Approve, request corrections or reject with reason → A11 Decision history |
| Admin · Listings | A12 Listings and open requests → A13 Listing/request detail → A14 Pause, restore or close with reason. A15 Routes → A16 Route, availability and conflicts |
| Admin · Trips | A17 Booking queue → A18 Booking, offers and assignment → A19 Reassign or cancel → A20 Active trips map/list → A21 Trip timeline → A22 Exception, return or resolution |
| Admin · Payments | A23 Payment ledger → A24 Payment detail → A25 Reconcile, flag or resolve dispute → A26 Earnings summary |
| Admin · Configuration | A27 Configuration → A28 Vehicle classes and load units, A29 Document types and expiry, A30 Request timers and booking rules, A31 Payment methods, A32 Notification templates, A33 Roles and permissions → A34 Change log. A35 Issue queue → A36 Issue detail and resolution |

**Navigation rules.** Customer tabs are Search, Orders, Account. Driver tabs are Work, Listings, Jobs, Earnings, Account. Inbox is available from each role header. Admin groups link directly to their list screens. Back closes a sheet before leaving a page. Preserve list filters, scroll and unsent fields. Confirm before discarding edits. A refreshed deep link resolves current permissions and record state. Completed steps open read-only. Notification taps return to their originating inbox. After sign-in resume the last permitted destination.

## 4 · Decision trees and shared workflows

| Rule | Happy path | Alternate outcomes |
|---|---|---|
| R1 Identity | S02/S03 → S04 → customer C01 or driver D01/D11. Staff only through S08–09 → A01 | Cancelled or failed Google sign-in → retry or account help. Suspended → S10. Expired session → S11 → sign in and resume. No admin self-registration. |
| R2 Manual approval | D01–07 → D08 → A07–10 → D10 → D11 | Missing, expired or unreadable file → D09 → replace only flagged files → new review revision. Explicit final admin approval requires every mandatory file accepted. Rejection shows reason. Expiry blocks new work while preserving active trip access. |
| R3 Driver listing | D11 → D12–15 → D16–20 → C08–10 | Draft, paused, full, conflicting, expired, hidden or unapproved listings stay out of search. Invalid edits return to the field. Existing confirmed terms remain intact after changes. |
| R4 Customer chooses listing | C10 → C12–13 → D26–27 → C16 → D29 and C17 | Decline or timeout → C08 or C11. Counteroffer → C15. Customer must accept current terms. Recheck availability before creating one assignment. |
| R5 Customer posts load | C11–13 → D22–25 → C14–16 → D29 and C17 | Empty results offer filter reset or post request. Multiple offers are allowed. Acceptance closes competitors. Expired quotes require refresh. Direct booking, if enabled later, bypasses driver review only for explicitly pre-authorized listings. |
| R6 Trip | D30 → C18/D31 → D32/C19 → D33/C20 → D34/C21 | Before pickup allow cancellation or reassignment with confirmation. Wrong code → limited retries then A22. After pickup retain custody until delivery or documented return. Receiver uses a separate code relayed by the customer, no fourth login. |
| R7 Payment | C22–24 → D36–37 → C25 → D38–39 and A23–24 | Simulate gateway pending, failure, retry and success. Direct payments require matching customer and driver reports. Conflicts → A25. Delivery and payment remain independent. Never count a duplicate callback twice. |
| R8 Administration | A12–16 moderation, A17–22 trip changes and A27–34 configuration → event log and affected inboxes | Require reason, impact preview and confirmation on sensitive edits. Deny stale or unauthorized writes. Archive referenced records. No silent reassignment of goods in transit. |

**Shared states for every relevant screen.** Loading skeleton → content, empty with next action, or error with retry. Include offline, unauthorized, stale data, location denied, upload failed, unsaved edits, submit in progress, success and destructive confirmation. Include a review control to trigger each valid state. Keep user input on failures. Disable duplicate submits. Announce inline errors and move focus to the first invalid field.

**Validation examples.** Distinct endpoints, supported time range, positive weights and dimensions with units, vehicle payload and usable dimensions, required contact fields, non-overlapping availability, valid future expiry, permitted image/PDF type and size, positive amount, explanation for rejection. Unknown weight requires review. No simulated success when required fields fail.

## 5 · Laptop and phone preview

1. After approval, keep only index.html in a dedicated preview directory. Use Node.js LTS and [Vite](https://vite.dev/guide/) as local tooling outside that deliverable. From that directory the planned PowerShell command is `npx vite --host 0.0.0.0 --port 5173 --strictPort`. Pin the reviewed tool version for repeatable runs. No command has been run for this preview.
2. Connect both devices to trusted Wi-Fi. Use `ipconfig` to find the active Wi-Fi IPv4 address. Open `http://localhost:5173` on Windows and, for example, `http://192.168.1.42:5173` on the phone, replacing the example IP. Bookmark the URL or generate a local QR. The phone’s localhost refers to the phone.
3. [Vite host binding](https://vite.dev/config/server-options) exposes the preview on network interfaces. Prefer binding to just the Wi-Fi IP when possible and use that URL on both devices. Restrict Windows Firewall to the private local subnet and preview port. Never serve the Desktop, project root, secrets or database tools. No router port forwarding. Stop the server after review.
4. Save the HTML → Vite reloads the page on both devices → restore the hash route, demo state and draft. This is a full page reload for inline HTML changes. Component and style hot replacement comes later where supported. If a phone sleeps or misses the reload, refresh manually. Check the correct IP, network isolation, firewall and WebSocket connection if updates fail.
5. **Live reload does not synchronize data.** For the HTML review use role switching in one browser, or same-origin tabs with storage events and separate tab roles. The phone and laptop have independent data. Reopen the same scenario on each. Cross-device acceptance starts with a shared API. If simultaneous role testing is essential earlier, add a separate local test server as an explicit next milestone.
6. Plain HTTP is sufficient for simulated flows. For actual GPS or web push use a [secure context](https://developer.mozilla.org/en-US/docs/Web/Security/Secure_Contexts). Use [mkcert](https://github.com/FiloSottile/mkcert) with the LAN IP in the certificate and a trusted test-device CA, or [Android USB port forwarding](https://developer.chrome.com/docs/devtools/remote-debugging/local-server) to localhost. Never distribute the CA private key. A hosted HTTPS preview is optional.

## 6 · Application architecture after prototype sign-off

| Layer | Recommended implementation |
|---|---|
| UI | Angular + TypeScript workspace, Ionic components for the two mobile apps, responsive Angular admin. Separate application entry points. Shared design tokens, accessible inputs, map sheet, status timeline and domain types. Reuse approved journeys and test fixtures. Replace prototype routing and storage. |
| API | Local [Supabase CLI](https://supabase.com/docs/guides/local-development/cli/getting-started) with Docker-compatible runtime. PostgreSQL transactions for approval, publication, booking, handover and payment updates. Restricted functions for writes, server functions for provider calls. One backend. A standalone DreamCabs-style Laravel API is an alternative if PHP reuse becomes a requirement. |
| Identity | Seeded test accounts locally. Later Supabase Auth with Google for customers and drivers, plus separate invited staff access with MFA. Server-controlled role grants. Verify session and role per command, deny by default using [row-level security](https://supabase.com/docs/guides/database/postgres/row-level-security). Public signup cannot create admins. Google manages recovery for Google accounts. |
| Database | profiles, roles, vehicles, applications, document_versions, reviews, routes, stops, availability, listings, load_requests, quotes, bookings, trips, trip_events, handovers, payments, payment_events, notifications, issues, settings and audit_log. Use foreign keys, version checks and immutable accepted price snapshots. One active assignment per vehicle/time slot and request. |
| Documents | Private object storage, authenticated upload, server-side type/size checks, scan before review, short-lived access links, per-document decisions and revision history. Only the owner and authorized reviewers have access. Audit reads and decisions. Apply deletion rules. |
| Routing and tracking | Manual landmarks always available. Provider adapters for place search, directions and distance. Start with a schematic preview, then navigation links. Share latest authorized foreground position during a trip with accuracy and timestamp. Indicate stale fixes and stop on completion. Browser background tracking is unreliable. |
| Payments | Separate payment attempts from delivery. Track pending, reported, confirmed, failed, disputed and refunded. Only verified server events settle online payments. Use unique provider event IDs, signature verification and reconciliation. Direct cash/UPI reports remain distinct from gateway settlement. |
| Notifications | Write event and outbox in the same transaction. Persist inbox entries, refresh authorized views via Realtime, retry delivery and deduplicate. Push is optional. Hide private details in lock-screen alerts. |

**Prototype-to-app boundary.** Define the same actions in both phases, such as submitApplication, reviewDocument, publishListing, acceptQuote and confirmHandover. First implement them against fixtures. Later replace them with server calls. A role switcher and scenario overrides never ship in the real app.

## 7 · Accounts, costs and configuration

**Required for the first HTML review — none.** Node.js, npm, Vite, Git, browser developer tools, Playwright and mkcert run locally without a paid plan or API key. Downloading tools initially may need internet. Local testing uses no hosted build, source repository or custom domain. No secrets should appear in HTML, screenshots, chat or Git.

| Service and timing | Free option and payment information | Account, keys and connection | Simpler alternative |
|---|---|---|---|
| [Cloudflare Pages](https://www.cloudflare.com/products/pages/) · optional hosted web preview | Free option, no card for free start | Cloudflare account, [dashboard direct upload](https://developers.cloudflare.com/pages/get-started/direct-upload/) needs no API key. Project gets a pages.dev HTTPS URL. Use a scoped token only for later automation. | Vite on LAN. Treat public demo URLs as public and use fixtures only. |
| [Supabase](https://supabase.com/pricing) · shared database, Auth, Storage and Realtime after HTML | Free hosted tier, normally no card for Free. Check quota and pause limitations before relying on it. Billing for paid upgrades. | Supabase account and project. Browser uses project URL and publishable key. Server-only secrets and DB password stay private. Set redirect URLs, storage policies and allowed origins. | Local CLI stack and captured test emails. Use local auth only until a production email provider is selected. |
| [Google Maps URLs](https://developers.google.com/maps/documentation/urls/get-started) · later navigation | Free link, no card | No developer account or key. Open external directions from verified stops. | Copy landmark or show schematic route. |
| [Google Maps Platform](https://developers.google.com/maps/documentation/javascript/usage-and-billing) · optional embedded maps, Places and Routes | Limited demo key for supported APIs without billing. Production requires billing setup and payment method, with usage allowances per SKU. | Google account, Cloud project for production, enabled APIs, origin-restricted browser key and separate restricted server credentials. Configure quotas. | Manual locations, synthetic paths and external links. |
| [Firebase Cloud Messaging](https://firebase.google.com/pricing) · optional push | FCM no-cost, no card on Spark for messaging alone | Google account, Firebase project, web app configuration, VAPID public key, [HTTPS service worker](https://firebase.google.com/docs/cloud-messaging/js/client), device tokens and server-side sender credentials. Android config later. | Local inbox and simulated alerts. |
| [Razorpay](https://razorpay.com/docs/payments/dashboard/test-live-modes/) · optional online checkout | Test mode uses simulated funds. No real card transaction needed for test scenarios. Live activation requires account verification and settlement details, with processing fees. | Dashboard account, [test/live key pairs](https://razorpay.com/docs/payments/dashboard/account-settings/api-keys/) and webhook secret. Server creates order and verifies payment. Client receives public key ID and order reference. | Mock checkout or manual cash/UPI confirmation. |
| [Android distribution](https://developer.android.com/developer-verification/) · after web acceptance | Local SDK builds free without payment details. Public registration may require a fee and verification according to distribution path. | Local debug builds need no distribution account. For public rollout check Google developer registration, package ID and signing certificate. Protect the signing keystore and passwords. | Continue using web URL. |
| [Apple Developer](https://developer.apple.com/support/compare-memberships/) · later iOS | Free personal testing with limits. Paid membership and billing for general TestFlight/App Store distribution. | Apple Account, macOS, Xcode, bundle ID and signing profile. APNs key only if native push is enabled. | Safari responsive web app. |

No paid service is needed to test the HTML. Select any additional providers for email delivery, remote monitoring or APK storage only after defining requirements and checking their signup and billing terms. Keep local logs redacted. For a restricted hosted test, use Pages plus one isolated Supabase project with synthetic data, HTTPS, reviewed policies, export/restore checks and a rollback build.

## 8 · Review process, testing and milestones

| Phase | Deliverable and exit test |
|---|---|
| 0 · Plan | Confirm the assumptions below. No code in this phase. |
| 1 · HTML shell | One responsive file, route registry, role switcher, scenario snapshots, expandable tree and reusable form states. Verify Back, refresh, reset and direct links. |
| 2 · HTML workflows | Registration → correction → approval → route → listing → customer request → driver response → confirmation → handovers → payment. Replay open request and competing quote path with the same records. |
| 3 · HTML review | Complete every listed screen, admin controls and state variants. Record feedback by screen ID and viewport. Verify every node is reachable and every visible action works or explains why disabled. Deliver the single file and LAN preview for approval. |
| 4 · Connected web | Build vertical slices in the same sequence, with separate real logins and shared local database. Verify a phone booking appears on laptop without refresh, no double assignment, no cross-account document reads and no stale approval. |
| 5 · Browser stabilization | Run automated regression and real-device tests. Confirm reconnect, permissions, HTTPS, redirects, backup restoration and a restricted hosted preview if needed. |
| 6 · Optional packaging | Only after web sign-off, use [Capacitor](https://capacitorjs.com/docs/android) to bundle built web assets separately for customer and driver. Keep admin web-only. Test Android Back, permissions, deep links, background suspension and signed upgrades. Remove dev server URLs. Later evaluate iOS signing and TestFlight. |

**Browser matrix.** Test 320, 360, 390, 430, 768, 1024 and 1440 px widths, landscape, 200% zoom, keyboard navigation, reduced motion, safe areas, focus order and virtual keyboard. Use Chromium, Firefox and WebKit via local Playwright plus Windows Edge/Chrome and at least one physical phone. Browser emulation cannot prove actual permission prompts or background behaviour.

**Automation and MCP.** Generate the tree and navigation coverage report from one registry. Run local Playwright journeys with seeded scenarios, screenshot comparisons and broken-link checks. Optional local Playwright MCP for guided review and local database MCP for read-only fixture inspection. Neither requires a hosted account or payment. Limit access to the preview and test database. Do not connect real credentials. Keep a decision log separate from test results, with screen ID, action, expected, observed and retest status.

**Proposed defaults needing review** — one vehicle per booking, no shared capacity, one pickup and drop, both search and post-a-load paths, driver acceptance before customer confirmation, time-specific listings, immediate publication by approved drivers with admin moderation, simulated Google sign-in plus separate staff MFA, and both direct and mock online payment states. Decide whether listing approval must be mandatory, whether an instant booking path is needed, and which driver documents are required. Suggested test fixtures are licence, vehicle registration, insurance and vehicle photo. Device model and browser will help calibrate previews. No passwords, keys, real files or payment details are requested.
