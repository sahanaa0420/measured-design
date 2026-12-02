# Phase 5: Build

## Order

1. **Tokens** as CSS custom properties with semantic names (from DESIGN.md). Components never contain raw colours, sizes or durations.
2. **Primitives and components:** button, link, type styles, layout container, the recurring card or row, form controls, status. Build them with all states (hover, focus-visible, active, disabled, loading, empty, error) from the start.
3. **The page skeleton with real copy** from the truth ledger, every section in place, plain.
4. **The signature visual,** ported from its lab.
5. **Motion.**
6. **Responsive passes** at the widths where the layout actually changes (check 375, 768, 1024, 1280, 1440).

Shoot and look after each step (see `06-verify.md`); problems are cheapest when they are one step old.

## Themes and modes

If there is more than one theme, keep structure, spacing and content identical and change only token values (and, if the direction calls for it, the art). Set the theme before first paint with a tiny inline script in `<head>` so there is no flash; respect the system preference when the user has not chosen. Let a `?theme=light` or `?theme=dark` query parameter override both, so `freeze.mjs --variants "light=theme=light,dark=theme=dark"` and `contrast.mjs --query theme=dark` can shoot each theme. Run every check in every theme.

## Motion that behaves

- Every animation has a purpose you could write in DESIGN.md: feedback, orientation, continuity, or delight that the brief asked for.
- `prefers-reduced-motion: reduce` gets a meaningful still frame, not a missing element.
- Continuous motion runs only while it is on screen and the tab is visible (IntersectionObserver plus `visibilitychange`), and gets a visible pause control.
- Prefer transform and opacity; avoid animating layout properties.
- Physics beats keyframes for anything that reacts to the pointer: a spring with some lag and variation reads as alive, a linear tween reads as stiff.

## Performance

- Heavy visuals (canvas, WebGL, video, large libraries) load lazily, after a static first paint that already looks finished, ideally a still rendered on the server from the same drawing code.
- Reserve the space of anything that loads late (images with width and height, slots with fixed heights) so nothing shifts.
- Self-host fonts, subset them, preload the one or two faces above the fold, use `font-display: swap`.

## Pixel hygiene

- Text-bearing elements centred with `translate: -50%` land on half pixels when their width is odd: soft edges, and flaky screenshot diffs. Use `translate: round(-50%, 1px)` or position on whole pixels.
- Pixel art and dithering need integer scaling (`image-rendering: pixelated`, CSS sizes that are whole multiples).
- When a CSS fix "does nothing", check the computed style: specificity and stylesheet order beat intent more often than bugs do.

## Accessibility basics (not optional)

Semantic landmarks and heading order; visible focus; everything reachable and operable by keyboard; labels on every control; status shown as text or glyph and colour, never colour alone; decorative art `aria-hidden` with its information available as text nearby; touch targets at least 24px (44px preferred) on mobile; no horizontal scrolling at 320 to 375px.

## Changing direction mid-build

When a direction or component is replaced, switch the old one off behind a flag or attribute instead of deleting it, until the user has accepted the new one. Users often want "the old hero, but with the new colours".
