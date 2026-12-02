# Phase 8: Stack, once, then production

The approved prototype is the spec. This phase picks where it will live, asks the user once, ports it without redesigning, and proves the result still matches what was approved.

## Contents
1. Choosing the stack
2. Asking once
3. Defaults for what the answer leaves open
4. Porting without redesigning
5. Proving parity
6. The hand-off report

## 1. Choosing the stack

**A codebase exists:** it wins. Read `package.json` (next, astro, @sveltejs/kit, nuxt, @remix-run, vite with react or vue), the framework config, the CSS setup (Tailwind config, CSS modules, plain CSS) and the lockfile. A CMS or site builder (WordPress `wp-content`, a Shopify theme, Webflow export) counts too. Tell the user what you found and build there; there's no question to ask.

**No codebase:** recommend from the job, not from habit:

| The job | Recommend | Why | Alternatives |
|---|---|---|---|
| Marketing or landing page, mostly static, a few interactive pieces | **Astro**, plain CSS with the prototype's custom properties | Ships HTML with no JavaScript by default; each interactive piece becomes one small island; the prototype's CSS ports as is | Next.js if the team already writes React; keep static HTML |
| Product site that will grow an app: auth, dashboards, forms with server logic | **Next.js** (App Router), CSS modules or the prototype's CSS | One framework for the marketing pages and the app; server rendering; font and image handling built in | SvelteKit, Remix |
| One page, no team, no CMS, host anywhere | **Keep the prototype**: static HTML, CSS and JS, hardened | Nothing to maintain, and it's already verified | Astro |
| Content edited by non-developers (blog, docs, changelog) | **Astro** with content collections or a headless CMS | Markdown or CMS content renders to static pages | Next.js with a CMS |
| Dashboard or app screen backed by live data | **The app's framework**; else Next.js or Vite + React | The data layer decides; the design ports as components | SvelteKit |

Tie the recommendation to something in the brief ("mostly static, one interactive console → Astro keeps it HTML-first"), not to popularity.

## 2. Asking once

One question, after the user has approved the prototype. With the question tool:

- **Question:** "The design is approved. Which stack should I build the production version in?" (header "Stack")
- **Options:** your recommendation first, labelled "(Recommended)", with its one-line reason; then the two alternatives from the matrix, each with when it would be the better pick.

Without the tool, one message: the recommendation and reason, the two alternatives in a line each, and "say 'go' and I'll use the recommendation".

"You choose", "whatever's best" and "go" all mean your recommendation. Once answered, the question is closed: don't reopen it for details. Decide those from section 3 and write them in `design/decisions.md`.

## 3. Defaults for what the answer leaves open

| Detail | Default | Why |
|---|---|---|
| CSS | Keep the prototype's custom properties and class structure | It's verified; a rewrite into another system invites drift |
| Tailwind | Only if the project already uses it; then map the tokens into the theme (`@theme` in v4) instead of raw utility values | Tokens stay the single source of truth |
| Fonts | Self-hosted: the framework's font loader (`next/font`) or `@fontsource` packages; drop third-party font links | Privacy, speed, no layout shift from late fonts |
| Package manager | Whatever lockfile exists; else npm | Least surprise |
| TypeScript | Yes, if the framework's starter offers it | Catches prop mistakes during the port |
| Hosting | Don't deploy. Name the usual static hosts (Vercel, Netlify, Cloudflare Pages) and let the user choose | Publishing is the user's call |

## 4. Porting without redesigning

1. **Scaffold the minimum** with the framework's official starter. Add integrations only when the prototype needs them.
2. **Tokens first:** copy the token block verbatim, with the same names, into the global stylesheet or theme. Check the values against `DESIGN.md`.
3. **Components** along the component list in `DESIGN.md`. Keep the markup and class names, so the CSS moves unchanged; scoping is fine.
4. **Content** moves from the truth ledger into data (props, JSON, content collections) with no rewording. The port is not an editing pass.
5. **Theme before paint:** the inline script stays in `<head>` and runs before hydration (Astro: `<script is:inline>`; Next.js: an inline script in the root layout, and `suppressHydrationWarning` on `<html>`). Keep the `?theme=` override the checks use.
6. **Behaviour:** interactive pieces become client components or islands that hydrate when visible (Astro `client:visible`). Keep the reduced-motion still frame, the pause control, and the visibility gating.
7. **Meta:** title, description, favicon, social image (or a placeholder listed under "Needs real content"), and a sitemap if there's more than one page.
8. **Changes the user asks for during the port** are a new version: make the change, show the before and after, and record it. They don't reopen the stack question.

## 5. Proving parity

Run the production output, not the dev server: dev overlays, unminified CSS and hot reload all distort screenshots.

```bash
npm run build && npm run preview          # or the framework's equivalent; note the URL
node scripts/freeze.mjs --base http://localhost:4321 --dir design/freeze   # held to the approved prototype's baseline
node scripts/contrast.mjs http://localhost:4321/ --widths 1440,390        # and again with --dark, or ?theme=dark
node scripts/layout.mjs   http://localhost:4321/
node scripts/motion.mjs   http://localhost:4321/
```

How to read `freeze.mjs` here: baselines are named by variant, route and width, not by host, so the production URL compares directly against the prototype's baselines. A size change means content or spacing drifted; find it before anything else. Faint, scattered differences are font rendering. A solid block of change is a real difference: open the `.diff.png`. Also put production and prototype screenshots side by side at 1440 and 390 in every theme, and look at them.

Then run the stack's lint, type check and build. When everything holds, freeze production as the new baseline (`--update`).

## 6. The hand-off report

In this order: the stack and why; what was ported; the parity result (freeze numbers, anything that differs and why); every check with its numbers; what is still a placeholder; how to run it locally; how to deploy it (commands, not a deployment). Record the stack, parity results and version in `design/decisions.md`.
