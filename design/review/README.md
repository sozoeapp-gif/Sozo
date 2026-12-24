# Sozo · Visual review

[Compare three Graphite backgrounds on 25 screens](colour-preview.html) · [C08 preview](colour-options.png) · [Status colours](colour-states.png)

[Route detail](route-lines.png) shows City streets, Sunlit route and Dotted path. [More route designs](route-options.png) shows River crossing, Hill road and Roundabout. The checkbox switches sets and the comparison menu places any design or the original route in the third phone. The review checks text contrast for the main palette pairs and six status samples. These are proposals only. The prototype keeps its current colours. Rebuild the comparison with `node gallery-src/check_palette.cjs` using Chrome and playwright-core.

[Compare the reference, original and revision](index.html) · [Booking rehearsal](demo.png)

At 390 × 844, 13 of 20 frames have a direct concept. The other seven have regression captures only. These are visual judgments about composition and hierarchy. Generated typography, decorative pixels and inconsistent dimensions make an automated percentage misleading.

| Screen | Alignment | Revision or remaining difference |
|---|---|---|
| S01 Welcome | Close | Retained night artwork and large entry action. Crop varies with height. |
| S02 Google | Close | Sheet starts near 528 px, previously 481. More skyline and less empty panel. |
| C01 Home | Close | Heading 30 → 39 px, artwork 23 → 28% of height. Compact treatment on short phones. |
| C03 Pickup | Partial | Centred marker and richer streets. Schematic geography still differs. |
| C05 Load | Partial | Six illustrated boxes and consistent form sizes. SVG has less texture. |
| C08 Results | Partial | Vehicle silhouettes and prices read more distinctly. Illustrations remain flatter. |
| C16 Confirmation | Close | Prioritised total, route and action. Keep long summaries scrollable. |
| C19 Tracking | Partial | Clearer route contrast. Road geometry and live movement remain simulated. |
| C22 Payment | Close | Amount and method take priority over decoration. |
| D01 Registration | Close | Dedicated driver artwork and consistent entry controls. |
| D04 Documents | Partial | Folder moved ahead of heading. Simplified vector illustration. |
| D11 Work | Partial | Consistent map and controls. Test thumb reach on hardware. |
| D38 Earnings | Close | Stronger amount hierarchy and separate transaction list. Reduced gaps on short devices. |

Use ink #111923 for primary actions, saffron #FFBF24 with dark labels for emphasis, deep blue #173553 for routes and white for reading surfaces. This supersedes the green gallery proposal.

Check physical keyboard clearance, browser address-bar collapse, safe areas and enlarged text next. Keep scrolling at 320 × 568. Test on the same Wi-Fi with the computer's LAN address. Localhost on a handset refers to the handset. Use trusted HTTPS for real location testing later.

[Fold](fold.html) · [Three-screen preview](fold.png) · Standalone visual proposal for C01, D11 and A01. Run node gallery-src/check_fold.cjs after building the colour preview. No prototype changes.

[Colour-only review](colours-only.html) · [C08 comparison](colours-only.png) · This replaces Fold as the current proposal. Retain the original design. Run node gallery-src/check_colours_only.cjs after building colour-preview.html.

[Citron preview](citrus.html) · [C08](citrus-C08.png) · [C01](citrus-C01.png) · [D11](citrus-D11.png) · [A01](citrus-A01.png). Colour-only preview of 25 gallery screens in a single phone. Rebuild and check element positions and sizes with node gallery-src/check_citrus.cjs. No changes to the prototype.

Citron defaults to 250% of the original tint (#F0F8CD). The preview slider runs from 0% to 300%. Primary buttons remain #D4EC74. Active tabs and time selections use #C4EB39. Orange is removed from this preview.
