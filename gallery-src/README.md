# Sozo gallery and guided demo

Open gallery/index.html in a browser. The same file runs offline. Screen map opens a searchable index of 131 visual previews. Customer and Driver share entry, profile and support screens. Admin opens a compact operations preview. Use the floating tabs in a preview to change sections. Select Try flow for the separate walkthrough with saved sample data. The gallery illustrates the proposed interface and does not change booking data.

## Phone sizes and assets

The desktop phone menu uses portrait CSS pixels. The 100% option displays the selected dimensions at browser zoom. Fit more scales the previews to 72%. Focus mode and guided phone screens reduce both axes together to fit the desktop. Small screens use the current browser viewport. Device cutouts, browser chrome and physical inches are outside this simulation.

The [Redmi 13 5G](https://screensizes.net/smartphones/xiaomi-redmi-13-5g) and [Redmi 12 5G](https://www.mi.com/global/product/redmi-12-5g/specs/) both use a 1080 × 2460 display. Their 393 × 895 layout is estimated using 2.75 physical pixels per CSS pixel. Android display size can change that ratio. Other phone references come from [Chrome DevTools device definitions](https://github.com/ChromeDevTools/devtools-frontend/blob/main/front_end/models/emulation/EmulatedDevices.ts) and [iOS Resolution](https://www.ios-resolution.com/).

Open [Assets](../gallery/index.html#assets) to preview the embedded WebP scenes and download standalone SVG maps, vehicles, illustrations and icons. The source PNGs remain in design/art. C13 reuses **Illustrations → Six cartons** and **Icons → Time**. The icon sheet reads from the same paths as the screens. Find the C12 pencil under **Icons → Edit details**.

Under **Illustrations**, check **Cargo auto**, **Carrier price** and **Selected carrier**. Under **Maps**, C07 and C10 share the last known route drawing. **C08 Carrier map** shows the ten sample drivers for the default six boxes with help at both ends. Imran is selected in yellow. This SVG stays the same when you change C09 filters. To try a filtered map, open C08, choose **Map**, apply a filter and tap a marker.

## C13 gallery checks

On [Waiting for response](../gallery/index.html#role=customer&id=C13&focus=1), use **Cancel request** to inspect C30, then **Keep request** to resume. Toggle **Timed out** to test editing or retry. Retry restarts elapsed time. There is no live dispatch or automatic timeout.

**View offers** opens C14 for open requests. For direct requests from C10 and C12, it opens C16. To preview a counteroffer, enable **Revised price** on C16, return to C13 using the screen map and choose **View offers** for C15. Try flow uses the separate driver role to respond.

## C14 quote comparison

Open [Compare quotes](../gallery/index.html#role=customer&id=C14&focus=1) with the default six boxes. Imran’s ₹700 and Adil’s ₹920 include ₹150 for loading and ₹100 for unloading. Choose Adil, then **View offer** and **Review booking**. Return to compare and toggle **First offer expired**. The expired driver stays visible. When all offers expire, use **Review request again** in the gallery. The gallery uses the existing vehicle illustrations and time and helper icons from Assets.

In Try flow, request quotes, respond as Driver and return as Customer. The ten-minute timer starts with the response. Select a driver, view the offer and check the price before confirmation. The time limit is a demo setting.

## Review script

1. Choose **Get started → Continue with Google** and select Aarif’s sample account. S04 advances to S05 for a new profile. Confirm the name to open C01. Use **Switch role → Welcome** to repeat the test. At S02, the header switches to Driver. At S03, test Cancel or Simulate error and Retry. Sign out from Account to test returning sign-in. No Google connection is made.
2. Prepare a request with fictional details.
   - Select Pickup location on Home or Search beside Pickup in either request form. Search sample streets and landmarks, choose a recent place, or enter a fictional address. Use my location simulates North Gate. Choose on map lets you drag the streets under the pin or tap near a sample stop. Edit the landmark below the address. Recenter returns to the starting point. Use this pickup applies the point and landmark to the current booking.
   - From Home, confirming a pickup opens Destination and receiver. You can also select Drop-off location on Home or Receiver beside Drop-off in either form. Choose a different address, edit the landmark and select I’ll receive it or Someone else. For another receiver, enter a fictional name and number. Continue opens Load details when starting from Home. Editing a receiver returns to the existing form.
   - On Load details, change the box count with the stepper or by typing. Enter the combined weight in kg and the largest packed box’s length, width and height in cm. The sample vehicles carry up to 750 kg. Choose **I’m not sure**, then use the dropdown below **Check** to flag weight, size or both. Request a size check marks the local draft for review without contacting anyone. Choose Enter measurements to resume, check each value and continue. Reopen Load details from either request form.
   - From Home, Continue opens Vehicle and help. Tap the truck to choose a vehicle or **Help me choose**. Pick the body, set loading and unloading help separately and expand Access for both stops. Check stacking only if permitted. From either existing request, **Vehicle and help** opens the same form and **Save changes** returns to the request.
   - Choose **Pickup time** on C06. On C07, try **Later**, select tomorrow and choose a window. Switch to **Now** and back. **Find carriers** opens results. Use Back to edit the direct request. Open **Pickup time** from either request, save a change and switch paths to check that the same time appears. The sample schedule covers five dates in India time with two-hour windows from 08:00 to 20:00 and 30 minutes’ notice.
   - On either screen, open a selection panel. The marked row shows the current choice. Use the arrow keys and Enter to change it, or press Escape to keep it. The panel should stay inside the phone at every preview scale.
   - In Find a carrier, choose **See carriers**. Compare C08 in List and Map. A specific vehicle preference limits the results. Use **Help me choose** on C06 for eligible alternatives.
   - In Map, check that the markers fill the area below the tabs with no listing underneath. Tap a fare to see the vehicle, driver, arrival, helpers and price. Close the information and switch to List to compare the selected card.
   - On C09, try **Extra helper available** and **5 min**, then **Show results**. Reopen Filters, tap **Clear** and close the panel to keep the previous choices. Try a maximum total of ₹100 to see the empty state. Choose **Clear** then **Show results** to remove the filters.
   - Pick Imran’s Mini truck and open **View details**. On C10 check ₹450 transport, ₹150 loading and ₹100 unloading. **Request booking** opens C12. On C12, edit **Load details**, change the box count to seven and continue. Check **Selected carrier**, **No payment yet** and the ₹700 estimate before choosing **Send request to Imran**. Alternatively, choose **Post a load** on C01. Edit the five rows on C11 as needed. Save each change to return to the summary. Choose **Review request** and check that C12 shows an open request before choosing **Request quotes**. In Try flow, continue as Driver. In the gallery, return from C13 to see **View request** for the unchanged sample.
3. On D01 choose **Continue setup**. Confirm the fictional contact on D02. Keep DEMO 17 on D03. The maximum payload is 750 kg and the bed limits are 210 × 145 × 150 cm. D03 starts with the original 140 cm height. On D04, open each row, choose **Use sample photo** on D05 and **Use this file** on D06. Choose **Review application → Submit application**. Choose **Review as admin → Continue with Google → Sozo Reviewer → Continue → Use code → Verify → Vehicle registration → Request clearer image → Confirm decision**. Return as Driver and replace just that sample using the same preview steps.
4. Resubmit and repeat the staff sign-in. Open each of the four rows and select **Mark checked**. Choose **Approve driver → Confirm decision → Continue as Driver → Open Work** and go online. Open the job and respond. In the open path, the demo adds quotes from other matching sample drivers. Return as Customer and confirm a quote. Adil and Rafi use a simplified, pre-approved driver view.
5. Mark arrival. Switch to Customer to display the pickup code. Return to Driver and enter it. Under Customer, try Track delivery and simulate a lost signal.
6. Verify delivery with the second code. Report cash as Customer. Check Driver earnings before and after confirming the payment.
7. New booking replaces the last order and preserves driver setup. Reset from a booking clears both. Quick test skips setup for an isolated booking test on a fresh demo.

## Sample vehicles

These fictional values exercise the prototype. Loading adds ₹150 and unloading adds ₹100 for one helper at the selected stop. The first three drivers support either body type and also model open quote responses.

| Vehicle | Driver | Sample space (cm) | Weight limit | Base estimate |
| --- | --- | --- | --- | --- |
| Mini truck | Imran | 210 × 145 × 150 | 750 kg | ₹450 |
| Pickup | Adil | 190 × 140 × 140 | 750 kg | ₹670 |
| Cargo auto | Rafi | 150 × 110 × 120 | 350 kg | ₹350 |

The other seven listings use the same size and weight limits for their vehicle class.

| Driver | Vehicle | Body | Departure | Base estimate |
| --- | --- | --- | --- | --- |
| Zahid | Pickup | Open | 10 min | ₹550 |
| Saba | Mini truck | Covered | 15 min | ₹600 |
| Bilal | Cargo auto | Open | 20 min | ₹400 |
| Hina | Pickup | Covered | 25 min | ₹850 |
| Javed | Mini truck | Open | 30 min | ₹1,000 |
| Danish | Pickup | Open | 45 min | ₹1,300 |
| Farah | Mini truck | Covered | 60 min | ₹1,750 |

Start on [C08](../gallery/index.html#role=customer&id=C08&focus=1) with nine independent sample carriers. Imran joins after review and availability. Open Filters and search for **Zahid** to see one ₹800 Pickup with both helpers. Clear the search, select **30 min** and choose **Show results** to narrow the departures. Earlier load, vehicle and body settings may narrow the results.

Try 450 kg with Cargo auto to see the weight warning. Choose Mini truck or edit the load to continue. **Help me choose** suggests a vehicle using the largest upright box and the allowed stacking. It keeps compatible alternatives available. The customer and driver still need to confirm actual fit and access.

## Scope

Use one tab. A refresh of the guided demo opens role selection. Local storage holds one booking, its confirmed stop and receiver details, recent pickups, event history, sample document flags and driver status. Use fictional names, numbers and addresses. The demo checks the format of an Indian mobile number and accepts an optional +91 prefix. It sends no verification message.

There is no upload, real account, GPS feed, remote approval, payment collection or cross-device sync. Driver earnings use retained confirmed receipts. Driver identities, vehicles, pickup windows and rate components are fixtures. The admin queue supports a correction on any one sample per review, approval or rejection. Review history survives New booking. Quick test keeps the original single-truck shortcut.

## Build and test

From the repository root, use Node.js and npm. Run `npm ci` to install the pinned version of sharp before the first build.

    node gallery-src/build.cjs
    node gallery-src/preview.cjs

Rebuild after changes and refresh the browser. For regression runs, use Python with Playwright and Chromium installed.

    python gallery-src/check_flow.py
    python gallery-src/check_journey.py

The first covers the direct booking, cancellation, code limits, counteroffer, delivery hold and cash dispute. The second covers the guided entry, approval gate, correction, tracking, collection and retained setup. Both run at 320 × 568, 390 × 844 and 1440 × 900.

## Phase 2 checks

Use one tab and one local address throughout. The gallery is a separate preview. To test a decision, submit the sample application inside **Try flow** and switch roles there. If Imran is already approved, start with D40. To test a fresh application, use a separate demo session so the current booking is preserved.

**D40 document dates** · In Try flow, open the approved driver’s Account and select **Vehicle and documents**. Use **Simulate expiry** to expire sample insurance. Refresh and return as Driver. Confirm that new work is blocked. Renew insurance, review all four samples and approve. Verify the replacement shows a later date, the licence and registration dates are unchanged and Work opens offline. During an assigned delivery use **Open current job**. The control only affects local demo data. Real documents are never checked.

In the gallery, open D01 in focus mode. Test a missing contact confirmation, an invalid registration and a payload of 999 kg. On D05 select **Try unsupported file**. On D06 test **Retake or replace**, then **Simulate upload error → Retry**. Check that review stays disabled until all four samples are present. Submit on D07 and verify D08. In Try flow a submission enters the review queue. Gallery navigation is separate from that queue.

With an approved Imran and no active booking, publish a sample listing and open **Account → Vehicle and documents → Update insurance**. Keep the current insurance to cancel, or submit a replacement. Confirm that new work pauses. Request an insurance correction, replace that sample only and review the new submission. Check A11 for the changed file version and reason. Approval returns to Work offline. Publishing requires a fresh action. A rejection blocks new work. Use only fictional samples.

Both [automated checks](#phase-1-checks) also cover driver review. The state checks exercise old decisions and incomplete submissions. The built-page checks cover registration correction, approval, publication, insurance replacement, history and rejection.

## Phase 1 checks

Run from the project root. Build with `npm run build`, then run `node gallery-src/check_booking_state.cjs` for all 15 × 15 step pairs, offer limits and expiry. Run `node gallery-src/check_phase1.cjs` with jsdom 29.1.1 available. The test uses the built HTML and isolated storage. It covers both receipts, wrong codes, holds, missing cash, cancellation, draft recovery and starting again. No jsdom dependency is needed to open the gallery.

For the temporary Windows test installation used on 23 December 2026, set `$env:NODE_PATH = Join-Path $env:TEMP 'sozo-phase1-tests\node_modules'` in the test shell first. If that folder is absent, install jsdom 29.1.1 in a separate test directory and point NODE_PATH at its node_modules.

In Try flow, refresh during C04 to check the landmark. The guided draft uses local browser storage for one booking per origin. Use sample data only. In the gallery, selections last for the page session.

- Direct request — have Imran accept ₹700 and revise to ₹750. Check the extra ₹50, explicitly accept and complete both code checks. Confirm the same cash amount in both roles.
- Open load — request quotes, send the first quote, select Adil at ₹920, review and confirm. Complete delivery and check the receipt for ₹0 due.
- Cancellation — try Keep first. Then select No longer needed and confirm. Check C27 in the gallery or booking history in Try flow. Cancellation ends once pickup is verified.

## Driver checks

Build the gallery and run `node gallery-src/check_driver.cjs` with Chrome installed and playwright-core available on NODE_PATH. This uses temporary profiles at 390 × 844 and 320 × 568. Set SOZO_SHOTS=1 to write screenshots to the system temporary directory.

D12–D15 · Open My routes as the approved driver. Add a route, swap stops, preview, save and edit. Check that blank or identical stops and overlapping hours are rejected. The gallery includes a J017 conflict today at 15:00–16:00 IST. Saved routes in Try flow are local to the browser. Map artwork illustrates direction only.

D16–D21 · Open Listings and choose a saved route. Review the total before publishing. One current listing is supported for DEMO 17. C08 checks exact start and destination, payload and time when Imran has a managed listing. Confirmed bookings keep the agreed fare. Data stays in one browser.

D22–D28 · In Try flow post a load first. Go online as Imran and choose Find jobs. View load opens the current request. Direct requests use D26 and D27 instead. Changing a quote requires fresh customer approval. D28 shows the current booking and up to 20 previous local summaries. Gallery jobs are separate samples.

D29–D35 · Use the customer view to reveal 3184 at pickup and 6259 at delivery. Confirm loading and unloading separately. D35 simulates support review and resumes the original step. Codes, GPS and escalation are local examples.

### Live screen preview

From the project root run `npm run build`, then `node gallery-src/watch.cjs`. Open [the live preview](http://127.0.0.1:5194/) in one panel. The viewer uses `gallery-src/watch.html` and the actual built gallery. Set the page ID in watch.html to preview the screen being edited. It refreshes on each build and has no automated clicks. Stop the local server with Ctrl+C. The viewer stays outside the distributable gallery.

D36–D39 · C22–C26 and C32 record local reports only. D38 totals use confirmed receipts in retained history and the current trip, for today or the last seven calendar days in India. Unconfirmed payments stay outstanding. No gateway, support queue or bank connection.

C27–C31 · Try flow keeps 20 local summaries. C29 edits weight, dimensions, quantity or timing before assignment and clears old offers on save. C31 starts a new availability check with no acceptance or codes. A newer stored local booking takes precedence over a stale C29 edit. This is not multi-device locking.

S21–S23 · The urgent call is a demo. Photo checks accept readable JPEG or PNG up to 5 MB, retaining only file name and size. No uploads or external messages. Help cases belong to the current local booking and role.

S12–S15 · Events come from the current local booking. Profiles are local examples. Contact edits do not verify the number or change the sign-in account.

S12 uses the same 12 px gap between notifications in both groups. The browser check measures both at 320 and 390 px.

S16–S20 · Permissions, the other device and deletion request are simulations. No accounts are deleted or device settings changed. Sign-out keeps the current local booking and sample profile for return.

S17 uses native checkbox controls with a separate 42 × 24 px switch track. Browser tests check both directions and labels on all three settings.

S06–S07, S10–S11 · Use Simulate error on S03, then Get help or Simulate restriction. S19 can simulate expiry. No recovery message or credential is sent. S08 reuses the simulated Google button, account chooser and loading spinner. Choose Continue with Google → Sozo Reviewer → Continue. On S09 select Use code and Verify (sample 482613). No passwords or real accounts are used. The gallery opens A01 and Try flow opens driver review. Simulated denial opens S10. No real identity check occurs.

The live preview keeps the phone viewport at 390 × 844 CSS pixels. Fit phone scales the whole view. Show 100% uses browser pixels and allows scrolling in a smaller panel. Tap or click the app directly. The preview does not run a slideshow or change device settings.

S07–S11 reuse the illustrated sign-in layout. Admin access uses `design/art/admin.png`, listed as Dispatch desk in Assets. The artwork shrinks first on short screens so the fields and actions keep their usual size.

S11 keeps 20 px between the session message and Sign in. The shared white panel uses 26 px top corners with 32 px artwork overlap to cover the curve at either preview scale.

Shared text fields use a 2 px inset focus outline on all four edges. The phone checks cover S09, S15, S22 and D18 without changing field dimensions.

A07–A11 · Filter applications by status, check each document and confirm the decision. Open a past file version from the read-only history. Tested both widths, including blocked approval, corrections, required reasons and history filters.

A01–A06 · The admin dashboard links alerts and searchable accounts. Staff can record a reason for a local restriction without removing an active delivery. A34 records these changes. Verified status filters, case-insensitive search, queue counts after two decisions and audit links on both phone sizes.

Run `node gallery-src/check_admin.cjs` with playwright-core and Chrome available. It checks fictional gallery records in a separate session at 390 and 320 px. Gallery decisions are in memory and reset on reload.

A12–A16 · Staff can search sample listings and loads, preview moderation notices, check route maps and review today’s reserved times. Phone checks covered pause, restore, required reasons, history, linked bookings and overlap protection. A16 now shows a seven-day schedule with weekday examples and a one-off reservation.

A17–A22 · Booking queues link to replacement requests, trip events, simulated GPS states and documented handover follow-ups. Checked consent, callback entry into C02, stale and missing GPS and follow-up validation on both phone sizes. Assisted entry logs source and callback suffix only. Dispatch and verification use simulations.

A23–A26 · J016 is the delivered cash mismatch. Staff can flag a dispute, append a supported resolution and filter sample receipts by driver and day. J017 starts unpaid. Phone checks preserved both reports, blocked short settlement, verified totals and an empty driver ledger. Notices are simulated. No payment gateway, export or real money transfer.

A35–A36 · Support staff can claim cases, add private notes, request details, inspect public S23 messages and resolve a case with a reason. Phone tests checked privacy, return navigation, closed cases and the J016 payment link. The queue includes driver cases and the current guided booking.

A27–A33 · Configuration previews cover vehicle units, checklists, booking rules, direct payments, notification copy and reviewer permissions. Each change requires review and creates a revision in A34. Phone checks covered validation, reviewer visibility, confirmation and audit links. Revisions stay local. New requests keep a copy of the applicable settings.

D08–D11 and D40 · Choose Review as admin on D08. Request a correction on A09, confirm on A10 and select View driver status on A11. Replace the single sample on D09. Review all four files again before approval. Use Simulate expiry on D40 to check the work restriction and renewal. Gallery revisions reset on reload.

Run `node gallery-src/check_compact.cjs` with local Chrome and playwright-core. It resizes a 320 × 568 viewport to 320 × 310 after focusing an input. It checks ten screens, dimension errors, accessible control names and keyboard navigation. Test on actual phones with VoiceOver and TalkBack separately.

A22 → A21 → A36 → S23 · Enter evidence, reason and next step. Open Handover support and claim the case. Customer view hides evidence and private notes. Further follow-ups reuse that case until a verified handover or return. Neither outcome is simulated by a staff note.

### Vehicle walkthrough

Stay in one gallery session. Reloading restores the sample records. Try flow keeps a separate local booking.

1. Confirm the sample contact on D02. Enter 420 kg and 180 × 120 × 100 cm for DEMO 17 on D03. Add all four samples through D04–D06. Check the measurements on D07 and submit.
2. From D08 select Review as admin. A07 lists capacity. A08–A11 display the submission measurements. A file correction preserves the truck and resets the four review checks.
3. Check each file and confirm approval. On A11 choose View driver status, then Open Work and Go online on D11.
4. Switch to Customer in the same gallery and open C08. Compare the list and map. On C09 try Imran 420. At C05, 421 kg or a 101 cm high box excludes this vehicle. Clear filters to compare other trucks. A published route also needs to match the stops and time.
5. The gallery uses sample identities, routes and documents. The static Assets map still illustrates all ten carriers.

Run node gallery-src/check_vehicle.cjs with Chrome and playwright-core available. The test uses isolated 390 and 320 px sessions. Set SOZO_SHOTS to an existing folder for optional D07, A08, C08 and map screenshots.

### Shared workflows

Use one gallery session and fictional details. Switching roles keeps local session data. Refreshing resets gallery examples. Try flow stores its current booking locally. The open session exposes its payment record and support threads to the admin examples. There is no server, external notification, actual identity verification or money transfer.

- **A27–A33** · Change a setting, review it and confirm. A28 affects DEMO 17 search eligibility. A29 sets the checklist at D02. A30 sets offer validity, matching time, free waiting and code attempts. A31 controls Cash and Direct UPI. A32 supplies S12 copy. A33 controls document review in the Reviewer preview. The submission at C12 retains its terms. Publishing a new setting leaves that booking unchanged.
- **C22–C26, D36–D39, A23–A26** · Report payment, then enter a lower driver amount. Open Issues in A23. Choose the same booking, record evidence, reason and the full agreed amount. Revisit C24 and D38. Both original reports remain and confirmation counts once. C32 also opens a support case.
- **S21–S23, A35–A36** · A driver or customer can open a booking issue. The other participant can add information. Staff can claim, reply or add private notes. Account issues stay separate. Guest help is local to its guest session.
- **A17–A22** · Choose J020 before pickup. Give a reason, confirm customer consent and request Adil. Review his documents if prompted. Simulate acceptance or decline on A18. For J017 use A22 to follow up, verify delivery, or authorize a return and separately verify sender receipt. A21 retains events. A payment stays outstanding until separately reconciled.

Run node gallery-src/check_shared.cjs with Chrome and playwright-core available. It checks 390 × 844 and 320 × 568. Optional SOZO_SHOTS accepts a folder path. Physical device tests, cross-device conflicts and real services remain outside this walkthrough.

## Phone feedback

The local viewer includes an **Animations** shortcut. Open [Assets](../gallery/index.html#assets) in the portable gallery for the same 28 replay tiles. These use the shared keyframes and existing icons. The artwork count covers downloadable files only. Replay leaves the demo records unchanged.

The layout check verifies 131 focused screen entrances at 390 × 844 and reduced motion at 320 × 568. The motion check covers S01, S02 Back, C09 panel entry and dismissal, feedback states and two replays of each tile. Check S17 by denying the demo permission and immediately saving preferences while the sheet closes.

Rebuild the gallery, then run these checks from the project root with local Chrome and playwright-core available.

    node gallery-src/check_layout.cjs
    node gallery-src/check_motion.cjs
    node gallery-src/check_skeleton.cjs
    node gallery-src/check_compact.cjs

The layout check covers the default focused view for each screen at two sizes. Set SOZO_SHOTS to an existing directory for representative screenshots. Review alternate states separately. On C08 choose No matches, on C13 try the timeout, on C19 simulate signal loss and on D38 select No receipts. Save S15 and confirm a change from A27. Check that only one message appears. Repeat with reduced motion enabled.

The skeleton check covers 41 screens plus C08 Map, reduced motion and final reveal. Set SOZO_SHOTS to an existing folder to capture C01, D11, C08, D22 and A01 during the sweep. Assets uses the same skeleton styles for four replays.

The animation gallery served as a visual reference. Sozo uses local styles with the existing boxes, truck, search and check artwork. No external asset downloads or simulated network delays are required. The portable file includes these changes.

## Navigation audit

Run from the repository root after rebuilding, with local Chrome and playwright-core available.

    node gallery-src/check_navigation.cjs
    node gallery-src/check_returns.cjs

The 24 December 2026 pass exercised initially enabled, visible buttons, radio buttons, checkboxes and disclosures on fresh gallery samples at 390 px. The table counts control activations. The same control can appear in multiple variants.

| Group | Screens | Default | Alternate |
| --- | ---: | ---: | ---: |
| Shared | 23 | 84 | 4 |
| Customer | 32 | 176 | 62 |
| Driver | 40 | 187 | 56 |
| Admin | 36 | 281 | 14 |

The probe checks screen IDs and browser errors and reports unchanged controls for review. It cannot establish the intended destination by itself. C03 Recenter and C09 Clear have no visible effect at their defaults. The touch suite moves the map and sets a price first, then checks both actions and dismissal without applying. It also checks return paths and retained state at 320 × 568 and 390 × 844.

Set SOZO_ROLE to S, C, D or A to limit the probe. Set SOZO_REPORT to an existing directory to write a JSON trace per group. These checks complement the guided walkthroughs. Real phone gestures, assistive technology and every combination of hidden or conditionally enabled actions still need review.
