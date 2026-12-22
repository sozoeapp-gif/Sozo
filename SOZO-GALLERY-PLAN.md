# Sozo · Screen gallery and design system

**Draft for approval · Gallery first · No implementation yet**

The first deliverable after approval will be a single responsive HTML gallery for customer and driver screens. Its purpose is to compare layouts, states and flow decisions at realistic scale before wiring up the app. The gallery opens directly on the customer journey. No admin panel, role launcher, backend or live transactions in this phase.

[Product context](PRODUCT.md) · [Screen prompt book](SOZO-SCREEN-PROMPTS.md) · [Generated concepts](design/screens/README.md) · [Carpool reference](C:/Users/masud/Desktop/DreamCabs/Saqib/docs/carpool/mockups/carpool-mockup.html)

## 1 · What the reviewer sees

**Laptop.** A slim sticky toolbar reads “Sozo / Screen gallery”. Customer and Driver switch the journey. A searchable screen index, Phone size and Fit more controls sit alongside. Under the toolbar, sections run vertically in journey order. Each section is a horizontal strip of aligned phone views with accessible arrow controls, trackpad scrolling and a visible hint of the next screen. Use a quiet neutral backdrop, thin device outlines, no oversized device hardware, and consistent top edges. Keep all gallery labels outside the phones.

**Example strip**

| C05 · Load details | C08 · Choose a carrier | C16 · Confirm booking | C19 · Track delivery |
|---|---|---|---|
| 6 boxes, 90 kg | Compare two suitable vehicles | Confirm the agreed ₹700 | Follow the same delivery |
| Unsure of weight | No match | Offer changed | Location stale |

Each column represents a rendered screen. The second line is a short caption. The final line names a selectable alternate state. Screen order illustrates a journey and may skip intermediate steps. A caption can link to another role, such as “Driver view · D31”. A small “Proposed” label identifies an unsettled rule. Use “Reviewed” only after explicit feedback.

**Phone.** A compact role switch and section picker sit above one selected screen at the device’s actual CSS width. Use Previous and Next, a count, and optional horizontal swiping outside scrollable form content. “Focus” removes gallery chrome and outer frame to inspect the full available viewport. A discreet exit control stays outside the app controls. Browser Back returns to the same section, frame, variant and scale. No permanent simulator inside a phone.

**Gallery behavior.** Jump by ID or title, select a state, deep-link to a screen, zoom out, restore phone size, and open a focused view. Keyboard arrows move within the active strip, Enter opens a view, Escape closes it. Show focus visibly. No app action submits, starts a booking or requests a permission. Keep the simulated controls inert and the gallery controls keyboard-accessible. Links between screens belong to captions. The working app comes later.

## 2 · Proposed coverage

The prompt book is the inventory. The new gallery is a curated view of it. Keep its existing IDs so a layout correction has a precise address.

**First review set — 20 distinct screens.** Use one shared entry pair in both journeys. Include seven supporting states using the same layouts. Every visible phone should be a complete design, with no filler panels.

| Strip | Frames in display order | What to compare |
|---|---|---|
| Entry · 2 | S01 Welcome → S02 Google sign-in | Artwork crop, legibility, primary action and terms. Use the night concept as default. Day is an art toggle. |
| Customer · 4 | C01 Home → C03 Confirm pickup → C05 Load details → C08 Carriers | Home hierarchy, map sheet, form density and vehicle comparison |
| Customer · 4 | C16 Confirm booking → C19 Tracking → C22 Payment → C27 Orders | Quote, handover state, amount and order history |
| Driver · 5 | D01 Setup → D04 Documents → D08 Pending → D09 Corrections → D10 Approved | Show how status changes without shifting the layout. Corrections lead back to review before approval. |
| Driver · 5 | D11 Work → D22 Find jobs → D24 Quote → D31 Pickup check → D38 Earnings | Availability, incoming load, quote, custody and payment reporting |

**Seven first-pass variants** — C01 active booking, C05 unknown weight, C08 no matches, C16 revised price, C19 stale location, D11 online and D38 no receipts. Show the default and selected variation using the same component. A state toggle must never change other screens unexpectedly.

**Coverage beyond the first review.** The customer/driver catalogue comprises 93 applicable IDs in the original inventory, counting shared screens once. Of these, S03 and S07 describe external Google handoffs. Represent them as explanatory flow notes. Full coverage therefore means 91 app screens and two handoff notes. Following review of the initial 20, expand the gallery by the groups below before moving to working-app behavior. The remaining shared screens include profile, settings, notifications and recovery. A driver’s document review outcome can appear without rendering an admin screen.

| Later gallery group | IDs not already in the first set |
|---|---|
| Shared sign-in, account and support | S03–S07, S10–S23 |
| Customer search and quotations | C02, C04, C06–07, C09–15 |
| Customer delivery, receipts and issues | C17–18, C20–21, C23–26, C28–32 |
| Driver enrollment, routes and publication | D02–03, D05–07, D12–21 |
| Driver responses, delivery and receipts | D23, D25–30, D32–37, D39–40 |

Defer P01–04, staff S08–09 and A01–36. The gallery index and review controls replace the need for separate demo-control screens here. Reserve loading, empty, retry, offline, blocked, expired and success treatments for the relevant layouts. No separate image generations are necessary.

## 3 · Sizing and visual rules

The earlier [design brief](DESIGN.md) and PNGs are historical references. These proposed measurements resolve conflicts for the gallery. All sizes below are CSS pixels at normal zoom. Never derive a control size by measuring the pixels of a generated screenshot.

| Element | Proposed standard |
|---|---|
| Type | System sans-serif with Segoe UI on Windows, platform equivalents on phones. Use 400 regular, 500 medium, 600 semibold, 700 bold. No remote font request. Check line wrapping on both platforms. |
| Wordmark and hierarchy | Sozo 26/30 bold with tight tracking. Page title 30/36 bold, sheet title 22/28 semibold, row heading 18/24 semibold. Allow long headings to wrap. |
| Reading and figures | Body and inputs 16/24, button 16/20 semibold, secondary 14/20, tab label 12/16 medium. Tabular figures for prices, distance, time and codes. Reserve 12 px text for short labels. |
| Rhythm | 4 px base. Gaps 4/8/12/16/20/24/32. Phone gutters 20, compact 16 below 360 px. Label-to-field 8, between controls 16, section breaks 24–32. |
| Controls | Primary action 54 high, fields 52, standard rows minimum 56, touch targets minimum 48 × 48. Increase height for wrapping or larger text. Icons 24, consistent 2 px stroke. |
| Corners | Fields and buttons 14, grouped surfaces 16, sheet top corners 24. Round shapes only for small controls and markers. Fine separators before shadows. |
| Surface depth | White base, soft grey grouped fields. Only floating map controls or sheets receive a restrained shadow with 8 px vertical offset, 24 px blur and 10% ink opacity. |
| Fixed actions | One main action per state. At root level action sits in content immediately above the tabs. In a focused flow, replace tabs with a footer containing the primary action. Add 12 px top and 16 px bottom breathing room and account for safe area once. |
| Frame and scale | Reference phone 390 × 844. Small 320 × 568, medium 360 × 800 and large 430 × 932 presets. Default desktop preview at 100%. Fit more scales the entire phone to 72% for comparison only. Physical phone mode reflows to available dimensions. |

### Colors and emphasis

| Purpose | Value | Use |
|---|---|---|
| App base and text | #FFFFFF / #101112 | White canvas, near-black headings, near-black primary action with white text. Reverse on dark welcome art. |
| Secondary text and fields | #50565B / #F2F3F4 | Supporting copy, quiet controls, no faint instructional text |
| Selection and progress | #006B5C / #D3F0E4 | Current tab, route, selected radio and success. Include a shape or label. |
| Truck and attention | #FFCA52 with #101112 | Vehicle accents and review warnings. Avoid yellow backgrounds on every price. |
| Error | #AF352B on white | A specific problem and recovery instruction beside the affected control |
| Boundaries | #D3DEDA decorative, #6B7377 essential | Field and radio boundaries must remain identifiable. Focus ring 3 px pine with 2 px separation. |
| Gallery | #EFF1F3 | Separate the review workspace from the white application. Avoid brand-colored gallery chrome. |

Calculated normal text contrast is 18.9:1 for ink on white, 6.7:1 for secondary text on the grey field, 6.45:1 for pine on white and 6.24:1 for error on white. Verify actual rendered states later, particularly any text over artwork.

## 4 · Bottom navigation and page structure

| Shell | Rule |
|---|---|
| Customer roots | Search, Orders, Account. Active examples C01, C27 and S14. |
| Driver roots | Work, Listings, Jobs, Earnings, Account. Active examples D11, D16, D28, D38 and S14. |
| Shared tab bar | Same 64 px content height plus bottom safe area, 1 px top divider, equal-width targets, 24 px icons, 4 px icon-to-label gap. Selected icon and label use pine and semibold emphasis. Inactive items stay dark grey. Use the same treatment for both roles. |
| Root header | 56 px plus top safe area. Sozo wordmark or short page name, optional contextual amount, one inbox action. |
| Focused task | Back control, task title, scrollable content and a single action area. No bottom tabs on sign-in, forms, verification, booking or payment. |
| Map | Full bleed within the phone. One consistent in-house map scene. Compact controls stay above the visible sheet. Sheet height follows content, with expanded view for longer text. At short heights preserve access to the action and scroll the body. |

A desktop gallery still previews phone layouts. The eventual laptop application can use split map and form panels. Implement that layout in the working-app phase. Keep the gallery toolbar, simulated phone header, app footer and browser safe area as separate concerns.

## 5 · Reusable components and artwork

**Single source of layout.** One set of CSS variables for spacing, color, type, radius, motion and elevation. One shared phone shell, title bar, navigation bar, action footer, input, selector, stepper, list row, status label, price breakdown, route summary, document row, progress timeline and map sheet. Compose those parts into screen templates. Let each frame adapt to its own width using container-based layout. Changing a token must update all relevant frames together.

**Artwork kit.** Start with inline SVG symbols for one rounded yellow cab-over mini truck, one pickup, one box group, one document folder, one pin family and a map. Use the same silhouette, wheel sizes, slightly oversized cab, simple faces where needed, two levels of shading, soft contact shadows and warm upper-left lighting. Prepare side, three-quarter and overhead views from a common vehicle model. Use one original icon set. No emoji mixed with UI icons.

**Illustration hierarchy.** Give the welcome art the largest uninterrupted area, with a dark text-safe zone. Use a landscape crop of an original illustration on home and setup. On a typical phone target about 22–26% of the viewport for the home illustration, shortening it first on small screens. Use small supporting assets on forms and carrier rows. Use no decorative art behind working text, maps or ledgers. Additional 3D renders are optional and should match the approved SVG silhouette, proportions and lighting. Preserve the generated PNGs unchanged as review references. Never render a full screenshot as the screen, trace its typography, or overlay hotspots on it.

**Map consistency.** Reuse one fictional Mill Lane → Lake Road street geometry. Round pickup, square destination, route following the roads, and the same vehicle across C03, C19 and D11. Change marker position and zoom with the scenario. No external map calls. A stale state displays the last confirmed time and removes the live position.

### Inconsistencies to correct during implementation

- C01 and D11 use the same active-tab treatment and inbox icon. The five driver tabs still fit at 320 px.
- Align C08 with C16. Use a covered mini truck when cover is required. Replace vague handling labels with “1 helper at each end”. Place prices in a single aligned column without repeated highlights.
- C05 uses an illustration as a category cue. The numeric quantity is authoritative. If the picture is meant to depict the load, match all six cartons.
- J017 uses 6 boxes, 90 kg, largest carton 60 × 40 × 35 cm. Imran drives DEMO 17. Vehicle ₹450 + loading ₹150 + unloading ₹100 = ₹700. Sender pays directly. The driver’s ₹1,450 confirmed excludes the outstanding ₹700.
- Keep pickup and delivery verification separate from Google sign-in. Do not expose a customer code on the driver’s screen. Keep document upload, correction and approval distinct.

## 6 · Implementation sequence after approval

1. **Gallery foundation.** Create one self-contained HTML file with embedded CSS, SVG, fictional fixture data and just enough JavaScript for gallery navigation. No build dependency for viewing. Serve the dedicated preview directory with Vite for Wi-Fi reload when developing. Keep source images and project notes outside that served directory.
2. **First comparison.** Render S01, S02, C01 and D11 in the gallery. Inspect the welcome crop, Google entry sheet, customer navigation, driver navigation, sheet behavior and shared typography at normal size before expanding.
3. **Complete the 20-frame review.** Add remaining customer and driver frames and the seven variants. Keep one registry with ID, role, section, template, state, caption, linked IDs and review status. A variant changes fixture values and presentation, without a real account or shared backend.
4. **Iterate.** Record issues by screen ID, state, viewport, expected result and observed result. Correct the shared component first when multiple screens are affected. Recheck the other role. Extend the remaining gallery groups after the first review.
5. **Working app later.** Translate approved components into functional booking and driver flows. Defer genuine authentication, document upload, real GPS, payments, cross-device data and full transitions. Reserve the earlier motion guidance for that stage, including reduced motion.

## 7 · Acceptance checks

- [ ] Customer and Driver strips can be found by name or ID. A deep link opens the correct frame and state. Gallery controls function with keyboard and touch. Placeholder app controls never submit.
- [ ] All 20 primary screens and seven variants render from shared components. No full-screen mockup image is used as UI. A first-time reviewer can identify the primary action in each phone.
- [ ] Check phone presets, 768 px tablet, 1024 px laptop and 1440 px desktop. At 320 px the five driver destinations remain usable. At 200% text zoom nothing essential is clipped. Horizontal scrolling belongs only to the gallery strip.
- [ ] Focus view respects actual device width, short landscape height and safe areas. Header, tabs, sticky action and last content row do not overlap. Verify on a physical phone and laptop over the same Wi-Fi once built.
- [ ] Typography, shared navigation, route, weight, price and verification state agree across roles. Confirm no duplicate safe-area padding, illegible labels or conflicting status colors.
- [ ] Preview works without provider credentials. Refresh restores gallery location and chosen variant. No real documents, charges, credential collection or device permission prompts.

**Approval requested** — approve the gallery-first structure, 20-screen starting set, seven variants and proposed design values. Approval starts gallery work only. Interactive app development is a separate follow-up.
