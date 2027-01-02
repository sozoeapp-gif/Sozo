# Sozo gallery design reference

D02 and D03 retain the gallery headers, rounded fields and Continue button. Personal details use the current account photo, email and contact number. Licence and vehicle values remain pending until approval. There are no editable driver fields, confirmation checkbox or vehicle dimensions. After approval the additional verified rows are visible.

Admin Verification (A07–A11) keeps one driver open. Show the name, submission number, time, file count and application status above a strip of document previews. Keep related sides together with a status on each. Place the selected original beside its field group, stacking them on narrow screens. Accepting a file advances to the next unchecked side. Show corrections and earlier issues beside the affected preview. Keep history, transcription and decisions on the board. Use one shared form for manual entry or pasted JSON. Saving details never approves an application.

Driver D04 and D05 reuse the gallery’s folder illustration in `apps/driver/documentArt.ts`, plus the shared header, rounded icon rows, progress, buttons, loading skeleton and feedback motion. A two-sided requirement counts once after both files are valid. D06 displays the actual preview and page controls for multipage PDFs. The D04 footer opens D07. The back arrow returns to setup. D07 keeps the gallery artwork, progress and rounded rows. It links to the actual uploaded files and explains the first missing item above the disabled submission button. Drivers enter no extracted fields.

D08 shows pending review. D09 shows the requested document and reviewer feedback. D10 shows rejection feedback. Approval opens D11. On the Admin verification board, **Copy for AI** sits beside **History** for submitted files. Show preparation in the button, then report how many pages were copied into the single image and offer a separate text prompt. Documents remains the configuration page.

In the Documents table, use the shared pencil icon beside the status switch. Keep the document name in the edit tooltip and accessible label.

Admin Documents shows rules from all dates, newest updates first. Keep the updated date on each row. Use the existing sidebar, document icon, status filter, search, table, pagination, access switches, skeleton and feedback. The editor follows the existing Admin dialog. Show the CC threshold only for conditional rules.

Use the original Sozo header, role artwork, pin and bell icons, motion and buttons for the dedicated permission screen. Explain each missing permission before requesting it. Android owns the system dialogs. Use one Grant permissions button, no skip, and prevent duplicate taps. Request location first and notifications second at signup. Show Open settings when Android blocks a retry. Returning users see only missing location access.

Use Mubashir’s [original screen gallery](../gallery/index.html) as the source of truth for Customer, Driver, Admin and all new shared components. Inspect the rendered screen, including the final CSS overrides. Preserve its hierarchy, artwork, rounded sheets, tabs, motion and scrolling. Keep the responsive desktop layout for A01. Historical colour reviews are separate experiments.

The [shared S01 screen](../packages/ui/welcome.tsx) uses the [original night artwork](../packages/ui/night.webp) copied from the gallery’s `--night` asset. Keep the image centred and scaled to cover, with the dark fade beginning at 55%. Preserve the white wordmark, role-specific heading and original layout. Get started uses the app’s primary colour with a white label and arrow. The close control belongs to the gallery viewer. Allow for system bars, scrolling on short screens and reduced motion.

[S02](../gallery/index.html#role=customer&id=S02&focus=1) keeps the same night art, white back arrow, wordmark, rounded sheet and original Google mark. Customer uses a pale green background with a green Continue with Google button. Driver uses a cream background with an orange button. C01 and D11 reuse these colors on their home screens. The legal copy matches the gallery. Terms and Privacy are plain labels until Sozo supplies approved URLs. Keep the app on S02 after cancellation. The provider owns the actual Google picker. Use the gallery’s 58 px round avatar beside the signed-in name and email. While the photo loads, or if it is missing or unavailable, show initials on the app’s soft background. Keep Sign out below the account. Use the S03 right chevron on the signed-in account row. The whole row opens the native chooser. Keep the back arrow beside Sozo and leave the Google button without a chevron.

[S03](../gallery/index.html#role=customer&id=S03&focus=1) uses Google’s native account list. Keep the gallery’s secondary Switch account button below Sign out on the signed-in sheet. Show the busy indicator on the chosen action, disable both actions during selection and preserve the profile on cancellation. The gallery’s sample users stay in the prototype.

[S04](../gallery/index.html#role=customer&id=S04&focus=1) keeps the S02 night artwork, header and rounded sheet. After selection show Signing in… with a 34 px ring, 3 px stroke and one-second turn. Reduced motion keeps the ring still. The gallery’s 850 ms minimum runs alongside the actual request. Errors use the gallery’s Sign-in failed heading, safe message, app-coloured Retry button and secondary Get help button. Get help opens S06. Back returns to the sign-in flow.

[Mobile colours](../packages/ui/palette.ts) apply from Welcome through account, settings, support and Driver verification. Use white labels and icons on all filled buttons. Use the darker accent for secondary actions, links and focused outlines. Keep disabled buttons grey and destructive buttons red.

[Background artwork](../packages/ui/ThemeArt.tsx) frames Customer screens with leaves and flowers and Driver screens with rings, coloured dots and curved strokes. Keep the accents behind the controls and outside the accessibility tree. Use the strongest colours at entry and quieter versions on forms and sheets. Preserve the original Sozo scenes.

| Use | Customer | Driver |
| --- | --- | --- |
| Page and sheet | `#F7FCF7` | `#FFF6EF` |
| Primary action | `#40BB4B` | `#FF7C25` |
| Pressed primary action | `#36A842` | `#EE701C` |
| Soft action and icon background | `#E4F5E6` | `#FFE6D1` |
| Accent | `#20783B` | `#AF450A` |
| Panel borders and dividers | `#D8E7DC` | `#EEDDD1` |
| Field outline | `#7C9082` | `#9F8575` |

Both apps use white cards, ink text `#111923` and secondary text `#505966`. Keep errors `#952F22` and success messages `#22593E` distinct from brand accents. Preserve the original illustrations, motion and glass navigation bar with its green Customer or orange Driver selection and white icon.

Android development reserves room for Expo tools. The current entry screens are partial implementations.

## Shared components

Import reusable controls from `@sozo/ui`. [Base components](../packages/ui/base.tsx) hold the palette, shared styles, icons, actions, phone layout, tabs, artwork and sheet. [Form and feedback controls](../packages/ui/controls.tsx) and [motion](../packages/ui/motion.tsx) are shared across the workspaces.

Use the shared skeleton for dynamic lists. Add placeholders that match each other dynamic section when implementing its screen. Keep real request status and retries in the calling screen. Reduced motion disables the moving shimmer, animated toggle, fades and sheet slides. Full screen transitions and real data belong to their individual flows.

The UI package copies design/art/day.png and renders the original gallery van and map locally. Icon paths come from gallery-src/gallery.template.html and screens.js. No runtime dependency on the prototype.

[S05](../gallery/index.html#role=customer&id=S05&focus=1) uses the themed Sozo header, Customer day artwork or Driver artwork extracted from the gallery, a rounded Full name field, read-only email and fixed Continue button. The banner hides while the keyboard is open to keep validation and Continue visible. The name must contain a letter and fit within 60 characters.

## Signed-in destinations

Keep the original gallery artwork, Sozo wordmark, typography and controls. C01 uses the Customer home layout with no fictional history. D01 uses the Driver image and four setup steps. Its top-right Account icon opens the existing signed-in sheet until full onboarding navigation is built. D08 and D09 show status only. D11 hides sample earnings and vehicle details. S10 keeps access blocked. The error screen offers Retry and Account. These are routing destinations with feature work tracked separately.

## S06 Account Help

Follow [the original screen](../gallery/index.html#role=customer&id=S06&focus=1) in both apps. Use the white background, back arrow alone in a 62 px header, Trouble signing in? heading and short Google reminder. The two light gray rows have 14 px corners, 60 px minimum height, navy shield and help icons, and right chevrons. Keep the dark Try another account button in the safe-area footer while the content scrolls. Guest support is temporary pending S21.

## S07 Google Account Recovery

Use the shared [gallery design](../gallery/index.html#role=customer&id=S07&focus=1) for both apps. The night artwork has a shaded white back arrow and Sozo wordmark. The rounded themed sheet overlaps the artwork by 32 px. Keep the Continue with Google panel, primary Back to sign-in button and secondary Get help button. The panel is an accessible external link. Keep a selectable fallback address visible only if launching fails. Use smaller gaps at heights up to 670 px and allow the whole screen to scroll.

## S10, S11, S19 and S20

Customer and Driver share the S07 night artwork, back arrow and rounded sheet for restricted access and session expiry. Security uses the gallery’s white page, device rows and bottom confirmation sheet. S20 includes Cancel and a separate Sign out action. Omit prototype expiry controls and sample devices. Account → Settings → Security opens the session list. The Google identity row retains the existing account management actions.

D01 retains the artwork and four setup rows. The temporary Continue button opens an offline Work view, with a setup reminder and disabled availability. It never marks a step complete.

## S08–S11 Admin

S08 uses the gallery dispatch artwork, Sozo wordmark, email and password fields, Show or Hide and a single Sign in button. The narrow layout stacks the artwork above the form. S09 is deferred.

## S14 and S16 mobile menus

Show the current Firebase identity above the account menu. Only Driver shows the separate Vehicle and Documents entries. Vehicle displays read-only vehicle details. Documents shows saved uploads, submission history, review status and file previews. Account remains selected in the role-specific tab bar. Settings lists notifications, location and privacy, and Security. Unfinished destinations explain their availability without displaying fictional account records.

## S17 and S18 · Customer and Driver

Follow gallery-src/settings.js. S17 keeps the three native switches, On/Off labels, device section and fixed Save preferences action. Tapping a label toggles the corresponding native switch. Keep Save disabled until something changes. Confirm a successful save back on S16. S18 keeps the pin, role-specific explanation, settings action and Your data section. Show unavailable services honestly. Both views use the shared colors, buttons, safe area and reduced-motion preference.

### S15 profile editing

The current photo and Google email appear side by side. Tap the image or Change photo to select a replacement. Initials are the fallback. The full name, optional contact, read-only Google email, Cancel and Save changes are shared across both roles. Show the Sozo display name on S14. Keep Google identity separate on S03. Back and Cancel discard edits. Never report a successful save before server acknowledgement.

If a newer saved revision arrives during editing, keep the draft visible, disable Save and offer Load latest profile with a replacement warning. Clear field errors on correction.

## Mobile motion reference

Use gallery-src/motion.css, presentation.css and the gallery Assets tiles. GalleryMotion in packages/ui/motion.tsx covers photo reveal (360 ms), app-coloured upload feedback (860 ms), saved message (360 ms) and inline error (320 ms). Shared Button uses a 300 ms press pulse. Respect reduced motion. The upload strip is visual feedback only. Wait for the server before announcing success. The notification bell aligns with the 20 point header inset in Android development and release layouts. Future booking, route, search and notification list effects remain tracked with their screens.

The Customer and Driver tab bars float above scrolling content. Use clear Liquid Glass on supported iPhones and backdrop blur elsewhere. Keep the bar transparent with a fine white rim and subtle reflections. Apply the app colours to the icons, labels and selection. The leading edge of the selection reaches the new tab in 270 ms and the trailing edge catches up by 390 ms. Limit the stretch to 1.5 tab widths. Icons and labels stay still as the selection reveals them in white. With reduced motion enabled, the selection changes immediately.

## Bottom tabs · C01, C27, S14, D11, D16, D28 and D38

Follow gallery-src/screens.js and screens.css. Customer has three tabs and Driver has five. Selected pills use the app’s darker accent. Use 20 point icons and stack each label below its icon. Keep the shared navigation visible across top-level destinations. Opening account details or settings may cover it.

### A01 and A33 · Admin data

Show only real records on Dashboard, Customers, Drivers, Administrators and Roles & permissions. Preserve the navy navigation, shared icons, timestamp, Refresh and separate loading, failure and empty states. Keep the original gallery untouched. Show disabled or missing data accurately and avoid sample fallback values.

### A33 controls

A33 uses a role list and detail panel. Show the selected role, membership count and plain-language permissions. Keep the side-by-side matrix under Compare roles. On smaller screens the role list scrolls horizontally above the detail panel. Show Members only with admins.view and Manage only for eligible Administrators. Show the selected count and required permissions in the editor. Confirm changes before saving.

### Date controls

Show the filtered date field and current preset beside search. Start on This month and order by the filtered date, newest first, before pagination. Offer Today, Yesterday, Last 7 days, Last 30 days, This month, All dates and inclusive custom dates. Always show the page position and 50-record limit. Empty periods offer Show all dates. Search and date changes return to page one.

### A07–A11 · Verification

Keep the driver, file count, activity, status and action in one row. Expand the count for a labelled checklist. Distinguish saved drafts, submitted sides, optional files and missing requirements in text. Group files and the decision side by side on desktop and stack them on narrow screens. Display the exact driver message before recording a rejection.

### A33 · Account status

End Customers, Drivers and Administrators with Actions. Place Enabled or Disabled inside the switch and ask for confirmation before changing access. Keep the switch locked for protected accounts and viewers without permission. Show Main Admin · Protected and View access for the original Admin. Keep Manage for editing other staff roles. Use the same labelled switch in Documents and for individual permissions in the role editor. Keep required permissions locked. Role summaries and comparisons show read-only grants.

A01 and A33 · Use a 24px desktop content inset and 16px on narrow screens. Keep the sidebar control beside the title and full screen beside Refresh. Group date and access filters on the right above Customers, Drivers and Administrators.

Admin feedback · Use a shimmer for pending data and a labelled spinner for pending actions. Keep filters available while results load. Show a dismissible green toast after a confirmed change or refresh. Keep red errors beside the failed action. Respect reduced motion. Ordinary filters update results without repeated success messages.

Admin option styling · Access filters use status dots, labels and a selected checkmark. Date presets and assigned permission rows use the same pale blue selection background. Keep native select behaviour and a standard menu fallback where custom picker styling is unavailable.

Admin universal search · Center the launcher in the header. The animated dialog occupies 80% of the viewport in both dimensions, widening to 94% on phones for readability. Scope chips filter suggestions by directory. Offer This month and All dates with newest suggestions first in each group. Show only categories available to the signed-in user. Respect reduced motion.

Universal search refinement · The input has a visible focus ring and a category-specific hint. Match highlights use the gallery honey colour. Multiple groups use two columns at 960px and above. A single category uses the full width. Motion follows the device preference.

### S12–S23

Follow the gallery notification groups Recent and Earlier with separate rows and gold unread marks. Use the standard panel, arrow, spacing and gallery motion in both mobile apps. S22 keeps the visible label What happened? and the placeholder Describe what happened. A blank or whitespace-only description cannot be submitted. Confirmation is required to discard unsent text or a photo.
## Customer and Driver launch

At cold start, show the original white parcel, truck, liquid ribbon and Sozo animation once on Customer green or Driver orange. Match the native window, parcel and canvas from the first frame. Keep the source proportions and 5.05-second timeline. Hold the wordmark until the first destination is ready. The last “o” expands over 840 ms to reveal the live screen underneath. Reduced motion holds the wordmark for 400 ms and uses a short fade. Admin is unchanged.
