# Sozo

**Development** · Use this Sozo root for both the [app workspace](docs/SETUP.md) and the gallery. See the [app handoff](docs/HANDOFF.md).

**New application** · [Development roadmap](docs/ROADMAP.md) · [131-screen checklist](docs/TRACKER.md)

Sozo helps customers and drivers agree on vehicle fit, loading help at both ends, timing and price before moving goods. The interface uses **Sozo**. Earlier product research calls the project **Carriage**.

**Current stage** · C01, D11 and A01 have working app previews with fictional data. The offline gallery remains the reference for all 131 screens. Open [the gallery](gallery/index.html) in a browser, or follow the [development guide](docs/PROJECT-GUIDE.md) to run a local server.

**Where we left off · 24 December 2026** · The four remaining cross-role prototype workflows now run locally. The 131 focused phone screens share navigation motion. [Assets](gallery/index.html#assets) includes 28 replayable animation examples, including four loading skeletons. The [navigation audit](gallery-src/README.md#navigation-audit) covered all 131 default screens. Next, review the full booking paths across roles and check keyboards and screen readers on physical phones. See [completed work and checks](#progress) and [remaining work](#remaining-work).

## Review a booking

Open **Try flow** in one browser tab and use fictional details. Use **Find a carrier** to request a vehicle or **Post a load** to compare driver quotes. Both paths reuse the same draft. For Imran, switch to the driver, submit the sample documents, then review them as an admin. Return to the driver to go online and respond to the request. The other nine sample drivers use the pre-approved driver view.

Confirm the final quote as the customer, including when the price is unchanged. Use separate codes for pickup and delivery. After the customer reports paying cash, check that earnings change only when the driver confirms receipt.

## What works today

| Area | Coverage |
| --- | --- |
| [Screen map](docs/prototype/SCREEN-OVERVIEW.md) | 131 unique previews across 23 shared and sign-in screens, 32 customer screens, 40 driver screens and 36 admin screens |
| [Guided demo](gallery-src/README.md) | One local booking, driver approval and correction, a counteroffer, simulated tracking, handover and cash confirmation |
| [Source](gallery-src/) | The build embeds the interface and [scene artwork](design/art/) in a single portable HTML file |

The gallery uses sample data and browser storage. Git synchronizes project files only. Accounts, private uploads, dispatch, GPS, payments and shared booking state still need live services. There is no production deployment.

## Where to make changes

- Start with the [source map and setup](docs/PROJECT-GUIDE.md). Edit `gallery-src/`, rebuild and review `gallery/index.html` alongside the source.
- Use [screen IDs](docs/prototype/SCREEN-OVERVIEW.md) to report issues. Check the [interaction rules](docs/prototype/APP-LOGIC.md) for expected behavior and the [design brief](docs/prototype/DESIGN.md) for visual decisions.
- Treat the [technical plan](docs/prototype/TECHNICAL-PLAN.md) and [pilot proposal](docs/research/PILOT.md) as planning documents. Keep real participant data and third-party reference screenshots outside version control.

## Progress

| Date | Change | Verification |
| --- | --- | --- |
| 2026-12-21 | Existing gallery and walkthrough documented | [Screen overview](docs/prototype/SCREEN-OVERVIEW.md) and [review notes](design/review/README.md) |
| 2026-12-22 | Prepared the first Git snapshot, pinned the gallery build and updated the Windows setup guide | Clean build matched the saved HTML byte for byte. Booking and guided journey checks passed in Chrome at 320 × 568, 390 × 844 and 1440 × 900. |
| 2026-12-23 | Customer booking updates through C04. See the [screen overview](docs/prototype/SCREEN-OVERVIEW.md#customer) and [walkthrough](gallery-src/README.md#review-script). | The portable gallery built successfully. Browser checks are listed below. The full guided journey has not been rerun for this revision. |
| 2026-12-23 | [C05 Load details](gallery/index.html#role=customer&id=C05&focus=1) added to the gallery and both guided request paths. | Rebuilt the gallery. Checked quantity, unknown weight, review and return from C06 in Chrome. Full guided journey and physical phone checks remain open. |
| 2026-12-23 | [C05 measurement dropdown](gallery/index.html#role=customer&id=C05&states=C05&focus=1) sits below **Check**. The full-width field uses the rounded background and side padding of the Boxes row. | Rebuilt the gallery and opened the dropdown in Chrome’s Redmi 13 preview. All three options appeared, and **Weight and dimensions** fit on one line. |
| 2026-12-23 | C05 uses 6 px between labels and fields, with 4 px inside each dimension field. Removed the heavy focus border from numeric fields and the measurement dropdown. Keyboard focus highlights the dropdown and underlines **Check**. | Rebuilt the gallery. Checked the label spacing, focused weight input and dropdown displaying **Total weight** in Chrome’s Redmi 13 preview. |
| 2026-12-23 | [C06 Vehicle and help](gallery/index.html#role=customer&id=C06&focus=1) now shares vehicle, body, access, stacking and helper choices across both request paths. | Built the gallery and checked the weight limit, independent helpers, access, return from C07 and both request forms in Chrome. |
| 2026-12-23 | All six C05–C06 selectors use a shared bottom panel. Booking checkboxes use the same rounded square and checkmark in the gallery and Try flow. | Rebuilt the gallery. Checked the longest measurement label, vehicle options, independent loading help and pickup access in Chrome’s Redmi 13 preview. Escape closed the panel and kept the measurement choice. |
| 2026-12-23 | C07 now offers Now and Later in a shared pickup sheet. C08 and C11 show the chosen time. | Built the gallery. In Chrome, checked disabled windows, tomorrow’s options, switching Now and Later, carrying a window into C08 and C11 and changing it back to Now from C11. Live schedules remain pending. |

| 2026-12-23 | C08 shares carrier results between the gallery and Try flow. C09 filters by vehicle and price. C10 shows the selection. C11 receives the load. | Built the gallery. In Chrome, chose the ₹920 Pickup marker, checked Adil’s details, returned to C08, filtered to Pickup and opened C11 from No matches. The full guided journey was not rerun. |
| 2026-12-23 | C09 opens a bottom sheet over C08. Added covered body, extra helper availability and departure filters alongside vehicle and price. | Rebuilt the gallery. In Chrome, three filters left the ₹700 Mini truck. Clear then Close preserved the applied filters. Clear then Show results restored both vehicles. Live availability remains simulated. |
| 2026-12-23 | C08 now has ten sample drivers. C09 accepts text searches and adds 30 and 60 minute limits. C10 shows the selected listing. | Built the gallery. In Chrome, checked ten map prices, Farah’s ₹2,000 detail, one result for Zahid and eight departures within 30 minutes. The full guided journey was not rerun. |
| 2026-12-23 | C08 carrier cards group the vehicle and driver above a divider. Arrival and helper details sit below it with the fare aligned right. | Rebuilt the gallery. Checked Imran’s ₹700 card in List at 320 × 568 and 393 × 895, and in Map at 393 × 895. |
| 2026-12-23 | C08 Map fills the area below the tabs. Only List shows the carrier cards. Tap a marker for that driver's information and View details. | Rebuilt the gallery. Checked all ten markers at 320 × 568 and 393 × 895 in Chrome. Opened Farah’s ₹2,000 listing on C10 and returned to Map. Locations are simulated. |
| 2026-12-23 | [Assets](gallery/index.html#assets) now includes the cargo auto, both C08 marker styles and a portrait map with ten sample drivers. C07 shares the last known route artwork. C09 filters affect interactive results only. | Rebuilt the gallery. Chrome showed 53 files and all ten markers in the 390 × 580 preview. Checked the SVG download link without saving a copy. The full booking paths still need a repeat check. |
| 2026-12-23 | C10 Listing detail now sits between C08 and C12 in the gallery and Try flow. It shows the selected driver, route, pickup, load, helper fees and estimate. The gallery can close one sample listing. | Rebuilt the gallery. In Chrome at 393 × 895, closed Imran’s listing, returned to C08, chose Adil on Map, checked ₹920 on C10 and C12 and returned to C10. The full guided journey still needs a repeat check. |
| 2026-12-23 | C11 now has five editable rows and an Add details action for incomplete loads. C12 shows open requests without a driver. C10 uses spare height for the map and a larger vehicle. | Rebuilt the gallery. In Chrome at 393 × 895, used Missing load, changed six boxes to seven on C05, returned to C11 and saw seven on C12. Checked Back and the C10 layout. Full guided paths remain to be retested. |
| 2026-12-23 | C12 shares five editable rows across direct and open requests. Added the Edit details icon to Assets. C13 displays the submitted sample. | Rebuilt the gallery. In Chrome at 393 × 895, requested quotes and sent a simulated direct request after changing six boxes to seven. Verified Imran, ₹700, the C07 return and View request on return from C13. Full guided paths remain to be retested. |
| 2026-12-23 | C13 shows elapsed time, the route and the existing carton artwork. Cancel request sits above View offers. C30 allows a reason and Keep request. Preserve original component heights on future screens. | Rebuilt the gallery. In Chrome at 393 × 895 checked C30 and Keep request, timeout and retry, timer progress, C14 for open offers and C16 for Imran at ₹700. Counteroffer, final cancellation and the full guided paths were not retested. |
| 2026-12-23 | C13 Cancel request uses the original background in the gallery and Try flow. Its text color, size and position are unchanged. | Rebuilt the gallery and checked both styles. In Chrome, verified the plain background directly above View offers on C13. Try flow was not visually retested. |
| 2026-12-23 | Added a thin 1 px outline to Cancel request in C13 and Try flow. Kept the plain background, label color, height and position. | Rebuilt the gallery. Checked the outline above View offers on C13 in Chrome. Try flow was not visually retested. |
| 2026-12-23 | Phase 1 started. The guided demo and quick test now check proposed booking steps against a shared list. | Built the gallery and ran the Node booking checks for direct and open paths, cancellation, holds, locked codes and payment retries. Full browser and transition coverage remains open. |
| 2026-12-23 | C14 compares eligible quotes using the request, helper fees and a ten-minute demo expiry. The selection carries to C15 and C16. | Chrome at 393 × 895 showed Imran at ₹700 and Adil at ₹920. Checked Adil through C16 and back, plus the disabled first offer. Node checks passed for pricing, vehicle fit, revisions and expiry. Guided browser retesting remains open. |
| 2026-12-23 | C15–C17 share offer details, revised charges, expiry checks and the confirmed driver. | Chrome showed Adil’s ₹920 → ₹970 revision and C17 assignment. The automated checks rejected old, expired and declined offers. |
| 2026-12-23 | Guided drafts reopen the customer editor. C30 records a confirmed reason. | Reloaded C04 in Chrome with North gate intact. Tested C03, C04, C06 and C07 recovery automatically. C13 → C30 → Keep returned to waiting. Confirming No longer needed showed that reason on C27. |
| 2026-12-23 | Phase 1 offline booking checks passed. Rebuilt the gallery with existing artwork and original component heights. | Tested all 225 step pairs. In one Chrome tab, completed Imran’s revised ₹750 booking and Adil’s ₹920 open quote through pickup, delivery and separate cash confirmation. Both receipts showed ₹0 due. |
| 2026-12-23 | Phase 2 · Guided driver approval, D40 insurance renewal, D16 publishing and A11 history. Reused the existing artwork. | Chrome showed three retained samples after an insurance correction. Approval required four checks. Work opened offline. Published and paused the sample listing. A11 showed the correction on submission 2 and approval on submission 3. Automated checks also covered rejection and both booking paths. |
| 2026-12-23 | S02–S05 sample sign-in, retry, role-specific profiles and S20 sign-out in Try flow. | Chrome checked cancellation, error recovery, blank names, returning customer C01, approved driver D11 and gallery C01. Fixed S05 switching out of Try flow. Added a regression check for the active view. |
| 2026-12-23 | D01–D03 now resume incomplete setup and validate the fictional driver and mini truck. | Chrome blocked an unconfirmed sample contact and 999 kg. DEMO 17 at 750 kg reached D04. |
| 2026-12-23 | D04–D07 add sample selection, preview, replacement, retry and a separate review step. D08 shows the pending application. | Chrome blocked incomplete review, showed unsupported file and upload errors, retained the sample for Retry, then showed four documents and the correct dimensions on D07. Confirmed D08. Automated booking, sign-in, correction and rejection checks passed. |
| 2026-12-23 | Phase 2 · D40 shows licence, registration and insurance dates. D11 and D16 pause new work on expiry. A09–A10 require valid samples before approval. | In the same Chrome tab, simulated expiry, reloaded, cancelled and resubmitted insurance, checked all four files, approved and tested availability. D40 showed insurance valid to 22 Dec 2027 and the original licence and registration dates. Automated checks covered the cutoff, scheduled pickup window and continuing a delivery. |
| 2026-12-24 | D12–D15 · Route creation, editing, swap, preview, saved hours, weekday repeat and overlap checks. | Tested at 320 and 390 px in isolated Chrome. Checked same stops, invalid times, route conflicts, sample J017 conflict, reload and long names. Restored the left back button and corrected the preview sheet spacing. |
| 2026-12-24 | D16–D21 · Create a listing, edit payload and prices, preview, publish, pause, resume and close. | Isolated Chrome at 320 and 390 px covered invalid payload, corrected total ₹805 and listing history. Booking and approval checks passed. |
| 2026-12-24 | D22–D28 · Filter open loads, review access, send or revise an itemised quote, withdraw, decline and reopen jobs. | At both widths Chrome confirmed ₹785 and 12 minutes in customer review, plus a driver decline. The offline suite passed both journeys. |
| 2026-12-24 | D29–D35 · C18–C21 and driver pickup, tracking, delivery and handover problems share the guided booking. Delivery leaves payment pending. | Checked direct and open trips, mismatches, three failed attempts, reopening, signal loss, delay and wrong-stage codes. D29–D34 played in the local browser. |
| 2026-12-24 | D36–D39 · C22–C26, C32 and driver collections support cash and direct UPI reports, mismatches, local review, receipts, ratings and earnings. | Checked ₹785 against a ₹600 driver report, reconfirmation, rating, and earnings before and after a new booking at 320 and 390 pixels. Cash retries passed both guided journeys. |
| 2026-12-24 | C27–C31 · Orders, history, request edits and repeat bookings are interactive. C30 retains its original cancellation controls. | Checked Discard and Save, an intervening acceptance, offer removal, paid history, repeat and new search. Chrome at 320 and 390 pixels. |
| 2026-12-24 | S21–S23 · Help links the current booking to a local case with a topic, description, optional photo check and follow-up notes. | 320 and 390 pixels. Checked blank reports, damaged image rejection, follow-up on the same case and return to pickup. S22 uses the full field width and “Describe what happened”. |
| 2026-12-24 | S12–S15 · Role-specific read status, current booking links and editable sample profile with name validation, initials and a read-only sign-in identity. | Measured 12 px between S12 notification cards in both sections. Tested read status, link to a paid booking, malformed phone and saved profile at 320 and 390 pixels. |
| 2026-12-24 | S16–S20 · Settings, notification preferences, location mode, sample sessions and sign-out are interactive. | S17 checks every switch in both directions, with 3 px inset on either end at 320 and 390 px. Checked denied alerts, saved switches, manual location choice, cancelled deletion prompt, fictional session removal, sign-out and returning login. |
| 2026-12-24 | S06–S07, S10–S11 · Account recovery, restricted access and session expiry use sample sign-in and support paths. | Checked retry, restricted access, help and return to sign-in. S06 has no excess scrolling at 320 and 390 px wide, including 400 px height. At 300 px high, the body scrolls separately from the primary action. |
| 2026-12-24 | S07–S11 · Phone layouts and simulated staff verification. The admin screens use new dispatch artwork. S11 groups the session message and button together. The white panel overlaps the artwork beyond both rounded corners. S07 keeps the customer sign-in artwork. The preview uses a fixed 390 × 844 viewport. | Checked S08 denial, retry, S09 help, invalid and valid codes, A01 and the guided driver review at phone size. |
| 2026-12-24 | Shared input borders · Text fields and notes now show a full rounded outline on focus. | Checked S08, S09, S15, S22 and D18 at 320 and 390 pixels. Field sizes stayed the same. |
| 2026-12-24 | S08 · Replaced the demo password form with Continue with Google, sample staff account selection, loading, retry and Continue to S09. | Tested at 320 and 390 pixels, including denied access, cancellation, verification and staff review. |
| 2026-12-24 | A07–A11 · Filter applications by status, check each document and confirm the decision. Open a past file version from the read-only history. | Tested both widths, including blocked approval, corrections, required reasons and history filters. |
| 2026-12-24 | A01–A06 · The admin dashboard links alerts and searchable accounts. Staff can record a reason for a local restriction without removing an active delivery. A34 records these changes. | Verified status filters, case-insensitive search, queue counts after two decisions and audit links on both phone sizes. |
| 2026-12-24 | A12–A16 · Staff can search sample listings and loads, preview moderation notices, check route maps and review today’s reserved times. | Phone checks covered pause, restore, required reasons, history, linked bookings and overlap protection. A16 now shows a seven-day schedule with weekday examples and a one-off reservation. |
| 2026-12-24 | A17–A22 · Booking queues link to replacement requests, trip events, simulated GPS states and documented handover follow-ups. | Checked consent, callback entry into C02, stale and missing GPS and follow-up validation on both phone sizes. Assisted entry logs source and callback suffix only. No external dispatch or final handover verification. |
| 2026-12-24 | A23–A26 · J016 is the delivered cash mismatch. Staff can flag a dispute, append a supported resolution and filter sample receipts by driver and day. J017 remains unpaid. | Phone checks preserved both reports, blocked short settlement, verified totals and an empty driver ledger. Notices are simulated. No payment gateway, export or real money transfer. |
| 2026-12-24 | A35–A36 · Support staff can claim cases, add private notes, request details, inspect public S23 messages and resolve a case with a reason. | Phone tests checked privacy, return navigation, closed cases and the J016 payment link. Only gallery customer cases share this in-memory queue. |
| 2026-12-24 | A27–A33 · Configuration previews cover vehicle units, checklists, booking rules, direct payments, notification copy and reviewer permissions. Each change requires review and creates a revision in A34. | Phone checks covered validation, reviewer visibility, confirmation and audit links. Revisions stay local and do not enforce rules in separate booking flows. |
| 2026-12-24 | D08–D11 and D40 now connect driver corrections, approval, work availability and renewal to A08–A11 in the gallery. | Both phone sizes passed replacement, mandatory rechecks, approval, availability changes, expiry and resubmission. The separate guided demo passed its booking and account tests. |
| 2026-12-24 | C05, D03, S09, S22, A14, A22, A25, A28, A30 and A32 keep the focused field visible when the phone viewport shrinks. | Chrome checked ten forms at 320 × 310, invalid dimensions, accessible control names and keyboard navigation. Physical keyboards on mobile and screen-reader speech still need hardware checks. |
| 2026-12-24 | A16 shows seven days of departures and the reserved hour that conflicts with L019. | At both phone widths, tomorrow excludes today’s booking, Today restores it, and the overlapping vehicle stays blocked. |
| 2026-12-24 | A22 now keeps one support case for a failed handover. Open it from A21 or A35. A36 keeps evidence private and S23 shows the public reply. | Two follow-ups stayed on H05. Both phone sizes blocked premature closure, hid internal notes and retained the assigned driver. |
| 2026-12-24 | D03–D07, A07–A11, C08–C10 · A submission keeps its own truck measurements through corrections and review. Search, map and details use the approved size and available payload. | Chrome at 390 and 320 px checked a 420 kg truck, four document checks, availability, weight and height cutoffs, filters, price limits and clearing empty results. See [vehicle walkthrough](gallery-src/README.md#vehicle-walkthrough). |
| 2026-12-24 | A27–A33 · Settings apply to new demo bookings, new applications and reviewer controls. | Changed a checklist, capacity, waiting time, attempts, expiry, payment options, message and permissions. Existing bookings retained their terms. |
| 2026-12-24 | C22–C26, D36–D39, A23–A26 · Shared local direct payment reports and resolution. | A ₹700 report and ₹500 collection were reconciled once. A second walkthrough carried Adil’s ₹920 quote into UPI and earnings. |
| 2026-12-24 | S21–S23, A35–A36 · Shared booking cases with separate staff notes and private account issues. | Driver opened the issue, customer added details, staff replied and resolved. Checked privacy on both phone sizes. |
| 2026-12-24 | A17–A22 · J020 replacement and J017 delivery or linked return. | Verified declined and accepted replacements, delivery evidence, return receipt and separate outstanding balance. See [walkthrough](gallery-src/README.md#shared-workflows). |
| 2026-12-24 | C01–C32, D01–D40, A01–A36, S01–S23 · Shared typography, alignment, form spacing and feedback. C13 separates the timer from the matching window. D11 separates earnings and alerts from the logo. | Checked 131 focused screens at 320 × 568 and 390 × 844 for blank content and horizontal overflow. Tested motion, reduced motion, offline recovery, empty lists, saves and compact forms in Chrome. See [review steps](gallery-src/README.md#phone-feedback). |
| 2026-12-24 | S01–S23, C01–C32, D01–D40, A01–A36 · Added page and Back transitions, selections, sheet entry and exit, confirmations, document feedback and notification motion. Assets includes 25 replays. | Checked motion on 390 × 844 and reduced motion on 320 × 568. Replayed every sample twice. Fixed Back direction and immediate S17 save during panel dismissal. |
| 2026-12-24 | C01 and D11, customer results, driver jobs, admin queues and shared lists · Four skeleton replays replace the previous single shimmer tile. | Checked 41 focused screens, C08 Map, reduced motion, final reveal and all 28 Assets replays. Local data still loads immediately. |
| 2026-12-24 | S12, S20–S23 · Back follows the entry point for notifications, sign-out and support. Guest help hides signed-in records. | Checked both role dashboards, Account, recovery, profile retention and Cancel from Security. |
| 2026-12-24 | C01, C04, C17–C19, C28 · Home drop-off and booking links return to the correct page. Assigned-driver call and fixed-map buttons give local feedback. | Checked map movement and recentering, filter apply, clear and dismiss, and returns from pickup instructions, tracking and help. |
| 2026-12-24 | D11, D12, D16, D20, D26 · New request opens the incoming request directly. Back remembers the listing or dashboard. | Checked the request round trip and online status after changing tabs at both phone sizes. |
| 2026-12-24 | A02–A36 · Contextual returns for alerts, reviews, dispatch, payments, history and support. | Checked reciprocal booking and payment links and alternate entry points at 320 and 390 px. |

### Customer booking handoff

**Customer home · C01** · In Try flow, **Find a carrier** and **Post a load** use the same local draft. The customer can switch between them before sending a request. Home also opens pickup search or drop-off details directly.

**Customer pickup · C02** · Search a sample address or landmark, enter an address manually, choose a recent place or try the simulated location. The pickup screen was visually checked at 360 × 800. Gallery choices stay separate from the saved booking.

**Confirm pickup · C03** · Drag the sample map under the fixed pin, tap a place or use the arrow keys while the map has focus. The sheet shows the nearest sample address. Edit the landmark and choose **Use this pickup**. In the 360 × 800 browser preview, dragging to Hill Park, editing the landmark, recentering and returning to Hill Park preserved the edit. Confirming opened C04 and returning to C03 showed the selected pickup.

**Destination and receiver · C04** · Search a sample street or landmark, enter a fictional address and choose who will receive the load. In the 320 × 568 gallery preview, both receiver options continued to C05. A duplicate stop, missing receiver name and short phone number each kept the form open for correction. The demo checks number format only.

**Load details · C05** · Edit the number of boxes, total weight in kg and largest packed box dimensions in cm. Unknown measurements pause the demo for clarification. In Chrome, increasing the count to seven, flagging an unknown weight and returning to measurement entry restored the previous 90 kg. Continuing to C06 and returning retained the seven boxes. The sample was then restored to six.

**Vehicle and help · C06** · A 450 kg example was blocked for the sample 350 kg cargo auto. Open body, unloading help only and a narrow lane survived the trip to C07 and back. In Try flow, a covered mini truck with both helpers showed ₹700. Switching to Post a load and saving C06 kept the same vehicle. [Sample limits and prices](gallery-src/README.md#sample-vehicles) are illustrative. The driver still needs to confirm fit, access and available help.

**Pickup time · C07** · From C06, choose Now or Later, then Find carriers to see C08 or the guided carrier list. Editing timing from Home or an existing request returns to that page. Try flow keeps one local pickup time when switching between direct and open requests.

## Phase 2 handoff

| Area | Verified in the prototype | Still open |
| --- | --- | --- |
| S02–S05, S20 | Account choice, retry, profile confirmation and returning sign-in | Google authentication and contact verification |
| D01–D10, A07–A11 | Queue filters, four sample files, confirmed decisions and read-only history by version | Secure uploads, reviewer permissions and shared records |
| D11, D16, D40 | Expiry blocks new work and renewal requires approval. Assigned work remains accessible. | Issuer verification and enforcement across devices |

For a repeatable check, follow the [driver walkthrough](gallery-src/README.md#phase-2-checks). Use the same browser address throughout. The gallery and Try flow keep separate application data.

## Remaining work

**Phase 1** · Item 1 of the [implementation ledger](docs/prototype/APP-LOGIC.md#11--implementation-ledger) passed the offline booking checks. Phase 2 now covers the offline sign-in and application walkthrough.

**Phase 2 remaining** · Live Google sign-in, verified contacts, secure uploads, staff authentication, real document verification and shared review data remain open. The demo uses a fixed mini truck, a masked contact and sample files. DEMO 17 uses the approved measurements in customer searches. Other carriers are separate examples.

### Customer screens after C14

Some steps already work in the [guided demo](gallery-src/README.md#review-script). This table tracks the remaining work on the individual screens and their connections.

| Screens | Work to finish or verify |
| --- | --- |
| [C15–C17 Quotes and assignment](gallery/index.html#role=customer&id=C15&focus=1) | Offer review and selection work. Live availability and reassignment remain outside this demo. |
| [C18–C21 Pickup and delivery](gallery/index.html#role=customer&id=C18&focus=1) | Local handovers and tracking work. Live tracking, secure codes and support dispatch remain open. |
| [C22–C26 Payment and feedback](gallery/index.html#role=customer&id=C22&focus=1) | Local reports, receipts, feedback and mismatches work. A23–A26 share cash and UPI reports with customer receipts and driver earnings. Provider reconciliation and cross-device records remain open. |
| [C27–C32 Orders and issues](gallery/index.html#role=customer&id=C27&focus=1) | Local history, edit, repeat and payment review work. S21–S23 now link local help cases to the active booking. A35–A36 include customer and driver cases in the current session. Account cases stay with their author and staff. |

### Other screens and checks

| Area | Remaining work |
| --- | --- |
| [Driver D01–D40](docs/prototype/SCREEN-OVERVIEW.md#driver) | D12–D39 checked against sample bookings. Real dispatch, settlement and support integration remain open. |
| [Admin A01–A36](docs/prototype/SCREEN-OVERVIEW.md#admin) | A01–A36 have local interactions. A07–A11 also link to guided review. Outstanding work includes shared storage, real staff permissions, production policy enforcement, verified handovers and provider reconciliation. |
| [Shared S01–S23](docs/prototype/SCREEN-OVERVIEW.md#clickable-inventory) | S12–S23 have local account, settings, notifications and help examples. S06–S07 and S10–S11 cover recovery examples. S08–S09 simulate staff access. Real staff authentication is still pending. |
| Open checks | Reduced viewport and invalid dimensions passed browser checks. Verify actual iOS and Android keyboards and screen-reader navigation on hardware. |
| Deferred | Keep the current scrolling behavior for now. Revisit long lists separately. |

Live sign-in, dispatch, location, payments and shared data are later integration work. The [implementation ledger](docs/prototype/APP-LOGIC.md#11--implementation-ledger) covers the dependencies and decisions still open before a live pilot.
