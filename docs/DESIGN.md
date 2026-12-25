# Sozo gallery design reference

Use Mubashir’s [original screen gallery](../gallery/index.html) as the source of truth for Customer, Driver, Admin and all new shared components. Inspect the rendered screen, including the final CSS overrides. Preserve its hierarchy, artwork, rounded sheets, tabs, motion and scrolling. Keep the responsive desktop layout for A01. Historical colour reviews are separate experiments.

[Shared colours](../packages/ui/index.tsx) follow the rendered gallery at 390 × 844.

| Use | Colour |
| --- | --- |
| Pages, sheets and text on dark actions | White `#FFFFFF` |
| Text, selected tabs and D11 Go online | Ink `#111923` |
| C01 Find a carrier | `#10141B` |
| Input groups, time selector and shortcuts | Mist `#F3F4F6` |
| Secondary text and borders | `#505966` and `#DFE3E4` |
| Pickup, notification dot and play icon | Saffron `#FFBF24` |
| Post a load icon background | `#FFF0C3` |
| Route accents | Deep blue `#173553` |

Android development reserves room for Expo tools. The current entry screens are partial implementations.

## Shared components

Import reusable controls from `@sozo/ui`. [Base components](../packages/ui/base.tsx) hold the palette, shared styles, icons, actions, phone layout, tabs, artwork and sheet. [Form and feedback controls](../packages/ui/controls.tsx) and [motion](../packages/ui/motion.tsx) are shared across the workspaces.

Use the shared skeleton for dynamic lists. Add placeholders that match each other dynamic section when implementing its screen. Keep real request status and retries in the calling screen. Reduced motion disables the moving shimmer, animated toggle, fades and sheet slides. Full screen transitions and real data belong to their individual flows.

The UI package copies design/art/day.png and renders the original gallery van and map locally. Icon paths come from gallery-src/gallery.template.html and screens.js. No runtime dependency on the prototype.
