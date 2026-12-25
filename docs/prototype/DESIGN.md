# Carriage · Visual direction 01

[View the original moodboard](../../design/Carriage-board.svg) · [Source library by screen and component](../../design/REFERENCES.md) · [Technical screen map](TECHNICAL-PLAN.md)

## Direction

**Current gallery revision** · [Visual audit and palette](../../design/review/README.md) · [Interaction specification](APP-LOGIC.md)

**Make the next step easy to find.** Give the route a consistent visual language across customer, driver and admin. A round pickup, a square destination and a fine connecting line repeat in search, quotes, trip history and dispatch. Use white space, dark ink, clear prices, restrained shadows and saffron highlights. Keep the working name configurable.

Home opens on a route question or the active delivery. A map earns its space during pickup selection and tracking. Comparisons, uploads and payments use quiet lists with aligned labels and amounts. Use native-feeling sheets and touch feedback. Keep product artwork, vehicle silhouettes, icons and maps original. Avoid decorative glass, gradients, oversized promotional headers and card stacks.

## Color and type

| Token | Value | Use |
|---|---|---|
| Canvas / surface | #F7F9F7 / #FFFFFF | Page and reading surfaces |
| Ink / muted | #111923 / #505966 | Main labels and explanatory text |
| Action / route | #111923 / #173553 | Primary action with white text, deep blue route |
| Selection / mist | #FFBF24 / #F3F4F6 | Saffron emphasis and quiet fields with dark text |
| Divider | #D3DEDA | Decorative separators only. Use a darker outline for essential controls. |
| Attention / error | #FFCA77 / #AF352B | Ink on amber for review, red on white for correction. Always include a label or symbol. |

Use system UI first with Segoe UI on Windows and the platform default on phones. Inter is an optional later substitution. Never bundle a proprietary platform font. Use 400 for body, 500 for metadata requiring emphasis and 600–700 for headings and actions. Align amounts, times, codes and weights with tabular numerals. Allow wrapping and text enlargement.

| Style | Size / line height in CSS px |
|---|---|
| Page title or total | 30/36 on phone, 36/42 on wide screens |
| Sheet heading | 22/28 |
| Row heading | 18/24 |
| Body, fields and actions | 16/24 |
| Metadata and table text | 14/20 |
| Short secondary labels | 12/16, never critical instructions |

## Layout and navigation

- Use 4, 8, 12, 16, 20, 24, 32 and 48 px spacing. Start with 20 px phone gutters, reduce to 16 below 360 px. Keep 8 px within a label group, 16 between rows, 24–32 between sections.
- Radius 12 px for fields, 16 for selected rows and buttons, 24 for top sheet corners. Reserve pills for short filters and status. Prefer whitespace and hairlines. Floating surfaces alone use a 0 8px 28px shadow with ink at 10% opacity.
- Buttons 52–56 px high, hit targets at least 48 px. Provide 3 px focus rings offset by 2 px. Account for keyboard, bottom navigation and safe areas. Never let sticky actions cover focused inputs.
- Customer tabs are Home, Orders and Account. Driver tabs are Work, Listings, Jobs, Earnings and Account. Use a white floating dock with an ink selection and saffron icon. Reserve the dock’s full height outside the scrolling area and clear the device safe area. Focused tasks use Back and a single primary action. Admin has separate navigation.
- From 768 px use a compact rail if content fits. At 1024 px and above place a 380–440 px task pane beside the map. Use a 232 px admin sidebar with a flexible table and optional detail panel when space permits. Use a centered 480 px form for sign-in. Cap reading widths before adding empty columns.
- Sheets open at a useful height with an explicit expand/collapse control. Never require dragging. On wide screens use a docked panel. Reserve modals for short consequential decisions. Use anchored menus for secondary actions. Back or Escape dismisses the top layer and restores focus.

## Motion

The phone prototype uses visible, short transitions. Review the 28 examples in [Assets](../../gallery/index.html#assets). Keep movement separate from booking state so actions remain available immediately.

| Interaction | Timing and behavior |
|---|---|
| Press and selection | 160 ms press, 220 ms color transition, 360 ms selection with stable layout |
| Menu or modal | Confirmation pages scale from 93% over 400 ms. |
| Sheet and drawer | 440 ms entrance, 280 ms dismissal. Restore focus immediately and make the departing panel inert. |
| Screen change | 420 ms forward and 400 ms on Back, up to 32 px. Do not animate a complete page on every data refresh. |
| Map | 300–400 ms ease-in-out for explicit recenter and route fit. Respect manual pan, inset the sheet, leave stale points stationary. |
| Data loading | Keep headings and navigation steady. Two light sweeps over the record area fade into the sample content in 1.5 seconds. Address suggestions use 700 ms and the carrier map uses 850 ms. |
| Reduced motion | No spatial motion, pulsing or shimmer. Use instant updates or opacity under 100 ms. |

## Component checklist

- [ ] App shell, role-specific tabs, admin sidebar, phone drawer, toolbar, breadcrumb, anchored menu
- [ ] Labeled phone field, single pasteable verification code, date/time, unit input, validation summary and field errors
- [ ] Search with recent locations, pickup/drop pair, route preview, pin, recenter, map/list switch and permission fallback
- [ ] Carrier selector, fit reason, filter sheet, quote comparison, price breakdown and sticky action
- [ ] Availability control, route editor, publish review, job request, handover verification and delivery timeline
- [ ] Upload picker, file preview, expiry, per-file review, rejection reason and resubmit
- [ ] Method selector, pending payment, receipt, earnings total and dispute detail
- [ ] Inbox, unread row, account group, settings toggle, help and sign-out confirmation
- [ ] Admin filters, responsive table, detail drawer, event history, confirmation and audit result
- [ ] Empty, loading, offline, stale, blocked, retry, success, disabled, pressed and keyboard focus states

## Brief for the first HTML review

Build one self-contained, responsive demonstration after approval. Derive application mode, tree and scenario controls from the existing numbered inventory. Keep review controls visually separate. Start with four linked journeys. Search and choose a carrier. Correct and approve a document. Publish a route and accept a booking. Track handover through payment. Use the same fixture records across roles, then cover remaining branches.

At 320, 390, 768, 1024 and 1440 px verify that the next step, amount and status remain clear. Test long addresses, unavailable vehicles, keyboard-only input, 200% zoom, reduced motion and loss of connection. Check normal text contrast of at least 4.5 to 1 and essential control contrast of at least 3 to 1. Treat all visual values as a proposal pending review.
