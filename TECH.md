# Carriage | Technology and operating costs
19 December 2026 · [Product and field plan](README.md) · Recheck linked allowances before deployment. All volumes below are planning assumptions.

## Three ways to run it

1. **Research for ₹0 incremental software spend.** Use the existing local HTML prototype, a phone and the anonymous log. Simulate offers and callbacks. No server, domain, GPS or real customer data needed.
2. **Assisted pilot after clearance.** One operator takes requests via calls or customer-initiated WhatsApp, sends individual offers and maintains a restricted dispatch register. Use a separate business contact if available. Avoid group messages containing addresses. Use numbered jobs and explicit confirmation. This can test demand before any app deployment.
3. **Small self-service pilot.** One mobile web app with customer, driver and dispatch views. Host compiled Angular/Ionic assets on Cloudflare Pages. Use a separate Supabase project for Postgres, authentication and restricted database functions. Keep the operator phone path available. Starting target ₹0/month in platform fees within limits. No assumption of paid hosting access, free SMS or guaranteed uptime.

### What fits in the free version?

| Need | Use first | Limit and next purchase |
|---|---|---|
| Domain and HTTPS | Provider address such as carriage-example.pages.dev with managed TLS. Share a QR or link. An existing owned subdomain is another option with permission. | No availability check made. [IN Registry](https://www.registry.in/tariff) lists wholesale ₹500/year for .in and ₹400 for co.in. Check actual retail renewal, taxes and transfer terms before printing. Own the domain before permanent signage or large-scale login rollout. |
| Website and distribution | [Cloudflare Pages](https://developers.cloudflare.com/pages/platform/limits/) Free, static build, up to 500 builds/month. Installable web app, link still works without installation. | Static hosting cannot run Dream Cabs’ persistent PHP workers. Avoid rebuilding per trip. No store listing or reliable native background service. |
| Data and login | [Supabase Free](https://supabase.com/pricing) lists 500 MB database, 1 GB file storage, 5 GB uncached egress, 50,000 monthly active users, two active free projects. Use local development and one hosted pilot. | Shared resources, inactivity pause after a week. Verify available project slots, region and data terms. Pro starts at US$25/month before extras and taxes. Budget for recovery and availability before promising service levels. |
| Identity | Operator handles guest orders by callback. For self-service use Google sign-in, manually approve each driver and require MFA for staff. | Google login proves account access only. Verify phone separately by callback. No dependency on production email sending. If sign-in is a barrier keep assisted booking. |
| SMS and OTP | No SMS in baseline. Separate random pickup and delivery codes displayed securely or conveyed by operator to intended parties. | [Firebase phone SMS](https://firebase.google.com/docs/auth/faq-and-troubleshooting) requires linked billing. For automated Indian SMS obtain provider quotes for setup, DLT, minimum spend, failed attempts, templates and taxes. Follow [TRAI sender guidance](https://trai.gov.in/advice-to-senders). Never ship test OTPs or automate a personal SIM. |
| Messages | Structured status events and call button. User taps to open WhatsApp and sends manually. Later use trip-only text stored in Postgres. | Numbers may be exposed. Obtain agreement or relay via operator. Automated WhatsApp, masked calls and guaranteed fallback delivery excluded. Price separately. Keep report and block controls for chat. |
| Alerts | Refresh on open, manual refresh and optional [Firebase Cloud Messaging](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans) at no messaging fee on supported clients. | Needs permission, a trusted sender and working data. Server execution has its own limits. Never place addresses or handover codes in notifications. Unacknowledged offer goes to backup by phone. |
| Address search | Curate areas, aliases and landmarks from interviews. Add free text, access notes, optional one-time device coordinates and accuracy. | No automatic street matching. Public [Nominatim](https://operations.osmfoundation.org/policies/nominatim/) forbids client autocomplete and has a 1 request/second maximum. Avoid sending private addresses there. |
| Navigation | [Google Maps URLs](https://developers.google.com/maps/documentation/urls/get-started) open directions externally without an API key. Share coordinates only on user action. | No in-app road distance, traffic ETA or truck clearance check. Ask drivers for arrival windows. For embedded maps later, price tiles, geocoding, routes and matrices separately. An open-source renderer alone supplies none of these. |
| Live position | Optional visible-page GPS, latest point only. Customer sees age and a link to open the point. | Switching to navigation or locking screen may interrupt updates. No always-on promise. See calculations below. |
| Evidence and files | Codes, operator records and exception notes. If photos become necessary, private bucket, strip metadata, compress, signed access and delete on schedule. | Two 200 KB photos × 100 jobs/day × 30 days = 1.2 GB, already above free storage. Repeated downloads add egress. Retain incident evidence separately under approved policy. |
| Money | Customer pays driver directly. Record amount, method and confirmation. Generate a printable job summary locally. | No escrow, automatic settlement, refunds or verified payment webhook. Screenshots are insufficient. Confirm issuer and invoice requirements before producing tax documents. |
| Analytics, support and recovery | SQL counts, redacted error log, daily reconciliation and encrypted export to authorised storage. Run a restore drill before launch. | No paid analytics needed. Count operator time and backup labour. Export files separately from database. If service fails, freeze digital assignments and use one numbered phone register until reconciled. |

## Location and capacity

**Start with status updates.** “Driver assigned”, “At pickup”, “Loaded”, “At drop” and “Delivered” work without a map. The sender can call the operator if a promised window passes. Measure these calls before building GPS.

For an opt-in experiment use [browser geolocation](https://www.w3.org/TR/geolocation/) over HTTPS. Request only during an assigned trip. Explain who can see the point, show a stop button and provide a manual path. While visible, send at most one point every 30 seconds. Reject old, out-of-order or wrong-assignment updates. Display last confirmed time and accuracy. Mark stale after 90 seconds, hide after five minutes. Remove access immediately on stop, reassignment, logout or trip end. Purge expired points server-side. No route history by default.

**A driver opening Google Maps can make the tracking page invisible.** If customers require continuous updates, prioritise a native driver build using the Dream Cabs approach. Test [Android location permissions and foreground service](https://developer.android.com/develop/sensors-and-location/location/permissions), visible notification, screen lock, battery saver, app termination, revoked permission and reconnection on real phones. Keep customers on the web.

[Supabase Realtime](https://supabase.com/docs/guides/realtime/pricing) Free includes 2 million messages/month and 200 peak connections. Model one database update delivered to one subscribed customer, 45 minutes per trip, 30 operating days. Do not subscribe every driver to every trip.

| Trips/day | 30-second updates/month | 5-second updates/month |
|---:|---:|---:|
| 30 | 81,000 | 486,000 |
| 100 | 270,000 | 1,620,000 |
| 300 | 810,000 | 4,860,000 |

Formula = trips/day × 30 × 2,700 ÷ interval in seconds × subscribed viewers. A second viewer doubles deliveries. Broadcast counts sender messages too. At 100 trips/day and 30 seconds, 270,000 deliveries at an assumed 1 KB each imply about 270 MB payload before overhead. Database writes, reconnects, chat, status and other traffic need separate measurement. Peak sockets include idle open clients. Polling uses requests and egress even when nothing changes.

Check usage daily during pilot. At 60% projected monthly use, reduce subscriptions, disable photos and slow GPS. At 80%, switch to status only and review funding. Track database size, file bytes, egress, sockets and messages independently. No automatic paid upgrades. A quota failure must leave the operator able to recover active jobs.

## Dream Cabs review

Read-only source review under [Desktop/DreamCabs](C:/Users/masud/Desktop/DreamCabs). No running deployment, provider account, production traffic, credentials or free server capacity was assumed. These are implementation references, not runtime verification.

| Local evidence | Decision for Carriage |
|---|---|
| [Existing Carriage research](C:/Users/masud/Desktop/DreamCabs/Carriage/CARRIAGE_RESEARCH_AND_FRAMEWORK.md) and [HTML mockup](C:/Users/masud/Desktop/DreamCabs/Carriage/index.html) | Run usability interviews with the existing vehicle choices and local landmarks. Hide or label simulated prices and tracking. Park tippers and multiple stops. |
| [Carriage app.js](C:/Users/masud/Desktop/DreamCabs/Carriage/app.js) around lines 365–470 | Unknown addresses become synthetic x/y points. Distance uses drawing coordinates and a scale factor. Replace the entire pricing input with driver quotes. Keep unrecognised addresses as text. |
| [Deployment notes](C:/Users/masud/Desktop/DreamCabs/myProject/DEPLOY.md) and [mobile dependencies](C:/Users/masud/Desktop/DreamCabs/myProject/driver-mobile/package.json) | Ionic/Angular and Capacitor are a useful client starting point. Laravel, MySQL, Reverb and queue processes require a suitable host. If an existing server has approved spare capacity, compare a separate Laravel deployment against rewriting the backend. Isolate credentials, data, backups, queues and resource limits. |
| [FareNegotiationController.php](C:/Users/masud/Desktop/DreamCabs/myProject/backend/app/Http/Controllers/FareNegotiationController.php) around lines 401–405 and [DispatchHopJob](C:/Users/masud/Desktop/DreamCabs/myProject/backend/app/Jobs/DispatchHopJob.php) | Carry over transaction, fresh state check and staged dispatch concepts. Add cargo fit, labour and quote versions. Use operator-managed timeouts first. |
| [Driver location service](C:/Users/masud/Desktop/DreamCabs/myProject/driver-mobile/src/app/core/background-location.service.ts) | Reuse watcher cleanup, stop-on-session-end and native/web separation after testing. Keep location optional. |
| [Carpool decisions](C:/Users/masud/Desktop/DreamCabs/Saqib/docs/Decisions-and-Status.md) | Adapt code lockouts, incident reporting and manual fallback. Avoid automatic completion when custody remains open. The documented five-second cadence is expensive at scale. |

## First engineering backlog

1. **Accounts and inventory.** Profiles, authorised roles, driver checks, vehicle dimensions and payload, availability and zones. Enforce row-level policies and separate private contact fields. A driver cannot approve themselves. Keep privileged keys off devices.
2. **Request and offer.** Jobs, cargo, stops, offers, expiry and itemised totals in paise. Use a server transaction locking job and driver, one accepted offer per job and one active job per driver. Check scheduled conflicts. Retrying the same request must return the original result.
3. **Custody and payment.** Requested → quoting → assigned → at pickup → loaded → at drop → delivered. Separate expired, cancelled and incident paths. Record actor, timestamp and reason for transitions. Separate payment status. Use expiring single-use codes, three failed attempts then a five-minute lock and audited operator recovery.
4. **Resilience.** Cache public assets only. Show pending changes distinctly. Reconcile with server before retrying. Never show an offline assignment as accepted. On reconnect fetch current state before sending queued changes. Keep server timestamps in UTC and display India time.
5. **Release tests.** Two users accept simultaneously, one driver gets two jobs, quote expires during confirmation, driver replaced after seeing address, bystander guesses job ID, recipient lacks smartphone, delivery code reused, location denied, network lost during loading, payment disputed and backup restored. Require exactly one assignment, no unauthorised access, visible recovery and no lost custody event in every applicable test.

**First milestone** — Demonstrate one simulated merchant request through two competing driver offers, one confirmed assignment, separate pickup and receipt, and a reconciled direct payment. Repeat with GPS and notifications disabled. Only then decide which manual step deserves automation.

