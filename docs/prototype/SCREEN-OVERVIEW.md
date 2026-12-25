# Sozo screen overview

[Open the gallery](../../gallery/index.html) · [Screen map](../../gallery/index.html#map) · [Guided walkthrough](../../gallery/index.html#flow) · [Decision rules](APP-LOGIC.md)

Welcome and Google sign-in lead both mobile galleries. Use **Screen map** to jump by name or screen ID. The 131 distinct app previews comprise 23 shared and sign-in screens, 32 customer screens, 40 driver screens and 36 admin screens. Shared IDs appear in more than one role. The role switcher, screen map, scenario controls and history belong to the review environment.

## Loading skeletons

The first four tiles in [Assets](../../gallery/index.html#assets) replay Customer home, Driver home, List and Card skeletons. The examples are part of the offline prototype.

| Screens | Data regions |
| --- | --- |
| C01, D11 | Home artwork or map, recent places, active booking, driver earnings and vehicle or job |
| C02, C04, C08, C10, C14, C27 | Address suggestions, carrier results, map, listing, quotes and orders |
| D01, D04, D12, D16–D17, D20, D22, D28, D38, D40 | Setup status, document rows, routes, listings, requests, loads, jobs and earnings |
| A01–A03, A05, A07–A08, A11–A12, A15–A17, A20–A21, A23–A24, A26–A27, A34–A36 | Counts, records, queues, documents, history, routes, trips, payments, settings, audit and support |
| S12, S14, S21, S23 | Notifications, profile details, cases and replies |

## Phone feedback

Choose **Animations** above the live phone or open [Assets](../../gallery/index.html#assets). Tap a tile to replay it. Each label gives an example screen or app area. Forward navigation slides in from the right and Back from the left. Reduced motion disables these transitions.

- S01–S05 and S08–S09 show welcome, account entry, signing in and local confirmation.
- C06 and C09 slide panels in and out. C08 reveals list and map results. C16, C30 and S20 use a short confirmation entrance.
- D06 returns to D04 with a sample document confirmation. S22 checks a selected photo locally.
- S12 introduces notification rows in sequence. S17 slides each preference switch.

| Screens | What to look for |
| --- | --- |
| C04–C06, D03, S15 | Consistent label gaps, readable values and inline errors. Open a picker to see the bottom panel. |
| C08, C09, C27 | A brief shimmer on local results, a search icon with no matches and cartons on empty orders. Filters open as a bottom panel. |
| C12, C13 | Hold the send button to see press feedback. During matching, rings surround the cartons. The timer and matching window have separate lines. |
| C17, C19, C25 | Assignment and receipt checks. The sample truck moves briefly on current tracking and stops when the location is stale. |
| D11, D16, D22, D28, D38 | Spaced dashboard header and empty listings, jobs and receipts. |
| S15, A27–A33 | Save the profile or confirm a configuration change to see a short message on the destination page. |

## Home and navigation

- S12 returns to the dashboard or Account that opened it. S20 Cancel returns to Security when opened from S19. Recovery help returns to the relevant sign-in step.
- C01 → C04 → Back returns home. C17 → C18 and C28 → C19 return to the originating booking page. C17 offers simulated call feedback only.
- D11 New request opens D26. Jobs still opens D28. D16 → D12 and D20 → D26 return to their listings.
- A20 → A21 or A22 returns to Live trips. A27 → A34 returns to Configuration. A23 → A24 → A18 unwinds through the payment record to the ledger.

| Role | Home screen | Always available on main screens |
|---|---|---|
| Customer | [C01](../../gallery/index.html#role=customer&id=C01&focus=1) starts a route or requests quotes. [Active delivery](../../gallery/index.html#role=customer&id=C01&states=C01&focus=1) puts the trip first. | Home, Orders, Account |
| Driver | [D11](../../gallery/index.html#role=driver&id=D11&focus=1) shows availability, the selected vehicle and shortcuts. [Online](../../gallery/index.html#role=driver&id=D11&states=D11&focus=1) replaces the vehicle summary with a pending request. | Work, Listings, Jobs, Earnings, Account |
| Admin | [A01](../../gallery/index.html#role=admin&id=A01&focus=1) starts with alerts and review queues. | Operations and alerts in compact layouts |

Use the floating bar to move between main destinations. Tasks such as confirming pickup, checking documents or recording payment use a back button and a separate action area. These previews show representative records at different moments. Choosing a screen does not submit data.

## Handoffs to review

| Step | Customer | Driver | Admin |
|---|---|---|---|
| Pickup and delivery | [C01–C04](#customer) choose stops, confirm the pin and identify the receiver | No driver assigned yet | No admin action |
| Load and timing | C05 checks the load. C06 checks sample vehicle limits and records help and access. C07 sets immediate or scheduled pickup. | Vehicle fit and availability need confirmation | Size review and pickup windows are simulated locally |
| Eligibility | See approved carriers in C08 | D01–D10 registration and corrections | A07–A11 review |
| Find a match | C08–C12 choose a listing or post a load | D12–D21 publish a route, D22–D24 quote on loads | A12–A16 moderation and routes |
| Agreement | C13–C17 compare and confirm | D25–D29 respond and receive assignment | A17–A19 booking control |
| Custody | C18–C21 verify, track and receive | D30–D35 verify both stops or report a problem | A20–A22 monitor exceptions |
| Payment | C22–C26 report payment and receive a receipt | D36–D39 confirm collection and check earnings | A23–A26 reconcile discrepancies |
| Recovery | C28–C32 manage orders or report a discrepancy | D35 report a trip issue, D40 renew vehicle documents | A35–A36 resolve cases |

## Clickable inventory

S07–S11 · The recovery screen uses the customer sign-in image. Staff sign-in, verification, restricted access and session expiry use the [dispatch desk artwork](../../design/art/admin.png) above the same white form. Select Continue with Google → Sozo Reviewer → Continue → Use code → Verify for the local example.

S06–S07, S10–S11 · Account recovery, restricted access and session expiry use sample sign-in and support paths.

S16–S20 · Settings, notification preferences, location mode, sample sessions and sign-out are interactive.

S12–S15 · Role-specific read status, current booking links and editable sample profile with name validation, initials and a read-only sign-in identity.

S21–S23 · Help links the current booking to a local case with a topic, description, optional photo check and follow-up notes.

### Customer

C27–C31 · Orders, history, request edits and repeat bookings are interactive. C30 retains its original cancellation controls.

S02 opens S03. Choose the sample account or cancel. S04 advances to S05 for a new profile. Confirm a name to open C01. For an error in Try flow, select **Simulate error** on S03, then **Retry**.

**Welcome and sign-in**

[S01 Welcome](../../gallery/index.html#role=customer&id=S01&focus=1) · [S02 Google sign-in](../../gallery/index.html#role=customer&id=S02&focus=1) · [S03 Account selection](../../gallery/index.html#role=customer&id=S03&focus=1) · [S05 Confirm profile](../../gallery/index.html#role=customer&id=S05&focus=1)

**Customer home and tabs**

[C01 Customer home](../../gallery/index.html#role=customer&id=C01&focus=1) · [C27 Orders](../../gallery/index.html#role=customer&id=C27&focus=1) · [S14 Account](../../gallery/index.html#role=customer&id=S14&focus=1)

**Pickup and delivery**

[C02 Pickup search](../../gallery/index.html#role=customer&id=C02&focus=1) · [C03 Confirm pickup](../../gallery/index.html#role=customer&id=C03&focus=1) · [C04 Destination and receiver](../../gallery/index.html#role=customer&id=C04&focus=1)

In the gallery, search or enter a pickup, move the map under the pin and edit the landmark. Choose **Use this pickup**, then enter a different drop-off and select who will receive it. **Continue** opens the C05 preview. These choices stay separate from the guided booking.

In [Try flow](../../gallery/index.html#flow), **Find a carrier** and **Post a load** share a draft. Select **Search** beside Pickup or **Receiver** beside Drop-off to edit either stop and return to the same request form.

**Load and timing**

[C05 Load details](../../gallery/index.html#role=customer&id=C05&focus=1) · [C06 Vehicle and help](../../gallery/index.html#role=customer&id=C06&focus=1) · [C07 Pickup time](../../gallery/index.html#role=customer&id=C07&focus=1)

On C05, type a quantity or use the stepper. Enter the total weight and the dimensions of the largest box. Select **I’m not sure** or open [Unknown weight](../../gallery/index.html#role=customer&id=C05&states=C05&focus=1) to show the full-width dropdown below **Check**. Choose **Total weight**, **Box dimensions** or **Weight and dimensions**. **Enter measurements** restores the previous entries. Valid details open C06 in the gallery. In Try flow, use **Load details** to edit either request.

When reviewing C05, check the spacing under Quantity, Total weight, Largest box and Check. Clicking a field should leave its edges clear. Tab to the dropdown to see a tinted background and an underlined label. Invalid measurements keep their error outline.

**Selection panels** · Check, Vehicle, Loading, Unloading, Pickup access and Drop-off access open a panel at the bottom of the phone. Tap a row to apply it. Tap the dimmed area or the close button to keep the previous value. Round markers identify single choices. Rounded square checkboxes mark independent settings such as **I’m not sure** and **Boxes can be stacked**.

On C06, open the vehicle row to choose a sample vehicle or **Help me choose**. Choose the body type and set help at each stop independently. Expand **Access** for floors, a lift, stairs, a narrow lane or a note. Allow stacking only when appropriate. **Choose pickup time** opens C07. In Try flow, **Vehicle and help** reopens these choices in either request form.

On [C07 Pickup time](../../gallery/index.html#role=customer&id=C07&states=C07&focus=1), choose **Now** or **Later**. Pick a date and an available two-hour window. Check the India time summary, then choose **Find carriers** for C08. From C01, C11 or C29, **Save pickup time** returns to the page you opened it from. Back discards an unsaved change.

**Find a carrier**

[C08 Carrier results](../../gallery/index.html#role=customer&id=C08&focus=1) · [C09 Search filters](../../gallery/index.html#role=customer&id=C09&focus=1) · [C10 Listing detail](../../gallery/index.html#role=customer&id=C10&focus=1)

In C08 **List**, each card shows the vehicle, driver and body or fit note. Below the divider, compare the arrival time and included help on the left with the estimated fare on the right. Extra helper and departure information appears below when those filters are active.

In **Map**, the map fills the space below the tabs. Each matching driver has a name and fare marker. Taller maps also show the vehicle illustration. Tap a marker to see that driver's details on the map. Tap the map background or the close button to dismiss the information. The yellow marker stays selected. Return to List for the full set of cards and Post a load.

For a static copy, open [Assets](../../gallery/index.html#assets) and choose **Maps → C08 Carrier map**. It shows all ten sample drivers at simulated positions. C09 filters apply only to the interactive results.

On taller screens the C10 map expands to fill spare space. C10 shows the driver’s first name, vehicle capacity, body, pickup time, load and separate helper fees. Mill Lane to Lake Road uses the sample map. Other routes show the entered stops. **Request booking** opens C12 for review before sending. Back returns to C10, then to the same C08 search. In the gallery, toggle **Listing closed** and use **Back to results** to try a different driver.

D03–D07 → A07–A11 → D11 · The submitted truck appears after approval and going online. C08 cards, map details and C10 show usable kg and bed dimensions. C09 searches the same eligible set. See the [vehicle walkthrough](../../gallery-src/README.md#vehicle-walkthrough).

On C08, select a vehicle in **List** or tap its price on **Map**. Switch views to check the selection. **View details** opens C10 in both the gallery and Try flow. **Filters** lets you narrow by vehicle and maximum total. From [No matches](../../gallery/index.html#role=customer&id=C08&states=C08&focus=1), clear filters or choose **Post a load** to continue with the same booking details.

On C09, search by driver, vehicle or body type. Try **Zahid** or **open pickup** from the default C08 example. Choose a vehicle, require a covered body or an available extra helper, set a departure limit or enter a maximum price. **Show results** updates the C08 count, list and map. **Clear** resets the panel. Use the close button, tap the dimmed area or press Escape to discard changes.

**Post a load**

[C11 Post a load](../../gallery/index.html#role=customer&id=C11&focus=1) · [C12 Review request](../../gallery/index.html#role=customer&id=C12&focus=1) · [C13 Waiting for response](../../gallery/index.html#role=customer&id=C13&focus=1)

On C11, edit **Pickup**, **Drop-off**, **Load details**, **Vehicle and help** or **Pickup time**. Save to return to the summary. In the gallery, try [Missing load](../../gallery/index.html#role=customer&id=C11&states=C11&focus=1) and choose **Add details** to open C05. **Review request** opens C12 with the updated load and no selected driver.

On [C12 Review request](../../gallery/index.html#role=customer&id=C12&focus=1), tap a row or its pencil to edit. **Selected carrier** shows the driver and estimate. **Open request** asks for quotes. Both show **No payment yet**. The gallery opens C13 with the submitted details. Back shows **View request** for the unchanged sample. Try flow saves the simulated request to the local booking.

C13 shows **Waiting for offers** for an open load or **Waiting for the driver** for a selected carrier. **Cancel request** sits directly above **View offers**. On C30, **Keep request** returns without restarting the timer. Confirming displays the selected reason on C27. The [Timed out example](../../gallery/index.html#role=customer&id=C13&states=C13&focus=1) offers **Edit request** or **Try again**.

**Compare and book**

On C14, compare the pickup time, help, price and time left for each driver. Select Adil and use **View offer** on his card. C15 shows the breakdown and C16 keeps his total. Toggle **Revised price** to compare ₹920 with ₹970. Accept the new amount to see Adil and ₹970 on C17. Try [First offer expired](../../gallery/index.html#role=customer&id=C14&states=C14&focus=1) to check that an expired price remains visible while other offers stay available.

[C14 Compare quotes](../../gallery/index.html#role=customer&id=C14&focus=1) · [C15 Quote detail](../../gallery/index.html#role=customer&id=C15&focus=1) · [C16 Final confirmation](../../gallery/index.html#role=customer&id=C16&focus=1) · [C17 Driver assigned](../../gallery/index.html#role=customer&id=C17&focus=1)

**Track the delivery**

[C18 Pickup handover](../../gallery/index.html#role=customer&id=C18&focus=1) · [C19 Active tracking](../../gallery/index.html#role=customer&id=C19&focus=1) · [C20 Delivery instructions](../../gallery/index.html#role=customer&id=C20&focus=1) · [C21 Delivery complete](../../gallery/index.html#role=customer&id=C21&focus=1)

**Payment and receipt**

[C22 Choose payment](../../gallery/index.html#role=customer&id=C22&focus=1) · [C23 Confirm payment](../../gallery/index.html#role=customer&id=C23&focus=1) · [C24 Payment status](../../gallery/index.html#role=customer&id=C24&focus=1) · [C25 Receipt](../../gallery/index.html#role=customer&id=C25&focus=1)

**After delivery**

[C26 Rate delivery](../../gallery/index.html#role=customer&id=C26&focus=1) · [C31 Repeat booking](../../gallery/index.html#role=customer&id=C31&focus=1) · [C32 Payment issue](../../gallery/index.html#role=customer&id=C32&focus=1)

**Manage an order**

[C28 Order detail](../../gallery/index.html#role=customer&id=C28&focus=1) · [C29 Edit request](../../gallery/index.html#role=customer&id=C29&focus=1) · [C30 Cancel request](../../gallery/index.html#role=customer&id=C30&focus=1)

**Notifications and settings**

[S12 Notifications](../../gallery/index.html#role=customer&id=S12&focus=1) · [S13 Notification detail](../../gallery/index.html#role=customer&id=S13&focus=1) · [S15 Edit profile](../../gallery/index.html#role=customer&id=S15&focus=1) · [S16 Settings](../../gallery/index.html#role=customer&id=S16&focus=1)

**Privacy and security**

[S17 Notification preferences](../../gallery/index.html#role=customer&id=S17&focus=1) · [S18 Location and privacy](../../gallery/index.html#role=customer&id=S18&focus=1) · [S19 Security and sessions](../../gallery/index.html#role=customer&id=S19&focus=1) · [S20 Sign out](../../gallery/index.html#role=customer&id=S20&focus=1)

**Help and support**

[S21 Help](../../gallery/index.html#role=customer&id=S21&focus=1) · [S22 Report issue](../../gallery/index.html#role=customer&id=S22&focus=1) · [S23 Issue status](../../gallery/index.html#role=customer&id=S23&focus=1)

**Sign-in recovery**

[S04 Sign-in return](../../gallery/index.html#role=customer&id=S04&focus=1) · [S06 Account help](../../gallery/index.html#role=customer&id=S06&focus=1) · [S07 Provider recovery](../../gallery/index.html#role=customer&id=S07&focus=1) · [S10 Access restricted](../../gallery/index.html#role=customer&id=S10&focus=1) · [S11 Session expired](../../gallery/index.html#role=customer&id=S11&focus=1)

### Driver

D36–D39 · C22–C26, C32 and driver collections support cash and direct UPI reports, mismatches, local review, receipts, ratings and earnings.

D29–D35 · C18–C21 and driver pickup, tracking, delivery and handover problems share the guided booking. Delivery leaves payment pending.

D22–D28 · Filter open loads, review access, send or revise an itemised quote, withdraw, decline and reopen jobs.

D16–D21 · Create a listing, edit payload and prices, preview, publish, pause, resume and close.

D11 **My routes** opens D12. Add or select a route. D13 supports stop suggestions and swapping. D14 previews the chosen direction and D15 edits availability. The guided demo saves routes across reloads.

**D40 expiry test** · In Try flow with approved Imran, open **Account → Vehicle and documents → Simulate expiry**. D11 blocks new work. Select **Update insurance → Submit replacement**. A09 shows the new date. After all four checks and approval, D11 opens offline. The gallery supports Simulate expiry → Work dashboard → View status → Update insurance. Select a sample, confirm it and resubmit to D08.

Start at D01. Confirm the sample contact on D02 and check DEMO 17 on D03. From D04, open each sample on D05, preview it on D06 and save it. Review the four files and vehicle summary on D07 before submitting to D08. In the gallery, choose **Review as admin** on D08 and **View driver status** on A11. Try flow has a separate saved application. In **Admin review**, open a file and request a clearer image. D09 retains the other three samples. After resubmission, check all four files to enable approval. D10 opens Work offline. Visit **Account → Vehicle and documents** for D40 and **Admin review → Review history** for A11.

**Welcome and sign-in**

[S01 Welcome](../../gallery/index.html#role=driver&id=S01&focus=1) · [S02 Google sign-in](../../gallery/index.html#role=driver&id=S02&focus=1) · [S03 Account selection](../../gallery/index.html#role=driver&id=S03&focus=1) · [S05 Confirm profile](../../gallery/index.html#role=driver&id=S05&focus=1)

**Driver home and tabs**

[D11 Work dashboard](../../gallery/index.html#role=driver&id=D11&focus=1) · [D16 Listings](../../gallery/index.html#role=driver&id=D16&focus=1) · [D28 Jobs](../../gallery/index.html#role=driver&id=D28&focus=1) · [D38 Earnings](../../gallery/index.html#role=driver&id=D38&focus=1) · [S14 Account](../../gallery/index.html#role=driver&id=S14&focus=1)

**Driver setup**

[D01 Driver registration](../../gallery/index.html#role=driver&id=D01&focus=1) · [D02 Driver details](../../gallery/index.html#role=driver&id=D02&focus=1) · [D03 Vehicle details](../../gallery/index.html#role=driver&id=D03&focus=1) · [D04 Document checklist](../../gallery/index.html#role=driver&id=D04&focus=1)

**Submit documents**

[D05 Add document](../../gallery/index.html#role=driver&id=D05&focus=1) · [D06 Preview document](../../gallery/index.html#role=driver&id=D06&focus=1) · [D07 Review application](../../gallery/index.html#role=driver&id=D07&focus=1)

**Application review**

[D08 Pending approval](../../gallery/index.html#role=driver&id=D08&focus=1) · [D09 Corrections](../../gallery/index.html#role=driver&id=D09&focus=1) · [D10 Application decision](../../gallery/index.html#role=driver&id=D10&focus=1) · [D40 Vehicle renewals](../../gallery/index.html#role=driver&id=D40&focus=1)

**Routes and hours**

[D12 Routes](../../gallery/index.html#role=driver&id=D12&focus=1) · [D13 Route editor](../../gallery/index.html#role=driver&id=D13&focus=1) · [D14 Route preview](../../gallery/index.html#role=driver&id=D14&focus=1) · [D15 Availability](../../gallery/index.html#role=driver&id=D15&focus=1)

**Publish a listing**

[D17 Choose route and vehicle](../../gallery/index.html#role=driver&id=D17&focus=1) · [D18 Listing terms](../../gallery/index.html#role=driver&id=D18&focus=1) · [D19 Publish review](../../gallery/index.html#role=driver&id=D19&focus=1)

**Manage requests**

[D20 Listing and requests](../../gallery/index.html#role=driver&id=D20&focus=1) · [D21 Listing controls](../../gallery/index.html#role=driver&id=D21&focus=1) · [D26 Incoming request](../../gallery/index.html#role=driver&id=D26&focus=1) · [D27 Respond to request](../../gallery/index.html#role=driver&id=D27&focus=1)

**Find work and quote**

[D22 Find jobs](../../gallery/index.html#role=driver&id=D22&focus=1) · [D23 Load detail](../../gallery/index.html#role=driver&id=D23&focus=1) · [D24 Quote editor](../../gallery/index.html#role=driver&id=D24&focus=1) · [D25 Offer status](../../gallery/index.html#role=driver&id=D25&focus=1)

**Pickup**

[D29 Assigned job](../../gallery/index.html#role=driver&id=D29&focus=1) · [D30 Arrive at pickup](../../gallery/index.html#role=driver&id=D30&focus=1) · [D31 Pickup verification](../../gallery/index.html#role=driver&id=D31&focus=1)

**Delivery**

[D32 In transit](../../gallery/index.html#role=driver&id=D32&focus=1) · [D33 Verify delivery](../../gallery/index.html#role=driver&id=D33&focus=1) · [D34 Delivery outcome](../../gallery/index.html#role=driver&id=D34&focus=1) · [D35 Trip exception](../../gallery/index.html#role=driver&id=D35&focus=1)

**Cash and receipts**

[D36 Record collection](../../gallery/index.html#role=driver&id=D36&focus=1) · [D37 Payment outcome](../../gallery/index.html#role=driver&id=D37&focus=1) · [D39 Transaction](../../gallery/index.html#role=driver&id=D39&focus=1)

**Notifications and settings**

[S12 Notifications](../../gallery/index.html#role=driver&id=S12&focus=1) · [S13 Notification detail](../../gallery/index.html#role=driver&id=S13&focus=1) · [S15 Edit profile](../../gallery/index.html#role=driver&id=S15&focus=1) · [S16 Settings](../../gallery/index.html#role=driver&id=S16&focus=1)

**Privacy and security**

[S17 Notification preferences](../../gallery/index.html#role=driver&id=S17&focus=1) · [S18 Location and privacy](../../gallery/index.html#role=driver&id=S18&focus=1) · [S19 Security and sessions](../../gallery/index.html#role=driver&id=S19&focus=1) · [S20 Sign out](../../gallery/index.html#role=driver&id=S20&focus=1)

**Help and support**

[S21 Help](../../gallery/index.html#role=driver&id=S21&focus=1) · [S22 Report issue](../../gallery/index.html#role=driver&id=S22&focus=1) · [S23 Issue status](../../gallery/index.html#role=driver&id=S23&focus=1)

**Sign-in recovery**

[S04 Sign-in return](../../gallery/index.html#role=driver&id=S04&focus=1) · [S06 Account help](../../gallery/index.html#role=driver&id=S06&focus=1) · [S07 Provider recovery](../../gallery/index.html#role=driver&id=S07&focus=1) · [S10 Access restricted](../../gallery/index.html#role=driver&id=S10&focus=1) · [S11 Session expired](../../gallery/index.html#role=driver&id=S11&focus=1)

### Admin

A22 → A21 → A36 → S23 · A failed handover remains open until simulated receiver verification or a separate return receipt. Only public updates appear in the customer preview.

A16 · Tap a date to inspect scheduled vehicles. The sample J017 reservation belongs to today.

A27–A33 · New booking and application settings cover vehicle units, checklists, booking rules, direct payments, notification copy and reviewer permissions. Each change requires review and creates a revision in A34.

A35–A36 · Support staff can claim cases, add private notes, request details, inspect shared customer and driver S23 messages and resolve a case with a reason.

A23–A26 · J016 is the delivered cash mismatch. Staff can flag a dispute, append a supported resolution and filter sample receipts by driver and day. Direct payment reports also link C22–C26 to D36–D39.

A17–A22 · Booking queues link to replacement requests, trip events, simulated GPS states and J020 replacement responses and J017 handover outcomes.

A12–A16 · Staff can search sample listings and loads, preview moderation notices, check route maps and review today’s reserved times.

A01–A06 · The admin dashboard links alerts and searchable accounts. Staff can record a reason for a local restriction without removing an active delivery. A34 records these changes.

A07–A11 · Filter applications by status, check each document and confirm the decision. Open a past file version from the read-only history.

In **Try flow**, open **Admin review** after submitting the application there. A07 and A08 share one screen. Open each file in A09 to check its version and date. A10 enables approval after all four checks if the dated files are current. A11 shows previous submissions and decisions. A gallery submission stays in the gallery.

**Admin access**

[S08 Admin sign-in](../../gallery/index.html#role=admin&id=S08&focus=1) · [S09 Staff verification](../../gallery/index.html#role=admin&id=S09&focus=1) · [S10 Access restricted](../../gallery/index.html#role=admin&id=S10&focus=1) · [S11 Session expired](../../gallery/index.html#role=admin&id=S11&focus=1)

**Operations**

[A01 Operations dashboard](../../gallery/index.html#role=admin&id=A01&focus=1) · [A02 Alerts](../../gallery/index.html#role=admin&id=A02&focus=1) · [A07 Verification queue](../../gallery/index.html#role=admin&id=A07&focus=1) · [A17 Booking queue](../../gallery/index.html#role=admin&id=A17&focus=1)

**Customers and drivers**

[A03 Customers](../../gallery/index.html#role=admin&id=A03&focus=1) · [A04 Customer record](../../gallery/index.html#role=admin&id=A04&focus=1) · [A05 Drivers](../../gallery/index.html#role=admin&id=A05&focus=1) · [A06 Driver record](../../gallery/index.html#role=admin&id=A06&focus=1)

**Driver verification**

[A08 Application review](../../gallery/index.html#role=admin&id=A08&focus=1) · [A09 File review](../../gallery/index.html#role=admin&id=A09&focus=1) · [A10 Driver decision](../../gallery/index.html#role=admin&id=A10&focus=1) · [A11 Review history](../../gallery/index.html#role=admin&id=A11&focus=1)

**Listings**

[A12 Listings and requests](../../gallery/index.html#role=admin&id=A12&focus=1) · [A13 Listing review](../../gallery/index.html#role=admin&id=A13&focus=1) · [A14 Moderation](../../gallery/index.html#role=admin&id=A14&focus=1)

**Routes and dispatch**

[A15 Routes](../../gallery/index.html#role=admin&id=A15&focus=1) · [A16 Route detail](../../gallery/index.html#role=admin&id=A16&focus=1) · [A18 Booking control](../../gallery/index.html#role=admin&id=A18&focus=1) · [A19 Reassignment](../../gallery/index.html#role=admin&id=A19&focus=1)

**Live trips**

[A20 Live trips](../../gallery/index.html#role=admin&id=A20&focus=1) · [A21 Trip events](../../gallery/index.html#role=admin&id=A21&focus=1) · [A22 Exception resolution](../../gallery/index.html#role=admin&id=A22&focus=1)

**Payments**

[A23 Payment ledger](../../gallery/index.html#role=admin&id=A23&focus=1) · [A24 Payment record](../../gallery/index.html#role=admin&id=A24&focus=1) · [A25 Reconcile](../../gallery/index.html#role=admin&id=A25&focus=1) · [A26 Earnings summary](../../gallery/index.html#role=admin&id=A26&focus=1)

**Platform settings**

[A27 Configuration](../../gallery/index.html#role=admin&id=A27&focus=1) · [A28 Vehicles and units](../../gallery/index.html#role=admin&id=A28&focus=1) · [A29 Document requirements](../../gallery/index.html#role=admin&id=A29&focus=1) · [A30 Booking rules](../../gallery/index.html#role=admin&id=A30&focus=1)

**Access and audit**

[A31 Payment methods](../../gallery/index.html#role=admin&id=A31&focus=1) · [A32 Notification templates](../../gallery/index.html#role=admin&id=A32&focus=1) · [A33 Role permissions](../../gallery/index.html#role=admin&id=A33&focus=1) · [A34 Audit log](../../gallery/index.html#role=admin&id=A34&focus=1)

**Support**

[A35 Issues](../../gallery/index.html#role=admin&id=A35&focus=1) · [A36 Issue resolution](../../gallery/index.html#role=admin&id=A36&focus=1)

## What works in the walkthrough

The local walkthrough saves a sample booking and driver review in one browser. It supports role switching, sample document correction, two booking paths, sample pickup windows, carrier comparison and filters, a fixed counteroffer, customer confirmation, pickup and delivery codes, simulated tracking, payment reports and a receipt. A01–A36 use local examples. Staff records and configuration reset on reload. Maps, identity, notifications and payments use demonstration data. A real sign-in, upload, payment or live trip does not occur.
