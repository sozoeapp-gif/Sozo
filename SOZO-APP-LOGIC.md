# Sozo · Interaction and state specification

**Working draft · 21 December 2026** · Customer coverage updated 23 December 2026

[HTML review](gallery/index.html) · [Image audit](design/review/index.html) · [Visual inventory](SOZO-SCREEN-PROMPTS.md) · [Technical plan](SOZO-TECHNICAL-PLAN.md)

This document describes the intended working application. The current demo is an offline rehearsal with synthetic records. A rule in this document is not evidence that a live API, dispatch system, payment provider or location service exists. Use the implementation ledger at the end to separate current coverage from later phases.

## Contents

- [01 · Decisions and reference audit](#01--decisions-and-reference-audit)
- [02 · Roles, access and routing](#02--roles-access-and-routing)
- [03 · Booking and dispatch](#03--booking-and-dispatch)
- [04 · Verification, vehicle and publishing](#04--verification-vehicle-and-publishing)
- [05 · Pickup, delivery and exception handling](#05--pickup-delivery-and-exception-handling)
- [06 · Payment and reconciliation](#06--payment-and-reconciliation)
- [07 · Missing screens and alternative states](#07--missing-screens-and-alternative-states)
- [08 · Data and concurrency](#08--data-and-concurrency)
- [09 · Mobile interaction contract](#09--mobile-interaction-contract)
- [10 · Verification matrix](#10--verification-matrix)
- [11 · Implementation ledger](#11--implementation-ledger)

## 01 · Decisions and reference audit

**Core invariant.** A request expresses intent. A quote proposes terms. A booking commits a particular vehicle and driver to a particular load. A verified pickup transfers custody. Delivery ends custody. Payment is an independent record. Every relevant screen should make that distinction apparent in its verb, status and available next action.

### Sources reviewed and changes for freight

The following are local project references. I read source, decision records, existing screen audits and test names. I did not run or change the DreamCabs deployment. Carpool settings and defaults are evidence about that application, not new requirements for Sozo.

| Reference | What carries over | What needs changing |
|---|---|---|
| [Customer screen audit](C:/Users/masud/Desktop/DreamCabs/myProject/docs/Customer-Screen-Audit.md) | Shared booking draft across location and service selection, active-trip recovery, recent routes | Several passenger modes become two ways to source one freight booking. Avoid seat holds and fares per rider. |
| [Private fare negotiation](C:/Users/masud/Desktop/DreamCabs/myProject/backend/app/Http/Controllers/FareNegotiationController.php) | Lock the current record and re-read state during acceptance | Also lock driver and vehicle interval, offer revision, cargo snapshot and helper terms. |
| [Dispatch search](C:/Users/masud/Desktop/DreamCabs/myProject/backend/app/Jobs/DispatchHopJob.php) | Expand invitations progressively, stop when request changes state | Filter by verified body, payload, access and handling before route proximity. |
| [Carpool rules](C:/Users/masud/Desktop/DreamCabs/myProject/docs/carpool/DECISIONS.md) | Explicit publish steps, directional route matching, application checks, expiry warnings, reports and settings history | Material edits need consent. Freight never completes automatically on a clock. No group chat or shared seats in this version. |
| [Carpool unresolved defaults](C:/Users/masud/Desktop/DreamCabs/myProject/docs/carpool/ASSUMPTIONS.md) | Preserve in-progress jobs when access is restricted or new work is paused | Overlapping listings may be visible as drafts. Do not allow two confirmed reservations for the same vehicle or driver at the same time. |
| [Join tests](C:/Users/masud/Desktop/DreamCabs/myProject/backend/tests/Feature/Carpool/CarpoolJoinTest.php) | Exclude self-matches, closed inventory and wrong stop order. Recompute eligibility at acceptance. | Count active freight commitments and validate body dimensions instead of passenger capacity. |
| [Ride tests](C:/Users/masud/Desktop/DreamCabs/myProject/backend/tests/Feature/Carpool/CarpoolRideTest.php) | Rate-limit codes, gate no-shows, detect missed lifecycle jobs, permit one rating per completed job | Require independent receipt at drop, preserve failed handover and investigate stale custody. |
| [Carpool module map](C:/Users/masud/Desktop/DreamCabs/myProject/docs/carpool/README.md) | Keep listing, request, document, ride, admin and tracking concerns isolated | Shared typed packages replace synchronized copies between apps. No plan requirement for the initial flow. |

### Working defaults

- One pickup, one drop, one active custodian. One accepted vehicle per job. No partial loads or transfers in the first working release.
- Driver-published listing and customer-posted request share one final confirmation. “Request” never implies “booked”. The final confirmation displays all costs.
- Google is the working sign-in proposal. No SMS login. A contact number for pickup coordination is a separate, purpose-specific field.
- Cash or direct UPI to driver. No automatic debit. Matching reports establish a mutually confirmed record. Only payment-provider verification can establish a later gateway settlement.
- Use server time for gates, display local time with a clear day and date. Demo time and locations are synthetic.
- Minimal location requests. Ask for location after tapping Use my location, notification permission after a meaningful event. No permission wall before browsing.
- Unsettled decisions include exact load limits, evidence requirements, waiting allowance and cancellation terms. Keep them in versioned configuration. Do not embed them in artwork.

## 02 · Roles, access and routing

| Identity | Entry | Normal landing | If interrupted |
|---|---|---|---|
| Unauthenticated customer | S01 → S02 → Google S03 → S04 | S05 only for incomplete profile, else C01 | Cancellation stays on S02. Network error retains intended destination and Retry. |
| Returning customer | Restore authorized session | Active booking or C01 | Open C28 on a stale deep link with the current status, never replay the action. |
| Driver applicant | Same identity provider in driver app | First incomplete step D01–07 | Submitted → D08. Correction → D09. Rejected → D10 with reason and available support. |
| Approved driver | Valid vehicle and account checked | D11 offline until availability is explicitly selected | Resume D29–35 if holding a job. Going offline suppresses future offers only. |
| Reviewer | Invited staff session S08–09 | A07 verification queue | A stale decision must reload the current revision before review. |
| Dispatcher | Scoped access to records | A17 queue | May act only within granted scope. No role grants. |
| Admin | Staff verification and explicit grants | A01 | Require fresh authorization on higher-impact actions. No public admin signup. |
| Receiver | Customer communicates delivery instructions privately | No general account or public trip page | Independent callback to original contact if code is unavailable. |

**Authorization rule.** A role switch in the demo is a viewing convenience. Production clients must never grant themselves roles. Before assignment show approximate route, timing, goods and constraints. Share exact pickup and contact only with assigned parties. Revoke on reassignment, cancellation or closure. Never reveal expected handover codes to the driver or place them in a push preview, URL, shared log or support transcript.

### Navigation and restoration

1. On launch, restore identity and fetch active commitments before showing browsing content. A slow request is a loading state. An error is a retry state. Neither equals an empty trip list.
2. Read the intended route and record ID. On authorization failure show S10. On actual expiry show S11. Do not redirect into a stale action after successful reauthentication.
3. Root tabs remember their filter, selected item and scroll offset. Back closes a sheet first. Back from a form preserves the local draft. Leaving a submitted record changes navigation only.
4. From inbox S12 → S13 resolve the latest event and open the live record for the actor. An old “Accept” link opens the final booking or an expiry message when the offer is no longer current.
5. If a driver loses access during carriage, retain a narrowly scoped active-job and assistance path. Block new assignments. If ownership of the session is in doubt, escalate to verified staff recovery.
6. Switching accounts must remove cached private content, route history containing personal information, signed URLs and ephemeral codes. Keep product settings distinct from user data.

## 03 · Booking and dispatch

### Request preparation

| Step | Input and reason | Validation and recovery |
|---|---|---|
| C01–03 | Pickup, locality, pin and landmark | Enter manually if GPS is denied. A late position must not override an edited pin. Require explicit confirmation after dragging. |
| C04 | Destination, receiver name and contact or self-receipt | Reject the same effective endpoint. Preserve both addresses on retry. Confirm the receiver contact before sharing instructions. |
| C05 | Goods type, quantity, largest packed item dimensions, combined mass | Positive finite units. If unknown, ask for manual clarification. Never assume unknown means zero. |
| C06 | Covered body, stackability, floor, lift, lane access and labor at each end | Check dimensions in allowed orientations, payload, usable bed, access and helper availability. One item fitting does not guarantee six will fit. Require driver confirmation. |
| C07 | Now or a supported window | Check start before end, lead time, time zone, document validity and vehicle schedule. Day rollovers must be explicit. |
| C08–10 | Carrier options | Sort eligible offers by relevant ETA then price. Label estimates, show total and handling. Retain search context after exploring a listing. |
| C11–12 | Open request or specific listing | Preview all terms and editable sections. Make the difference between an invitation and a confirmed booking clear. |

### Two routes to one agreement

**Selected service.** C08 → C10 → C12 → C13. D20 → D26 → D27. Decline returns an explanation and alternatives. Accepting listed terms creates a customer-confirmable offer. A changed price, arrival window or helper promise creates a new quote revision. C15 → C16 commits only the currently authorized revision.

**Open load.** C11 → C12 → C13. An eligible driver sees D22 → D23 → D24 → D25. C14 shows comparable quotes, including total, availability, fit and whether helpers are included. C15 previews one. C16 is the sole commitment point. Close other offers only when acceptance succeeds.

**Suggested notification order.** Enqueue request receipt, relevant driver invitations, quote available, revision notice, assignment or decline, arrival, custody updates, completion and payment mismatch. Each notification carries a reference to the current record and safe category. It never substitutes for a server read.

| Current state | Command and actor | Guard | Result |
|---|---|---|---|
| draft | submit · customer | Required fields and contact checked | request pending, one request ID |
| pending | quote · eligible driver | Active invitation or matching open request, valid vehicle and terms | immutable offered revision |
| offered | revise · driver | Not accepted or expired | supersede prior revision and notify customer |
| offered | accept · customer | Offered version current, before expiry, driver and vehicle available | atomically reserve, close competing offers and create assignment |
| pending or offered | withdraw · customer | No custody | closed, invalidate pending work |
| pending or offered | expire · server | Deadline reached and version unchanged | release eligibility, show alternatives |
| assigned or arrived | replace · authorized dispatcher | No custody, new consent for changed terms | revoke prior access and codes, create new assignment or rematch |
| carrying | cancel · any party | Always denied as normal cancellation | show assistance and return decision |
| any | repeat · same operation key | Same actor, payload and intent | return original result with no second side effect |

### Pricing and changes

Store currency and integer paise. Snapshot all terms, include loading, unloading, tolls, parking, access, any additional fees, waiting allowance, waiting rate, cap, payer, timestamps and expiry. The example is ₹450 + ₹150 + ₹100 = ₹700. Adding ₹50 of waiting produces a proposed ₹750. Until approval the agreement remains ₹700. Use an explicit before/after comparison with reason and Approve change or Decline. Never infer consent from silence, moving the vehicle or a closed notification.

A timeout releases a quote, never the goods. Expiry jobs compare the expected state and revision before writing. Reject expired quotes in the acceptance transaction even if the scheduler is late. After a connection loss, refresh by the operation key before offering another attempt.

## 04 · Verification, vehicle and publishing

**Enrollment.** D01 tracks per-section completeness. D02 confirms personal and contact details. D03 binds a vehicle, registration, usable dimensions, class, payload and photo. D04 lists required files. D05–06 preview and replace a file. D07 captures a revision. D08 waits. Review A07–11 gives a separate outcome for each file and one final driver decision.

| File state | Meaning | Allowed transition |
|---|---|---|
| Missing | No usable revision | Add from camera or picker, optional demo sample |
| Uploading | Transfer pending | Cancel, retry on failure, do not submit as complete |
| Uploaded | Stored successfully, awaiting review | Replace before submission, inspect authorized preview |
| Correction required | Specific reason on one file | Upload only the affected revision and resubmit |
| Accepted | Reviewer decision tied to file version | Remain accepted until expiry, replacement or explicit audited revocation |
| Expired | Beyond last valid date | Block new work that requires it and request renewal. Preserve existing custody. |

Reject a reviewer decision made against an old revision. Validate file type, size, readability, expiry, duplication and ownership at the boundary. Restrict evidence to owner and reviewer, use short-lived access and keep unrelated documents out of job details. Show a reason for correction and an actionable next step. A rejected driver cannot publish. A reviewed document alone never grants access.

**Routes.** D12 list → D13 stops and direction → D14 route preview → D15 availability. Reuse the selected route snapshot. Candidate pickup and drop must be near the same saved path in forward order. On a loop compare ordered segment distances, not straight-line proximity. Never snap an address invisibly. Significant deviations require a new quote.

**Listings.** D16 → D17 vehicle and route → D18 time, payload, body, assistance and price → D19 preview → D20 published. D21 pauses, restores or closes. Preserve accepted job snapshots across listing edits. Major endpoint changes create a new listing. Pausing stops new inquiries. Existing jobs remain discoverable and supportable.

**Availability.** Distinguish offline, available, temporarily disconnected, occupied and ineligible. Reject a stale “go online” state after lost connectivity. If the driver edits a vehicle after quoting, invalidate conflicting pending offers. Check the service window against vehicle availability and all relevant document expiries, including upcoming commitments.

## 05 · Pickup, delivery and exception handling

### Two independent handovers

1. After acceptance, C17 and D29 show the same immutable route, load, vehicle and agreed amount. Show a window until position is fresh enough for an ETA. Contact becomes available only to participants.
2. D30 records arrival at the pickup. C18 opens the pickup challenge for the sender. Show a short explanation before Reveal. If the sender differs from the account owner, establish the recipient of the challenge during booking.
3. D31 verifies only after the load matches the manifest and the sender agrees it is loaded. Verify server-side against booking, stage, authorised driver, current challenge and expiry. A successful transaction consumes the challenge and records custody. Never save a plaintext code in history, analytics or push notifications.
4. D32 and C19 project the same trip state. C20 offers access notes and receiver contact changes subject to verification. A material destination change requires a new agreement. Do not silently replace navigation.
5. At drop, D33 requests the distinct receiver challenge. Show condition and quantity before asking for confirmation. A receiver lacking an account needs a single-use, expiring receipt link. Provide a support route for a person unable to use it. The customer stands in for the receiver only in the demo.
6. D34 and C21 show delivered time and a proof reference. Stop live tracking. Open payment if there is a balance. Allow issue reporting even after completion.

| Condition | Driver action | Customer view | Recovery and invariant |
|---|---|---|---|
| Weak GPS at pickup | Check address and landmark | Last known accuracy | Offer manual arrival with a reason. GPS alone cannot transfer goods. |
| Sender absent | Log contact attempt | Arrival time and response action | After the configured grace period request review. No custody change or automatic charge. |
| Oversize or unlisted material | Pause before loading | Compare recorded vs actual load | Correct request and requote or cancel. Never override capacity. |
| Wrong code | Retry with remaining attempts | Reveal or replace | Atomic attempt counter, expiry and cooldown. Reissue invalidates previous code. |
| Network loss after verification | Check status | Show last confirmed event | Poll by command ID on reconnect. Block duplicate handover until resolved. |
| Breakdown after loading | D35, stop safely | Delay and case ID | Preserve original custodian. Any transfer needs signed release and acceptance, new vehicle checks and an audit trail. |
| Receiver unavailable | Record contact and wait | Choose support or new window | Attempt again or agree a priced return. Never leave cargo by default. |
| Partial, damaged or refused | Record counts and condition | Confirm or contest | Retain proof under restricted access. Track goods remaining on vehicle. No full completion by inference. |
| Return approved | Show return route and reference | Return estimate and terms | Separate linked return leg, fresh receipt challenge and explicit custody end. |
| Driver requests cancellation in transit | Open exception | Show case status | Block ordinary cancellation and reassignment until custody is resolved. |

**Admin resolution.** A20 → A21 → A22 → A35/A36. Read the event history before changing anything. Claim the case, compare latest version, record evidence, choose an allowed next state and preview both notifications. Confirm with a reason. If another operator acted first, refresh and show the conflict. Do not expose handover codes or allow a manual close to erase an open balance.

## 06 · Payment and reconciliation

Separate physical delivery, collection and eventual driver settlement. The receipt records the accepted quote version, approved changes, payer, collectable amount, method, confirmed collections, reversals and outstanding total. Maintain immutable money entries. Round only at explicit boundaries and format Indian rupees consistently.

| Event | Customer | Driver | Record |
|---|---|---|---|
| Delivery verified | C22 selects an allowed method | D36 amount to collect | Due |
| Cash handed over | C23 reports paid | Count and confirm actual cash | Reported, still outstanding |
| Full cash verified | C24 → C25 | D37 → D38 → D39 | One confirmed collection, nothing owed by customer |
| Missing or short payment | C32 dispute and receipt | Record actual amount | Hold discrepancy, keep confirmed portion, no duplicate demand |
| Digital payment initiated, later phase | Show pending and check status | Await authoritative result | One payment intent per attempt |
| Timeout or abandoned app | Resume C24 | No forced cash switch | Query provider before another collection |
| Confirmed provider event | Show receipt | Refresh D37 | Verify event, amount, currency and order. Deduplicate event ID. |
| Duplicate payment | Report overpayment | Show reconciliation pending | A23 → A24 → A25, linked adjustment with reason |
| Correction or refund | Show amount and status | Updated breakdown | Preserve original entry, append reversal and actor |

Cash collected directly by a driver is distinct from money payable to that driver. Derive D38 totals from posted entries for the selected local period. A26 must reconcile against D39. Suppress totals for missing data and label pending amounts. Never credit a second time from a client callback. Receipt access and C26 rating survive later disputes. Enforce one rating per eligible booking and author.



## 07 · Missing screens and alternative states

The appendix indexes the full screen catalogue. Build the following branches as child states before adding more permanent destinations. P0 blocks the first connected rehearsal, P1 blocks an unattended field test, P2 can follow after the main journey works.

| ID | Priority and parent | Trigger → action → exit |
|---|---|---|
| X01 | P0 S04 | Google return cancelled → keep intended destination → retry or welcome |
| X02 | P0 S11 | Session expires while quoting → preserve non-sensitive draft → reauthenticate and check version |
| X03 | P0 C03 | Location denied or imprecise → search and drag pin → confirm accessible gate |
| X04 | P0 C04 | Sender differs from receiver → collect minimum authorised contact → confirm handover method |
| X05 | P0 C05 | Unsuitable dimensions or total mass → highlight failing limit → resize or change class |
| X06 | P0 C08 | No carriers → change date, broaden filters or post same load → retain route |
| X07 | P0 C13 | Slow response → show expiry time and last check → cancel or retry without duplicating |
| X08 | P0 C15 | Offer expired while open → disable accept → reload remaining offers |
| X09 | P0 C16 | Price changed → compare itemised differences → explicit acceptance or return |
| X10 | P0 D05 | Blurry upload or lost network → retain completed files → retry one file |
| X11 | P0 D08 | Review rejected → show per-file reason → replace affected evidence only |
| X12 | P0 D27 | Another driver won → remove accept action → return to jobs |
| X13 | P0 D31 | Wrong or expired challenge → show attempts → request replacement or help |
| X14 | P0 D35 | Custody incident → freeze destructive actions → contact support, follow resolution |
| X15 | P0 C24 | Cash disagreement → open case → corrected amount or receipt |
| X16 | P1 D40 | Document expires during booking → retain active job support → block next assignment |
| X17 | P1 C19 | Stale location → time of last fix and reconnect → refreshed tracking |
| X18 | P1 A19 | Vehicle substitution → preview changes and consent → publish revised assignment |
| X19 | P1 A22 | Return required → new leg and approved charge → confirmed return |
| X20 | P1 S13 | Obsolete deep link → recheck access → current job or safe list |
| X21 | P1 A10 | Concurrent review → show latest reviewer decision → refresh |
| X22 | P1 D15 | Conflicting shift → explain overlap → edit window |
| X23 | P1 C31 | Old route or vehicle no longer eligible → prefill only valid fields → new estimate |
| X24 | P2 C24 | Provider callback delayed → poll status → confirmed or retryable failure |

## 08 · Data and concurrency

**Recommended boundary.** Start with one API, PostgreSQL with PostGIS, a private object store and a background worker. Keep the HTML demo independent. Put transitions in application services shared by web requests and queued jobs. Derive read views for each role. A driver view must omit challenge secrets and unrelated customer data even if a user flips the role parameter.

| Aggregate | Key records | Required guard |
|---|---|---|
| Identity | account, provider subject, roles, sessions | Unique verified provider subject, server-side role check |
| Eligibility | application revision, file, decision, vehicle | Decision tied to exact reviewed bytes and current revision |
| Supply | route geometry, ordered stops, availability, listing | Recheck eligibility and time at publication and booking |
| Demand | load, request version, offers, price lines | Exactly one accepted offer per request |
| Assignment | reservation, driver, vehicle, time range | Exclude overlapping active intervals for both resources |
| Custody | trip, leg, challenge, proof, event | Unique completion per leg and stage |
| Money | intent, collection, adjustment, receipt | Unique external event and command keys |
| Operations | case, message, decision, audit, outbox | Reasons for overrides, restricted evidence, ordered event IDs |

**Commit path.** Each mutation carries a stable command ID and expected version. Authenticate, authorise, find a prior result, lock in deterministic order, re-read state, validate the transition, write state and history plus outbox in one transaction. On stale version return current allowed actions. A retry of the same command with a different payload must fail. If the response disappears after commit, recover by command ID. Never retry a non-idempotent cash confirmation blindly.

**Offline and notification rules.** Cache harmless drafts. Require an online acknowledgement for booking, code verification, money and approvals. Queue timestamped location fixes with sequence numbers and reject older samples from the live view. Publish only while a job permits tracking. Use an in-app inbox first, then optional push. A notification opens an authorised fresh read. Group duplicates by event ID and recipient. On access loss clear private caches and leave the shared device at sign-in.

**Admin navigation.** A01 counts open work and A02 prioritises time-sensitive exceptions. A03–06 link to participants, A07–11 to eligibility, A12–16 to listings and routes, A17–22 to fulfilment, A23–26 to money, A27–34 to configuration and audit, A35–36 to support. Preserve filters and scroll on return. Use a list and detail pane on laptop, drill-in on phone. Preview affected records before configuration changes. Version defaults for future jobs. Existing agreements retain their original values.

## 09 · Mobile interaction contract

- At 320 px allow a vertical reading path. Keep primary actions reachable without horizontal scrolling. Use visible text for prices, error messages and status. Never shrink touch targets to preserve an illustration.
- Start with 16 px form text, 44 px minimum hit areas and 50–56 px main actions. Reserve safe areas, keep focused fields above the keyboard and restore focus on sheet dismissal. Test long names, large text and currency wrapping.
- Give maps a list alternative. Never require precise dragging to set an address. Announce location freshness, show textual stop order and keep recenter independent of address confirmation.
- Use skeletons for initial reads, keep prior content for refresh, disable repeat submit while pending and retain typed values on failure. Empty results must explain which filters can change. Show success only after acknowledgement.
- Keep role-specific bottom navigation stable on root views. Hide it during handover and irreversible confirmation. Back closes a sheet, then steps back, then exits to the parent tab. Back never undoes a committed event.
- Use 160–220 ms ease-out on entry, 140–180 ms ease-in on dismissal. Honour reduced motion. Maintain selected state with text or shape alongside colour. Give actionable icons accessible labels.


## 10 · Verification matrix

| Test | Expected outcome | Level |
|---|---|---|
| Overweight, identical addresses | Inline correction before review | Browser |
| Counteroffer accepted | ₹750 carries to cash receipt | Browser |
| Three wrong pickup codes | Pause, require explicit simulated support action | Browser |
| Receiver missing | Hold before delivery and resume | Browser |
| Missing cash | Remain unpaid until both roles agree | Browser |
| Refresh and cancel | Receipt survives reload, cancellation needs confirmation | Browser |
| Two simultaneous accepts | Exactly one reservation and one winning notification | Database |
| Reused challenge across stages | Reject with no custody event | API |
| Expired document while accepting | Reject and link to renewal | API |
| Replayed payment event | Single collection | Integration |
| Connection lost after commit | Same result on retry | Integration |
| Unauthorised document URL | Denied and audited | Security |
| Android keyboard, rotation, location denial | Action remains reachable, draft survives | Device |
| VoiceOver or TalkBack | Ordered labels and useful error announcements | Device |

## 11 · Implementation ledger

**Return navigation.** The in-memory path in inventory.js tracks entry screens separately for gallery samples and the guided session. Back uses an allowed caller or the existing default destination. Revisiting a parent trims the path to avoid cycles. Do not restore earlier booking or payment status when navigating. S21–S23 keep guest help separate from customer, driver and staff cases. The D11 and C17 demo maps have a fixed center and C17 cannot place a real call.

**Loading previews.** Local records render synchronously. Skeletons temporarily cover data regions while keeping their final dimensions. Search and navigation remain usable. In a connected build, use actual request state to show placeholders, remove them on completion, failure or cancellation, and preserve visible records during background refreshes.

**Feedback rules.** Animation never advances a booking. Navigation, form submission and focus restoration happen immediately. A closing panel is an inert visual copy and cannot submit the form or block Save. S05 and S09 show confirmation only after the demo accepts the input. D06 acknowledges local sample selection. S22 checks a photo on the device. The animation examples in Assets are independent of all booking and account state. C08 and C27 reveal sample results immediately. C12 uses press feedback during local submission. C13 stops searching on expiry and C19 uses sample movement only with a current position. Save messages follow successful local updates. The offline message follows the browser connection signal, independently of D11 driver availability and C19 location status. Reduced motion keeps the same information visible.

**Available now.** [Screen overview](SOZO-SCREEN-OVERVIEW.md) groups 131 distinct gallery previews by role and handoff. Choose Try flow to rehearse one sample booking. The guided path includes driver setup, sample document review, approval, availability and handover. Quick test assumes an approved driver. Use one browser tab and fictional details. New booking preserves driver setup. Reset clears the demo. There is no shared backend or actual money movement.

Run node gallery-src/build.cjs to regenerate the standalone file. Run python gallery-src/check_flow.py for browser scenarios and python gallery-src/compare.py after for screenshots. Keep the before folder frozen. These require sharp and Python Playwright with Chromium.

**Sign-in preview** · S02–S05 use sample accounts and a simulated return. Try flow remembers each confirmed name locally, skips S05 for returning profiles and routes the driver by application status. S20 signs out of the demo while retaining the booking. The gallery retains names only for its current session. A role switch remains a review tool. No credentials are collected.

**D16–D21** · Create a listing, edit payload and prices, preview, publish, pause, resume and close. Open Listings and choose a saved route. Review the total before publishing. One current listing is supported for DEMO 17. C08 checks exact start and destination, payload and time when Imran has a managed listing. Confirmed bookings keep the agreed fare. Data stays in one browser.

**D22–D28** · Filter open loads, review access, send or revise an itemised quote, withdraw, decline and reopen jobs. In Try flow post a load first. Go online as Imran and choose Find jobs. View load opens the current request. Direct requests use D26 and D27 instead. Changing a quote requires fresh customer approval. D28 shows the current booking and up to 20 previous local summaries. Gallery jobs are separate samples.

**D29–D35** · C18–C21 and driver pickup, tracking, delivery and handover problems share the guided booking. Delivery leaves payment pending. Use the customer view to reveal 3184 at pickup and 6259 at delivery. Confirm loading and unloading separately. D35 simulates support review and resumes the original step. Codes, GPS and escalation are local examples.

**D36–D39** · C22–C26, C32 and driver collections support cash and direct UPI reports, mismatches, local review, receipts, ratings and earnings. C22–C26 and C32 record local reports only. D38 totals use confirmed receipts in retained history and the current trip, for today or the last seven calendar days in India. Unconfirmed payments stay outstanding. No gateway, support queue or bank connection.

**C27–C31** · Orders, history, request edits and repeat bookings are interactive. C30 retains its original cancellation controls. Try flow keeps 20 local summaries. C29 edits weight, dimensions, quantity or timing before assignment and clears old offers on save. C31 starts a new availability check with no acceptance or codes. A newer stored local booking takes precedence over a stale C29 edit. This is not multi-device locking.

**S21–S23** · Help links the current booking to a local case with a topic, description, optional photo check and follow-up notes. The urgent call is a demo. Photo checks accept readable JPEG or PNG up to 5 MB, retaining only file name and size. No uploads or external messages. Booking cases are visible to both participants. Account access cases stay with their author and support.

**S12–S15** · Role-specific read status, current booking links and editable sample profile with name validation, initials and a read-only sign-in identity. Events come from the current local booking. Profiles are local examples. Contact edits do not verify the number or change the sign-in account.

**S16–S20** · Settings, notification preferences, location mode, sample sessions and sign-out are interactive. Permissions, the other device and deletion request are simulations. No accounts are deleted or device settings changed. Sign-out keeps the current local booking and sample profile for return.

**S06–S07, S10–S11** · Account recovery, restricted access and session expiry use sample sign-in and support paths. Use Simulate error on S03, then Get help or Simulate restriction. S19 can simulate expiry. No recovery message or credential is sent. S08 reuses the simulated Google button, account chooser and loading spinner. Choose Continue with Google → Sozo Reviewer → Continue. On S09 select Use code and Verify (sample 482613). No passwords or real accounts are used. The gallery opens A01 and Try flow opens driver review. Simulated denial opens S10. No real identity check occurs. S11 returns staff to S08 and customers and drivers to S02.

**Driver schedule** · D12–D15 use local route records, a seven-day picker in India time and half-hour increments. Windows may touch. Overlaps with other routes or J017 are blocked. The gallery uses a sample 15:00–16:00 booking today. Try flow uses the current assignment. The map is illustrative and typed stops remain editable.

**D40 sample validity** · Try flow gives the original licence, registration and insurance 180, 365 and 14 calendar days respectively, including the submission date in India. The vehicle photo has no expiry. A replacement gets at least 365 sample days. Other dates stay unchanged. Earlier saved applications receive dates on first load. These are demonstration settings only.

Expired or missing dates prevent approval, going online, publication and new quotes for Imran. A scheduled pickup must fit within the document dates through the end of its two-hour window. Check again at customer confirmation. Existing assignments keep handover, delivery and payment access. D40 offers renewal after the assignment. Reapproval keeps the driver offline and the listing paused. Other fictional carriers remain separate fixtures.

**Shared workflows** · The gallery applies A28–A32 to new records. Submitted requests retain a snapshot of vehicle, timing, payment and notification settings. A29 applies to new driver applications. A33 controls the reviewer preview. All remain simulated. A23–A26 use one direct payment record per booking. A35–A36 include the current guided session’s customer and driver issues. Public booking messages are shared, account issues are role-specific, and staff notes stay off the public thread. See [test walkthrough](gallery-src/README.md#shared-workflows).

**Gallery review** · A01–A36 use in-memory examples. D08 opens A08. After a decision, A11 returns to the driver status. D40 can simulate expiry. D11 pauses new work until reapproval. Opening an individual gallery card before starting an application uses its own sample. Configuration changes demonstrate revisions and never change live services.

**Phase 2 guided review** · D01 resumes the first incomplete section. D02 confirms a fictional contact. D03 checks DEMO 17 and whole-number limits for weight and dimensions. D04–D07 use four sample attachments with preview, retry and a separate submission review. A07–A08 share one application in Try flow. A09 checks individual samples. A10 requires four checks for the current submission before approval. A correction keeps the three other file versions. Each submission resets the checks. A11 shows local submissions, outcomes, reasons and versions. D40 lets Imran submit replacement insurance outside an active booking. This takes the driver offline and pauses publishing until a fresh approval. The saved approval must match the current submission for D11 and D16. The gallery cards remain visual previews. There is no real authentication, document upload or shared reviewer service.

**Current prototype work** · C01–C12 share customer controls between the gallery and Try flow. C13 uses gallery response previews and the guided driver handoff. The gallery keeps sample selections in memory. Try flow saves one local draft for direct requests and open loads. C14 shares quote comparison between the two previews. C15–C16 share itemised prices and expiry. C17 displays the accepted driver and total. Both guided paths passed Chrome cash receipt checks on 23 December 2026. The local state tests cover all 225 ordered step pairs. See [current progress and checks](SOZO.md#progress).

**C09 demo filters** · All selected conditions must match. Each search word must occur in the driver name, vehicle, body, capacity or dimensions. Case does not matter. Extra helper availability varies by listing and leaves the C06 helpers and price unchanged. The departure limits are 5, 10, 15, 30 and 60 minutes from now or the start of the C07 window. Arrival estimates are separate. Clear resets the panel only until Show results applies the changes.

**C08 listing data** · Ten fictional drivers share three vehicle classes. DEMO 17 uses the D07 measurements frozen with the submission, including through file corrections. Check current approval, expiry through pickup, access and online or published availability. A smaller listing payload takes precedence. Compare both upright floor orientations. The other nine listings retain their sample limits. Match each listing to the C05 load and any C06 vehicle and body choices before applying C09 filters. A driver selection identifies a specific listing. The open quote walkthrough still uses the original sample responders. See [sample vehicles and drivers](gallery-src/README.md#sample-vehicles).

**C08 sample results** · Apply vehicle fit, vehicle preference and any price limit including helper fees. Sort immediate options by arrival then price. Scheduled options share one pickup window and sort by price. List and Map use one selection. Keep that selection when possible and otherwise select the first eligible result. Map markers are illustrative. Try flow opens C10 before the selected carrier review on C12.

**C07 demo settings** · Now requests the earliest pickup. Later offers today and four more dates in India time with six two-hour windows from 08:00 to 20:00. Starts less than 30 minutes away are unavailable. Try flow saves the absolute start and checks it again before sending a request. Expired or old text-based selections need a new choice. These sample limits do not check vehicle availability or document validity.

**C05–C06 selections** · Choosing a row in a bottom panel applies that value to the current form. Closing the panel keeps the previous value. Loading and unloading have separate choices, as do pickup and drop-off access. A change to the vehicle or handling settings refreshes the sample fit check.

**Vehicle fit in the demo** · C06 checks total weight, upright height and both horizontal orientations of the largest box against [sample vehicle limits](gallery-src/README.md#sample-vehicles). A failed limit blocks continuation and offers a load edit. The quantity estimate assumes identical boxes in a regular grid and adds layers only when stacking is allowed. A low estimate prompts review because the other boxes may be smaller. The driver must confirm actual fit, access, body and help. The offline prototype has no live vehicle inventory.

**Longer-term implementation order**

1. Turn the demo into explicit typed state transitions with shared route and price components. Add draft saving, offer expiry and cancellation reasons. Gate on complete transition tests.
2. Build Google sign-in and D01–10 with A07–11. Gate publishing on current approval. Test correction and re-review.
3. Connect listings, discovery and quote acceptance to persistent reservations. Prove two-device conflicts before enabling dispatch.
4. Add live positions, receiver authorisation, real challenges and exception cases. Verify background behaviour on hardware.
5. Add audited cash reconciliation, receipts and reports. Simulate retries and disputed totals before integrating digital payment.
6. Test a hosted HTTPS build with phone and laptop, then package Android. Keep iOS signing and device validation separate.

**Decisions before live integration.** Confirm who may receive goods without an account, who can initiate a return, expiry and retry windows, waiting fee caps, permitted document types, retention, and payer selection. Keep these configurable. No credentials are needed for the current rehearsal.

## Appendix · Screen routes and coverage

**Interactive** means the screen has working prototype controls in both the gallery and Try flow. **Gallery** marks a visual preview. **Guided prototype** means Try flow implements the behavior while the gallery shows an example. Try flow may combine some of its functions into another form. Navigation and decisions describe the intended app. P01–P04 are review tools, some available as controls in the gallery and walkthrough. The state rules above take precedence.

| ID | Screen | Coverage | Navigation and decision |
|---|---|---|---|
| P01 | Role launcher | Planned | Open selected role at S01 or S08. Never show this switcher inside the real app. |
| P02 | Screen tree | Planned | Open sample or return to current flow. Preserve the tree scroll position. |
| P03 | Scenario controls | Planned | Changing the sample needs confirmation when a draft exists. |
| P04 | Event history | Planned | Cancel keeps all data. Reset restores only the selected demo. |
| S01 | Welcome | Gallery | Get started → S02. For driver entry reuse composition with “Drive with Sozo”. Day is an alternate concept, not a second mandatory slide. |
| S02 | Google sign-in | Interactive prototype | Back → S01. Continue → S03. Use the official provider control in production. |
| S03 | Account selection | Interactive prototype | Selection → S04. Cancel → S02 with the existing role preserved. |
| S04 | Sign-in return | Interactive prototype | New or incomplete profile → S05. Returning customer → C01 or intended record. Driver → D01, D08, D09 or D11 according to approval. Restricted → S10. |
| S05 | Confirm profile | Interactive prototype | Only if information is missing or needs confirmation. Continue → C01 or D01. Ask for booking contact later. |
| S06 | Account help | Interactive prototype | Retry → S03. Account recovery → S07. App support → S21. |
| S07 | Provider recovery | Interactive prototype | Return → S02. Do not create an app password. |
| S08 | Admin sign-in | Interactive prototype | Simulated invited Google account → confirmation → S09. Denied → S10. |
| S09 | Staff verification | Interactive prototype | Valid → A01. Failed → inline error. This is staff MFA only. |
| S10 | Access restricted | Interactive prototype | Help → S21. Switch → S02 or S08. Driver document fixes use D09. |
| S11 | Session expired | Interactive prototype | Restore authorized route and safe draft after sign-in. Never resubmit automatically. |
| S12 | Notifications | Interactive prototype | Tap → S13. Driver variant shows review and job events. |
| S13 | Notification detail | Interactive prototype | Open the current authorized record. Unavailable record → inbox with explanation. |
| S14 | Account | Interactive prototype | Routes S15, S12, S16, S21, S20 and D40. |
| S15 | Edit profile | Interactive prototype | Save → S14. Changing a number resets its contact check, never the Google login. |
| S16 | Settings | Interactive prototype | Open S17–19. Legal pages use a reading sheet with Back. |
| S17 | Notification preferences | Interactive prototype | Permission follows a user action. A denial leaves the in-app inbox usable. |
| S18 | Location and privacy | Interactive prototype | Open device settings when available. Deletion requires its own confirmation. Driver variant shows sharing status. |
| S19 | Security and sessions | Interactive prototype | Confirm revocation. Current-session sign-out → S20. |
| S20 | Sign out | Interactive prototype | Confirm → S02 or S08. Clear private cached views. Active jobs remain assigned. |
| S21 | Help | Interactive prototype | Choose record and topic → S22. Allow account help before login. |
| S22 | Report issue | Interactive prototype | Validate description and attachment. Submit once → S23. |
| S23 | Issue status | Interactive prototype | Open related record or return to Help. Resolved version shows the outcome. |
| C01 | Customer home | Interactive | Pickup → C02. Drop-off → C04. Find a carrier starts a direct request. Post a load opens the quote path. In active mode, Track delivery → C19. |
| C02 | Pickup search | Interactive | Search sample streets and landmarks, enter an address, choose a recent place or simulate current location → C03. Manual entry remains available. Live GPS permission handling is pending. |
| C03 | Confirm pickup | Interactive | Drag the map under the pin, edit the landmark and explicitly confirm. From Home → C04. Editing pickup in a guided request returns to that form. |
| C04 | Destination and receiver | Interactive | Reject matching stops. Choose self-receipt or supply a name and mobile number. Continue → C05 in the gallery or the request form in Try flow. Live contact verification and separate sender contact when required remain pending. |
| C05 | Load details | Interactive | Require a positive whole box count, positive largest-box dimensions in cm and a total weight above 0 kg up to 750 kg. Unknown weight or size pauses the demo for local review. Restore earlier values when editing resumes. Valid details → C06 from Home or back to the editing form. |
| C06 | Vehicle and help | Interactive | Choose a vehicle or Help me choose. Check fit and record body, loading and unloading, access at both stops and stacking. Continue → C07. Save changes returns to the originating request. |
| C07 | Pickup time | Interactive | Now or Later with an IST summary. Find carriers → C08. Editing from Home or a request returns to that page, including C11 for open loads. |
| C08 | Carrier results | Interactive | List shows cards. Map shows the same filtered carriers as markers only. Tap a marker for the selected driver's information and View details → C10. Switching views retains the selection. Filters → C09. No match → clear filters or post the same load via C11. |
| C09 | Search filters | Interactive | Search by driver, vehicle, body, capacity or dimensions. Filter C08 by vehicle, covered body, extra helper, departure and maximum total. Show results applies changes. Dismissal keeps the previous search. |
| C10 | Listing detail | Interactive | Show the selected vehicle, route, pickup, helpers and fare. Back → C08 keeps the search. Request booking → C12 for review. The gallery can simulate one closed listing. Live availability checks remain pending. |
| C11 | Post a load | Interactive | Edit pickup, drop-off, cargo, handling and timing through C02–C07. Add details opens the first incomplete section. Review request → C12 without a driver. |
| C12 | Review request | Interactive | Edit pickup, delivery, load, vehicle and help or pickup time. Return to C12 and check fit and timing before submission. C10 carries the selected driver and estimate. C11 asks for quotes. Both say No payment yet. Sending advances to the waiting state. In the gallery, View request reopens the last unchanged submission. |
| C13 | Waiting for response | Interactive prototype | Gallery shows elapsed time and the submitted load. Cancel request → C30. View offers → C14 for open loads, C16 for direct acceptance or C15 with Revised price enabled on C16. Timed out offers C12 editing or retry. Try flow waits for a simulated driver action. |
| C14 | Compare quotes | Interactive | Match vehicles to the load and include the selected helpers in each total. Select a driver, then View offer → C15. The demo uses ten minutes from the sample request in the gallery or the driver response in Try flow. Expired offers stay readable. Recheck expiry before confirmation. |
| C15 | Quote detail | Interactive | Review the selected driver, price and time left. Decline or continue to C16 while valid. |
| C16 | Final confirmation | Interactive | Show previous and revised totals. Accept only the current offer. The guided booking stores the agreed fare and closes other offers. |
| C17 | Driver assigned | Interactive preview | The agreed fare and driver carry forward. Planned behavior includes the following. Arrival → C18. Reassignment replaces identity and invalidates prior codes. |
| C18 | Pickup handover | Interactive prototype | Verified by D31 → C19. Hide the code after use. Keep it out of notifications. |
| C19 | Active tracking | Interactive prototype | Expand for events. At destination → C20. Stale view replaces ETA with the last confirmed time. Keep manual pan stable. |
| C20 | Delivery instructions | Interactive prototype | Receiver needs no login. Verified at D33 → C21. Problems → S22. |
| C21 | Delivery complete | Interactive prototype | Unpaid → C22. Confirmed → C25. Delivery success never implies payment. |
| C22 | Choose payment | Interactive prototype | Selected method → C23. Pilot defaults to direct payment only. |
| C23 | Confirm payment | Interactive prototype | Report → C24. Online variant hands off to provider and awaits server verification. |
| C24 | Payment status | Interactive prototype | Confirmed → C25. Conflict → C32. Refresh existing attempt before retry. |
| C25 | Receipt | Interactive prototype | Rate → C26. Describe this as a booking receipt. Avoid invented tax details. |
| C26 | Rate delivery | Interactive prototype | Submit or skip → C27. Report → S22. Keep rating private. |
| C27 | Orders | Interactive prototype | Tap → C28. Keep active segment and scroll on return. Empty list offers Find a carrier. |
| C28 | Order detail | Interactive prototype | Open C19, C25, C29–32 or S22. Hide actions that no longer apply. |
| C29 | Edit request | Interactive prototype | Save → C13 after revision. If already accepted, refresh C28. |
| C30 | Cancel request | Interactive prototype | From C13 select a reason, keep the request or confirm to clear the simulated submission and show the reason in empty Orders. Try flow records who cancelled and when, up to pickup verification. Post-pickup support and order history still need work. |
| C31 | Repeat booking | Interactive prototype | Continue → C07 then C08. Never reuse old codes or prior acceptance. |
| C32 | Payment issue | Interactive prototype | Submit → S23 and A25. Preserve original payment history. |
| D01 | Driver registration | Interactive prototype | Resume the first incomplete section. Already submitted → D08. Never imply the driver can take work yet. |
| D02 | Driver details | Interactive prototype | Confirm the masked sample contact → D03. Preserve draft when leaving. |
| D03 | Vehicle details | Interactive prototype | Invalid units or missing required fields block D04. Use fictional registration DEMO 17. |
| D04 | Document checklist | Interactive prototype | Tap a row → D05. All required files present → D07. Uploaded is distinct from approved. |
| D05 | Add document | Interactive prototype | Sample choice → D06. A real file picker is pending. Cancel returns to checklist. Unsupported type or unreadable file explains how to retry. |
| D06 | Preview document | Interactive prototype | Save → D04 or D09. Failed upload preserves selection and retry. Never use real identifiers. |
| D07 | Review application | Interactive prototype | Freeze payload and dimensions on submission → D08 and A07. No approval by submission alone. |
| D08 | Pending approval | Interactive prototype | Decision notification → D09 or D10. Keep new work unavailable. |
| D09 | Corrections | Interactive prototype | Replace the flagged sample via D04 → D05 → D06. Resubmit from D04 to D08 for a fresh decision. |
| D10 | Application decision | Interactive prototype | Approved → D11 offline. Rejected remains blocked. |
| D11 | Work dashboard | Interactive prototype | Approved and eligible → online with D22 or D26. Failed fetch has its own retry state. Offline never erases active trips. |
| D12 | Routes | Interactive prototype | Create or edit → D13. Preview → D14. Availability → D15. |
| D13 | Route editor | Interactive prototype | Check distinct stops and valid times → D14. No multi-stop editor in the first pass. |
| D14 | Route preview | Interactive prototype | Save → D12. Publish shortcut → D17. Unsupported route keeps manual inputs. |
| D15 | Availability | Interactive prototype | Block overlapping reservations. Changing availability preserves confirmed work. |
| D16 | Listings | Interactive prototype | Create → D17. Tap → D20. Paused items visibly unavailable. |
| D17 | Choose route and vehicle | Interactive prototype | Missing route → D13. Missing approval → D40. Valid selection → D18. |
| D18 | Listing terms | Interactive prototype | Reject excess payload or schedule conflict. Continue → D19. |
| D19 | Publish review | Interactive prototype | Publish → D20 and C08 when eligible. Save draft if interrupted. |
| D20 | Listing and requests | Interactive prototype | Request → D26. Manage → D21. Closed version preserves history. |
| D21 | Listing controls | Interactive prototype | Edit → D18. Confirm selected action → D20. No change to agreed trips. |
| D22 | Find jobs | Interactive prototype | Open D23. Empty jobs and connection error have separate layouts. |
| D23 | Load detail | Interactive prototype | Eligible → D24. Unknown fit → request clarification. No customer phone before assignment. |
| D24 | Quote editor | Interactive prototype | Send → D25 and C14. A revision creates a new version requiring acceptance. |
| D25 | Offer status | Interactive prototype | Accepted → D29. Lost, expired or withdrawn → D22. No directions on a pending offer. |
| D26 | Incoming request | Interactive prototype | Review → D27. Expiry returns to D20 with a reason. |
| D27 | Respond to request | Interactive prototype | Accept → C16 and D25. Counter → D24. Decline → reason and return D20. |
| D28 | Jobs | Interactive prototype | Open → D29 or current trip step. Preserve history filters. |
| D29 | Assigned job | Interactive prototype | Navigate → D30. Replacement request → D35. No pickup confirmation code displayed. |
| D30 | Arrive at pickup | Interactive prototype | Arrived → D31 and C18. Do not mark arrival based solely on GPS. |
| D31 | Pickup verification | Interactive prototype | Valid code and server acknowledgement → D32. Mismatch, retry limit or failed handover → D35. |
| D32 | In transit | Interactive prototype | Arrived → D33. Delay → D35. Location permission stays independent from trip status. |
| D33 | Verify delivery | Interactive prototype | Verified → D34 and C21. Refusal or damage → D35. Never reuse the pickup code. |
| D34 | Delivery outcome | Interactive prototype | Record → D36. If already settled, open D39. |
| D35 | Trip exception | Interactive prototype | Escalate → A22. Before pickup allow reviewed replacement. After pickup require verified return or delivery. |
| D36 | Record collection | Interactive prototype | Save report → D37. Never mark a platform settlement from this entry. |
| D37 | Payment outcome | Interactive prototype | Matching reports → D39. Mismatch → A25. Retain pending until confirmed. |
| D38 | Earnings | Interactive prototype | Open transaction → D39. Do not count outstanding money as received. |
| D39 | Transaction | Interactive prototype | Open D29 in history mode or S22. |
| D40 | Vehicle renewals | Interactive prototype | Submit a sample replacement directly for review. Expiry blocks new jobs. A confirmed assignment remains accessible. |
| A01 | Operations dashboard | Interactive prototype | Queue links → A02, A07, A17, A23 or A35. Clicking a count opens the corresponding filtered list. |
| A02 | Alerts | Interactive prototype | Open relevant record. Reading an alert never resolves its case. |
| A03 | Customers | Interactive prototype | Select → A04. Restrict personal data to authorized roles. |
| A04 | Customer record | Interactive prototype | Open A18 or A36. Access changes → A34. Protect active deliveries. |
| A05 | Drivers | Interactive prototype | Driver → A06. Pending review → A07. |
| A06 | Driver record | Interactive prototype | Open A08 or A11. Suspension requires a reason and preserves custody. |
| A07 | Verification queue | Interactive prototype | Waiting, Returned and Done filter four gallery examples or the current guided submission. Open A08. |
| A08 | Application review | Interactive prototype | Inspect → A09. Decide → A10 once permitted. History → A11. |
| A09 | File review | Interactive prototype | Return → A08. Marking one file accepted cannot approve the driver. |
| A10 | Driver decision | Interactive prototype | Missing approval disables final approval. Outcome → D09 or D10 plus A11. Stale revision forces refresh. |
| A11 | Review history | Interactive prototype | Filter by document and open a read-only sample version on A09. Historical attachments are represented by version and expiry metadata. |
| A12 | Listings and requests | Interactive prototype | Select → A13. Preserve the chosen record type. |
| A13 | Listing review | Interactive prototype | Moderate → A14. Confirmed jobs → A18. |
| A14 | Moderation | Interactive prototype | Confirm → A13 and A34. Preserve booked commitments. |
| A15 | Routes | Interactive prototype | Select → A16. On phone use List and Map tabs. |
| A16 | Route detail | Interactive prototype | Select one of seven dates. Open A13 or A18. Preserve booked times when moderating a recurring listing. |
| A17 | Booking queue | Interactive prototype | Open A18. Assisted entry reuses C02–12 with recorded callback and source. |
| A18 | Booking control | Interactive prototype | Recheck acceptance before assigning. A19 for pre-pickup replacement. Active → A21. Payment → A24. |
| A19 | Reassignment | Interactive prototype | J020 requires consent, a reason, eligibility and a simulated driver response. A decline reopens reassignment. Post-pickup → A22. |
| A20 | Live trips | Interactive prototype | Select on either side → synchronize map and list. Open A21. No GPS → show event-only record. |
| A21 | Trip events | Interactive prototype | View linked A22 and A24. Do not allow silent edits. |
| A22 | Exception resolution | Interactive prototype | Evidence, reason and next step append to A21 and one A36 case. Follow-up preserves custody. Delivery needs receiver verification. A return requires authorization and a separate sender receipt. Neither clears payment. |
| A23 | Payment ledger | Interactive prototype | Select → A24. Keep amounts collected directly distinct from gateway records. |
| A24 | Payment record | Interactive prototype | Review → A25. Mask provider identifiers. Leave original events intact. |
| A25 | Reconcile | Interactive prototype | Append resolution → A24 and A34. Notify both parties. Avoid double posting. |
| A26 | Earnings summary | Interactive prototype | Drill down → A23 filtered to the chosen driver. |
| A27 | Configuration | Interactive prototype | Open A28–34. Hide privileged settings from restricted staff. |
| A28 | Vehicles and units | Interactive prototype | Reject inconsistent units. Archive referenced types. Log changes → A34. |
| A29 | Document requirements | Interactive prototype | Show effect on pending submissions before publishing. Version changes → A34. |
| A30 | Booking rules | Interactive prototype | Block invalid combinations. Apply prospectively and record A34. |
| A31 | Payment methods | Interactive prototype | Confirm changes for new bookings only → A34. |
| A32 | Notification templates | Interactive prototype | Demo does not send messages. Validate placeholders and record published revisions. |
| A33 | Role permissions | Interactive prototype | Prevent unauthorized privilege grants or removal of final admin. Confirm → A34. |
| A34 | Audit log | Interactive prototype | Return to originating record when authorized. No delete action. |
| A35 | Issues | Interactive prototype | Select → A36. Related trip incident → A22. |
| A36 | Issue resolution | Interactive prototype | Update S23. Link payment disputes to A25 and custody incidents to A22. |
