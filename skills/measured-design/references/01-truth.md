# Phase 1: Truth

The page is a set of claims. Readers forgive a plain design far sooner than one invented number, one fake logo or one testimonial nobody gave. So before deciding how anything looks, find out what is true and what you are allowed to say.

## Where truth lives

Read whatever exists, in roughly this order of trust:
1. **The product itself.** The repo (README, docs, CLI help, config, fixtures and seed data, test names), the running app's UI strings, real screenshots or recorded sessions, API responses.
2. **What the user gave you.** Their brief, metrics, customer quotes with permission, pricing, brand guidelines.
3. **Public, attributable sources.** Their changelog, docs site, published case studies.

Prefer the product's own captures over descriptions of it. A real terminal transcript, a real dashboard row or a real error message is better proof than any marketing sentence, and it is better visual material too.

## The truth ledger

Write `design/truth.md` from `assets/templates/truth.md`. One row per claim you might make:

| Claim | Evidence | Say | Never say |
|---|---|---|---|
| Cuts duplicate work | `docs/eval.md:40`, one controlled test, 4 agents, 10 runs each | "87% fewer duplicate implementations in one controlled test" | "87% less duplicate work", "eliminates duplication" |

The "Never say" column is where honesty is decided: the overclaim, the missing caveat, the absolute word ("secure", "tamper-proof", "instant") the evidence does not support. Caveats travel with their numbers; if a caveat will not fit beside a number, the number does not go on the page.

Also collect:
- **The product's nouns.** What it calls its things (rooms, workspaces, projects, policies, runs). Use them verbatim in copy, labels and example data. They teach the product and they make the page impossible to mistake for a template.
- **Real example data.** Names, paths, IDs, amounts and statuses from fixtures, seed data or captures. Use those in every mock UI, chart and table.
- **Voice.** How the product already speaks in its UI and docs: sentence length, formality, humour. The page should sound like the same company.

## When content is missing

Do not invent it, and do not use lorem ipsum. Use the real nouns with honest placeholders ("Customer quote here", or a real but anonymised internal example) and list every gap under "Needs real content" in `design/decisions.md`, so the user knows exactly what to supply. Never invent: metrics, customer counts, logos, testimonials, awards, press quotes, team members, security certifications, or dates.

## Copy rules that come from truth

- Specific beats impressive: "Runs on your own server" beats "Enterprise-grade security".
- Plain verbs, present tense, the reader as "you".
- Audit hype vocabulary (see `ai-tells.md`): each such word is usually standing in for a fact you have not found yet. Find the fact.
- Status shown in UI mockups uses words and glyphs, not colour alone.
