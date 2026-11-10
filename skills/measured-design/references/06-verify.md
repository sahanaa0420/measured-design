# Phase 6: Verify

Two halves: looking, and checking. Neither replaces the other. Checks catch what eyes skip (a 4.2:1 caption, a 3px sideways scroll at 375px); eyes catch what checks cannot (a hierarchy that reads wrong, a section that feels empty, an awkward crop).

## Serving the page

Checks need the page over HTTP. Use the project's dev server, or for static files something like `python3 -m http.server <port> --directory <dir>`. Pick a free port, note the process ID you started, and stop that process (`kill <pid>`) when done. Never stop servers by pattern (`pkill -f ...`): another project, or another agent, may be using a similar one.

## Looking: the self-review loop

After each meaningful change:
1. `node scripts/capture.mjs http://localhost:3000/ --out design/review --depth 8` (add `--dark` or a query for each theme).
2. Open the shots. Desktop first, then mobile. Read the page top to bottom as the audience in the brief.
3. Zoom into anything suspicious: crop the screenshot around it at 2x or 3x. Edges, alignment, the space between a heading and its text, icons next to text, the fold.
4. Put the shot next to the matching reference shot at the same viewport. Is the rhythm as calm? The type as confident? The accent as disciplined?
5. Fix, and shoot again. Do not show the user a screen you have not looked at.

Sanity-check a check once: break something on purpose (a low-contrast colour, an over-wide element) and confirm the script catches it. A check that cannot fail proves nothing; if a script ever reports zero elements or an empty page, the page probably did not load.

## Checking

| Check | Run | Pass |
|---|---|---|
| Contrast | `contrast.mjs <url> --widths 1440,390` per theme | No median under 4.5:1 (3:1 large text); review every "uneven" line by eye |
| Layout | `layout.mjs <url>` | No sideways scroll at any width, CLS under 0.1, no tap target under 24px at 375 |
| Motion | `motion.mjs <url>` | Every screen still under reduced motion |
| Freeze | `freeze.mjs --base <url> --routes ... --variants ...` | Exact, once a version is accepted; every later diff is either intended (update the baseline) or a regression |
| Project | lint, types, tests, build | Green |

Reading failures:
- **Contrast:** change the token, not the element. "Uneven" means text crosses a busy area of an image or art: add a scrim, move the text, or calm the art behind it.
- **Sideways scroll:** the report names the element past the edge; fix its width or its overflow, never hide overflow on `body` to mask it.
- **Layout shift:** reserve the space of whatever loaded late.
- **Motion:** the report names the animation still running; gate it on the preference.
- **Freeze:** read the diff image (changes in magenta) and the bounding box. Whole-page diffs after a content change are expected; a one-pixel column at an element edge is usually a half-pixel position.

## Review checklist

Before every hand-off, go through `assets/templates/review.md`: truth (no invented content), references (moves visible, nothing cloned), type, colour, space, motion, states, responsiveness, accessibility, performance, copy, and the AI-tells audit. Report what you checked with numbers ("contrast: 0 failures across 2 themes and 2 widths; layout: 5 widths clean, CLS 0.002"), and say plainly what you did not check.
