# Sozo · Local goods transport

**Decision draft for Carriage.** Sozo is a candidate name. Goods transport using a ride-hailing workflow is confirmed. Geography, scope, targets and technical choices below are proposals. This document authorizes no build, purchase or live dispatch.

## 1 · Product brief

For a shopkeeper arranging a local delivery, answer four questions before commitment. Will the load fit? Who handles each end? When will the vehicle arrive? What is the agreed total? After collection, show who has the goods and how to resolve a failed handover.

Start with one staffed pickup and delivery zone, one operator, five repeat merchants and six approved drivers. Test Parimpora–Zainakote in Srinagar against Narwal in Jammu on actual driver overlap and shop demand. Pick one. Start with dry boxed goods, one sender, one receiver, one vehicle, one drop and immediate requests during stated hours. A household can use the same form. Exclude passengers, high-value, hazardous, unusually heavy, perishable and regulated loads until acceptance rules exist.

**Pilot decision.** Compare with the merchant’s usual stand or driver call. Record the last ten comparable attempts, including failures. Rehearse ten fictional jobs before live work. After clearance, log the first 30 consecutive eligible requests, including phone orders, cancellations and failures. Log ineligible requests separately with reasons. Report counts alongside percentages. These are learning thresholds, not forecasts.

| Proposed gate | Measure |
|---|---|
| Can we find a vehicle? | At least 24/30 assigned within ten minutes of submission. Report median and slowest tenth for successful matches alongside failures. Compare with the phone baseline. |
| Did the quote hold? | Zero unapproved additions. Report original vs final total, every revision and every vehicle or labour mismatch. |
| Did delivery work? | At least 90% of assigned jobs delivered with verified handover. Every custody exception has a named owner. No duplicate assignments. |
| Does it earn repeat use? | Three of five shops voluntarily reorder within 14 days of first delivery. Track operator minutes, support calls and cost per completed job. |

Pause expansion on unexplained loss, unauthorized access or unresolved custody. If supply fails, improve coverage before automating. If users call to explain cargo, revise the form first.

## 2 · Evidence and design direction

| Reference reviewed | Evidence and decision |
|---|---|
| [Your DreamCabs customer audit](C:/Users/masud/Desktop/DreamCabs/myProject/docs/Customer-Screen-Audit.md) and [design memory](C:/Users/masud/Desktop/DreamCabs/myProject/docs/UI-Design-Memory.md) | Active home is /customer-tabs/go. A shared draft carries locations into private vehicle selection, offer and negotiation. Preserve draft recovery and explicit agreement. Replace seat, shuttle and passenger options with cargo fit and handling. The private flow audit does not establish advance booking. |
| [Driver review](C:/Users/masud/Desktop/DreamCabs/myProject/docs/Driver-UI-Review-2026-10-22.md), [dispatch job](C:/Users/masud/Desktop/DreamCabs/myProject/backend/app/Jobs/DispatchHopJob.php), [admin routes](C:/Users/masud/Desktop/DreamCabs/myProject/frontend/src/app/app.routes.ts) | Offline dashboard, vehicle, earnings, history, staged searches, approvals and manual dispatch are useful. Filter by vehicle and labour before proximity. Show a failed fetch separately from zero jobs. Retain an operator override with an audit trail. |
| [Uber India home and activity](https://www.uber.com/in/en/u/redesigned-uber-app/) and [illustrated rider steps](https://www.uber.com/in/en/ride/how-it-works/) | Study destination entry, suggested places, pickup confirmation, approaching vehicle, identity check and rating. Give repeat merchants one prominent booking action and recent routes. Put active delivery above suggestions. |
| [Uber driver screenshots](https://www.uber.com/us/en/drive/driver-app/) and [trip steps](https://www.uber.com/gb/en/drive/basics/how-to-take-trips/) | Map with prominent availability control, persistent offline state, request, navigation, start and finish actions. Separate earnings, inbox and menu. Sozo requests must also show size, access, helpers and expected collection before the driver commits. |
| [Porter trucks](https://porter.in/trucks) | Pickup and delivery contacts, vehicle class and goods details are freight-specific. Test asking about the load first so customers can choose without knowing vehicle names. |

Evidence is a read-only review of project routes, job logic and existing audits plus published walkthroughs and screenshot references. No authenticated competitor sessions, field validation or DreamCabs runtime tests. Market and version differences are possible. No proprietary artwork, code, typefaces or measured Uber tokens are assumed.

**Proposed visual system.** Original monochrome surfaces, a replaceable accent, system sans or Inter with a tested Urdu fallback. Start with 28/34 px headings, 20/26 section titles, 16/24 body and buttons, 14/20 secondary labels. Use 4/8 px spacing steps, 16 px phone gutters, 48 px minimum touch targets, safe-area padding and visible focus. Centralize colour, type, density, radii, motion, icons and wording. Keep pricing and job logic outside components. Test long landmarks, text zoom, keyboard operation, screen reader status announcements, contrast and RTL before language rollout.

**Map behaviour.** On phones show a collapsible summary over the map, one sticky primary action and an accessible list alternative. Search opens a full-height sheet. Pan under a centre pin, confirm the landmark explicitly, give a recenter button and fit both stops with sheet padding. Never move the pin on a late GPS fix or interrupt manual pan. Label unverified points. Show a route only with real routing data. Desktop uses a form beside a map or timeline. Use 180–260 ms sheet transitions, preserve scroll and draft on Back, support reduced motion and provide tap alternatives to dragging.

**Research before design freeze.** Observe five merchants booking a recent order and five drivers evaluating it. Ask them to explain the vehicle, labour, price and payer unaided. Test a narrow lane, unknown weight, no GPS and a recipient without a smartphone. Compare “Book a load carrier” with “Send goods” and cargo-first with vehicle-first. Record hesitation, corrections and time in an anonymized copy of [the field log](research.example.csv). Require four of five in each group to explain their next action without prompting. Retest failures.

## 3 · Release boundary

| Stage | Include |
|---|---|
| Local web MVP | Responsive customer, driver and operator views sharing a real local database. Seeded users, manual landmarks, optional current position, vehicle fit, quotes, expiry, assignment, statuses, two handovers, payment record, help, private rating and reorder. Test with fictional goods and money. |
| Staffed pilot | Verified contacts, approved vehicles, hosted HTTPS, backups, support roster, consent and retention rules, direct cash or UPI, daily reconciliation, phone fallback. Add interactive map preview after local accuracy checks. |
| Android beta | Driver APK first, then customer APK from the same workspace if desired. Validate push, deep links and location lifecycle independently. Web booking remains available. |
| Later | Scheduling, multiple drops, live bidding, automated pricing and dispatch, continuous tracking, integrated payments, commissions, tax automation, payouts, chat, public ratings, promos, subscriptions, fleet tools, additional languages and iOS. |

## 4 · Screen map and transitions

Each numbered item is a screen or distinct sheet state. All views restore the authoritative active job after sign-in or reconnect. Show loading, empty, permission denied, offline, retry and expired states separately. An offline tap cannot imply confirmed custody.

### Customer · Book / Orders / Account

| Step | Screen and action |
|---|---|
| C1 | Welcome and sign-in → choose language if available, see service hours, sign in or call operator. Verify contact before live dispatch. |
| C2 | Book → resume active work, repeat a recent route or start “Send goods”. Explain coverage before data entry. |
| C3 | Pickup → locality, landmark, optional pin/current position, access and sender. Denied GPS leaves manual entry intact. |
| C4 | Drop → locality, landmark, access and receiver contact with permission. Flag outside-zone requests. |
| C5 | Load → type, count, largest packed dimensions with units, total weight, stackability and cover. Unknown values trigger operator review. |
| C6 | Vehicle → compare goods auto and mini truck using verified usable dimensions and payload. Show exclusions and “Help me choose”. |
| C7 | Handling → loading and unloading separately, floors, lift, stairs, helpers supplied by whom, time window and payer. |
| C8 | Review → edit sections, show terms and any supported estimate. “Request quote” creates one request. No charge. |
| C9 | Finding driver → elapsed time, call, cancel. If unfilled, show reason and retry or arrange callback. |
| C10 | Offer → itemized total, arrival window, vehicle, helper commitment, expiry, waiting and cancellation rules. Accept, decline or request revision. Expired or lost offer returns to matching with explanation. |
| C11 | Assigned → verified driver name, vehicle and plate, contact or operator relay, arrival status, cancellation before loading. |
| C12 | Pickup → compare driver and load, approve any revision, release collection code only at physical handover. |
| C13 | In transit → timestamped timeline, optional live point, help and receiver instructions. Share separate delivery code privately with receiver. |
| C14 | Delivery → receiver confirms after inspection, payer checks amount, report missing or damaged goods immediately. |
| C15 | Summary → collection status, job reference, agreed amount, private stars and issue tags. Orders → detail → support or repeat with fresh price and reconfirmed contacts. |
| C16 | Account → contact, privacy, permissions, help, account deletion request and logout. |

### Driver · Work / Jobs / Collections / Account

| Step | Screen and action |
|---|---|
| D1–2 | Sign in → submit vehicle, bed size, payload, coverage and helper availability → pending, approved or correction required. Operator checks documents separately. |
| D3 | Work → offline by default. Choose zone and go available. Distinguish connection loss, expired approval and no offers. |
| D4–5 | Offer → approximate route, load, access and payer → confirm fit, quote breakdown and ETA or decline with reason. Show waiting, lost and expired states. A sent quote grants no pickup authority. |
| D6 | Assigned → exact pickup, directions, contact, report delay or request replacement → arrived. |
| D7 | Check load → refuse unsafe mismatch or request revision → verify collection code on handover. Require server acknowledgement before departure or documented operator fallback. |
| D8–9 | Carrying → navigate to drop → arrived → verify receiver code or open exception for absence, refusal or damage. Never auto-complete. |
| D10 | Collection → amount, method and received or outstanding → summary. Jobs lists history. Collections separates reported receipts from unresolved amounts. |
| D11 | Account → vehicle, renewal status, support, privacy and logout. Going offline stops new work and preserves active obligations. |

### Receiver · No account

R1 Sender passes window, reference and separate delivery code privately → R2 receiver checks goods before releasing code → R3 report discrepancy via operator. If unavailable, keep custody open and agree a documented return or redelivery. No public tracking link needed.

### Operations · Desktop first, phone fallback

| Screen | Required controls |
|---|---|
| A1 Sign-in | Staff MFA, role and shift. |
| A2 Queue | Unreviewed, matching, quotes expiring, late, carrying, blocked and unpaid filters. Show age, owner, last event and next action. |
| A3 New phone order | Same validation as C3–8 with callback, consent and source. Read back terms and record approval. |
| A4 Dispatch | Compare eligible vehicles, invite, record phone quotes, call backup, issue revision, assign on acceptance or replace before loading. |
| A5 Job detail | Timeline, identity, approved amounts, handover status, override reason, escalation owner and next contact time. |
| A6 People and fleet | Check driver, documents, expiry, vehicle capacity and service zones. Approve, suspend or request correction. |
| A7 Support | Triage safety, damage, cancellation, payment and access cases. Assign owner and record resolution. |
| A8 Close shift | Reconcile collections, unresolved jobs and incidents. Export restricted totals and review funnel by zone and source. |
| A9 Admin settings | Manage roles, zones, hours, vehicle classes, terms versions and audit access. Dispatchers cannot grant privileges. |

## 5 · Dispatch, money and custody

**State path** — draft → submitted → matching → quoted → assigned → at pickup → carrying → at drop → delivered. Decline or expiry can return to matching. Unfilled and pre-collection cancelled are distinct endings. Reassignment invalidates old access and codes. After pickup, exceptions preserve the custodian until verified delivery or return. Payment and incident states are independent.

1. Check both zones, cargo restrictions, vehicle dimensions, legal payload, access, helper supply, approval and availability. Offer approximate details to up to three suitable drivers, rotating ties. Operator calls backup at three minutes. At ten minutes offer a callback or close unfilled. These timers are trial settings.
2. Present one viable quote at a time. Store integer paise, currency, arrival window, payer, expiry and terms. Total = vehicle + loading + unloading + declared access costs + known tolls/parking + applicable fees and tax. Example only — ₹450 + ₹150 + ₹100 = ₹700. An extra ₹50 requires a new approval before work. Show included wait, block rate and cap. No distance-based guesses. After 30 comparable trips per segment test a range against later actuals.
3. Accept inside one database transaction. Lock request and driver, check version, expiry, current approval and availability, create assignment, close alternatives and append an event. Enforce one active assignment per job and driver. Duplicate taps return the same result. A conflict offers a fresh quote.
4. Generate separate limited-life pickup and delivery codes on the server. Store protected verifiers, limit attempts, lock and escalate on repeated failures. Never show expected codes to drivers or log them. Operator fallback requires independent callback to the recorded party, reason, actor and time. Never infer transfer from GPS.
5. Sender pays driver directly by cash or UPI by default. Record driver report and payer confirmation separately. Mismatches enter reconciliation. A screenshot cannot settle a dispute. No custody of funds. Later evaluate Razorpay with verified signed webhooks, duplicate-event protection, refunds and settlement reconciliation after review.
6. In-app events plus operator calls first. Avoid exposing addresses in notifications. Later send FCM alerts from a transactional outbox with retries and deduplication. Re-fetch on open. Ratings stay private. Link every support ticket to the order and route urgent incidents to a staffed phone path.

## 6 · Architecture and service checklist

Keep one TypeScript workspace with separate customer, driver and operator entry points. Share typed data contracts, forms, design tokens, accessibility primitives and provider adapters. Bundle the driver independently for Android. Keep Sozo data, secrets, signing and release processes independent of DreamCabs.

| Provision when needed | Choice and rationale |
|---|---|
| Local development | Git, private repository, VS Code, compatible Node LTS, npm lockfile, Angular CLI, Ionic Angular, Docker-compatible runtime and [Supabase CLI](https://supabase.com/docs/guides/local-development). Matches the team's mobile experience. Pin compatible versions at kickoff. |
| Backend | PostgreSQL with Supabase Auth, database functions, Realtime and private Storage. One transactional system simplifies booking races and reporting. Use Edge Functions for secrets, notification delivery and external providers. Avoid a separate queue server initially. |
| Existing infrastructure decision | DreamCabs Laravel is a viable alternative if an independently deployable API, workers, backups and an available maintainer already exist. Reassess at kickoff. Do not run both stacks for the same job lifecycle. |
| Web and DNS | Cloudflare Pages for static builds, HTTPS and preview URLs. Start with provider URLs. After brand clearance register a domain with MFA, renewal protection and DNS control. Use www, book, driver and ops subdomains. Configure SPA fallback, redirects, CSP and approved auth callbacks per environment. |
| Hosted data | Separate development and production environments. Use local plus an isolated test project until live clearance. Check [Mumbai availability](https://supabase.com/docs/guides/platform/regions), account quotas, residency and backup needs. Keep test records out of production. |
| Files | Store verification status and expiry first. If evidence is required, private buckets, size and type checks, metadata removal, short signed access, access logs and timed deletion. Separate public APK release storage on Cloudflare R2 or equivalent. |
| Maps | Curated zones and landmarks plus [Google Maps directions links](https://developers.google.com/maps/documentation/urls/get-started) first. Evaluate MapLibre GL JS with licensed hosted tiles such as MapTiler, and Google Places/Routes for search and road estimates. Compare 20 actual addresses and routes for local spelling, accuracy, cost and provider terms before committing. |
| Identity and communication | Seeded accounts locally. Google sign-in for invited users plus operator phone verification, callback for guests and MFA for staff. Validate the native OAuth redirect on Android. Later assess SMS OTP cost, delivery and local sender registration. Configure production SMTP and domain authentication if email recovery is enabled. |
| Quality and delivery | Angular unit tests, pgTAP database policies, Playwright, axe, Android Studio, SDK Platform Tools and GitHub Actions. Automate checks and preview deployment. Require reviewed migrations and a manual production release. |
| Operations | SQL dashboard first. Sentry with source maps, redacted errors and release IDs, uptime probe, quota alerts, support phone and restricted incident register. No session replay by default. |

**Cost envelope.** Target ₹0 incremental subscriptions for local rehearsals on existing equipment. [Cloudflare Pages limits](https://developers.cloudflare.com/pages/platform/limits/) and [Supabase pricing](https://supabase.com/pricing) allow a small trial. Supabase Free lists 500 MB database and 1 GB file storage. Plan for Pro from US$25/month before extras when reliability warrants it. Check inactivity, backups, bandwidth and concurrency before live use. Budget separately for the domain, maps, messaging, distribution accounts, object storage, insurance, staff and recovery. Set usage alerts and provider caps where supported. See [existing capacity scenarios](COST-AND-CAPACITY.md) for assumptions. No provider account or free quota has been confirmed.

### Data and access

| Group | Records and rules |
|---|---|
| Identity | profiles, role_grants, driver_checks, vehicles, driver_vehicles, availability, zones. Validate approval and expiry on each assignment. |
| Demand | jobs, stops, contacts, cargo_items, handling_requirements. Keep personal details separate from the coarse offer view. Snapshot agreed requirements. |
| Supply | invitations, quote_versions, quote_lines, approvals, assignments. Unique version per job and immutable accepted terms. Index eligible drivers by zone and availability, queue by status and age, offers by expiry. |
| Evidence | job_events, handovers, collection_reports, ratings, cases, audit_events, notification_outbox. Record actor, server time, reason and request ID. Corrections append events. |
| Location | latest_position keyed by active assignment with accuracy, timestamp and expiry. Optional PostGIS for zone containment and proximity as coverage grows. |

Client → authenticated read policies or narrow command functions → database transaction → event/outbox → authorized refresh. Clients never write privileged state directly. Use [row-level security](https://supabase.com/docs/guides/database/postgres/row-level-security) with default denial. Customers see only their jobs. Invited drivers see redacted briefs and their own quotes. Assigned drivers receive only necessary details while active. Operators are zone-scoped. Admins manage grants. Receivers have no general read access. Keep service credentials server-side. Test cross-role denial, revoked sessions and expired links. Enforce rate limits, server timestamps, idempotency and version checks. Add workers only when measured event backlog or manual delays justify them.

**Location policy.** Use [secure-context geolocation](https://www.w3.org/TR/geolocation/) on explicit request. For an optional active-job experiment send at most one point per 30 seconds while visible. Ignore stale or out-of-order updates. Show accuracy and update time, mark stale at 90 seconds and hide after five minutes. Revoke on stop, reassignment, logout or completion. Delete expired points server-side. No route archive. Browser suspension or external navigation can interrupt tracking. Maintain the status timeline and call path throughout. Validate actual road restrictions with drivers before using route estimates for freight.

## 7 · Development and distribution runbook

**After scope approval only**

1. Confirm workstation versions and virtualization. Establish repository, example environment variables without secrets, reproducible migrations and synthetic seed fixtures. Start the local Supabase stack and reset only the disposable development database. Run front ends on ports 4200, 4201 and 4202. Keep staff and database tools local.
2. Use separate desktop browser profiles. Submit as customer, quote as driver and intervene as operator. Refresh during assignment and verify history. Inspect phone widths from 320 px, tablet and desktop, with keyboard and zoom.
3. **Physical Android via USB.** Enable developer options and USB debugging on a trusted test phone, authorize the PC, verify with adb devices. In desktop Chrome open chrome://inspect/#devices and enable [port forwarding](https://developer.chrome.com/docs/devtools/remote-debugging/local-server). Map device 4200 to localhost:4200 and 4201 to localhost:4201. Forward the API gateway too, normally 54321 to localhost:54321, if the client uses it directly. Use consistent localhost URLs, allowlisted redirects and working WebSockets. Open http://localhost:4200 on phone Chrome. Without forwarding localhost means the phone itself. Leave Studio and raw database ports unforwarded. Revoke debugging afterward.
4. **Wi-Fi or iPhone.** On a trusted private LAN bind the web preview to the LAN interface and use the PC’s private IP with a narrowly scoped firewall rule. Proxy API and realtime through the same origin or supply a reachable endpoint. Plain LAN HTTP is suitable for layout checks only. Use trusted HTTPS or an access-controlled HTTPS preview with a test backend for location, OAuth and installability. Never expose a local admin console or secrets.
5. Test concurrent devices, denied location, lock screen, external navigation, slow network, offline return, duplicate taps and an expired quote. Compare the final job, assignment and payment on all three screens.

**Android.** After responsive acceptance, use [Capacitor Android](https://capacitorjs.com/docs/android) with bundled production web assets, Android Studio and a hosted HTTPS API. Choose stable application IDs before distribution. Sync the build, run a debug APK on real devices, verify Back, permissions, safe areas, OAuth, deep links, push and reconnect. Foreground-only by default. Continuous location needs separate native work, consent, a visible [location foreground service](https://developer.android.com/develop/background-work/services/fgs/service-types), relevant permissions and battery tests.

Create a [signed release APK](https://developer.android.com/studio/publish/app-signing), protect and back up keys outside Git, increase version codes and test an upgrade over the previous build. Decide signing compatibility before mixing web and Play releases. Check [developer verification and package registration](https://developer.android.com/developer-verification/) for the target market. Publish versioned immutable APKs via HTTPS with version, size, minimum Android, SHA-256, changelog, privacy, support and [installation guidance](https://developer.android.com/distribute/marketing-tools/alternative-distribution). Explain source-specific install opt-in. Retain the web option. Test the actual download, signature and clean install. Withdraw faulty links and ship a corrected higher version for installed users. Use an AAB for a later Play release.

**iOS.** Keep the responsive site available. Validate Safari and safe areas now. Later use Capacitor iOS on macOS with Xcode, Apple Developer membership, bundle IDs, signing, APNs, permission descriptions and privacy disclosures. Test background behaviour separately, distribute via [TestFlight](https://developer.apple.com/testflight/) and prepare App Store review with a working demo account and meaningful device functionality.

## 8 · Operations, automation and launch

**MCP candidates, subject to availability.** GitHub for issue and review context, Supabase scoped to synthetic development data for schema inspection, Playwright for repeatable screen checks, Figma for future token handoff, Sentry for redacted issue triage. Start read-only with least privilege. Keep live customer data, signing keys, user messages, payments and production changes outside automated agent actions. Use CI for deterministic tests. Schedule expiry checks, stale-job reports, backup checks and daily reconciliation through controlled server jobs.

**What to measure.** Track request started, submitted, eligible, invited, quoted, accepted, arrived, collected, delivered, cancelled, unfilled, disputed and repeated. Derive authoritative conversion and durations from job events. Segment by zone, vehicle, helper and channel. Count quote revisions, support contacts, late arrivals and repeat customers. Never send names, phone numbers, codes, precise routes or free-text notes to analytics.

**Launch gates**

- [ ] Product owner confirms zones, staffed hours, prohibited items, load limits, helper responsibility, cancellation, waiting, return and damage policies. Train a backup operator.
- [ ] Before real freight, obtain J&K transport and legal advice on agent licensing, vehicle permits, common-carrier classification and records. Review [Motor Vehicles Act](https://www.indiacode.nic.in/handle/123456789/1798) including sections 66 and 93 and [Carriage by Road Act](https://www.indiacode.nic.in/handle/123456789/2043). Confirm driver and vehicle documentation, insurance, loading injury and loss cover, invoicing, tax, consent, deletion and retention. Classification remains unresolved.
- [ ] Test fit boundaries, price arithmetic, late revisions, simultaneous acceptance, double booking, replayed codes, incorrect receiver, failed payment, returns, privacy and role isolation. Run full phone and desktop journeys including one job arranged entirely by the operator.
- [ ] Monitor API errors, repeated failed logins, stuck assignments, notification delays and storage quotas. Alert a named person. Verify encrypted backups for database and objects independently and rehearse restoration. Agree recovery targets before live use.
- [ ] Rehearse downtime. Freeze digital matching, use a single numbered phone register, verify custody by callback, reconcile before reopening. Test previous web deployment with backward-compatible schema and a forward database fix.
- [ ] Confirm brand and domain clearance, production TLS, privacy and support pages, account recovery, release signing and real-device update before public distribution. Review the first 30 requests before widening access.

## 9 · Estimated roadmap

One experienced full-stack developer with operator and design feedback. Estimates exclude approval delays, field recruitment and app review.

| Priority and effort | Exit criterion |
|---|---|
| P0 · 3–5 days | Agree scope, conduct interviews, verify supply, rehearse terms and approve low-fidelity journeys. |
| P0 · 1 week | Local accounts, schema, policies, tokens and first customer → driver → operator transaction. |
| P0 · 2 weeks | Complete request, fit, quote, race-safe assignment, handover, collection and exceptions. |
| P0 · 1 week | Desktop and physical-phone rehearsals, accessibility, analytics and recovery tests pass. |
| P1 · 1–2 weeks | Hosted, restricted pilot with approved operations and tested backups. Run the 30-request trial as demand permits. |
| P1 · 1–2 weeks | Driver Android beta, upgrade and website distribution rehearsal. Publish only after release gates. |
| P2 · separately estimate | Automated pricing, native tracking, customer APK, payments and iOS according to pilot evidence. |

## 10 · Decisions before building

1. Which cluster has committed drivers, repeat customers and a named operator? What hours can they cover?
2. Which goods and vehicle classes can we verify? Who arranges helpers and accepts liability at each end?
3. Should the operator present one all-in driver quote, or should customers negotiate directly as in DreamCabs?
4. Is sender-paid cash or direct UPI acceptable? Will Sozo charge any fee during the trial?
5. Are status updates and phone fallback sufficient, or is continuous GPS essential from the first delivery?
6. Which languages, device models and login methods must work on day one? Should the first APK serve drivers only?
7. Should Sozo use an isolated Supabase backend or an independently deployed Laravel service? What monthly spend is acceptable?

**Recommended approval package** — one cluster, immediate boxed goods, two verified vehicle classes, operator-assisted quotes, sender pays driver directly, no platform fee, separate pickup and drop verification, status-first web pilot and driver APK first. Revisit after 30 eligible requests.
