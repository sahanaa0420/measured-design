# Review checklist

<!-- Before every hand-off. Report results with numbers; say what you did not check. -->

## Truth
- [ ] Every number, name, logo and quote traces to the truth ledger
- [ ] Caveats sit beside their numbers
- [ ] Mock UIs use real nouns and example data
- [ ] Gaps are listed under "Needs real content", not filled with invention

## References
- [ ] The chosen moves are visible in the build
- [ ] Nothing could be mistaken for a reference site; no copied assets, copy or identity
- [ ] Side by side with each reference at 1440 and 390: as calm, as confident, as disciplined

## Visual system
- [ ] Type: roles match DESIGN.md at both widths; display tracking tuned; no stray weights
- [ ] Colour: only palette tokens; the accent is rare enough to mean something
- [ ] Space: values on the scale; section rhythm intended; alignment edges consistent
- [ ] Shape and depth: radii and shadows follow the rules
- [ ] Imagery: real product, real data, or art that serves the story

## Behaviour
- [ ] States: hover, focus-visible, active, disabled, loading, empty, error
- [ ] Motion has a purpose; still and meaningful under reduced motion; continuous motion can pause and stops off screen
- [ ] Theme switch (if any) without flash or layout shift

## Checks (numbers in the report)
- [ ] contrast.mjs: every theme, 1440 and 390
- [ ] layout.mjs: 375 to 1440
- [ ] motion.mjs
- [ ] freeze.mjs (once a version is accepted)
- [ ] Project lint, types, tests, build

## Review gate (Phase 7)
- [ ] Showed where to open it, screenshots at 1440 and 390 in every theme, check numbers, placeholders
- [ ] Asked "good to build, or what should change?" and waited
- [ ] Approved version recorded and frozen

## Production parity (Phase 8)
- [ ] Stack asked once (or taken from the codebase) and recorded
- [ ] Production build served, not the dev server
- [ ] freeze.mjs against the approved baseline: differences explained
- [ ] contrast, layout and motion rerun on production; lint, types, build pass
- [ ] Run and deploy commands in the hand-off; nothing deployed without the user

## Copy
- [ ] Specific, in the product's voice, sentence case where it fits the references
- [ ] AI-tells audit done; kept tells written down with a reason
