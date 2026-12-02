# Phase 7: Review gate, then feedback becomes versions

## The gate

After Phase 6, stop and hand the prototype over. Show, in this order:
1. Where to open it: the file path and the local URL.
2. Screenshots at 1440 and 390, in every theme.
3. The direction in one line.
4. Check results with numbers, including anything that failed.
5. What is still a placeholder.

Then ask one question: "Is it good to build for production, or what should change?" With a question tool, the options are "Looks good, build it" and "Changes needed" (details through "Other"). Wait for the answer; approval is the user's to give. After each round of changes, come back here with the before and after and ask again. When they approve: record the approved version, freeze it (`freeze.mjs --update`), and go to Phase 8.

## Feedback

Users rarely speak in tokens. "It looks odd" is precise once you find what they are looking at; your job is to find it, not to make them translate.

## The routine

1. **Locate.** If they sent a screenshot, find that exact element in the code. If not, shoot the page and look where they would have been looking (usually the first screen, or the newest change).
2. **Diagnose with numbers.** Measure the thing: its contrast, size, spacing to neighbours, alignment against the grid, its colour against the palette, its motion curve. The odd one out is usually visible in the numbers.
3. **Change one thing,** at the token or component level where possible, so the fix applies everywhere it should.
4. **Show it:** before and after at the same viewport, cropped to the spot.
5. **Record it** in `design/decisions.md` under the current version.

## Vague phrases and their usual causes

| They say | Look for |
|---|---|
| "Looks odd / off" | An outlier: a misaligned edge, a spacing value off the scale, a colour not in the palette, an element sitting on a half pixel, a crop that cuts a face or a word |
| "Too much / busy / noisy" | Too many accents, moves or competing visuals per screen; uniform emphasis. Remove, don't shrink |
| "Boring / flat / generic" | The signature move is too timid or missing; defaults showing (see `ai-tells.md`); weak scale contrast between display and body |
| "Make it pop" | Hierarchy and contrast: a bigger step between the headline and the rest, one stronger accent, more space around the hero |
| "Too dark / too bright" | Canvas and surface values; step them gradually and recheck contrast |
| "Cheap" | Type (default faces, untuned tracking, too many weights), cramped spacing, low-resolution or inconsistent imagery |
| "Stiff" (motion) | Linear timing, everything moving in unison, no follow-through. Add easing, stagger, lag and slight variation |
| "Not unique / like everyone else" | Nothing rooted in this product. Find a visual idea in its data, nouns or story |
| "I don't like it" (no reason) | Build the strongest alternative you can and show both; their choice is the reason |

## Habits

- **Make a call.** A menu of options in reply to vague feedback hands the design back to the user. Pick, build, show; offer the alternative in one line.
- **One version per round.** v1, v2, v2.1: what changed and which note caused it. Supersede earlier rules explicitly instead of leaving contradictions.
- **Switch off, don't delete,** until the replacement is accepted.
- **Remember taste.** Their words go under "Taste" in `design/decisions.md` (and in your memory, if you have one). "Loved the playful interactions; called the motion stiff" will shape the next ten decisions.
- **Freeze what they accept** (`freeze.mjs`), so the next round cannot quietly break it.
- **Praise is data too.** When they say a part is great, write down what it is, so it survives the next change.
