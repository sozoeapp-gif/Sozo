# Carriage · Visual reference library

[Open the original visual board](Carriage-board.svg) · [Read the design brief](../docs/prototype/DESIGN.md) · [Screen IDs](../docs/prototype/TECHNICAL-PLAN.md)

![Original route, carrier, upload and operations studies](Carriage-board.svg)

## How to use the collection

Each linked title opens the publisher’s reference. The middle column summarizes public material, including indexed captions and product descriptions. The last column gives **original Carriage recommendations**. Sizes, colors and timings are proposed, never measurements attributed to screenshots. Static references do not establish animation timing. A star marks the first five to review.

The board is an original static study. Third-party artwork stays at source. No explicit permission to redistribute the selected app screenshots was established. Browser automation failed on Windows, so signed-in flows and full galleries were not inspected. Public search included Pinterest, Land-book and Awwwards. Results there were too generic to justify inclusion. The three browser tabs requested for direct viewing were Uber Driver, KUTUMA and Mobbin Home.

## Entry, search and booking

| Source | What to study | Carriage translation |
|---|---|---|
| [KUTUMA · Behance](https://www.behance.net/gallery/235902341/KUTUMA-On-Demand-Logistics-Delivery) ★ | Onboarding, verification, delivery jobs and status updates across roles. A useful end-to-end reference. | S01–05, D22–34. One 30 px heading, 20 px gutters, one dark primary action. Keep registration steps short. Slide to the next step, preserve entered data. |
| [Uber number entry · Mobbin](https://mobbin.com/explore/screens/4524b67a-5ba5-4eb9-8663-f149d56f496f) and [phone verification · GOV.UK](https://design-system.service.gov.uk/patterns/confirm-a-phone-number/) | Filled number, verification step and recovery when the number is wrong. | S02–04. Persistent label above a 52 px field. Use one pasteable code input, visible Change number and a neutral resend timer. Keep Continue above the keyboard. |
| [Uber home · Mobbin](https://mobbin.com/explore/screens/93e9257c-dbcc-4867-8751-c685d4560eed) ★ | Search, service shortcuts and tab navigation. Good hierarchy for a first action. | C01. Give “Where are you sending goods?” the widest surface. Show current delivery first when present. Two recent routes below, no banner carousel. Open search with a 220 ms sheet. |
| [Uber India illustrated journey](https://www.uber.com/in/en/ride/how-it-works/) ★ | Destination, pickup, arriving vehicle, identity verification and rating in sequence. | C02–04, C16–21. Connect round pickup and square drop markers with a 2 px rule. Use a pale map and 24 px top sheet corners. Keep the driver, plate and latest timestamp visible when collapsed. |
| [Truck booking · Arunvignesh, Dribbble](https://dribbble.com/shots/5878148-Truck-Booking-App-UI) and [Porter truck selection](https://porter.in/trucks) | Truck booking variants and goods-specific vehicle types. | C05–10. Compare load fit, covered body, arrival and price in aligned rows. Use 16 px padding, a green keyline plus radio check for selection and a text reason for unavailable vehicles. See study 02. |
| [Uber Activity · Mobbin](https://mobbin.com/explore/screens/e93a2415-cec1-4cf2-a139-1db7911e1cb1) | Upcoming trips and past entries with map previews. | C27–31. Active first, history by date, compact route glyphs, 16 px route title, 14 px status, price aligned to end. Preserve list position after opening details. |
| [Confirmation pages · GOV.UK](https://design-system.service.gov.uk/patterns/confirmation-pages/) | Clear completion, reference and next steps. | C12, C16–17, C25. Distinguish “Request sent” from “Booking confirmed”. Show booking ID and a single Track delivery button. Replace the summary in place, no celebratory overlay. |

## Driver, payments and administration

| Source | What to study | Carriage translation |
|---|---|---|
| [Uber Driver product gallery](https://www.uber.com/us/en/drive/driver-app/) ★ | Availability on map, earnings summaries, inbox with support, profile and settings. Best single reference for switching between work and account tasks. | D11, D38–39, S12–19. Persistent text status with a 52 px Go online button. Pair a 30 px total with a period selector. Use grouped white rows and subtle dividers for inbox and settings. Fade status updates in place. |
| [GoPool · OpusLab Works, Dribbble](https://dribbble.com/shots/18893596-Ride-Sharing-Carpool-Booking-App-UI-Kit-GoPool) | A driver offers a route and specifies vehicle and preferences. Customers find offers and request a place. | D12–21. Group route, time, vehicle and terms into a short sequence. Keep a compact route summary pinned. Use Edit links on the final review and a full-width Publish listing button. |
| [File upload · GOV.UK](https://design-system.service.gov.uk/components/file-upload/) | Explicit labels, file requirements and specific field errors. | D04–09, A07–11. Allow a sample, camera or file. Show filename, expiry and text status in the same row. Keep other approvals intact. Use red on the actual correction and a labeled Replace file button. See study 03. |
| [Mobile Payment Element · Stripe](https://docs.stripe.com/payments/mobile/embedded) | Selection layouts and inline payment methods. Visual reference only, no gateway decision. | C22–25, D36–37. Amount first, method rows with radio controls, fee breakdown and a sticky amount-bearing action. Expand one method in 180 ms. Unverified remains pending. |
| [VectorTrack · Codes Clue, Dribbble](https://dribbble.com/shots/27640580-VectorTrack-Logistics-Dashboard-for-Real-Time-Fleet-Management) | Dark operations dashboard pairing shipment routes with statuses and timelines. Useful for density and simultaneous selection. | A17–22. Default light workspace, optional ink inset as study 04. Use 52 px rows, tabular figures, 14 px headers and highlighted selection. Open the synchronized map and event log beside the table. |
| [Uber Driver trip sequence](https://www.uber.com/gb/en/drive/basics/how-to-take-trips/) | Request, pickup, route guidance and completion. | D26–35. Keep one next action above the safe area. Present goods and handling before acceptance. Use a review sheet before irreversible handover and require server acknowledgement later. |

## Components, system feedback and motion

| Source | What to study | Carriage translation |
|---|---|---|
| [Apple sheets](https://developer.apple.com/design/human-interface-guidelines/sheets) ★ | Resting heights, focused tasks and one sheet at a time. | C03, C09, C19. Compact summary and expanded detail with a labeled alternative to drag. Use a 240 ms ease-out entrance. Avoid stacking dialogs over sheets. |
| [Apple tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars) and [sidebars](https://developer.apple.com/design/human-interface-guidelines/sidebars) | Persistent destinations and navigation adapted to width. | Customer and driver tabs retain text labels. Desktop uses a 232 px rail and phone admin a drawer. Mark selection with weight and a tinted surface. Close menus with Escape and restore focus. |
| [Apple motion](https://developer.apple.com/design/human-interface-guidelines/motion) | Motion as feedback and continuity. | Preserve spatial direction with a 200 ms transition. Recenter only on request. Respect reduced motion by using instant layout changes and short opacity fades. |
| [Carbon loading](https://www.carbondesignsystem.com/building-blocks/core/patterns/loading) and [empty states](https://www.carbondesignsystem.com/building-blocks/core/patterns/empty-states) | Structural placeholders, loading indicators and state-specific guidance. | Mirror actual row geometry. After an empty search offer Clear filters or Post a load. On failure show Retry in place. Preserve the last known trip with its timestamp during reconnection. No looping shimmer. |

## Component lookup

| Reusable pattern | Open first |
|---|---|
| Phone field, upload, error and confirmation | GOV.UK examples above |
| Search field, timeline, driver identity, vehicle radio row | Uber India, Mobbin Home, Porter |
| Route form, listing review, job details | GoPool and KUTUMA |
| Availability control, earnings, inbox and settings | Uber Driver |
| Payment method, pending and receipt | Stripe and GOV.UK confirmation pages |
| Table selection, detail panel and route map | VectorTrack |
| Sheet, modal, drawer, menu, tabs and transition | Apple component references |
| Skeleton, offline, no matches and retry | Carbon patterns |
