# Measured Design

**Vibe design is out.** Measured Design is an open-source agent skill that designs websites the way a senior designer-engineer does: it studies the sites you love, measures them from their live CSS, prototypes the risky parts, writes a spec with a reason for every choice, builds with your real content, and proves the result with automated checks.

It works with **Claude Code**, **Claude.ai**, and any coding agent that reads the open `SKILL.md` format (Codex, Cursor, Gemini CLI and others).

```
you:   I run a tiny bakery in Lisbon. One-page site, works on phones. I love the calm
       of aesop.com and the warmth of tartinebakery.com. (facts: hours, address, prices)
agent: (captures and measures Tartine, writes a truth ledger from your facts, tests three
        open font pairings in a lab, writes DESIGN.md, builds, reviews its own screenshots)
       Contrast: 0 failures, tightest pair 5.10:1. Layout: 320 to 1440px clean, CLS 0.
       Reduced motion: 3 of 3 screens still. Aesop blocked automated browsers, so
       nothing from it is measured; its influence is marked as recalled.
```

That is a real run from the test suite, not a mock-up.

## Why AI-made websites look AI-made

They are built from guesses: a default font, a default palette, a template layout, numbers nobody checked, copy that could describe any product. Asking for "something like Stripe" gets you an impression of an impression.

Measured Design replaces each guess with evidence:

| Instead of | It does |
|---|---|
| Guessing what "like Linear" means | Reads Linear's computed styles: 64px headings at weight 510, -0.022em tracking, 128px section padding, the exact greys and how much of the page each covers |
| Inventing numbers and testimonials | Keeps a truth ledger: every claim on the page traces to a source, with the wording it is allowed to use |
| Betting the page on an untried effect | Prototypes it first as a one-file lab, checking its frame rate, mobile behaviour and reduced motion |
| Defaults nobody chose | A spec where every value has a reason, and a log of every default it broke and why |
| "Looks good to me" | Checks that read real pixels: contrast behind every line of text, sideways scroll at five widths, layout shift, reduced motion, pixel-exact screenshot baselines |

It has **no house style**. Every visual decision comes from your references, your product and your feedback, so two projects with different references come out looking nothing alike.

## How it works

1. **Brief:** at most three questions: who it is for, which sites they love (or hate), and hard constraints.
2. **Truth:** reads your product (repo, docs, UI, data) and writes a ledger of what can be claimed.
3. **References, measured:** captures each reference (desktop hero, full page, mobile, scroll depths) and measures its type, colour, spacing, shape, buttons, motion, breakpoints and declared tokens. Then it names each site's *signature moves* and combines moves from several sites with the product's own character, so the result is new rather than a clone.
4. **Direction and labs:** one paragraph of direction, and a throwaway prototype for anything risky.
5. **Spec:** `DESIGN.md` with concrete tokens and components, plus a decision log.
6. **Build:** tokens first, real content, every state, motion that respects reduced-motion preferences.
7. **Verify:** looks at its own screenshots at several widths, then runs the checks and fixes causes, not symptoms.
8. **Feedback becomes versions:** finds exactly what you meant by "looks off", changes one thing, shows before and after, and remembers your taste.

## Install

**Claude Code (plugin):**

```
/plugin marketplace add sahanaa0420/measured-design
/plugin install measured-design@measured-design
```

**Claude Code (manual), or any agent that supports skills:** copy `skills/measured-design/` into your agent's skills folder (for Claude Code, `~/.claude/skills/measured-design/` for all projects, or `.claude/skills/measured-design/` in one project).

**Claude.ai:** zip the `skills/measured-design` folder and upload it under Settings, Capabilities, Skills.

The measuring and checking scripts need Node 18+ and Playwright, once per project:

```bash
npm i -D playwright && npx playwright install chromium
```

## Use it

Just ask for design work. The skill triggers on requests like:

- "Build a landing page for my app. I like the calm of linear.app and the warmth of mailchimp.com."
- "Our pricing page looks generic and AI-made. Make it feel premium."
- "Redesign my portfolio. Here are three sites I love: ..."
- "Restyle the dashboard so it matches these screenshots."

## The scripts

Six zero-config Node scripts in `skills/measured-design/scripts/`. They work on any URL, including your own `localhost`, and exit non-zero on failure so they also fit in CI.

| Script | Answers |
|---|---|
| `capture.mjs` | What does it look like? A consistent screenshot set per site: hero, full page, mobile, scroll depths, chosen elements, light or dark |
| `measure.mjs` | What are its exact design decisions? Type roles, fonts, type scale, colours by painted area, accent candidates, radii, shadows, content edge, section rhythm, buttons, transitions, breakpoints, `:root` tokens. Markdown and JSON |
| `contrast.mjs` | Can every piece of text be read? Hides the text, screenshots the page, and measures each line against the real pixels behind it, so text over gradients, images and canvas art is measured, not skipped |
| `layout.mjs` | Sideways scroll, layout shift (CLS), unsized images, small tap targets and tiny text, at 375 to 1440px |
| `motion.mjs` | Does the page hold still for people who ask it to? Which animations keep running? |
| `freeze.mjs` | Did anything change since the accepted version? Exact screenshot baselines with diff images |

## FAQ

**What is Measured Design?**
An open-source skill (a set of instructions, templates and scripts) that teaches an AI coding agent a complete web design process: brief, truth ledger, measured reference research, technique labs, a written spec, a token-first build, automated verification, and versioned feedback rounds.

**How is this different from asking an AI to "make it look like Stripe"?**
That request makes the model guess from memory. Measured Design opens the actual sites, reads their computed CSS, and works from the numbers. It also combines several references with your product's own character instead of imitating one site, and it checks the result with scripts rather than declaring it done.

**Does it copy websites?**
No. References are treated as evidence for decisions, not templates. The skill takes *moves* (reusable decisions like a type pairing, a spacing rhythm or a way of showing product UI) from several sites, never assets, illustrations, logos, copy or identity, and it substitutes open fonts for commercial ones.

**Does it have a visual style?**
No. It is a process. The look comes from your references and your product. A brutalist portfolio and a calm banking dashboard both come out of it, looking nothing alike.

**Do I need references?**
They help most, but no. Without any, it proposes six to nine candidate sites across a few directions, captures them, and lets you point at what you like.

**Can it redesign an existing site?**
Yes. It captures and measures your current site as "reference zero", so every change is deliberate and visible.

**Does it work for dashboards and app UI, not just landing pages?**
Yes. The process is the same; the truth ledger matters even more, because dashboards are made of data.

**What does it check automatically?**
Text contrast (WCAG 2.x, against the real pixels), horizontal overflow at five widths, cumulative layout shift, small tap targets, reduced-motion stillness, and pixel-level regressions against accepted screenshots.

**Which agents does it work with?**
Claude Code and Claude.ai directly, and any agent that loads `SKILL.md` skills. The scripts are plain Node and run anywhere Playwright runs.

## Repository layout

```
skills/measured-design/
  SKILL.md                 the method (start here)
  references/              one file per phase, plus an AI-tells audit
  scripts/                 capture, measure, contrast, layout, motion, freeze
  assets/templates/        brief, truth ledger, reference sites, DESIGN.md, decisions, review checklist, lab.html
.claude-plugin/            marketplace manifest for one-command install in Claude Code
```

## Contributing

Issues and pull requests are welcome, especially new checks, better measurements, and reports of sites where `measure.mjs` reads something wrong (include the URL and what you expected).

## License

MIT
