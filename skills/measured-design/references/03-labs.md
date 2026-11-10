# Phase 3: Direction and labs

## The direction

One paragraph in `design/decisions.md`, plus:
- three adjectives the result must earn;
- one sentence on what it is not ("not a dark-mode SaaS template", "not playful");
- the moves it is built from, each tagged with its reference;
- the one signature element: the thing someone would describe to a friend.

If the brief allows two very different directions and the user's references do not settle it, build both as labs (below) and show them. A user who says "I'll know it when I see it" is telling you to show them.

## When to build a lab

Build one for anything the design depends on that you have not shipped and measured before: WebGL or canvas scenes, shaders, 3D (CSS or real), scroll-driven or physics motion, generative or pixel art, dithering and grain, variable-font effects, unusual grids, custom cursors, complex SVG animation, heavy blur and glass. Skip it for well-trodden UI.

## How

One self-contained HTML file per technique in `design/labs/` (start from `assets/templates/lab.html`):
- **Real content** from the truth ledger, never lorem: a technique that works on placeholder text often fails on a real 11-word headline.
- **Two or three live controls** for the parameters you are unsure of (size, speed, density, colour) so you and the user can tune by eye, then write the chosen values down.
- **The constraints switched on:** a reduced-motion toggle, the mobile width, the theme(s) it must live in.
- **A frame-rate readout** (the template has one). Aim for a steady 60fps on a mid laptop and no long main-thread tasks; a decoration that janks scrolling is a defect, not a style.

Capture it with `capture.mjs file:///.../design/labs/x.html` or by serving the folder.

## Judging a lab

Keep, adapt or drop, and write one line on why in `design/decisions.md`:
- Does it serve the brief's audience and the story, or only the designer?
- Is it legible at mobile width?
- Does it hold a meaningful still frame for reduced motion?
- Does it hit the frame budget, and can it pause when off screen?
- Does it make the text around it harder to read? (Run `contrast.mjs` on the lab.)
