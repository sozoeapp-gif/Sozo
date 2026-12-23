# Carriage app · Sozo

**Start here** · [Sozo context and progress](SOZO.md) · [Open the gallery](gallery/index.html) · [Assets](gallery/index.html#assets) · [Guided walkthrough](gallery/index.html#flow) · [Screen inventory](SOZO-SCREEN-OVERVIEW.md) · [Project guide](PROJECT-GUIDE.md)

The current project is a responsive goods transport prototype. Open `gallery/index.html` directly in a browser. Use Customer, Driver or Admin to explore the layouts. Screen map searches all 131 app screens. Try flow runs a local simulation with sample data. The Assets tab contains the 49 downloadable files used in the interface.

**Prototype status · 23 December 2026** · Both sample booking paths reach a cash receipt. In [Try flow](gallery/index.html#flow), use Imran’s driver account to test application review, corrections and renewal. The [Phase 2 checklist](gallery-src/README.md#phase-2-checks) explains how to simulate expiry. Use fictional details only. Sign-in, document checks and payments run locally.

Run `npm ci` once from the project root. Edit files in `gallery-src` and rebuild with `npm run build`. The generated HTML is replaced on each build. See the [project guide](PROJECT-GUIDE.md) for the source map, local preview, phone setup, reference materials and current limitations.

The project notes below are the original research record. The current screen inventory and [interaction specification](SOZO-APP-LOGIC.md) describe the prototype and intended workflows.

---

## Carriage | Jammu & Kashmir
Product and research plan · 19 December 2026 · Working decisions for validation

**Book a load carrier. Know what fits, who will load it and what you’ll pay.**

The business category is an **on-demand local goods transport marketplace**. Use “load carrier booking” for customers, “local goods transport” for shops and “intracity logistics” when researching competitors. Test "Book a carriage" against "Book a load carrier" by asking people what vehicle they expect before showing pictures. Carriage is a working name. Check brand conflicts before buying a domain.

**Recommendation** — Start with one operator coordinating repeat deliveries for a handful of shops. Test whether customers can get a suitable vehicle and an agreed total faster than calling their usual stand. Spend ₹0 on new software subscriptions until that works. Staff time, phone service, travel, verification, insurance, compliance and actual freight still cost money.

- [Cost, architecture and Dream Cabs review](TECH.md)
- [Interview and pilot log](research.example.csv) · One row per observed request or replay, using anonymous IDs. Keep filled copies outside source control.

## 1 · Where to start

Use Srinagar as a provisional first market because the existing prototype already models its landmarks. Test one cluster around Parimpora and Zainakote against a Jammu alternative around Narwal. Choose whichever has repeat customers, reachable drivers and an operator available during the same hours. Only promise coverage for the tested pickup and drop zones.

| Evidence | What to test |
|---|---|
| [Saarun](https://saarun.com/) advertises Srinagar goods bookings, partner checks, tracking, a pickup code and a load photo. | Can a merchant actually get a vehicle, how fast, and what happens when a helper is needed? |
| [Hamaal](https://hamaal.in/booking.html) markets upfront quotes and commercial drivers in Kashmir. | Compare final total, waiting allowance, helper terms and support against a stand quote. |
| [RasuTrip](https://rasutrip.com/drive-with-rasutrip/jammu) recruits Jammu drivers for goods work including Tata Ace. | Verify live supply separately in Jammu. Driver recruitment does not establish fulfilment. |
| A shop’s saved driver numbers and the local stand are the baseline. | Measure time to a confirmed driver, failed calls, ability to get a replacement, and trust. |

These are public claims and research leads. No bookings, interviews, market share or local fare checks have been performed. Retire the old prototype’s assumption of an empty market. A plausible advantage is **repeat orders with the right vehicle, confirmed labour and a replacement contact**. If merchants already get all three, investigate overflow work before investing.

## 2 · Define the first service

Start with dry, ordinary packaged goods, small furniture and shop replenishment. Offer a cargo three-wheeler (goods auto or loader), a mini truck (Tata Ace class) and a pickup if supply supports it. Include “Help me choose”. Only accept vehicles authorised for that work. Passenger autos, passenger rickshaws and rides need a separate assessment.

| Who | First usable workflow |
|---|---|
| Merchant or household | Select locality and landmark at both ends, pickup window, load details, assistance and recipient arrangement. Review total and arrival window. Confirm, check status, report a problem, repeat with edits. |
| Driver | Register with operator, declare service areas and availability, see approximate route and load, quote or decline, confirm fit, navigate, confirm pickup and delivery, record collection. |
| Dispatcher | Check vehicle and documents, match jobs, log phone orders, chase unanswered offers, assign atomically, replace drivers before loading, record exceptions and reconcile daily. |
| Receiver | Get the expected window and handover instructions from sender. Confirm receipt with a separate code or operator callback. No account required. |

**Request example** — Six boxed chairs, largest box 95 × 60 × 55 cm, estimated total 90 kg, covered body needed, ground-floor pickup, narrow lane at delivery, first floor without lift, one helper required at each end, sender pays. Ask whether boxes can stack and whether the same helper travels. Verify usable bed dimensions, legal payload, protection and access before offering a vehicle. Unknown weight or dimensions require a call. Reject an unsafe load even after booking.

**Quote** — Show vehicle amount + helper charges by end + declared access/stairs costs + known tolls/parking + applicable taxes or fees. Include free waiting minutes, price per additional block, maximum authorised extra, expiry, cancellation terms and who pays. Record each change with reason and explicit approval before work. Example only, ₹450 vehicle + ₹150 loading + ₹100 unloading = ₹700. A proposed ₹50 wait makes ₹750 only after approval. Never seed production rates from the demo. After 30 comparable trips, group by route, vehicle and labour, inspect the spread and test a range against subsequent quotes.

### Dispatch rules

1. Operator confirms contact and serviceability. Offer to up to three available, verified drivers in the pickup area who fit the load. Rotate equally suitable drivers. Share approximate zones only.
2. After three minutes without a viable response, call backup drivers. At ten minutes offer rescheduling or close as unfilled. Count failures. For scheduled jobs reconfirm before departure.
3. Present a total and arrival window. On acceptance recheck driver, availability, price version and expiry together. Release competing offers. Reveal addresses and agreed contact details only to the assigned party.
4. Driver confirms arrival while parked. Sender confirms condition and releases a pickup code at handover. Receiver confirms delivery separately. Payment goes directly to the driver by cash or UPI. Driver confirms actual receipt independently. Track delivery and payment separately.
5. If cancelled before loading, void codes and access, log the reason and obtain consent for a replacement. After loading, a refusal, breakdown, damage or missing receiver opens an incident. Operator contacts both sides, records custody, obtains return instructions and agrees extra cost. Never auto-complete or silently reassign cargo.

**Later** — Saved merchant templates, driver availability board, receipts, opt-in tracking and private messaging as demand warrants. Defer automated auctions, multiple drops, wallet, subscription enforcement, route optimisation and native customer apps. Tippers, sand, quarry materials, hazardous items, perishables requiring temperature control, high-value consignments and full house moves require separate handling, documentation and liability decisions.

## 3 · Before moving real goods

Research and simulated dispatch can start immediately. Obtain written local guidance for the actual business model before accepting live requests, including a free phone-based pilot.

- Ask J&K Transport Commissioner or the relevant RTO and transport counsel whether soliciting, matching or dispatching requires a goods agent licence under [Motor Vehicles Act §93](https://www.indiacode.nic.in/bitstream/123456789/7477/1/a1988-59.pdf#page=58). Describe who sets the fare, contracts, collects money and takes custody. Confirm current UT rules, application, security, fees and any aggregator requirements. Local classification and costs remain unresolved.
- Check common carrier registration, forwarding notes, receipts and liability under [Carriage by Road Act §§1–10](https://www.indiacode.nic.in/bitstream/123456789/2043/1/A2007-41.pdf#page=2). The §1 footnote specifically extends it to J&K under S.O. 3912(E). The definition includes certain booking businesses and agents. Direct driver payment alone does not settle classification.
- Verify driver licence, registration, commercial use, insurance, fitness, pollution certificate, permit or applicable exemption, authorised payload and local entry restrictions. Track expiries and suspend expired vehicles. Confirm goods-in-transit cover, exclusions, loading injuries and claims process with an insurer. Do not advertise cover before confirmation.
- Have a CA determine invoicing, GST, platform obligations, consignment paperwork and e-way bill responsibilities. Publish service hours, prohibited goods, cancellation, damage, complaint and escalation procedures in languages participants understand. Test English plus spoken Kashmiri, Urdu, Hindi or Dogri by area.
- Check the [MeitY DPDP commencement timeline and rules](https://www.meity.gov.in/documents/act-and-policies/enforcement-timeline-for-the-dpdp-act-2025-gDOxUjMtQWa) for launch date obligations. Document purposes, recipient notice, sharing choices, deletion, processors, incident response and grievance contact. Avoid retaining identity scans unless necessary. Confirm retention requirements before setting deletion dates.

## 4 · Field plan and investment decision

| Stage | Work | Decision |
|---|---|---|
| Days 1–3 | Interview 10 shops, 10 drivers across classes, two stand coordinators and five households. Include both cities. Start legal enquiries. | Choose the cluster with at least three interested repeat shops and five suitable drivers including backup cover. Otherwise narrow hours or change cluster. |
| Days 4–7 | Replay 10 previous jobs with permission using fictitious addresses. Compare usual channel and proposed workflow. Test a failed match, wrong vehicle and unreachable receiver. | Fix missing quote details. Do not dispatch on simulated jobs. |
| After clearance | Run 30 consecutive eligible requests by phone during published hours. Log declined and failed requests too. Review after each ten. | Decide whether to build self-service, remain manual or stop. |
| First build | Deliver operator queue and merchant request, then driver offers, handover and incident handling. Test on two low-end phones and intermittent data. | Introduce tracking only if status calls remain costly. |

**Ask about the last actual job.** Merchant — What moved, how many calls, what was promised, what changed, who paid and when will you need another? Driver — Which jobs do you refuse, what earns a return trip, how long do you wait, who supplies labour and what happens without data? Stand — How is work allocated and how could overflow be shared fairly? Household — What vehicle did you ask for, who carried it upstairs and what proof felt sufficient? Ask each to describe the service in their own words. Avoid collecting phone numbers in the research log.

**Proposed pass criteria** — At least 24 of 30 eligible requests completed, 21 with a viable quote within ten minutes, three distinct shops reordering within 14 days and zero unresolved custody incidents. Also measure final price changes, median dispatch minutes, wrong-vehicle arrivals and driver earnings after empty return travel. Compare with existing calls. A small pilot informs the next test, it cannot establish regional demand.

**Revenue experiment** — Keep freight separate from platform income. After repeat use, test willingness to pay a disclosed per-completion fee versus a merchant monthly dispatch plan. At an illustrative ₹30 fee, six minutes at ₹150/hour costs ₹15. Allow ₹5 more for communication and support, leaving ₹10 before fixed expenses and taxes. ₹1,000 monthly fixed cost then needs 100 paid completions. Include time spent on failures in minutes per completion. If contribution is negative, improve the process before expanding. Fund recurring tools only from collected contribution or a separately approved budget.

