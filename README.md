# Measured Design

[![MIT license](https://img.shields.io/badge/license-MIT-black)](LICENSE)
[![Version 0.2.0](https://img.shields.io/badge/version-0.2.0-black)](https://github.com/sahanaa0420/measured-design/releases)
[![Claude Code plugin](https://img.shields.io/badge/Claude_Code-plugin-black)](#install)
[![SKILL.md](https://img.shields.io/badge/format-SKILL.md-black)](skills/measured-design/SKILL.md)

**Vibe design is out.** Measured Design is an open-source agent skill that designs websites the way a senior designer-engineer does: it asks you up to three sharp questions, studies the sites you love, measures them from their live CSS, prototypes the risky parts, writes a spec with a reason for every choice, builds with your real content, proves the result with automated checks, and only builds the production version, in a stack it recommends, once you've approved the design.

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

## Quick start

In Claude Code:

```
/plugin marketplace add sahanaa0420/measured-design
/plugin install measured-design@measured-design
/measured-design landing page for my app, light theme like notion.com, dark like linear.app
```

It asks up to three questions, builds and checks a prototype, asks for your approval, then builds production in a stack you pick. Other agents and Claude.ai: see [Install](#install). The full walkthrough is in [How to use it](#how-to-use-it).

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

0. **Intake:** one round of at most three questions, before any research or code. It asks only what would change the result (who the page must convince, what real proof exists, where the main button goes), each with a recommended answer you can accept in one click.
1. **Brief:** your answers, plus any assumptions it had to make, written down where you can overrule them.
2. **Truth:** reads your product (repo, docs, UI, data) and writes a ledger of what can be claimed.
3. **References, measured:** captures each reference (desktop hero, full page, mobile, scroll depths) and measures its type, colour, spacing, shape, buttons, motion, breakpoints and declared tokens. Then it names each site's *signature moves* and combines moves from several sites with the product's own character, so the result is new rather than a clone.
4. **Direction and labs:** one paragraph of direction, and a throwaway prototype for anything risky.
5. **Spec:** `DESIGN.md` with concrete tokens and components, plus a decision log.
6. **Prototype:** plain HTML, CSS and JS (or your existing codebase): tokens first, real content, every state, motion that respects reduced-motion preferences.
7. **Verify:** looks at its own screenshots at several widths, then runs the checks and fixes causes, not symptoms.
8. **Review gate:** shows you the prototype, screenshots and check results, and asks: good to build, or what should change? Each change is located exactly ("looks off" becomes a measured fix), shown before and after, and recorded as a version, until you approve.
9. **Stack and production:** recommends one stack for your project (Astro, Next.js, keep it static, or whatever your codebase already uses), asks you once, then ports the approved design without redesigning it and proves the production build still matches, pixel for pixel.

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

## How to use it

### Start it

In Claude Code, call it by name with your request:

```
/measured-design Landing page for AgentFlow AI, our multi-agent workflow platform.
Light theme like notion.com, dark theme like linear.app. (paste your product description)
```

Or just ask for design work; the skill triggers on its own for requests like:

- "Build a landing page for my app. I like the calm of linear.app and the warmth of mailchimp.com."
- "Our pricing page looks generic and AI-made. Make it feel premium."
- "Redesign my portfolio. Here are three sites I love: ..."
- "Restyle the dashboard so it matches these screenshots."

### What happens next

You're asked for input at three moments. Everything in between runs on its own.

| When | It asks | You answer |
|---|---|---|
| **1. At the start** | Up to three questions, such as who the page must convince first, what real proof you have, and what the main button should do. Each has a recommended option. | Click an option per question, or type your own. "Defaults are fine" is a complete answer. |
| **2. After the prototype** | It shows you where to open the prototype, screenshots at desktop and mobile in every theme, and the check results, then asks: **good to build, or what should change?** | "Looks good", or describe what to change ("the hero feels busy", "make the dark theme warmer"). It fixes, shows before and after, and asks again until you approve. |
| **3. Once, after approval** | Its recommended production stack, with a one-line reason and two alternatives. If your project already has a stack, it tells you which one it found and skips this question. | Pick one, or "you choose". It builds, then proves the production version matches the approved prototype. |

### A short session (illustrative)

```
you:    /measured-design landing page for AgentFlow AI, light like notion.com, dark like linear.app
agent:  Three quick questions:
        1. Who should this page convince first?   [Teams evaluating automation (Recommended)] [Developers] [Ops leads]
        2. What real proof can the page show?     [None yet, keep it to the product (Recommended)] [Screenshots] [Logos] [Metrics]
        3. What should the main button do?        [Waitlist] [Book a demo] [Sign up] [Placeholder for now (Recommended)]
you:    (clicks the recommended options)
agent:  (measures Notion and Linear, writes the truth ledger, DESIGN.md, builds and checks the prototype)
        Prototype: index.html (http://localhost:4173). Screenshots: light and dark, 1440 and 390.
        Contrast 0 failures, layout clean at 375 to 1440, reduced motion 7 of 7 still.
        Placeholders: CTA link, logo. Good to build, or what should change?
you:    the plan section feels detached, otherwise great
agent:  (fixes it, shows before and after) Better? ... you: yes, build it
agent:  Stack: Astro (Recommended): mostly static page, the live console becomes one small island.
        Or Next.js if your app will live in the same repo, or keep the static HTML.
you:    astro
agent:  (ports it, then checks production against the approved prototype) Parity: 4 of 4 shots
        match; contrast, layout and motion all pass. Run: npm run dev. Deploy: npm run build, then ...
```

### Tips

- **Give it URLs** of sites you love, and say what you love about each. It measures them from their live CSS.
- **Give it real facts:** features, prices, hours, numbers. It won't invent proof, so anything missing becomes a clearly marked placeholder.
- **In a hurry?** Say "no questions" and it skips the intake, writing its assumptions at the top of its first report instead.
- **Already have a codebase?** It builds the prototype inside it, and there's no stack question.
- **Where things land:** `design/` (brief, truth ledger, measured references, decisions, screenshots), `DESIGN.md` (the spec), and your page or app code.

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

**Will it ask me a lot of questions?**
No. One round of at most three at the start, one "good to build, or what should change?" after the prototype, and one stack question after you approve. You can skip the first round by saying "no questions".

**Which stack does it build in?**
Whatever your project already uses. For a new project it recommends one from the job (Astro for a mostly static marketing site, Next.js when an app will share the codebase, plain HTML for a single page you just want to host) and asks you once. It never deploys anything without you.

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
tests/                     regression checks for the scripts
.claude-plugin/            marketplace manifest for one-command install in Claude Code
```

## Contributing

Issues and pull requests are welcome, especially new checks, better measurements, and reports of sites where `measure.mjs` reads something wrong (include the URL and what you expected).

Before a pull request that touches the scripts, run the regression checks (needs Playwright, as above):

```bash
node tests/contrast.test.mjs
```

## License

MIT
