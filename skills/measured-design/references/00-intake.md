# Phase 0: Intake questions

Three questions, once, before any research or code. The questions are worth asking because they settle what the request can't show you: who the page has to convince, what is true and provable, and what the main button does. Everything you can decide yourself (type, colour, layout, motion) stays off the list.

## Contents
1. Choosing the three
2. The question bank
3. Wording that gets a useful answer
4. Worked example
5. After the answers

## 1. Choosing the three

List what the request leaves open, then rank each gap by how much a wrong guess would change the page:

| Rank | Gap | A wrong guess costs |
|---|---|---|
| 1 | Audience and the one action | The whole hierarchy: headline, proof, call to action |
| 2 | Real proof and brand assets (logo, colours, screenshots, customers, numbers, quotes, pricing) | Placeholder-heavy page, or invented proof that must be removed |
| 3 | References: none given, or several given without saying what they love in each | A direction the user didn't want |
| 4 | Scope: sections, pages, themes, devices that matter most | Missing or wasted sections |
| 5 | Hard constraints: brand rules, accessibility needs, deadline, existing codebase | Rework late in the build |

Take the top three that are actually open. If the request answers a gap, skip it and use the next one. If the codebase answers it (a `package.json`, existing brand tokens, real screenshots in the repo), read it instead of asking.

Never ask about:
- **Fonts, colours, layout, motion, imagery style.** These are your job; you decide them from the references and write the reasons down.
- **The stack.** It is asked once, after the prototype is approved (Phase 8), when the user knows what they are approving.
- **Anything you could look up.** For example "what does your product do?" when the repo or site already says it.

## 2. The question bank

Adapt the wording to the product; keep the options concrete.

**Audience and action**
- "Who should this page convince first?" Options: the two or three plausible audiences from the request, the likeliest first.
- "What should a visitor do after reading it?" Options: sign up / book a demo / join a waitlist / contact / buy.

**Proof and assets** (often the highest-value question, because it decides what the truth ledger can hold)
- "What real proof can the page show?" Multi-select: product screenshots or a demo / customer logos / numbers or results / testimonials / none yet, keep it to the product.
- "Which brand assets must I use?" Multi-select: logo / brand colours / brand font / none yet, design the wordmark.
- "Where should the main button go?" Options: a signup URL / a booking link / an email / not decided, use a placeholder.

**References**
- None given: "Want me to find candidates? I'll show 6 to 9 sites in two or three directions." Options: yes / I'll send some.
- Several given: "What do you love in each?" Options per site: its colour and light / its type / its layout and rhythm / its product imagery / its motion.
- "Anything you hate in sites like this?" Free text, or options for the common culprits (purple AI gradients, stock photos, logo walls, carousels).

**Scope**
- "Which sections must the page have?" Multi-select, from the product's own features and the user's words.
- "Themes?" Options: light / dark / both with a toggle. (Skip if the request says.)
- "Where do most visitors arrive from?" Options: phones (social, messaging) / desktop (search, work) / both.

**Constraints**
- "Anything fixed?" Multi-select: accessibility requirements / a deadline / an existing site or codebase to work in / brand guidelines.

## 3. Wording that gets a useful answer

- **One decision per question.** "Who is it for and what should they do?" is two questions, and usually gets half an answer.
- **Concrete options, recommendation first.** Mark it "(Recommended)" and give a one-line reason in the option's description. The user can accept a good default in one click; a blank text box makes them do your job.
- **Say why you're asking** when it isn't obvious: "This decides whether the hero shows customer logos or the product itself."
- **2 to 4 options each, plus "Other".** More than four is a survey.
- **No jargon.** "What should the main button do?", not "What is the primary CTA's conversion target?"
- **Without a question tool,** send one numbered message with your default beside each question, and say that "defaults are fine" is a complete answer.

## 4. Worked example

Request: "Create me a landing page like notion.com and linear.app, one theme light and one dark, go ahead! It's for AgentFlow AI, [product description with seven features]."

Already answered: references (Notion and Linear), themes (light and dark), product facts (the description). Open: audience, proof, main action. So:

1. **Who should this page convince first?** (header "Audience")
   - Teams evaluating agentic automation (Recommended): the description talks about objectives and workflows, not APIs.
   - Developers who will build on it.
   - Operations or business leads.
2. **What real proof can the page show?** (header "Proof", multi-select)
   - None yet, keep it to the product (Recommended): no invented logos or numbers.
   - Product screenshots or a demo video.
   - Customer logos.
   - Metrics or testimonials.
3. **What should the main button do?** (header "CTA")
   - Join a waitlist.
   - Book a demo.
   - Sign up and start (self-serve).
   - Not decided, use a placeholder (Recommended).

Not asked: fonts, colours, layout (measured from Notion and Linear), stack (after approval).

## 5. After the answers

- Write each question, the answer and what it decided into `design/brief.md` (for example: "Proof: none yet → hero shows the product working; no logo strip; proof listed under Needs real content").
- Anything still open becomes an assumption marked *(assumed)* in the brief and goes at the top of your first report, so the user can overrule it in one read.
- Don't ask a second round. If a later phase reveals a true blocker (a reference blocks automated browsers, a fact you must not invent), ask about that one thing then.
