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
3. On D01 choose **Continue setup**. Confirm the fictional contact on D02. Keep DEMO 17 on D03. The maximum payload is 750 kg and the bed limits are 210 × 145 × 150 cm. D03 starts with the original 140 cm height. On D04, open each row, choose **Use sample photo** on D05 and **Use this file** on D06. Choose **Review application → Submit application**. Choose **Review as admin → Vehicle registration → Request clearer image**. Return as Driver and replace just that sample using the same preview steps.
4. Resubmit and choose **Review as admin**. Open each of the four rows and select **Mark checked**. Choose **Approve driver → Continue as Driver → Open Work** and go online. Open the job and respond. In the open path, the demo adds quotes from other matching sample drivers. Return as Customer and confirm a quote. Adil and Rafi use a simplified, pre-approved driver view.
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

Start on [C08](../gallery/index.html#role=customer&id=C08&focus=1) with the default example to see all ten. Open Filters and search for **Zahid** to see one ₹800 Pickup with both helpers. Clear the search, select **30 min** and choose **Show results** to see eight drivers. Earlier load, vehicle and body settings may narrow the results.

Try 450 kg with Cargo auto to see the weight warning. Choose Mini truck or edit the load to continue. **Help me choose** suggests a vehicle using the largest upright box and the allowed stacking. It keeps compatible alternatives available. The customer and driver still need to confirm actual fit and access.

## Scope

Use one tab. A refresh of the guided demo opens role selection. Local storage holds one booking, its confirmed stop and receiver details, recent pickups, event history, sample document flags and driver status. Use fictional names, numbers and addresses. The demo checks the format of an Indian mobile number and accepts an optional +91 prefix. It sends no verification message.

There is no upload, real account, GPS feed, remote approval, payment collection or cross-device sync. Driver earnings describe only the latest booking. Driver identities, vehicles, pickup windows and rate components are fixtures. The admin queue supports a correction on any one sample per review, approval or rejection. Review history survives New booking. Quick test keeps the original single-truck shortcut.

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
