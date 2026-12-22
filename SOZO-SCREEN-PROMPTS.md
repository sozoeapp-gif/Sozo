# Sozo screen prompt book

**Review draft 01 · Carriage workspace · 135 screen IDs · Image generation paused**

Use this as the working visual specification for the responsive prototype. It consolidates the current technical inventory, DreamCabs and Carpool navigation, freight constraints, actual rider reference screenshots, Sozo concept images and the latest Google sign-in direction. It contains prompts only. The featured name, fixtures and controls are proposals where the product owner has not made a final decision.

[Review sequence](#review-sequence) · [Evidence](#evidence) · [Visual rules](#visual-rules) · [Flow map](#flow-map) · [Production checklist](#production-checklist)

| Jump to prompts | Count | Contents |
|---|---:|---|
| [Review tools](#review-tools) | 4 | Prototype-only inspection and replay |
| [Shared screens](#shared-screens) | 23 | Sign-in, accounts, notifications and support |
| [Customer](#customer) | 32 | Search, requests, assignment, tracking, payment and history |
| [Driver](#driver) | 40 | Approval, publishing, incoming work, transport and collection |
| [Admin](#admin) | 36 | Approvals, dispatch, payments, settings and cases |
| [Cross-screen states](#cross-screen-states) | 16 additional treatments | Overlays, recovery, permissions and responsive variants |

## Review sequence

**Next decision** — review the flow map and remaining choices below. No images are queued. If the direction is approved, begin with **C01 alone** to test whether the previously illustrated welcome experience translates into a usable booking interface.

| Classification | Count | What to do |
|---|---:|---|
| Saved | 2 | S01 and S02 already have concepts. Use them as anchors without regenerating. |
| Master | 20 | A distinct design question deserves review. Generate only when a visual answer is useful. |
| Reuse | 92 | Start from the ID named in the entry. Often a content or component swap is sufficient in HTML. |
| Code | 19 | Use the prompt as a rendering specification for the prototype. Skip image generation. |
| System | 2 | Hand off to the provider in production. Simulate a neutral transition in the prototype. |

### Candidate image queue

| Pass | IDs | Decision before proceeding |
|---|---|---|
| 1 · One image | C01 | Does the home screen make the two booking paths discoverable with little text? |
| 2 · Two comparisons | C08 and D11 | Can customers compare fit, arrival and price? Can a driver tell whether they are available? |
| 3 · Booking and tracking | C03, C05, C16, C19 | Does one set of components work for a map, cargo form, agreement and live trip? |
| 4 · Verification | D01, D04, A08 | Can a driver see what needs correction and can the reviewer identify the exact file? |
| 5 · Remaining customer and driver patterns | C22, C27, D15, D24, D31, D38 | Which remaining questions still need an image after reuse? |
| 6 · Operations | A01, A18, A20, A33 | Test density, table readability, permissions and synchronized map selection. |

Stop after each pass. Review a single frame at actual phone width or laptop width, record what changed and freeze the approved reference. Do not batch-generate all IDs. Build variants from reviewed components. Keep each confirmed decision in this book before starting another pass.

### Choices that affect the images

1. **Sign-in.** Google is the current working choice for customer and driver. The same control covers sign-up and returning users. Phone and SMS authentication are out of this draft. Preserve phone contact as a separate booking requirement if needed. Pickup and delivery codes are independent handover checks.
2. **Entry.** Keep the night welcome and existing Google screen as a two-step option. For a shorter path, replace Get started on S01 with the official Google button and legal links in HTML. Compare that version before paying for a new illustration.
3. **Registration.** Skip S05 when the Google profile is sufficient. Request location at C02 and notifications after an active booking or approval submission. Do not interrupt the first session with generic permission or success screens.
4. **Applications.** Separate customer and driver entry points. Demo role switching belongs only in P01. Staff sign-in remains isolated. Do not conflate Google account ownership with vehicle approval.
5. **Scope.** The prompt library covers the extended inventory. Start the connected pilot with immediate, single-load jobs and direct payment. Route publication, scheduled windows and comparing several offers are prototype branches pending confirmation. Online payments remain a later demonstration only.
6. **Open choices.** Confirm whether both booking paths ship together, which vehicle documents are mandatory, which contact verification applies, if every listing needs review and whether driver acceptance can ever create an instant booking. Until then use manual driver approval, publication by approved drivers, final customer confirmation and one vehicle per booking.

## Evidence

| Source | Applied decision |
|---|---|
| [Technical plan](SOZO-TECHNICAL-PLAN.md) and [pilot flow](SOZO-PILOT.md) | Preserve IDs and the three application boundaries. Separate the two handovers and payment states. Preserve pre-pickup replacement and after-pickup custody. |
| [Technical notes](TECH.md) and [capacity notes](COST-AND-CAPACITY.md) | Google sign-in, manual approvals, staff MFA, low-dependency location and direct payment. A timestamped event remains valid without live GPS. |
| [Initial Carriage notes](README.md) and [field log structure](research.example.csv) | Distinguish dimensions, weight, access, help at each end, quoted amount and approved changes. The fixture is illustrative and contains no collected data. |
| [DreamCabs welcome source](C:/Users/masud/Desktop/DreamCabs/myProject/customer-mobile/src/app/pages/welcome/welcome.page.html) and [login steps](C:/Users/masud/Desktop/DreamCabs/myProject/customer-mobile/src/app/auth/login/login.page.html) | Use a compact introduction and one main action. Keep contact and profile decisions separate. Discard the old phone-first flow. |
| [Carpool tree](C:/Users/masud/Desktop/DreamCabs/Saqib/docs/carpool/mockups/carpool-tree.html), [mockup strips](C:/Users/masud/Desktop/DreamCabs/Saqib/docs/carpool/mockups/carpool-mockup.html) and [decisions](C:/Users/masud/Desktop/DreamCabs/myProject/docs/carpool/DECISIONS.md) | Follow role branches, route publishing, review and guarded acceptance. Replace passenger and seat concepts with load fit and custody. |
| [Visual library](design/REFERENCES.md) and [early design brief](DESIGN.md) | Uber rider and driver references for map interaction, Porter for fit, GoPool for route publishing, KUTUMA for job states, Apple for sheets, Carbon for empty states and GOV.UK for file corrections. Use the current Sozo concepts for visual direction. |
| Splash, location, notifications, pressed state and login screenshots in the local `Reference Folder/` | Reference only for hierarchy and permission timing. Do not reproduce another app’s brand, illustrations or system dialogs. These iOS examples do not establish Android behavior. |
| [Google button requirements](https://developers.google.com/identity/branding-guidelines) and [Supabase Google sign-in](https://supabase.com/docs/guides/auth/social-login/auth-google) | Production uses the provider’s approved button and real account flow. No Google password entry or invented account chooser on a Sozo page. |

## Visual rules

**Visual anchors** — [Night welcome](design/Sozo-Welcome-Night.png) · [Day alternate](design/Sozo-Welcome-Day.png) · [Google login](design/Sozo-Google-Login.png). The earlier SVG board is exploratory. Ignore its visual styling when it conflicts with these images. No new images were generated for this book.

| Element | Direction |
|---|---|
| Art | Ink-blue water, layered pine silhouettes, a single saffron cargo truck, warm headlights and tactile paper grain. Day variant uses local architecture and chinar foliage. Keep scenery generous on entry, compact on home, absent from transactional forms. |
| Typography | System sans or Inter. Page title 30/36, sheet 22/28, row title 18/24, body 16/24, secondary 14/20 logical pixels. Mixed case, tabular numerals, generous leading and short sentences. |
| Surfaces | White sheets, near-black type and primary actions, mist #F2F3F4 fields, charcoal #50565B supporting text. Deep pine #006B5C for positive states, #AF352B for errors. Use amber with dark lettering. Labels accompany all color signals. |
| Geometry | 20 px phone margins, 16 on compact widths. 8 px label gaps, 16 px group spacing, 24–32 px section gaps. Inputs and actions 52–56 px high, 12–16 px corners. Sheet top radius 24–28 px. Use dividers before shadows. |
| Navigation | Customer Search / Orders / Account. Driver Work / Listings / Jobs / Earnings / Account. Inbox from header. Focused tasks use Back, a heading and one primary action. Admin keeps a sidebar and dense but readable rows. No tabs over a keyboard or handover task. |
| Maps | Thin low-contrast side streets, pale land, muted blue water, dark route, circular pickup and square drop. Use a small yellow carrier to indicate a fresh position. Keep route bounds above the sheet. Suppress stale GPS. Always offer textual directions or events. |
| Motion in implementation | Press 120 ms, page 200 ms ease-in-out, sheet 240 ms ease-out entering and 180 ms ease-in leaving. Recenter only on request. Reduced motion removes spatial transforms. A still image should depict one settled state. |

**How to prompt.** Copy the block under a screen ID. Attach its approved parent when indicated, using the Sozo references for design continuity. Each block includes a rendering instruction, composition and working copy. The line after it is a navigation test and should stay outside the image. Code and System entries are implementation briefs, not image requests. Show only text appropriate to the selected branch. Never draw route IDs or internal instructions inside the app.

**Shared fictional records.** Aarif Khan requests six cartons, 90 kg combined, largest 60 × 40 × 35 cm, covered mini truck, one helper at each end, Mill Lane · Blue gate to Lake Road. Driver Imran, vehicle DEMO 17, job J017. ₹450 vehicle + ₹150 loading + ₹100 unloading = ₹700. Alternate pickup truck ₹920. The in-transit example is at 10:42 and completion at 11:04. These are separate moments. Mask all contacts and codes. Sample data only.

## Flow map

| Journey | Screen sequence |
|---|---|
| New customer | S01 → S02 → S03 → S04 → S05 if needed → C01. A valid returning session opens the requested authorized screen. |
| New driver | S01 → S02 → S03 → S04 → D01–07 → D08. Existing approval opens D11. A correction goes to D09. |
| Driver approval loop | A07 → A08 → A09 → A10 → D09 → D05 → D06 → D09 → D08 → A07. Approval → D10 → D11. |
| Publish | D11 → D12–15 → D16–19 → D20 → C08. Admin can moderate through A12–14. |
| Select listing | C01 → C02–10 → C12 → C13 ↔ D26–27 → C16. Counteroffer goes to D24 then C15. |
| Post load | C11 ↔ C02–07 → C12 → C13 ↔ D22–25 → C14 → C15 → C16. No match returns to C08 or C11. |
| Assignment and pickup | C16 → C17 ↔ D29 → D30 ↔ C18 → D31. Only one assignment succeeds. Before collection allow cancellation or reassignment. |
| Custody and delivery | D31 → D32 ↔ C19 → D33 ↔ C20 → D34 and C21. Receiver uses separate instructions and code, without a fourth account. Exceptions → D35 and A22. |
| Payment | C22–24 ↔ D36–37 → C25–26 and D38–39. Conflict → C32, S23 and A25. Payment can remain open on a delivered job. |
| Administration | S08 → S09 → A01 → A02 or assigned queue. Access checks and change history apply on every privileged action. |

**Optional splash** — no new image needed. Use the Sozo wordmark centered on an ink canvas while restoring the session. Do not impose an artificial delay. Continue to S01 or the authorized destination.

## Review tools

[P01](#p01) · [P02](#p02) · [P03](#p03) · [P04](#p04)

### P01

**Role launcher** · Code

> Render this Sozo prototype reviewer state inside the existing desktop shell. Use native controls, concise labels and existing type and spacing. Show three equal launch rows for Customer, Driver and Admin. Pair each with its icon and a short last-viewed destination. Put Screen tree and Resume scenario underneath.

**Behavior** — Open selected role at S01 or S08. Never show this switcher inside the real app.

### P02

**Screen tree** · Code

> Render this Sozo prototype reviewer state inside the existing desktop shell. Use native controls, concise labels and existing type and spacing. Draw a collapsible nested outline with screen IDs, a search box, a selected node and a side pane showing prerequisites and exits. Include an unreadied branch with a lock label.

**Behavior** — Open sample or return to current flow. Preserve the tree scroll position.

### P03

**Scenario controls** · Code

> Render this Sozo prototype reviewer state inside the existing desktop shell. Use native controls, concise labels and existing type and spacing. Dock a compact testing drawer along the right. Show fixture name, role, active job, state switcher, Simulate expiry and Restore. Distinguish sample mode with a plain header.

**Behavior** — Changing the sample needs confirmation when a draft exists.

### P04

**Event history** · Code

> Render this Sozo prototype reviewer state inside the existing desktop shell. Use native controls, concise labels and existing type and spacing. Show a chronological ledger with time, actor, action and changed value. Put Reset scenario in a small separate danger area with a confirmation step.

**Behavior** — Cancel keeps all data. Reset restores only the selected demo.

## Shared screens

[S01](#s01) · [S02](#s02) · [S03](#s03) · [S04](#s04) · [S05](#s05) · [S06](#s06) · [S07](#s07) · [S08](#s08) · [S09](#s09) · [S10](#s10) · [S11](#s11) · [S12](#s12) · [S13](#s13) · [S14](#s14) · [S15](#s15) · [S16](#s16) · [S17](#s17) · [S18](#s18) · [S19](#s19) · [S20](#s20) · [S21](#s21) · [S22](#s22) · [S23](#s23)

### S01

**Welcome** · Saved

> Review the existing Sozo account phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Show only the app viewport, no bezel or annotations. Use the existing night road, moonlit lake and single yellow carrier as a full-bleed hero. Keep the Sozo wordmark top left, “Send a load” low on the dark terrain and one white Get started button.

**Behavior** — Get started → S02. For driver entry reuse composition with “Drive with Sozo”. Day is an alternate concept, not a second mandatory slide.

### S02

**Google sign-in** · Saved

> Review the existing Sozo account phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Show only the app viewport, no bezel or annotations. Use the saved Google login composition. Wrap the lower third in a white sheet under the night artwork. Show “Welcome to Sozo”, “Sign in or create an account.”, Continue with Google and small linked terms and privacy text.

**Behavior** — Back → S01. Continue → S03. Use the official provider control in production.

### S03

**Account selection** · System

> Provider handoff specification. Do not generate a branded form. Hand off to Google for selection or account creation. In the offline demo use a sheet headed “Choose a demo account” with fictional names and Cancel. Keep the provider’s credential form outside Sozo.

**Behavior** — Selection → S04. Cancel → S02 with the existing role preserved.

### S04

**Sign-in return** · Code

> Render this Sozo account state inside the existing responsive shell. Use native controls, concise labels and existing type and spacing. Keep the sign-in sheet in place, replace the action temporarily with a small spinner and “Signing in…”. Include a compact retry region only when sign-in fails.

**Behavior** — New or incomplete profile → S05. Returning customer → C01 or intended record. Driver → D01, D08, D09 or D11 according to approval. Restricted → S10.

### S05

**Confirm profile** · Reuse S02

> Adapt the reference into one Sozo account phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Shorten the illustration to the upper third. Head the sheet “What should we call you?” Show one editable Full name field prefilled “Aarif Khan”, a read-only Google email aarif@example.com and Continue. No required photo.

**Behavior** — Only if information is missing or needs confirmation. Continue → C01 or D01. Ask for booking contact later.

### S06

**Account help** · Reuse S02

> Adapt the reference into one Sozo account phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Keep the white sign-in sheet. Show “Trouble signing in?”, one line on checking the selected account, Try another account and a discreet Get help link.

**Behavior** — Retry → S03. Account recovery → S07. App support → S21.

### S07

**Provider recovery** · System

> Provider handoff specification. Do not generate a branded form. Use the external Google recovery flow. For demo only, show “Continue to Google for account recovery” with Open recovery and Back, without password, secret or code inputs.

**Behavior** — Return → S02. Do not create an app password.

### S08

**Admin sign-in** · Reuse A01

> Adapt the reference into one Sozo admin desktop view, 1440 × 960. Use a light canvas, restrained sidebar when authenticated, aligned table typography and one clear primary action. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Center a compact “Sozo Admin” access form on an off-white desktop canvas. Show Staff email, Password, show-password control and Sign in. No registration or consumer imagery.

**Behavior** — Assumes separate invited staff login. Valid first factor → S09. Denied → S10.

### S09

**Staff verification** · Code

> Render this Sozo admin state inside the existing desktop shell. Use native controls, concise labels and existing type and spacing. Keep the staff panel. Use “Verify your sign-in”, one pasteable authenticator code field, Verify and a recovery help link.

**Behavior** — Valid → A01. Failed → inline error. This is staff MFA only.

### S10

**Access restricted** · Code

> Render this Sozo account state inside the existing responsive shell. Use native controls, concise labels and existing type and spacing. Show a small lock, “Access restricted”, a short reason appropriate to the current role, Contact support and Switch account. Omit private account details.

**Behavior** — Help → S21. Switch → S02 or S08. Driver document fixes use D09.

### S11

**Session expired** · Code

> Render this Sozo account state inside the existing responsive shell. Use native controls, concise labels and existing type and spacing. Place a short dialog above a privacy-obscured workspace. Show “Sign in again”, a one-line explanation and a single Sign in action.

**Behavior** — Restore authorized route and safe draft after sign-in. Never resubmit automatically.

### S12

**Notifications** · Reuse C27

> Adapt the reference into one Sozo account phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Group flat rows under Today and Earlier. Lead with “Driver assigned” and “New quote”, a timestamp and an unread dot plus bold text. Add Mark all read in the header.

**Behavior** — Tap → S13. Driver variant shows review and job events.

### S13

**Notification detail** · Reuse S12

> Adapt the reference into one Sozo account phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Present one event with a timestamp, “Your driver is on the way”, booking J017 and View booking. Keep the message concise.

**Behavior** — Open the current authorized record. Unavailable record → inbox with explanation.

### S14

**Account** · Reuse S12

> Adapt the reference into one Sozo account phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show initials, Aarif Khan and a small signed-in identity. Group Edit profile, Notifications, Settings, Help and Sign out as clear rows. Add vehicle renewal only to driver view.

**Behavior** — Routes S15, S12, S16, S21, S20 and D40.

### S15

**Edit profile** · Reuse S05

> Adapt the reference into one Sozo account phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Use a plain profile form with editable display name, contact number and read-only Google identity. Show Save changes and Cancel. Indicate contact verification separately.

**Behavior** — Save → S14. Changing a number resets its contact check, never the Google login.

### S16

**Settings** · Reuse S14

> Adapt the reference into one Sozo account phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Use three grouped rows with simple leading icons and short summaries for Notifications, Location and privacy, and Security. Put Terms and Privacy Policy below.

**Behavior** — Open S17–19. Legal pages use a reading sheet with Back.

### S17

**Notification preferences** · Reuse S16

> Adapt the reference into one Sozo account phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show Booking updates and Payment updates as separate switches with clear on/off labels. Show device permission status and Enable notifications only when needed.

**Behavior** — Permission follows a user action. A denial leaves the in-app inbox usable.

### S18

**Location and privacy** · Reuse S16

> Adapt the reference into one Sozo account phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show “Location access”, current permission and a short paragraph about pickup assistance. Include Manage access, manual entry guidance and Request account deletion in a separate section.

**Behavior** — Open device settings when available. Deletion requires its own confirmation. Driver variant shows sharing status.

### S19

**Security and sessions** · Reuse S16

> Adapt the reference into one Sozo account phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Lead with “Signed in with Google”. List Current device and other fictional sessions by device and last use, with a revoke action. No password editor.

**Behavior** — Confirm revocation. Current-session sign-out → S20.

### S20

**Sign out** · Code

> Render this Sozo account state inside the existing responsive shell. Use native controls, concise labels and existing type and spacing. Use a compact confirmation sheet entitled “Sign out?” with Sign out and Cancel. Show a short active-trip warning only when relevant.

**Behavior** — Confirm → S02 or S08. Clear private cached views. Active jobs remain assigned.

### S21

**Help** · Reuse S14

> Adapt the reference into one Sozo account phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Surface an active booking link first. Below it show Help with a booking, Payments, Account access and Contact support. Give urgent issues a visible call option.

**Behavior** — Choose record and topic → S22. Allow account help before login.

### S22

**Report issue** · Reuse S15

> Adapt the reference into one Sozo account phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show booking reference, category selector, concise description box, optional attachment and Submit issue. Use an example about a damaged carton.

**Behavior** — Validate description and attachment. Submit once → S23.

### S23

**Issue status** · Reuse C19

> Adapt the reference into one Sozo account phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show Case H04, “Under review”, related booking J017, a short vertical update history and Add information.

**Behavior** — Open related record or return to Help. Resolved version shows the outcome.

## Customer

[C01](#c01) · [C02](#c02) · [C03](#c03) · [C04](#c04) · [C05](#c05) · [C06](#c06) · [C07](#c07) · [C08](#c08) · [C09](#c09) · [C10](#c10) · [C11](#c11) · [C12](#c12) · [C13](#c13) · [C14](#c14) · [C15](#c15) · [C16](#c16) · [C17](#c17) · [C18](#c18) · [C19](#c19) · [C20](#c20) · [C21](#c21) · [C22](#c22) · [C23](#c23) · [C24](#c24) · [C25](#c25) · [C26](#c26) · [C27](#c27) · [C28](#c28) · [C29](#c29) · [C30](#c30) · [C31](#c31) · [C32](#c32)

### C01

**Customer home** · Master

> Design one Sozo customer phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Show only the app viewport, no bezel or annotations. Design the first signed-in view. Top left Sozo, inbox at right. One compact panoramic strip of the yellow carrier passing wooden shops in morning light. Lead with “Where to?” and a large two-row Pickup and Drop-off control connected by a line. Below, a recent Mill Lane → Lake Road route and a quiet Post a load shortcut. Search tab active.

**Behavior** — Tap pickup → C02. Shortcut → C11. In active mode replace the art with the current job and Track delivery → C19.

### C02

**Pickup search** · Reuse C01

> Adapt the reference into one Sozo customer phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Expand pickup into a full-height search view with Back, focused “Search pickup”, clear control, Use current location, Choose on map and recent landmarks. Leave keyboard space.

**Behavior** — Selection → C03. Denied location keeps typing available.

### C03

**Confirm pickup** · Master

> Design one Sozo customer phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Show only the app viewport, no bezel or annotations. Use a pale street map with water and narrow blocks, a fixed center pin, clear back and recenter controls. Let a white bottom sheet reveal “Confirm pickup”, Mill Lane, editable landmark “Blue gate”, and Use this pickup. Keep the pin above the sheet.

**Behavior** — Pan changes the proposed point. Explicit confirmation → C04. Support manual address and permission denial.

### C04

**Destination and receiver** · Reuse C03

> Adapt the reference into one Sozo customer phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Use a compact route summary above Drop-off, Landmark, Receiver name and Contact number. Show Lake Road and a masked number, plus “I’ll receive it” and Continue.

**Behavior** — Check distinct stops and recipient contact. Collect sender contact separately when required. Continue → C05.

### C05

**Load details** · Master

> Design one Sozo customer phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Show only the app viewport, no bezel or annotations. Design a calm form headed “What are you moving?” Use one small original line drawing of stacked cartons. Show “Boxes”, quantity 6 with stepper, total weight 90 kg, and grouped largest-box fields 60 × 40 × 35 cm. Include “I’m not sure” and Continue.

**Behavior** — Unknown size flags review. Positive values → C06. Preserve units and input.

### C06

**Vehicle and help** · Reuse C05

> Adapt the reference into one Sozo customer phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show “What do you need?” with Help me choose, Cargo auto and Mini truck. Add Covered body and two clearly separate selectors for loading and unloading help. Show an optional access note for stairs or narrow roads.

**Behavior** — Flag incompatible vehicles with a reason. Continue → C07.

### C07

**Pickup time** · Code

> Render this Sozo customer state inside the existing responsive shell. Use native controls, concise labels and existing type and spacing. Open a compact sheet with Now and Later, a date strip and time picker for Later, local time summary and Find carriers. Show past times disabled.

**Behavior** — Search → C08. Open request route returns to C11. Show timezone near the selected time.

### C08

**Carrier results** · Master

> Design one Sozo customer phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Show only the app viewport, no bezel or annotations. Show Mill Lane → Lake Road and 6 boxes · 90 kg above a List / Map toggle and Filters. Compare two clean rows with original side-view truck icons, fit, arrival, handling and aligned prices. Mini truck ₹700 · 8 min selected, Pickup ₹920 · 18 min below. Include View details and a quieter Post a load link.

**Behavior** — Details → C10. Filter → C09. No match → C11. Map view synchronizes the selected row and marker.

### C09

**Search filters** · Code

> Render this Sozo customer state inside the existing responsive shell. Use native controls, concise labels and existing type and spacing. Layer a short sheet over C08. Arrange vehicle class, covered body, helper availability and departure time with text-labeled selections. Put Clear and Show results at the bottom.

**Behavior** — Apply → C08 with retained query. Dismiss restores prior filters.

### C10

**Listing detail** · Reuse C08

> Adapt the reference into one Sozo customer phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Expand one carrier into a clean detail page. Show a miniature route, driver first name, verified status, vehicle body, payload, pickup window, included help and quoted total. Emphasize Request booking.

**Behavior** — Request → C12. Hide exact driver contact and plate until assignment. Closed listing → C08.

### C11

**Post a load** · Reuse C05

> Adapt the reference into one Sozo customer phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show one editable load summary with route, cargo, handling and pickup time. Mark any missing section with Add details. Make “Get quotes from drivers” the clear purpose and Review request the action.

**Behavior** — Missing sections open C02–07 and return. Complete → C12. This path has no chosen driver.

### C12

**Review request** · Reuse C16

> Adapt the reference into one Sozo customer phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Present editable stops, load, helper and time rows. Label the source “Selected carrier” or “Open request”. Show “No payment yet”. Button Send request for listing or Request quotes for open load.

**Behavior** — Submit once → C13. No booking confirmation before both sides agree.

### C13

**Waiting for response** · Reuse C19

> Adapt the reference into one Sozo customer phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show “Waiting for offers” above a small box illustration, elapsed time, route summary and Cancel request. For a direct listing use “Waiting for the driver”. Avoid a fake live vehicle marker.

**Behavior** — Open offers → C14. Direct acceptance → C16. Counter → C15. Timeout → revise or retry.

### C14

**Compare quotes** · Reuse C08

> Adapt the reference into one Sozo customer phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Align two driver offers by price, arrival, helper coverage and expiry. Make the agreed scope visible above them. Use Aarif’s load and Imran’s ₹700 offer. Place View offer on the selected row.

**Behavior** — Select → C15. Expired offers stay readable with acceptance disabled.

### C15

**Quote detail** · Reuse C16

> Adapt the reference into one Sozo customer phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show “Imran’s offer”, arrival in 8 minutes, verified mini truck, vehicle ₹450, loading ₹150 and unloading ₹100. Put the ₹700 total above Review booking. Include expiry and Decline.

**Behavior** — Proceed → C16. Decline → C14. Revision requires renewed review.

### C16

**Final confirmation** · Master

> Design one Sozo customer phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Show only the app viewport, no bezel or annotations. Create a precise booking summary with “Confirm booking”, a two-stop timeline, 6 boxes · 90 kg, driver and vehicle, loading and unloading terms, payer and cancellation details. Align ₹450, ₹150, ₹100 in one column. End with Total ₹700 and Confirm booking.

**Behavior** — Acceptance locks current offer and availability → C17. Changed terms require review. Conflict → C14 or C08.

### C17

**Driver assigned** · Reuse C19

> Adapt the reference into one Sozo customer phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show “Driver assigned” and 8 min to pickup over a route map. In the sheet place Imran, mini truck, fictional plate DEMO 17, Call, Help and pickup instructions. Keep Cancel secondary.

**Behavior** — Arrival → C18. Reassignment replaces identity and invalidates prior codes.

### C18

**Pickup handover** · Reuse C17

> Adapt the reference into one Sozo customer phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Expand the handover sheet. Show “Check the vehicle”, plate and driver, then a covered Pickup code with Reveal code. State “Share only when handing over your load.” Include Report mismatch.

**Behavior** — Verified by D31 → C19. Hide the code after use. Keep it out of notifications.

### C19

**Active tracking** · Master

> Design one Sozo customer phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Show only the app viewport, no bezel or annotations. Make a pale full-height map with distinct pickup circle and drop square, a dark teal route and a yellow mini truck. Sheet reads “On the way”, 12 min remaining, Updated 10:42, Imran and Help. Show three timeline steps, with pickup checked and delivery pending.

**Behavior** — Expand for events. At destination → C20. Stale view replaces ETA with the last confirmed time. Keep manual pan stable.

### C20

**Delivery instructions** · Reuse C18

> Adapt the reference into one Sozo customer phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show “Ready for delivery”, receiver initials at Lake Road, a masked Delivery code and Show instructions. Explain that the receiver inspects goods before giving this separate code to the driver.

**Behavior** — Receiver needs no login. Verified at D33 → C21. Problems → S22.

### C21

**Delivery complete** · Reuse C19

> Adapt the reference into one Sozo customer phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Replace the map with a small illustration of a closed carton at the door. Show “Delivered”, 11:04, J017, balance ₹700 and Choose payment. Keep Report a problem visible.

**Behavior** — Unpaid → C22. Confirmed → C25. Delivery success never implies payment.

### C22

**Choose payment** · Master

> Design one Sozo customer phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Show only the app viewport, no bezel or annotations. Show “Pay ₹700”, a small J017 summary, two large selectable rows Cash and UPI with distinct radio states, and “Pay the driver directly”. Use Continue. Keep an optional online checkout separate from these direct methods.

**Behavior** — Selected method → C23. Pilot defaults to direct payment only.

### C23

**Confirm payment** · Reuse C22

> Adapt the reference into one Sozo customer phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show “Confirm payment”, payee Imran, method Cash and ₹700. Ask “Have you paid the driver?” with I’ve paid and Change method. Do not imply a debit.

**Behavior** — Report → C24. Online variant hands off to provider and awaits server verification.

### C24

**Payment status** · Code

> Render this Sozo customer state inside the existing responsive shell. Use native controls, concise labels and existing type and spacing. Show a calm clock symbol, “Waiting for driver confirmation”, ₹700 and Check status. Give the settled view a labeled check and the failed view a clear reason and safe retry.

**Behavior** — Confirmed → C25. Conflict → C32. Refresh existing attempt before retry.

### C25

**Receipt** · Reuse C16

> Adapt the reference into one Sozo customer phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Use a simple receipt with J017, Mill Lane → Lake Road, delivery time, three itemized amounts, Total ₹700, Cash and Confirmed. Provide View booking and Rate delivery.

**Behavior** — Rate → C26. Describe this as a booking receipt. Avoid invented tax details.

### C26

**Rate delivery** · Code

> Render this Sozo customer state inside the existing responsive shell. Use native controls, concise labels and existing type and spacing. Open a short feedback sheet with Imran’s name, five labeled star controls, optional tags for handling and timing, a comment and Submit. Offer Skip and Report issue.

**Behavior** — Submit or skip → C27. Report → S22. Keep rating private.

### C27

**Orders** · Master

> Design one Sozo customer phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Show only the app viewport, no bezel or annotations. Use Orders as heading and selected bottom tab. Place Active, Upcoming and Past in a compact segmented control. Each flat row contains route, date, status and price with a tiny route glyph. Emphasize J017 only once.

**Behavior** — Tap → C28. Keep active segment and scroll on return. Empty list offers Find a carrier.

### C28

**Order detail** · Reuse C16

> Adapt the reference into one Sozo customer phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show status, route, driver, handling, approved price and payment as separate rows. Use a single stage-specific action such as Track delivery. Put receipt, help, edit, cancel or repeat under More according to eligibility.

**Behavior** — Open C19, C25, C29–32 or S22. Hide actions that no longer apply.

### C29

**Edit request** · Reuse C11

> Adapt the reference into one Sozo customer phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show only mutable sections with the changed pickup time highlighted. Explain “Existing offers will need a fresh review.” Use Save changes and Discard.

**Behavior** — Save → C13 after revision. If already accepted, refresh C28.

### C30

**Cancel request** · Code

> Render this Sozo customer state inside the existing responsive shell. Use native controls, concise labels and existing type and spacing. Show a bottom sheet with job reference, selectable reason, known consequences, Keep booking and a separate destructive Confirm cancellation button.

**Behavior** — Only before handover. After pickup route to support. Return to C28 with explicit outcome.

### C31

**Repeat booking** · Reuse C11

> Adapt the reference into one Sozo customer phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Prefill route and goods from J017. Ask to recheck receiver, time and help. Label previous price as historical. Use Check availability.

**Behavior** — Continue → C07 then C08. Never reuse old codes or prior acceptance.

### C32

**Payment issue** · Reuse S22

> Adapt the reference into one Sozo customer phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show “Payment doesn’t match”, reported and expected amounts on separate lines, J017, method, issue reason and Send for review. Warn against paying twice while pending.

**Behavior** — Submit → S23 and A25. Preserve original payment history.

## Driver

[D01](#d01) · [D02](#d02) · [D03](#d03) · [D04](#d04) · [D05](#d05) · [D06](#d06) · [D07](#d07) · [D08](#d08) · [D09](#d09) · [D10](#d10) · [D11](#d11) · [D12](#d12) · [D13](#d13) · [D14](#d14) · [D15](#d15) · [D16](#d16) · [D17](#d17) · [D18](#d18) · [D19](#d19) · [D20](#d20) · [D21](#d21) · [D22](#d22) · [D23](#d23) · [D24](#d24) · [D25](#d25) · [D26](#d26) · [D27](#d27) · [D28](#d28) · [D29](#d29) · [D30](#d30) · [D31](#d31) · [D32](#d32) · [D33](#d33) · [D34](#d34) · [D35](#d35) · [D36](#d36) · [D37](#d37) · [D38](#d38) · [D39](#d39) · [D40](#d40)

### D01

**Driver registration** · Master

> Design one Sozo driver phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Show only the app viewport, no bezel or annotations. Show “Set up your driver account” under a compact illustration of the yellow truck at a depot. Use four plain progress rows for Personal details, Vehicle, Documents and Review, each with a readable state. Button Continue setup.

**Behavior** — Resume the first incomplete section. Already submitted → D08. Never imply the driver can take work yet.

### D02

**Driver details** · Reuse S05

> Adapt the reference into one Sozo driver phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show Google name and email, editable legal name, contact number and optional photo control. Keep driver identity verification distinct from Google sign-in. Action Save and continue.

**Behavior** — Require complete contact details → D03. Preserve draft when leaving.

### D03

**Vehicle details** · Reuse C05

> Adapt the reference into one Sozo driver phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Lead with an original side view of a covered mini truck. Provide vehicle class, registration, usable bed length, width, height, payload in kg, body type and Add vehicle photo. Put Continue after the form.

**Behavior** — Invalid units or missing required fields block D04. Use fictional registration DEMO 17.

### D04

**Document checklist** · Master

> Design one Sozo driver phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Show only the app viewport, no bezel or annotations. Show “Your documents”, a progress indicator and four clearly separated rows for Driving licence, Vehicle registration, Insurance and Vehicle photo. Show one Uploaded, one Needs attention, two Missing. Use labels and icons, with Continue when complete.

**Behavior** — Tap a row → D05. All required files present → D07. Uploaded is distinct from approved.

### D05

**Add document** · Reuse D04

> Adapt the reference into one Sozo driver phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Open a sheet titled “Vehicle registration”. Illustrate four clear corners on a blank sample. Show accepted types, configured size limit, expiry when applicable, Take photo and Choose file. Include Use sample only in demo.

**Behavior** — Native picker → D06. Cancel returns to checklist. Unsupported type or unreadable file explains how to retry.

### D06

**Preview document** · Reuse D05

> Adapt the reference into one Sozo driver phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Place a large fictional document marked SAMPLE in a neutral preview. Show file name, expiry and a short question about readability. Primary Use this file, secondary Replace.

**Behavior** — Save → D04 or D09. Failed upload preserves selection and retry. Never use real identifiers.

### D07

**Review application** · Reuse C16

> Adapt the reference into one Sozo driver phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show personal details, vehicle and required documents as compact completed sections with Edit links. End with Submit for review and one sentence about manual approval.

**Behavior** — Submit once → D08 and A07. No approval by submission alone.

### D08

**Pending approval** · Reuse D01

> Adapt the reference into one Sozo driver phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Use a small folder illustration and headline “Application in review”. Show Submitted and Under review in a simple timeline, submission date, View application and Help.

**Behavior** — Decision notification → D09 or D10. Keep new work unavailable.

### D09

**Corrections** · Reuse D04

> Adapt the reference into one Sozo driver phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Highlight only Vehicle registration with “Plate number is blurred”. Show other accepted documents unchanged. Use Replace file and Resubmit when the new revision is ready.

**Behavior** — D05 → D06 → D09 → D08. Require a fresh reviewer decision.

### D10

**Application decision** · Reuse D08

> Adapt the reference into one Sozo driver phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show “You’re approved” and a single Open Work action with vehicle summary. For the rejected variant replace the heading with “Application declined”, show reason, support and any allowed next step.

**Behavior** — Approved → D11 offline. Rejected remains blocked.

### D11

**Work dashboard** · Master

> Design one Sozo driver phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Show only the app viewport, no bezel or annotations. Build a driver-first map view with compact earnings summary and inbox at top. Anchor a generous white sheet with “You’re offline”, selected mini truck, route status and one black Go online button. Keep Work tab active. Include a modest Find jobs link.

**Behavior** — Approved and eligible → online with D22 or D26. Failed fetch has its own retry state. Offline never erases active trips.

### D12

**Routes** · Reuse C27

> Adapt the reference into one Sozo driver phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show “My routes” with compact route diagrams, departure windows and active listing counts. Highlight Mill Lane → Lake Road. Put Add route above the list.

**Behavior** — Create or edit → D13. Preview → D14. Availability → D15.

### D13

**Route editor** · Reuse C03

> Adapt the reference into one Sozo driver phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Use two searchable stops with a swap control, direction summary, date and departure fields and a small map preview. Keep “Preview route” as the action.

**Behavior** — Check distinct stops and valid times → D14. No multi-stop editor in the first pass.

### D14

**Route preview** · Reuse C03

> Adapt the reference into one Sozo driver phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show both endpoints above the sheet, selected direction, departure, vehicle and available window. Use Save route and Edit. Label illustrative distance as estimated if shown.

**Behavior** — Save → D12. Publish shortcut → D17. Unsupported route keeps manual inputs.

### D15

**Availability** · Master

> Design one Sozo driver phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Show only the app viewport, no bezel or annotations. Design a compact weekly calendar with labeled dates, a selected day and plain time blocks for Available and Booked. Show one overlap with “Conflicts with J017”. Offer Edit window and Save availability.

**Behavior** — Block overlapping reservations. Changing availability preserves confirmed work.

### D16

**Listings** · Reuse C27

> Adapt the reference into one Sozo driver phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Select Listings in the bottom bar. Show Published, Drafts and Closed. Each row has route, vehicle, departure, rate and request count. Prominent Create listing.

**Behavior** — Create → D17. Tap → D20. Paused items visibly unavailable.

### D17

**Choose route and vehicle** · Reuse D12

> Adapt the reference into one Sozo driver phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show saved routes as radio rows with Add route. Below, show one eligible vehicle and an unavailable vehicle with a reason. Button Continue.

**Behavior** — Missing route → D13. Missing approval → D40. Valid selection → D18.

### D18

**Listing terms** · Reuse C05

> Adapt the reference into one Sozo driver phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show selected route above departure time, available payload, covered body, loading help and quoted rate in rupees. Use compact labels, units and a running total. Button Preview listing.

**Behavior** — Reject excess payload or schedule conflict. Continue → D19.

### D19

**Publish review** · Reuse C10

> Adapt the reference into one Sozo driver phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Mirror the customer’s listing preview with limited public details, time window, load limits, vehicle and full price. Place Edit above Publish listing.

**Behavior** — Publish → D20 and C08 when eligible. Save draft if interrupted.

### D20

**Listing and requests** · Reuse C28

> Adapt the reference into one Sozo driver phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show Published status, route and terms followed by an Incoming requests section. Feature one pending request for 6 boxes and a timestamp. Put Manage in the header.

**Behavior** — Request → D26. Manage → D21. Closed version preserves history.

### D21

**Listing controls** · Code

> Render this Sozo driver state inside the existing responsive shell. Use native controls, concise labels and existing type and spacing. Show a short menu with Edit details, Pause listing or Resume listing, and Close listing. Explain how existing bookings are affected before close.

**Behavior** — Edit → D18. Confirm selected action → D20. No change to agreed trips.

### D22

**Find jobs** · Reuse C08

> Adapt the reference into one Sozo driver phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Use a route filter and a clean vertical list of open loads. Include approximate route, pickup time, 6 boxes, 90 kg and one helper at each end. Keep contacts hidden. Action View load.

**Behavior** — Open D23. Empty jobs and connection error have separate layouts.

### D23

**Load detail** · Reuse C10

> Adapt the reference into one Sozo driver phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show approximate endpoints on a restrained map, largest carton size, combined weight, access, handling and payer. Highlight any mismatch. Primary Send quote and quieter Decline.

**Behavior** — Eligible → D24. Unknown fit → request clarification. No customer phone before assignment.

### D24

**Quote editor** · Master

> Design one Sozo driver phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Show only the app viewport, no bezel or annotations. Show “Your quote” and the route. Use editable amounts ₹450 vehicle, ₹150 loading and ₹100 unloading, arrival in 8 min, validity and waiting terms. Visually anchor Total ₹700 above Send quote.

**Behavior** — Send → D25 and C14. A revision creates a new version requiring acceptance.

### D25

**Offer status** · Reuse C13

> Adapt the reference into one Sozo driver phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show “Quote sent”, ₹700, remaining validity, pickup window and a small Withdraw action. Clearly state that confirmation is pending.

**Behavior** — Accepted → D29. Lost, expired or withdrawn → D22. No directions on a pending offer.

### D26

**Incoming request** · Reuse D23

> Adapt the reference into one Sozo driver phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Use a large request sheet above Work. Show listing, route, pickup time, load, access, helpers and expected ₹700. Put Review request and Decline within thumb reach.

**Behavior** — Review → D27. Expiry returns to D20 with a reason.

### D27

**Respond to request** · Code

> Render this Sozo driver state inside the existing responsive shell. Use native controls, concise labels and existing type and spacing. Show agreed total, readiness and a clear Accept terms button. Put Counteroffer and Decline below as separate actions. Explain “The customer confirms next.”

**Behavior** — Accept → C16 and D25. Counter → D24. Decline → reason and return D20.

### D28

**Jobs** · Reuse C27

> Adapt the reference into one Sozo driver phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show Assigned, Active and Past under Jobs. Use one prominent next stop per row, deadline and route. Keep J017 easy to resume with Open job.

**Behavior** — Open → D29 or current trip step. Preserve history filters.

### D29

**Assigned job** · Reuse C17

> Adapt the reference into one Sozo driver phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show “Pickup confirmed”, J017, agreed vehicle, exact pickup and sender contact now available. Include Navigate to pickup, Call and Report a delay.

**Behavior** — Navigate → D30. Replacement request → D35. No pickup confirmation code displayed.

### D30

**Arrive at pickup** · Reuse C19

> Adapt the reference into one Sozo driver phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Use a driver route map with a clear destination, Mill Lane · Blue gate, customer contact and one large I’ve arrived button. Keep external navigation accessible.

**Behavior** — Arrived → D31 and C18. Do not mark arrival based solely on GPS.

### D31

**Pickup verification** · Master

> Design one Sozo driver phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Show only the app viewport, no bezel or annotations. Show “Check the load”, count, weight and helper agreement, a clear Load matches control and one labeled blank Pickup code field. Primary Confirm pickup, secondary Report mismatch. Do not reveal the expected code.

**Behavior** — Valid code and server acknowledgement → D32. Mismatch, retry limit or failed handover → D35.

### D32

**In transit** · Reuse D30

> Adapt the reference into one Sozo driver phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Change the highlighted endpoint to Lake Road. Show “Carrying goods”, latest update, directions, receiver contact and Arrived at drop-off. Add a small sharing status and Stop sharing control.

**Behavior** — Arrived → D33. Delay → D35. Location permission stays independent from trip status.

### D33

**Verify delivery** · Reuse D31

> Adapt the reference into one Sozo driver phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Change the title to “Confirm delivery”. Show receiver initials, an inspection reminder and a separate blank Delivery code field. Use Confirm delivery and Receiver unavailable.

**Behavior** — Verified → D34 and C21. Refusal or damage → D35. Never reuse the pickup code.

### D34

**Delivery outcome** · Reuse C21

> Adapt the reference into one Sozo driver phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show “Delivered”, time 11:04, job J017 and ₹700 due as a separate collection row. Use Record payment and View summary.

**Behavior** — Record → D36. If already settled, open D39.

### D35

**Trip exception** · Reuse S22

> Adapt the reference into one Sozo driver phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show “What happened?” with delay, load mismatch, receiver absent, damage and return options. Keep current custody visible. Show Contact support, notes and Submit report.

**Behavior** — Escalate → A22. Before pickup allow reviewed replacement. After pickup require verified return or delivery.

### D36

**Record collection** · Reuse C22

> Adapt the reference into one Sozo driver phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show agreed ₹700, amount received input, Cash or UPI selector and Received or Outstanding. Include Record collection. Explain discrepancies in a small note.

**Behavior** — Save report → D37. Never mark a platform settlement from this entry.

### D37

**Payment outcome** · Reuse C24

> Adapt the reference into one Sozo driver phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show driver-reported and customer-confirmed amounts separately with one labeled status. Use View details and Report discrepancy.

**Behavior** — Matching reports → D39. Mismatch → A25. Retain pending until confirmed.

### D38

**Earnings** · Master

> Design one Sozo driver phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Show only the app viewport, no bezel or annotations. Design a light financial summary with Today and Week switch, large tabular confirmed amount, outstanding amount on a separate line and a short list of delivery receipts. Select Earnings in bottom nav. No decorative trend chart.

**Behavior** — Open transaction → D39. Do not count outstanding money as received.

### D39

**Transaction** · Reuse C25

> Adapt the reference into one Sozo driver phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show J017, date, method, customer confirmation, amount received and adjustment history. Use Open job and Report issue. Keep contact details off this receipt.

**Behavior** — Open D29 in history mode or S22.

### D40

**Vehicle renewals** · Reuse D04

> Adapt the reference into one Sozo driver phone screen, 390 × 844 logical pixels. Use white space, bold black sans-serif hierarchy, 20 px gutters, 52 px actions, rounded surfaces and restrained pine accents. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show DEMO 17 and per-document expiry dates. Highlight one expiring insurance record with Renew. Explain availability restrictions while allowing access to existing obligations.

**Behavior** — New version → D05 and A07. Expired approval blocks new jobs.

## Admin

[A01](#a01) · [A02](#a02) · [A03](#a03) · [A04](#a04) · [A05](#a05) · [A06](#a06) · [A07](#a07) · [A08](#a08) · [A09](#a09) · [A10](#a10) · [A11](#a11) · [A12](#a12) · [A13](#a13) · [A14](#a14) · [A15](#a15) · [A16](#a16) · [A17](#a17) · [A18](#a18) · [A19](#a19) · [A20](#a20) · [A21](#a21) · [A22](#a22) · [A23](#a23) · [A24](#a24) · [A25](#a25) · [A26](#a26) · [A27](#a27) · [A28](#a28) · [A29](#a29) · [A30](#a30) · [A31](#a31) · [A32](#a32) · [A33](#a33) · [A34](#a34) · [A35](#a35) · [A36](#a36)

### A01

**Operations dashboard** · Master

> Design one Sozo admin desktop view, 1440 × 960. Use a light canvas, restrained sidebar when authenticated, aligned table typography and one clear primary action. Show only the app viewport, no bezel or annotations. Create a precise desktop operations view. Left navigation grouped into Overview, People, Listings, Trips, Payments and Settings. Top bar contains search, alerts and staff menu. Lead with a wide queue table sorted by next action. Place a narrow column of overdue reviews and unresolved trips to the right. Use compact counts instead of ornamental charts.

**Behavior** — Queue links → A02, A07, A17, A23 or A35. Clicking a count opens the corresponding filtered list.

### A02

**Alerts** · Reuse A01

> Adapt the reference into one Sozo admin desktop view, 1440 × 960. Use a light canvas, restrained sidebar when authenticated, aligned table typography and one clear primary action. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Open an alert drawer with severity labels, age, related reference and clear next step. Separate expiring documents from blocked deliveries. Include Mark read and View record.

**Behavior** — Open relevant record. Reading an alert never resolves its case.

### A03

**Customers** · Reuse A01

> Adapt the reference into one Sozo admin desktop view, 1440 × 960. Use a light canvas, restrained sidebar when authenticated, aligned table typography and one clear primary action. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show a searchable customer table with initials, masked contact, access state, job count and last activity. Make filters and result count obvious.

**Behavior** — Select → A04. Restrict personal data to authorized roles.

### A04

**Customer record** · Reuse A08

> Adapt the reference into one Sozo admin desktop view, 1440 × 960. Use a light canvas, restrained sidebar when authenticated, aligned table typography and one clear primary action. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show customer summary, masked identity, recent bookings, cases and access history. Put Suspend or Restore in a secondary menu with reason and impact review.

**Behavior** — Open A18 or A36. Access changes → A34. Protect active deliveries.

### A05

**Drivers** · Reuse A03

> Adapt the reference into one Sozo admin desktop view, 1440 × 960. Use a light canvas, restrained sidebar when authenticated, aligned table typography and one clear primary action. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show searchable rows for driver, vehicle, approval, availability and next expiry. Provide filters for Pending, Active and Suspended. Link to review queue.

**Behavior** — Driver → A06. Pending review → A07.

### A06

**Driver record** · Reuse A04

> Adapt the reference into one Sozo admin desktop view, 1440 × 960. Use a light canvas, restrained sidebar when authenticated, aligned table typography and one clear primary action. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show driver and vehicle side by side with capacity, document status, assigned jobs, renewal dates and approval history. Place Review documents prominently.

**Behavior** — Open A08 or A11. Suspension requires a reason and preserves custody.

### A07

**Verification queue** · Reuse A01

> Adapt the reference into one Sozo admin desktop view, 1440 × 960. Use a light canvas, restrained sidebar when authenticated, aligned table typography and one clear primary action. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show submissions by age with driver, revision, file count, missing items and assigned reviewer. Put Review on the selected row. Include a resubmission filter.

**Behavior** — Select → A08. Preserve filters after decision.

### A08

**Application review** · Master

> Design one Sozo admin desktop view, 1440 × 960. Use a light canvas, restrained sidebar when authenticated, aligned table typography and one clear primary action. Show only the app viewport, no bezel or annotations. Design a desktop split workspace. Left pane shows Imran’s application, vehicle and four document rows with individual status labels. Right side shows a large watermarked sample preview and reviewer notes. Place revision selector and Review decision in fixed positions. Highlight a blurred plate without showing real ID data.

**Behavior** — Inspect → A09. Decide → A10 once permitted. History → A11.

### A09

**File review** · Reuse A08

> Adapt the reference into one Sozo admin desktop view, 1440 × 960. Use a light canvas, restrained sidebar when authenticated, aligned table typography and one clear primary action. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Expand one fictional file into a document viewer with zoom, rotate, previous revision, expiry and a note field. Actions Accept file and Request replacement. Keep filename visible.

**Behavior** — Return → A08. Marking one file accepted cannot approve the driver.

### A10

**Driver decision** · Code

> Render this Sozo admin state inside the existing desktop shell. Use native controls, concise labels and existing type and spacing. Use a focused decision panel with approval prerequisites, Approve driver, Request corrections or Reject and a conditional reason field. Show a preview of the message and Confirm decision.

**Behavior** — Missing approval disables final approval. Outcome → D09 or D10 plus A11. Stale revision forces refresh.

### A11

**Review history** · Reuse A21

> Adapt the reference into one Sozo admin desktop view, 1440 × 960. Use a light canvas, restrained sidebar when authenticated, aligned table typography and one clear primary action. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Create a vertical timeline of application revision, document, reviewer, outcome and reason. Include a filter by document type. Redact file content.

**Behavior** — Open a permitted revision → A09. History is read-only.

### A12

**Listings and requests** · Reuse A01

> Adapt the reference into one Sozo admin desktop view, 1440 × 960. Use a light canvas, restrained sidebar when authenticated, aligned table typography and one clear primary action. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show separate Listings and Load requests tabs. Align route, creator role, vehicle or goods, departure, offer count and moderation state. Highlight hidden records with a text reason.

**Behavior** — Select → A13. Preserve the chosen record type.

### A13

**Listing review** · Reuse A08

> Adapt the reference into one Sozo admin desktop view, 1440 × 960. Use a light canvas, restrained sidebar when authenticated, aligned table typography and one clear primary action. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Pair a compact route preview with the public details shown to customers, eligibility, outstanding requests and linked bookings. Use Moderation actions and View history.

**Behavior** — Moderate → A14. Confirmed jobs → A18.

### A14

**Moderation** · Code

> Render this Sozo admin state inside the existing desktop shell. Use native controls, concise labels and existing type and spacing. Show Pause, Restore or Close in a small confirmation panel with mandatory reason, affected records and preview of the user-visible notice. Keep Cancel safe.

**Behavior** — Confirm → A13 and A34. Preserve booked commitments.

### A15

**Routes** · Reuse A01

> Adapt the reference into one Sozo admin desktop view, 1440 × 960. Use a light canvas, restrained sidebar when authenticated, aligned table typography and one clear primary action. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Place a searchable route list beside a schematic map. Highlight direction, active vehicle count and next departure. Show a text marker on conflicting availability.

**Behavior** — Select → A16. On phone use List and Map tabs.

### A16

**Route detail** · Reuse D15

> Adapt the reference into one Sozo admin desktop view, 1440 × 960. Use a light canvas, restrained sidebar when authenticated, aligned table typography and one clear primary action. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Place the selected route above a weekly time grid with vehicle, departure, booked interval and highlighted overlap. Add a linked listings pane and conflict explanation.

**Behavior** — Open A13 or A18. Prevent editing across confirmed reservations.

### A17

**Booking queue** · Reuse A01

> Adapt the reference into one Sozo admin desktop view, 1440 × 960. Use a light canvas, restrained sidebar when authenticated, aligned table typography and one clear primary action. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show filter tabs Unassigned, Awaiting confirmation, Assigned and Blocked. Table columns include job, stops, age, load, current status and next action. Include a subtle New phone order action when enabled.

**Behavior** — Open A18. Assisted entry reuses C02–12 with recorded callback and source.

### A18

**Booking control** · Master

> Design one Sozo admin desktop view, 1440 × 960. Use a light canvas, restrained sidebar when authenticated, aligned table typography and one clear primary action. Show only the app viewport, no bezel or annotations. Design a wide job workspace with J017 and status at top. Left column shows stops, cargo, contacts behind reveal controls and approved terms. Center compares driver offers and eligibility. Right column shows customer confirmation, events and next permitted action.

**Behavior** — Recheck acceptance before assigning. A19 for pre-pickup replacement. Active → A21. Payment → A24.

### A19

**Reassignment** · Code

> Render this Sozo admin state inside the existing desktop shell. Use native controls, concise labels and existing type and spacing. Overlay a review panel showing original driver, replacement, offer changes and customer consent. Separate Cancel job from Confirm replacement. Require a reason.

**Behavior** — Only before pickup. Invalidate old assignment access. Post-pickup → A22.

### A20

**Live trips** · Master

> Design one Sozo admin desktop view, 1440 × 960. Use a light canvas, restrained sidebar when authenticated, aligned table typography and one clear primary action. Show only the app viewport, no bezel or annotations. Use a large quiet street map, not decorative hero art. Left rail lists active trip IDs with state and location freshness. Selected J017 has one dark route and yellow vehicle. Right detail drawer includes latest event, contact and Open timeline. Distinguish stale data with text.

**Behavior** — Select on either side → synchronize map and list. Open A21. No GPS → show event-only record.

### A21

**Trip events** · Reuse A18

> Adapt the reference into one Sozo admin desktop view, 1440 × 960. Use a light canvas, restrained sidebar when authenticated, aligned table typography and one clear primary action. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show append-only events with server time, actor and action. Pin current custodian, next expected handover and latest location time. Mask all handover codes. Include Open exception.

**Behavior** — View linked A22 and A24. Do not allow silent edits.

### A22

**Exception resolution** · Reuse A18

> Adapt the reference into one Sozo admin desktop view, 1440 × 960. Use a light canvas, restrained sidebar when authenticated, aligned table typography and one clear primary action. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Use an amber warning line with “Receiver unavailable”. Show current custodian, last contact, callback verification, follow-up time and available outcomes. Put verified return and delivery on separate actions.

**Behavior** — Require evidence and a reason to resolve. Do not auto-close an unpaid job or failed handover.

### A23

**Payment ledger** · Reuse A01

> Adapt the reference into one Sozo admin desktop view, 1440 × 960. Use a light canvas, restrained sidebar when authenticated, aligned table typography and one clear primary action. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show amount, method, job, driver report, payer report and status with aligned numerals. Provide Outstanding and Disputed filters and a permission-aware export.

**Behavior** — Select → A24. Keep amounts collected directly distinct from gateway records.

### A24

**Payment record** · Reuse A18

> Adapt the reference into one Sozo admin desktop view, 1440 × 960. Use a light canvas, restrained sidebar when authenticated, aligned table typography and one clear primary action. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show expected ₹700 against both reports, method, timestamps and event reference. Include the approved quote and a link to job J017. Put Review discrepancy on the right.

**Behavior** — Review → A25. Mask provider identifiers. Leave original events intact.

### A25

**Reconcile** · Reuse A10

> Adapt the reference into one Sozo admin desktop view, 1440 × 960. Use a light canvas, restrained sidebar when authenticated, aligned table typography and one clear primary action. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Present an outstanding discrepancy with the two reported amounts, evidence references, notes and a required reason. Provide Keep open, Flag dispute and Record resolution. No automatic money movement.

**Behavior** — Append resolution → A24 and A34. Notify both parties. Avoid double posting.

### A26

**Earnings summary** · Reuse A23

> Adapt the reference into one Sozo admin desktop view, 1440 × 960. Use a light canvas, restrained sidebar when authenticated, aligned table typography and one clear primary action. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show date range, driver filter, completed jobs, confirmed receipts and unpaid balances. Lead with totals that reconcile to the visible table and include View transactions.

**Behavior** — Drill down → A23 filtered to the chosen driver.

### A27

**Configuration** · Reuse A01

> Adapt the reference into one Sozo admin desktop view, 1440 × 960. Use a light canvas, restrained sidebar when authenticated, aligned table typography and one clear primary action. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Replace queue with grouped setting rows for Vehicles, Documents, Booking rules, Payment methods, Notifications and Permissions. Show last change and audit link. Use plain rows in place of dashboard tiles.

**Behavior** — Open A28–34. Hide privileged settings from restricted staff.

### A28

**Vehicles and units** · Reuse A27

> Adapt the reference into one Sozo admin desktop view, 1440 × 960. Use a light canvas, restrained sidebar when authenticated, aligned table typography and one clear primary action. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Use a table of vehicle classes and editable detail drawer for name, bed measurements, payload, supported body types and units. Add Save and an impact preview.

**Behavior** — Reject inconsistent units. Archive referenced types. Log changes → A34.

### A29

**Document requirements** · Reuse A28

> Adapt the reference into one Sozo admin desktop view, 1440 × 960. Use a light canvas, restrained sidebar when authenticated, aligned table typography and one clear primary action. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. List driving licence, registration, insurance and vehicle photo with required status, expiry rule, accepted formats and size limit. Include Preview checklist.

**Behavior** — Show effect on pending submissions before publishing. Version changes → A34.

### A30

**Booking rules** · Reuse A27

> Adapt the reference into one Sozo admin desktop view, 1440 × 960. Use a light canvas, restrained sidebar when authenticated, aligned table typography and one clear primary action. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show separate field groups for offer validity, matching timeout, scheduling and cancellation. Put units beside inputs, with a preview of the new expiry behavior and Save changes.

**Behavior** — Block invalid combinations. Apply prospectively and record A34.

### A31

**Payment methods** · Reuse A27

> Adapt the reference into one Sozo admin desktop view, 1440 × 960. Use a light canvas, restrained sidebar when authenticated, aligned table typography and one clear primary action. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show Cash and Direct UPI enabled. Place Online checkout in a separate disabled integration row marked “Not configured”. Include a customer preview. Never display keys.

**Behavior** — Confirm changes for new bookings only → A34.

### A32

**Notification templates** · Reuse A08

> Adapt the reference into one Sozo admin desktop view, 1440 × 960. Use a light canvas, restrained sidebar when authenticated, aligned table typography and one clear primary action. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Split a small event selector and message editor from a phone preview. Use Driver assigned, short copy and a booking link. Include Preview and Save draft. Exclude addresses and codes.

**Behavior** — Demo does not send messages. Validate placeholders and record published revisions.

### A33

**Role permissions** · Master

> Design one Sozo admin desktop view, 1440 × 960. Use a light canvas, restrained sidebar when authenticated, aligned table typography and one clear primary action. Show only the app viewport, no bezel or annotations. Show a desktop permission matrix grouped by people, dispatch, finance and configuration. Distinguish view, act and denied with text and checkboxes. Include selected role, affected account count and Review changes.

**Behavior** — Prevent unauthorized privilege grants or removal of final admin. Confirm → A34.

### A34

**Audit log** · Reuse A23

> Adapt the reference into one Sozo admin desktop view, 1440 × 960. Use a light canvas, restrained sidebar when authenticated, aligned table typography and one clear primary action. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show read-only filterable rows with timestamp, actor, object, reason and event. Open an inline before/after comparison excluding secrets and identity files.

**Behavior** — Return to originating record when authorized. No delete action.

### A35

**Issues** · Reuse A17

> Adapt the reference into one Sozo admin desktop view, 1440 × 960. Use a light canvas, restrained sidebar when authenticated, aligned table typography and one clear primary action. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show severity, issue type, linked booking, status, last response and next action. Put open custody and safety issues first. Allow filters and owner assignment.

**Behavior** — Select → A36. Related trip incident → A22.

### A36

**Issue resolution** · Reuse A18

> Adapt the reference into one Sozo admin desktop view, 1440 × 960. Use a light canvas, restrained sidebar when authenticated, aligned table typography and one clear primary action. Keep the reference component hierarchy and adapt controls to this role. Show only the app viewport, no bezel or annotations. Show H04, linked J017, chronological messages and evidence summaries. Make internal notes and customer-visible response visually distinct. Include Request information and Resolve with reason.

**Behavior** — Update S23. Link payment disputes to A25 and custody incidents to A22.

## Cross-screen states

These are text prompts for **variants of existing layouts**. Prefer implementing them directly. If a specific state needs art review, attach the existing frame and specify only the change below. Keep the screen’s original content, scroll position, button labels and layout unless the change calls for a replacement.

| State | Apply to | Prompt delta |
|---|---|---|
| 01 · Initial loading | C08, D22, A07 | Preserve the header and filters. Substitute three aligned skeleton rows matching the final content. Never show zero items during fetch. |
| 02 · Empty | C27, D16, A35 | Replace only the list with a small line icon, “No bookings yet” or the correct entity, and one meaningful next step. No fake entries. |
| 03 · No matches | C08 | Keep the selected route. Show “No carriers match these filters”, Clear filters and Post a load. |
| 04 · Offline | C19, D32 | Preserve last known timeline. Add “Offline · Last update 10:42”, remove moving marker and show Retry. Never imply an unsent handover succeeded. |
| 05 · Request failed | D22, A17 | Preserve filters and cached results. Display “Couldn’t refresh jobs” or equivalent and a compact Retry action. |
| 06 · Invalid fields | C05, D03 | Show the invalid field with label, icon and one specific fix such as “Enter a weight above 0 kg”. Leave all valid fields intact. |
| 07 · Pending save | C16, D31 | Keep layout fixed, change only the primary control to progress text, disable repeated confirmation and preserve the summary. |
| 08 · Expired or competing offer | C15, C16 | Show “This offer is no longer available”. Retain the old terms read-only. Replace Confirm with See other offers. |
| 09 · Permission denied | C02, S17 | Show manual pickup search or in-app notification history. Offer Settings as a secondary action. Never reproduce the OS prompt. |
| 10 · Upload failure | D05, D06 | Keep the filename. Show a tailored fix for size, type or transfer failure. Provide Replace or Retry as appropriate. |
| 11 · Handover failed | D31, D33 | Keep the route visible and the secret hidden. Show “Code didn’t match”. On lockout replace retry with Contact support. No auto-completion. |
| 12 · Destructive confirmation | C30, A14 | Use one modal with the exact consequence, neutral Cancel and a clearly labeled destructive action. Return focus after dismissal. |
| 13 · Successful save | S15, D19 | Brief inline check and confirmation. Retain the updated content and next action. Avoid a separate celebration screen. |
| 14 · Google cancelled or unavailable | S02 | Preserve the artwork and show “Sign-in cancelled” or “Couldn’t connect to Google”. Offer retry and account help. Do not introduce OTP. |
| 15 · Wide customer or driver | C03, C19, D11 | Lay out one 1440 × 960 view. Place a 380–440 px task panel beside the map. Use a navigation rail. Keep the same action order and route. No device mockup. |
| 16 · Phone admin | A07, A08, A20 | Lay out one 390 × 844 screen. Collapse sidebar to drawer, table to labeled rows, and detail to a separate view with Back. Keep the main decision and selected record visible. |

## Production checklist

- [ ] Confirm the chosen ID, user, device, predecessor, fixture stage, action and one state. Reuse an approved frame whenever the control hierarchy already exists.
- [ ] Generate a single flat screen only if a visual question remains. For a new master choose one phone or desktop size first. For an existing one edit a single region. For variants, use the same fixture and parent.
- [ ] Check all visible copy, unit labels, route direction, currency arithmetic, elapsed times and case. Reject invented functionality, accidental provider logos and mismatched vehicle or person details.
- [ ] Check realistic label sizes, clipping, thumb reach, keyboard and safe-area clearance. Verify a clear primary action, a way back, high text contrast and non-color status cues.
- [ ] Validate every target against the flow map. Provider, OS and secure handover screens never request real credentials or documents for a design exercise.
- [ ] Evaluate 320, 390, 768, 1024 and 1440 px layouts in the web prototype later. Test 200% zoom, long text, focus order, back navigation, low connectivity, permission denial, duplicate taps and stale state. Do not spend an image on every viewport.
- [ ] Save approved concepts separately from downloaded references. Suggested path `design/screens/C01-home-phone-v01.png`. Record review status, selected filename, exact change and affected children. Keep the original for comparison.

### Review log

| ID | Status | Decision |
|---|---|---|
| S01 | Available for review | Night is the working reference. Day remains an alternative. |
| S02 | Available for review | Use Google. Retire previous SMS, phone and redundant email-entry concepts. |
| S03–07 | Mapped | Provider transitions or short account states. No additional art planned. |
| C01 | Proposed next review | Decide how much artwork belongs above pickup and drop-off. No generation authorized by this document. |
| All others | Prompt drafted | Review in context before choosing any further images. |
