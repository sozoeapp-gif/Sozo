# Sozo

Sozo helps customers and drivers agree on vehicle fit, loading help at both ends, timing and price before moving goods. The interface uses **Sozo**. Earlier product research calls the project **Carriage**.

**Current stage** · Offline prototype for design review. Open [the gallery](gallery/index.html) in a browser, or follow the [development guide](PROJECT-GUIDE.md) to run a local server.

**Where we left off · 23 December 2026** · Customer screens C01–C10 are interactive. [C09 Search filters](gallery/index.html#role=customer&id=C09&focus=1) opens over C08. [C11 Post a load](gallery/index.html#role=customer&id=C11&focus=1) is next. See [completed work and checks](#progress) and [remaining work](#remaining-work).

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

### Customer booking handoff

**Customer home · C01** · In Try flow, **Find a carrier** and **Post a load** use the same local draft. The customer can switch between them before sending a request. Home also opens pickup search or drop-off details directly.

**Customer pickup · C02** · Search a sample address or landmark, enter an address manually, choose a recent place or try the simulated location. The pickup screen was visually checked at 360 × 800. Gallery choices stay separate from the saved booking.

**Confirm pickup · C03** · Drag the sample map under the fixed pin, tap a place or use the arrow keys while the map has focus. The sheet shows the nearest sample address. Edit the landmark and choose **Use this pickup**. In the 360 × 800 browser preview, dragging to Hill Park, editing the landmark, recentering and returning to Hill Park preserved the edit. Confirming opened C04 and returning to C03 showed the selected pickup.

**Destination and receiver · C04** · Search a sample street or landmark, enter a fictional address and choose who will receive the load. In the 320 × 568 gallery preview, both receiver options continued to C05. A duplicate stop, missing receiver name and short phone number each kept the form open for correction. The demo checks number format only.

**Load details · C05** · Edit the number of boxes, total weight in kg and largest packed box dimensions in cm. Unknown measurements pause the demo for clarification. In Chrome, increasing the count to seven, flagging an unknown weight and returning to measurement entry restored the previous 90 kg. Continuing to C06 and returning retained the seven boxes. The sample was then restored to six.

**Vehicle and help · C06** · A 450 kg example was blocked for the sample 350 kg cargo auto. Open body, unloading help only and a narrow lane survived the trip to C07 and back. In Try flow, a covered mini truck with both helpers showed ₹700. Switching to Post a load and saving C06 kept the same vehicle. [Sample limits and prices](gallery-src/README.md#sample-vehicles) are illustrative. The driver still needs to confirm fit, access and available help.

**Pickup time · C07** · From C06, choose Now or Later, then Find carriers to see C08 or the guided carrier list. Editing timing from Home or an existing request returns to that page. Try flow keeps one local pickup time when switching between direct and open requests.

## Remaining work

**Next up · [C11 Post a load](gallery/index.html#role=customer&id=C11&focus=1)** · Complete open load editing and pass the details to C12 without a selected driver.

### Customer screens after C10

Some steps already work in the [guided demo](gallery-src/README.md#review-script). This table tracks the remaining work on the individual screens and their connections.

| Screens | Work to finish or verify |
| --- | --- |
| [C11–C13 Request and response](gallery/index.html#role=customer&id=C11&focus=1) | Edit and review an open load or direct request. Show waiting, counteroffer and timeout outcomes. |
| [C14–C17 Quotes and assignment](gallery/index.html#role=customer&id=C14&focus=1) | Compare offers, handle revised or expired terms and confirm the selected driver. |
| [C18–C21 Pickup and delivery](gallery/index.html#role=customer&id=C18&focus=1) | Connect handover codes, tracking, stale location, receiver instructions and delivery exceptions. |
| [C22–C26 Payment and feedback](gallery/index.html#role=customer&id=C22&focus=1) | Check customer payment reports against driver confirmation, then show the receipt and optional rating. |
| [C27–C32 Orders and issues](gallery/index.html#role=customer&id=C27&focus=1) | Connect order history, editing, cancellation, repeat booking and payment disputes. |

### Other screens and checks

| Area | Remaining work |
| --- | --- |
| [Driver D01–D40](SOZO-SCREEN-OVERVIEW.md#driver) | Review setup, document corrections, listings, offers, job handovers, exceptions and earnings against the customer journey. |
| [Admin A01–A36](SOZO-SCREEN-OVERVIEW.md#admin) | Review approvals, dispatch, trip issues, payment reconciliation, settings and support. |
| [Shared S01–S23](SOZO-SCREEN-OVERVIEW.md#clickable-inventory) | Check sign-in, role changes, account, notifications, privacy, help and recovery across roles. |
| Open checks | Repeat both guided paths through quote acceptance and payment after the C06–C10 changes. Check small phones with the keyboard open, invalid dimensions, draft recovery and screen-reader navigation. |
| Deferred | Keep the current scrolling behavior for now. Revisit long lists separately. |

Live sign-in, dispatch, location, payments and shared data are later integration work. The [implementation ledger](SOZO-APP-LOGIC.md#11--implementation-ledger) covers the dependencies and decisions still open before a live pilot.
