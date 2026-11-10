# Phase 4: Spec

Two files. `DESIGN.md` says what the design is; `design/decisions.md` says why, and how it changed. Write both before building, keep both current while building, and let anyone (another agent, a teammate, you next month) rebuild the page from them.

## DESIGN.md

Start from `assets/templates/DESIGN.md`. Number the sections so code comments can point at them ("DESIGN 4.2"). Every value is concrete:

- **Colour roles, not colours.** `--bg`, `--surface`, `--surface-raised`, `--text`, `--text-dim`, `--border`, `--accent`, `--accent-text` (accent tuned for text contrast), status colours. Each with its value and, where measured, its source.
- **Type roles.** Display, h2, h3, lead, body, small, mono, label: family, size, weight, line height, tracking, case, at desktop and mobile.
- **Space.** A scale, the section padding, the container widths, component density.
- **Shape and depth.** Radii by component, border versus shadow rules, elevation steps.
- **Motion.** Durations and easings by purpose (hover, layout, entrance), what may move continuously, the reduced-motion rule.
- **Components.** Each with variants and states.
- **Page blueprints.** Section order, each section's single job, its content source in the truth ledger, its visual.
- **Accessibility floor, copy rules, review checklist.**

## design/decisions.md

Start from `assets/templates/decisions.md`. The sections that earn their keep:
- **Settings:** one line each, "choice: why". If the why is "it's common", reconsider.
- **Defaults broken:** wherever you overrode the brief, a reference, or common practice, with the evidence. This is where measured contrast failures, impossible requests and taste calls are recorded, so nobody has to rediscover them.
- **AI tells kept on purpose:** any pattern from `ai-tells.md` you used anyway, and the reason it is right here.
- **Builder calls:** decisions you made without asking, so the user can overrule them in one read.
- **Needs real content.**
- **Versions:** v1, v2... what changed, and which piece of feedback caused it.
- **Taste:** what the user has said they love and hate, in their words.

## Contrast on paper

Before building, compute the ratio of every text token against every background token it will sit on (any WCAG calculator, or a ten-line script). Body text needs 4.5:1, large text (24px, or 18.66px bold) and UI component edges need 3:1. Brand colours often fail as text; give them a text-tuned sibling (`--accent-text`) rather than dropping them. Check every theme. This takes minutes and saves an afternoon of overrides.
