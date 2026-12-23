# Sozo

Sozo helps customers and drivers agree on vehicle fit, loading help at both ends, timing and price before moving goods. The interface uses **Sozo**. Earlier product research calls the project **Carriage**.

**Current stage** · Offline prototype for design review. Open [the gallery](gallery/index.html) in a browser, or follow the [development guide](PROJECT-GUIDE.md) to run a local server.

**Where we left off · 23 December 2026** · S02–S05 sample sign-in and D01–D07 driver setup work in the gallery and Try flow. Try flow now checks sample document dates before new work. D40 supports expiry and renewal, and A09 shows each date. See [completed work and checks](#progress) and [remaining work](#remaining-work).

## Review a booking

Open **Try flow** in one browser tab and use fictional details. Use **Find a carrier** to request a vehicle or **Post a load** to compare driver quotes. Both paths reuse the same draft. For Imran, switch to the driver, submit the sample documents, then review them as an admin. Return to the driver to go online and respond to the request. The other nine sample drivers use the pre-approved driver view.

Confirm the final quote as the customer, including when the price is unchanged. Use separate codes for pickup and delivery. After the customer reports paying cash, check that earnings change only when the driver confirms receipt.

## What works today

| Area | Coverage |
| --- | --- |
| [Screen map](SOZO-SCREEN-OVERVIEW.md) | 131 unique previews across 23 shared and sign-in screens, 32 customer screens, 40 driver screens and 36 admin screens |
| [Guided demo](gallery-src/README.md) | One local booking, driver approval and correction, a counteroffer, simulated tracking, handover and cash confirmation |
| [Source](gallery-src/) | The build embeds the interface and [scene artwork](design/art/) in a single portable HTML file |

The gallery uses sample data and browser storage. Git synchronizes project files only. Accounts, private uploads, dispatch, GPS, payments and shared booking state still need live services. There is no production deployment.

## Where to make changes

- Start with the [source map and setup](PROJECT-GUIDE.md). Edit `gallery-src/`, rebuild and review `gallery/index.html` alongside the source.
- Use [screen IDs](SOZO-SCREEN-OVERVIEW.md) to report issues. Check the [interaction rules](SOZO-APP-LOGIC.md) for expected behavior and the [design brief](DESIGN.md) for visual decisions.
- Treat the [technical plan](SOZO-TECHNICAL-PLAN.md) and [pilot proposal](SOZO-PILOT.md) as planning documents. Keep real participant data and third-party reference screenshots outside version control.

## Progress

| Date | Change | Verification |
| --- | --- | --- |
| 2026-12-21 | Existing gallery and walkthrough documented | [Screen overview](SOZO-SCREEN-OVERVIEW.md) and [review notes](design/review/README.md) |
| 2026-12-22 | Prepared the first Git snapshot, pinned the gallery build and updated the Windows setup guide | Clean build matched the saved HTML byte for byte. Booking and guided journey checks passed in Chrome at 320 × 568, 390 × 844 and 1440 × 900. |
| 2026-12-23 | Customer booking updates through C04. See the [screen overview](SOZO-SCREEN-OVERVIEW.md#customer) and [walkthrough](gallery-src/README.md#review-script). | The portable gallery built successfully. Browser checks are listed below. The full guided journey has not been rerun for this revision. |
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
| D01–D10, A07–A11 | Four sample files, correction, resubmission, approval, rejection and review history | Secure uploads, reviewer permissions and shared records |
| D11, D16, D40 | Expiry blocks new work and renewal requires approval. Assigned work remains accessible. | Issuer verification and enforcement across devices |

For a repeatable check, follow the [driver walkthrough](gallery-src/README.md#phase-2-checks). Use the same browser address throughout. The gallery and Try flow keep separate application data.

## Remaining work

**Phase 1** · Item 1 of the [implementation ledger](SOZO-APP-LOGIC.md#11--implementation-ledger) passed the offline booking checks. Phase 2 now covers the offline sign-in and application walkthrough.

**Phase 2 remaining** · Live Google sign-in, verified contacts, secure uploads, staff authentication, real document verification and shared review data remain open. The demo uses a fixed mini truck, a masked contact and sample files. Driver application measurements appear on D07. They do not change customer listing data.

### Customer screens after C14

Some steps already work in the [guided demo](gallery-src/README.md#review-script). This table tracks the remaining work on the individual screens and their connections.

| Screens | Work to finish or verify |
| --- | --- |
| [C15–C17 Quotes and assignment](gallery/index.html#role=customer&id=C15&focus=1) | Offer review and selection work. Live availability and reassignment remain outside this demo. |
| [C18–C21 Pickup and delivery](gallery/index.html#role=customer&id=C18&focus=1) | Connect handover codes, tracking, stale location, receiver instructions and delivery exceptions. |
| [C22–C26 Payment and feedback](gallery/index.html#role=customer&id=C22&focus=1) | Check customer payment reports against driver confirmation, then show the receipt and optional rating. |
| [C27–C32 Orders and issues](gallery/index.html#role=customer&id=C27&focus=1) | Connect order history, editing, post-pickup support, repeat booking and payment disputes. |

### Other screens and checks

| Area | Remaining work |
| --- | --- |
| [Driver D01–D40](SOZO-SCREEN-OVERVIEW.md#driver) | Check listings, offers, job handovers, exceptions and earnings against the customer journey. |
| [Admin A01–A36](SOZO-SCREEN-OVERVIEW.md#admin) | Review approvals, dispatch, trip issues, payment reconciliation, settings and support. |
| [Shared S01–S23](SOZO-SCREEN-OVERVIEW.md#clickable-inventory) | Check sign-in, role changes, account, notifications, privacy, help and recovery across roles. |
| Open checks | Check small phones with the keyboard open, invalid dimensions and screen-reader navigation. |
| Deferred | Keep the current scrolling behavior for now. Revisit long lists separately. |

Live sign-in, dispatch, location, payments and shared data are later integration work. The [implementation ledger](SOZO-APP-LOGIC.md#11--implementation-ledger) covers the dependencies and decisions still open before a live pilot.
