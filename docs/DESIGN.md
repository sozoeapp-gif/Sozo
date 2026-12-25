# Citron design

Follow Mubashir’s current C01 and D11 gallery and desktop A01 reference. Preserve hierarchy, rounded sheets, tabs and scrolling. Pixel-level review remains pending.

Shared colors live in packages/ui/index.tsx. Primary #D4EC74, page #F0F8CD from the 250% study, soft #E7F799, deep #304514, text #15191C and white cards. Success #22593E and error #952F22 retain labels. Android development reserves room for Expo tools.

The UI package copies design/art/day.png and renders the original gallery van and map locally. Icon paths come from gallery-src/gallery.template.html and screens.js. No runtime dependency on the prototype.
