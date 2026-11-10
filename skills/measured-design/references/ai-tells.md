# AI tells: an audit, not a ban list

These patterns are common in generated UI because they are the statistical middle. None is wrong in itself. Each becomes a tell when it is there by default rather than by decision. Audit the build against this list; for each tell you find, either replace it with a decision drawn from your references and truth, or keep it and write the reason under "AI tells kept on purpose" in `design/decisions.md`.

## Type
- The default sans (Inter, Geist, Roboto, system-ui) chosen because nothing else was considered. Fine when a reference uses it and it was measured.
- Display type at default tracking and line height: large text needs tightening.
- Every heading the same weight; four or more weights in use with no system.
- A serif dropped into one word of a sans headline for "interest".

## Colour
- Purple-to-blue or neon gradients; glows behind buttons; gradient text by default.
- Grey text on grey surfaces that fails contrast.
- An accent used everywhere, so it marks nothing.
- Pure black (#000) with pure white text, or a palette with no relationship to the references.

## Layout
- The template page: centred hero with a badge, two buttons, a logo strip, three equal feature cards with icons, a testimonial carousel, pricing in three columns, an FAQ accordion, a gradient call to action.
- Everything in a rounded card with a shadow.
- Identical section padding and identical section structure all the way down.
- Bento grids filled with filler.

## Imagery
- Abstract 3D blobs, spheres and waves with no meaning; generic isometric illustrations; stock photos of people pointing at screens.
- Emoji or random icon-library glyphs as feature icons.
- Fake product screenshots with made-up data.

## Copy
- Hype words standing in for facts: seamless, powerful, effortless, robust, cutting-edge, revolutionary, next-gen, supercharge, unlock, elevate, leverage, empower, game-changer, world-class, best-in-class.
- Openers like "In today's fast-paced world".
- Invented numbers ("10x faster", "trusted by 10,000 teams"), invented logos and testimonials.
- Title Case Everywhere; em dashes sprinkled through every sentence; three-item lists by reflex.

## Motion
- Every element fading up on scroll with the same timing.
- Infinite floating, pulsing and shimmering for no reason.
- Parallax for its own sake; scroll-jacking.

## Details
- One large radius and one large shadow on everything.
- Glass and blur on every surface.
- Badges ("New", "Beta") on things that are not new.
- Decorative dots, grids and noise added to fill space rather than to support a reference move.
