# Sozo development checklist

- [x] A07–A11 · Copy for AI creates a single labelled image with the JSON instructions. Editable prompt text is available separately.
- [x] Checked a five-page paste in temporary ChatGPT and imported the returned values in local Admin.

- [x] Customer and Driver 0.1.1 · Shared startup animation before S01 and restored sign-in, with a reduced-motion wordmark and automatic handoff.

- [x] Customer and Driver 0.1.0 · Built signed standalone Android test APKs and verified both S01 screens on a clean Android 15 emulator.
- [ ] Check Google sign-in on the shared APKs using a physical Android device and a test account.

- [x] A07–A11 and D04–D09 · Per-file checks, side-specific corrections and replacement locks deployed via 00550.
- [x] Local two-file correction and approval with a fresh test driver. The licence front and RC back changed, the other three file versions stayed intact, and one replacement alone did not allow resubmission.
- [ ] A separate hosted driver test remains outside the local run. Reconcile migration history before CLI deployment.


- [x] A07–A11 · Inline verification board with five desktop previews, full-screen controls, file decisions and history. Manual entry and JSON import share one set of fields. Checked the existing approved record read-only in Chrome. Test pending decisions with isolated records.
- [x] D04–D07 and A07 · Android licence draft survived restart. Chrome showed both saved sides and the three missing files. Submission stayed blocked.
- [x] S06/S21 · Signed-in account help returns to Help. Header and Android Back passed on Driver.
- [x] S16 · Verified required approximate Android location and optional notifications in the privacy notice.
- [x] D11 · Live availability on Sozo-Dev via 00580. Verified both swipes on the Android emulator and automatic status updates in Admin → Drivers. The test driver finished offline.
- [x] D11 · Android foreground service. The approved driver stayed online through more than 75 seconds on Home and another 75 seconds with the display asleep. Swiping offline stopped the service and released its wake lock.
- [ ] Check extended standby, battery use, notification visibility and PIN lock on physical Android devices. The test emulator had notifications off and no secure lock. Review the special-use service declaration before Play distribution.
- [ ] D11 and later · Connect My routes, Find jobs, Listings, Jobs and Earnings.

- [x] A07–A11 · Expandable document progress, draft privacy, file-specific rejection reasons and confirmation. Live checklist and isolated decisions checked.

- [x] A07 · Verification and universal search include drivers awaiting D07 for authorized reviewers. Verified one real profile and isolated review actions with 00530.

- [x] A01, A07–A11 and A33 · Labelled switches, permission search, Documents and Verification suggestions. Date filters default to This month with newest records first. Sozo-Dev 00520 orders role changes before paging.

- [x] Admin → Documents · Migration 00480, permission, create/edit, requirement and upload configuration, display order, enable/disable, search, date/status filters and paging.
- [x] D04–D06 · Android private uploads and enabled checklist integration on Sozo-Dev (00490).
- [x] 00510 · A07–A10 manual extraction prompt, side-by-side validation, confirmed import, version checks and private approval records. D02 and D03 are read-only.
- [x] 00500 · Apply enabled CC thresholds at approval and keep submitted versions private.
- [ ] Run the full round trip with disposable hosted Driver accounts, including resubmission and final decisions. Isolated tests cover state changes.
- [ ] Confirm Permit policy before activation. Complete iOS PDF preview and physical-device tests.

- [x] Android S05 → permissions · One Grant permissions button requests missing location, then Android 13+ notifications at signup. S17 remains available for manual changes.
- [x] Android C01, D01–D11, S18 · Show the location permission screen without a skip button on verified entry or reopening when location is off. Drivers remain offline without access.
- [ ] Verify iOS and physical phones. Connect push delivery before dispatch testing.

[Roadmap](ROADMAP.md) · [Interaction rules](prototype/APP-LOGIC.md) · [Original inventory](prototype/SCREEN-OVERVIEW.md)

Mubashir currently covers all 131 screens. Work is shared across the team as it grows. Claim individual tasks through the [team workflow](../CONTRIBUTING.md). Check each once after implementation, tests and review. Add the pull request and test evidence beside the item. Use the corresponding screen ID in GitHub. P01 sets up the workspace. P09 and P10 cover pilot and launch decisions.

## P01 · Workspace setup

Use [roadmap section 3.1](ROADMAP.md) for development order. Start with S01 after setup. Record section 5 test results per feature, including blocked device tests. The groups below track coverage by role.

- [x] Created personal branch `dev/mubashir` and provisioned the shared Sozo-Dev project. The read-only Auth settings check passed using each app’s local publishable configuration.
- [x] [Retired the first empty schema](../backend/README.md). Sozo-Dev retains its original name and connections.
- [x] P01.2 · Keep one shared Sozo-Dev environment.
- [x] P01.3 · Add shared [ESLint and Prettier checks](SETUP.md#code-quality) locally and in the GitHub workflow.
- [x] P01.4 · [Shared requests](SETUP.md#shared-requests) and [14 automated tests](../tests/requests.test.cjs) covering all three roles, including timeouts, cancellation, duplicate taps, late responses and reconnection. Server-side duplicate protection remains part of each future write feature.
- [x] P01.5 · [Shared UI](DESIGN.md#shared-components) based on the [original gallery](../gallery/index.html). Test each control in its app screen. Device checks remain pending.
- [x] P01.6 · [Local installation and browser checks](HANDOFF.md#p016-verification) passed.
- [ ] Reproduce from GitHub on another laptop after review and push. Verify remote CI and native devices separately.

- [x] Combined the three app entries, shared packages, backend folders, tests and gallery under the Sozo root. See [setup](SETUP.md) and [handoff](HANDOFF.md). C01, D11 and A01 remain partial.

- [x] On the Windows development laptop, standalone Android Emulator 37.3.10 passed the WHPX acceleration check. The **Sozo Android** desktop shortcut launched `Sozo_Android` (Pixel 5, Android 15, Google APIs, 2 cores, 2 GB RAM). ADB confirmed boot completion and the Android home screen. The shortcut skips saving a memory snapshot to conserve disk space. Installed apps and their data persist.
- [x] Ran the separate sibling `Sozo-Expo-Test` TypeScript sample with Expo SDK 58 and Expo Go 58.0.7 on Sozo_Android. Fast Refresh updated the sample search card within 585 ms including screen capture. Three helpers and ₹750 persisted. TypeScript and ESLint passed.
- To repeat, open **Sozo Android**, run `adb -e reverse tcp:8081 tcp:8081` with only this emulator connected, then run `npx expo start --localhost --go --port 8081` in the sample folder. Open `exp://127.0.0.1:8081` in Expo Go. Edit `App.tsx` and save.
- First local Android bundle took 3.55 s. Expo Go used about 202 MiB PSS. Spaced taps showed 12 delayed frames out of 202 (median 17 ms, p95 22 ms). Rapid taps gave inconsistent counts and poor timing. Repeat under controlled conditions in a release build before drawing conclusions about production. Team phone tests remain pending.

## P02 · Access and settings

- [x] [Firebase console](SETUP.md#firebase-authentication) · Google enabled, localhost authorized, three web and two Android clients registered. Expo resolves both local Android configurations.

- [x] Verified Firebase Google sign-in and profile display on the Customer and Driver Android debug builds.
- [ ] Connect Admin authentication and verify server-enforced profile isolation, staff restrictions and sign-out with Supabase.

- [x] Connect Firebase to Supabase and verify [signed-in navigation](HANDOFF.md#mobile-session-routing) with private profiles, application status and access tests.

- [ ] [S01 · Welcome](../gallery/index.html#role=customer&id=S01&focus=1) · Signed-out flow passed Android emulator and [Chrome tests](../tests/screens.test.cjs) for both apps. Signed-in cold starts reached C01 and D01. Installed offline launch and review remain open.
- [ ] [S02 · Google sign-in](../gallery/index.html#role=customer&id=S02&focus=1) · Android profile, keyboard and cold restart passed on both apps. Both apps passed sign-out and repeat sign-in independently. Driver interruption recovery passed. Switching to another identity remains in the [test matrix](ROADMAP.md).
- [ ] [S03 · Account selection](../gallery/index.html#role=customer&id=S03&focus=1) · Account row with gallery chevron, native chooser, cancellation, repeated taps and same-account selection passed on both Android builds. S04 handoff passed. A second identity remains untested.
- [ ] [S04 · Sign-in return](../gallery/index.html#role=customer&id=S04&focus=1) · Android loading, Retry, S06 help and Back tested. Driver interruption checks passed. [S04-06](ROADMAP.md) tracks remaining live status tests.
- [x] [S05 · Confirm profile](../gallery/index.html#role=customer&id=S05&focus=1) · Firebase name save, validation and restart passed on both Android apps. Existing server profiles skip S05 across apps.
- [x] [S06 · Account help](../gallery/index.html#role=customer&id=S06&focus=1) · Google recovery, retry and guest email draft. Verify with a mail app configured.
- [x] [S07 · Provider recovery](../gallery/index.html#role=customer&id=S07&focus=1) · Fixed the missing compact layout value. Android renders the real recovery link and return controls. No external password reset performed.
- [x] [S08 · Admin sign-in](../gallery/index.html#role=admin&id=S08&focus=1) · S08 uses hosted Supabase email and password. A confirmed Admin with a valid session and the `dashboard.view` permission can open the A01 account dashboard and sign out. There is no public signup, Google popup or second step. One Sozo-Dev Admin account is active. Chrome verified login, A01 after refresh, sign-out and S08 after refresh.
- [ ] [S09 · Staff verification](../gallery/index.html#role=admin&id=S09&focus=1) · Deferred for the simple login flow.
- [ ] [S10 · Access restricted](../gallery/index.html#role=admin&id=S10&focus=1) · Mobile and Admin restriction screens implemented. Test denial using a separate non-admin account when available.
- [ ] [S11 · Session expired](../gallery/index.html#role=customer&id=S11&focus=1) · Admin returns to sign-in on session loss. Expiry checks pending.
- [ ] [S14 · Account](../gallery/index.html#role=customer&id=S14&focus=1) · Both account menus open the inbox, help, editor, settings and sign-out. Driver links back to setup. Vehicle registration remains D01–D07.
- [ ] [S15 · Edit profile](../gallery/index.html#role=customer&id=S15&focus=1) · Both profile editors opened on Android. Database tests cover name, contact, thumbnail, conflict, isolation and shared profile. Live photo replacement still needs an authorized test image.
- [ ] [S16 · Settings](../gallery/index.html#role=customer&id=S16&focus=1) · Settings links to S17–S19 and development notices. Production terms and privacy review pending.
- [ ] [S17 · Notification preferences](../gallery/index.html#role=customer&id=S17&focus=1) · Per-app Supabase preference read and save via 00470. Emulator loaded both apps and toggled without saving. Push integration pending.
- [ ] [S18 · Location and privacy](../gallery/index.html#role=customer&id=S18&focus=1) · Android approximate permission and settings links. A confirmed deletion request creates a private support case only. iOS and operator fulfilment pending.
- [ ] [S19 · Security and sessions](../gallery/index.html#role=customer&id=S19&focus=1) · Both installed Android apps displayed the current session and other sessions. Revocation tested in isolated SQL. No live sessions revoked.
- [ ] [S20 · Sign out](../gallery/index.html#role=customer&id=S20&focus=1) · Sign-out confirmation and cancellation tested. Online sign-out and re-entry previously passed. Offline test still pending.
- [ ] [A27 · Configuration](../gallery/index.html#role=admin&id=A27&focus=1)
- [ ] [A28 · Vehicles and units](../gallery/index.html#role=admin&id=A28&focus=1)
- [ ] [A29 · Document requirements](../gallery/index.html#role=admin&id=A29&focus=1)
- [ ] [A30 · Booking rules](../gallery/index.html#role=admin&id=A30&focus=1)
- [ ] [A31 · Payment methods](../gallery/index.html#role=admin&id=A31&focus=1)
- [ ] [A32 · Notification templates](../gallery/index.html#role=admin&id=A32&focus=1)
- [ ] [A33 · Role permissions](../gallery/index.html#role=admin&id=A33&focus=1) · Migration 00430 and create-dashboard-user deployed to Sozo-Dev. Role selection, permission comparison, Members and editor cancellation verified in Chrome. Anonymous requests denied. Live write verification pending.
- [ ] [A34 · Audit log](../gallery/index.html#role=admin&id=A34&focus=1)

## P03 · Driver approval

- [x] [D01 · Driver registration](../gallery/index.html#role=driver&id=D01&focus=1) · Setup, submission, D08, D09 licence replacement, resubmission and approval to offline D11 passed on the current Sozo-Dev driver with synthetic data.
- [x] [D02 · Driver details](../gallery/index.html#role=driver&id=D02&focus=1)
- [x] [D03 · Vehicle details](../gallery/index.html#role=driver&id=D03&focus=1)
- [x] [D04 · Document checklist](../gallery/index.html#role=driver&id=D04&focus=1) · Enabled rules, refresh, order and required progress.
- [x] [D05 · Add document](../gallery/index.html#role=driver&id=D05&focus=1) · Android file picker, configured sides and allowed formats.
- [x] [D06 · Preview document](../gallery/index.html#role=driver&id=D06&focus=1) · Android image and paged PDF preview, private save, reopen, replace and remove.
- [x] [D07 · Review application](../gallery/index.html#role=driver&id=D07&focus=1)
- [x] [D08 · Pending approval](../gallery/index.html#role=driver&id=D08&focus=1)
- [x] [D09 · Corrections](../gallery/index.html#role=driver&id=D09&focus=1)
- [x] [D10 · Application decision](../gallery/index.html#role=driver&id=D10&focus=1)
- [ ] [D40 · Vehicle renewals](../gallery/index.html#role=driver&id=D40&focus=1)
- [ ] [A03 · Customers](../gallery/index.html#role=admin&id=A03&focus=1)
- [ ] [A04 · Customer record](../gallery/index.html#role=admin&id=A04&focus=1)
- [ ] [A05 · Drivers](../gallery/index.html#role=admin&id=A05&focus=1)
- [ ] [A06 · Driver record](../gallery/index.html#role=admin&id=A06&focus=1)
- [x] [A07 · Verification queue](../gallery/index.html#role=admin&id=A07&focus=1)
- [x] [A08 · Application review](../gallery/index.html#role=admin&id=A08&focus=1)
- [x] [A09 · File review](../gallery/index.html#role=admin&id=A09&focus=1)
- [x] [A10 · Driver decision](../gallery/index.html#role=admin&id=A10&focus=1)
- [x] [A11 · Review history](../gallery/index.html#role=admin&id=A11&focus=1)

## P04 · Supply and discovery

- [ ] [C01 · Customer home](../gallery/index.html#role=customer&id=C01&focus=1)
- [ ] [C02 · Pickup search](../gallery/index.html#role=customer&id=C02&focus=1)
- [ ] [C03 · Confirm pickup](../gallery/index.html#role=customer&id=C03&focus=1)
- [ ] [C04 · Destination and receiver](../gallery/index.html#role=customer&id=C04&focus=1)
- [ ] [C05 · Load details](../gallery/index.html#role=customer&id=C05&focus=1)
- [ ] [C06 · Vehicle and help](../gallery/index.html#role=customer&id=C06&focus=1)
- [ ] [C07 · Pickup time](../gallery/index.html#role=customer&id=C07&focus=1)
- [ ] [C08 · Carrier results](../gallery/index.html#role=customer&id=C08&focus=1)
- [ ] [C09 · Search filters](../gallery/index.html#role=customer&id=C09&focus=1)
- [ ] [C10 · Listing detail](../gallery/index.html#role=customer&id=C10&focus=1)
- [ ] [D11 · Work dashboard](../gallery/index.html#role=driver&id=D11&focus=1)
- [ ] [D12 · Routes](../gallery/index.html#role=driver&id=D12&focus=1)
- [ ] [D13 · Route editor](../gallery/index.html#role=driver&id=D13&focus=1)
- [ ] [D14 · Route preview](../gallery/index.html#role=driver&id=D14&focus=1)
- [ ] [D15 · Availability](../gallery/index.html#role=driver&id=D15&focus=1)
- [ ] [D16 · Listings](../gallery/index.html#role=driver&id=D16&focus=1)
- [ ] [D17 · Choose route and vehicle](../gallery/index.html#role=driver&id=D17&focus=1)
- [ ] [D18 · Listing terms](../gallery/index.html#role=driver&id=D18&focus=1)
- [ ] [D19 · Publish review](../gallery/index.html#role=driver&id=D19&focus=1)
- [ ] [D20 · Listing and requests](../gallery/index.html#role=driver&id=D20&focus=1)
- [ ] [D21 · Listing controls](../gallery/index.html#role=driver&id=D21&focus=1)
- [ ] [A12 · Listings and requests](../gallery/index.html#role=admin&id=A12&focus=1)
- [ ] [A13 · Listing review](../gallery/index.html#role=admin&id=A13&focus=1)
- [ ] [A14 · Moderation](../gallery/index.html#role=admin&id=A14&focus=1)
- [ ] [A15 · Routes](../gallery/index.html#role=admin&id=A15&focus=1)
- [ ] [A16 · Route detail](../gallery/index.html#role=admin&id=A16&focus=1)

## P05 · Booking and quotes

- [ ] [C11 · Post a load](../gallery/index.html#role=customer&id=C11&focus=1)
- [ ] [C12 · Review request](../gallery/index.html#role=customer&id=C12&focus=1)
- [ ] [C13 · Waiting for response](../gallery/index.html#role=customer&id=C13&focus=1)
- [ ] [C14 · Compare quotes](../gallery/index.html#role=customer&id=C14&focus=1)
- [ ] [C15 · Quote detail](../gallery/index.html#role=customer&id=C15&focus=1)
- [ ] [C16 · Final confirmation](../gallery/index.html#role=customer&id=C16&focus=1)
- [ ] [C17 · Driver assigned](../gallery/index.html#role=customer&id=C17&focus=1)
- [ ] [C27 · Orders](../gallery/index.html#role=customer&id=C27&focus=1)
- [ ] [C28 · Order detail](../gallery/index.html#role=customer&id=C28&focus=1)
- [ ] [C29 · Edit request](../gallery/index.html#role=customer&id=C29&focus=1)
- [ ] [C30 · Cancel request](../gallery/index.html#role=customer&id=C30&focus=1)
- [ ] [C31 · Repeat booking](../gallery/index.html#role=customer&id=C31&focus=1)
- [ ] [D22 · Find jobs](../gallery/index.html#role=driver&id=D22&focus=1)
- [ ] [D23 · Load detail](../gallery/index.html#role=driver&id=D23&focus=1)
- [ ] [D24 · Quote editor](../gallery/index.html#role=driver&id=D24&focus=1)
- [ ] [D25 · Offer status](../gallery/index.html#role=driver&id=D25&focus=1)
- [ ] [D26 · Incoming request](../gallery/index.html#role=driver&id=D26&focus=1)
- [ ] [D27 · Respond to request](../gallery/index.html#role=driver&id=D27&focus=1)
- [ ] [D28 · Jobs](../gallery/index.html#role=driver&id=D28&focus=1)
- [ ] [D29 · Assigned job](../gallery/index.html#role=driver&id=D29&focus=1)
- [ ] [A17 · Booking queue](../gallery/index.html#role=admin&id=A17&focus=1)
- [ ] [A18 · Booking control](../gallery/index.html#role=admin&id=A18&focus=1)
- [ ] [A19 · Reassignment](../gallery/index.html#role=admin&id=A19&focus=1)

## P06 · Trip execution

- [ ] [C18 · Pickup handover](../gallery/index.html#role=customer&id=C18&focus=1)
- [ ] [C19 · Active tracking](../gallery/index.html#role=customer&id=C19&focus=1)
- [ ] [C20 · Delivery instructions](../gallery/index.html#role=customer&id=C20&focus=1)
- [ ] [C21 · Delivery complete](../gallery/index.html#role=customer&id=C21&focus=1)
- [ ] [D30 · Arrive at pickup](../gallery/index.html#role=driver&id=D30&focus=1)
- [ ] [D31 · Pickup verification](../gallery/index.html#role=driver&id=D31&focus=1)
- [ ] [D32 · In transit](../gallery/index.html#role=driver&id=D32&focus=1)
- [ ] [D33 · Verify delivery](../gallery/index.html#role=driver&id=D33&focus=1)
- [ ] [D34 · Delivery outcome](../gallery/index.html#role=driver&id=D34&focus=1)
- [ ] [D35 · Trip exception](../gallery/index.html#role=driver&id=D35&focus=1)
- [ ] [A20 · Live trips](../gallery/index.html#role=admin&id=A20&focus=1)
- [ ] [A21 · Trip events](../gallery/index.html#role=admin&id=A21&focus=1)
- [ ] [A22 · Exception resolution](../gallery/index.html#role=admin&id=A22&focus=1)

## P07 · Money and receipts

- [ ] [C22 · Choose payment](../gallery/index.html#role=customer&id=C22&focus=1)
- [ ] [C23 · Confirm payment](../gallery/index.html#role=customer&id=C23&focus=1)
- [ ] [C24 · Payment status](../gallery/index.html#role=customer&id=C24&focus=1)
- [ ] [C25 · Receipt](../gallery/index.html#role=customer&id=C25&focus=1)
- [ ] [C26 · Rate delivery](../gallery/index.html#role=customer&id=C26&focus=1)
- [ ] [C32 · Payment issue](../gallery/index.html#role=customer&id=C32&focus=1)
- [ ] [D36 · Record collection](../gallery/index.html#role=driver&id=D36&focus=1)
- [ ] [D37 · Payment outcome](../gallery/index.html#role=driver&id=D37&focus=1)
- [ ] [D38 · Earnings](../gallery/index.html#role=driver&id=D38&focus=1)
- [ ] [D39 · Transaction](../gallery/index.html#role=driver&id=D39&focus=1)
- [ ] [A23 · Payment ledger](../gallery/index.html#role=admin&id=A23&focus=1)
- [ ] [A24 · Payment record](../gallery/index.html#role=admin&id=A24&focus=1)
- [ ] [A25 · Reconcile](../gallery/index.html#role=admin&id=A25&focus=1)
- [ ] [A26 · Earnings summary](../gallery/index.html#role=admin&id=A26&focus=1)

## P08 · Communications and operations

- [x] Firebase Cloud Messaging v1 verified and web push certificate created.
- [ ] Connect push clients and trusted sender. Verify permission refusal, delivery, token rotation, deep links and sign-out.

- [ ] [S12 · Notifications](../gallery/index.html#role=customer&id=S12&focus=1) · Customer and Driver opened live empty inboxes. Recent, Earlier, unread indicators and mark-all-read use 00470. Push delivery is separate.
- [ ] [S13 · Notification detail](../gallery/index.html#role=customer&id=S13&focus=1) · Opens the selected notification and follows a linked support case. Verified with isolated Android data. Booking links await booking events.
- [ ] [S21 · Help](../gallery/index.html#role=customer&id=S21&focus=1) · Signed-in support case list in both mobile apps. Guest sign-in help offers a development email draft.
- [ ] [S22 · Report issue](../gallery/index.html#role=customer&id=S22&focus=1) · Signed-in issue category, 500-character description and optional compressed photo. Both apps opened the form. Submission tested in isolation.
- [ ] [S23 · Issue status](../gallery/index.html#role=customer&id=S23&focus=1) · Private case history, status and additional information. Isolated database and emulator coverage. Staff review UI remains A35–A36.
- [ ] [A01 · Operations dashboard](../gallery/index.html#role=admin&id=A01&focus=1) · Live dashboard and separate customer, driver and administrator pages verified. Operational queues await real sources.
- [ ] [A02 · Alerts](../gallery/index.html#role=admin&id=A02&focus=1)
- [ ] [A35 · Issues](../gallery/index.html#role=admin&id=A35&focus=1)
- [ ] [A36 · Issue resolution](../gallery/index.html#role=admin&id=A36&focus=1)
Mobile tabs · Customer Home and Account previewed. Driver and middle-tab routing need final emulator verification.

- [x] A01 and A33 · 00440 live with date filters and 50-row pages. Compare roles verified in Chrome.

- [x] A33 · 00450 live. Main Admin protection verified in Chrome.
- [x] A01 and A33 · 00460 live. Verified Actions switches in all three directories and tested disable and restore in isolation.

- [x] A01 and A33 · Collapsible navigation, full screen, tighter layout and account access filters. Chrome verified the controls.

- [x] Admin sign-in, A01 and A33 · Shared loading states, animated success and error messages, retry and busy actions across all current Admin pages. Verified in isolated Chrome.

- [x] A01 and A33 · Header search across permitted Customers, Drivers, Administrators and Roles. Keyboard shortcut, live suggestions and result navigation.
