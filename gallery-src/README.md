# Sozo gallery and guided demo

Open gallery/index.html in a browser. The same file runs offline. Screen map opens a searchable index of 131 visual previews. Customer and Driver share entry, profile and support screens. Admin opens a compact operations preview. Use the floating tabs in a preview to change sections. Select Try flow for the separate walkthrough with saved sample data. The gallery illustrates the proposed interface and does not change booking data.

## Phone sizes and assets

The desktop phone menu uses portrait CSS pixels. The 100% option displays the selected dimensions at browser zoom. Fit more scales the previews to 72%. Focus mode and guided phone screens reduce both axes together to fit the desktop. Small screens use the current browser viewport. Device cutouts, browser chrome and physical inches are outside this simulation.

The [Redmi 13 5G](https://screensizes.net/smartphones/xiaomi-redmi-13-5g) and [Redmi 12 5G](https://www.mi.com/global/product/redmi-12-5g/specs/) both use a 1080 × 2460 display. Their 393 × 895 layout is estimated using 2.75 physical pixels per CSS pixel. Android display size can change that ratio. Other phone references come from [Chrome DevTools device definitions](https://github.com/ChromeDevTools/devtools-frontend/blob/main/front_end/models/emulation/EmulatedDevices.ts) and [iOS Resolution](https://www.ios-resolution.com/).

Open [Assets](../gallery/index.html#assets) to preview the embedded WebP scenes and download standalone SVG maps, vehicles, illustrations and icons. The source PNGs remain in design/art. The icon sheet reads from the same paths as the screens.

## Review script

1. Choose Get started and Continue with Google. This creates a demo session without authentication. Choose Customer and Pickup location.
2. Check the pickup, delivery and weight. Send the request and continue as Driver.
3. Complete setup with four sample attachments. Review as admin and request a clearer registration. Return as Driver and replace just that sample.
4. Resubmit, approve, open Work and go online. Open the job and accept it or make a counteroffer. The customer must agree to a revised amount.
5. Mark arrival. Switch to Customer to display the pickup code. Return to Driver and enter it. Under Customer, try Track delivery and simulate a lost signal.
6. Verify delivery with the second code. Report cash as Customer. Check Driver earnings before and after confirming the payment.
7. New booking replaces the last order and preserves driver setup. Reset from a booking clears both. Quick test skips setup for an isolated booking test on a fresh demo.

## Scope

Use one tab. A refresh of the guided demo opens role selection. Local storage holds one booking, its event history, sample document flags and driver status. Use fictional addresses. There is no upload, real account, GPS feed, remote approval, payment collection or cross-device sync. Driver earnings describe only the latest booking. Driver identity, vehicle, carton quantity, route geometry and prices are fixtures. The admin queue models one registration correction.

## Build and test

From the repository root, use Node.js and npm. Run `npm ci` to install the pinned version of sharp before the first build.

    node gallery-src/build.cjs
    node gallery-src/preview.cjs

Rebuild after changes and refresh the browser. For regression runs, use Python with Playwright and Chromium installed.

    python gallery-src/check_flow.py
    python gallery-src/check_journey.py

The first covers the direct booking, cancellation, code limits, counteroffer, delivery hold and cash dispute. The second covers the guided entry, approval gate, correction, tracking, collection and retained setup. Both run at 320 × 568, 390 × 844 and 1440 × 900.
