#!/usr/bin/env node
// capture.mjs: the same set of screenshots for every site, so references can be compared like for like.
//
//   node capture.mjs <url...> [--out design/references/shots] [--depth 6] [--desktop 1440x900] [--mobile 390x844]
//                             [--dark] [--selector "css"] [--full-max 9000] [--wait 1200]
//
// Per URL, named <slug>-<n>-<what>.png:
//   1-hero      desktop viewport at the top (what a visitor sees first)
//   2-full      the whole page at desktop width, capped at --full-max px tall (the rhythm, not the detail)
//   3-mobile    mobile viewport at the top
//   4.. -scroll desktop viewports at increasing scroll depths (the detail of each section), up to --depth of them
// With --selector, also each matching element on its own (useful for a nav, a hero visual, a pricing table).
// Works on your own site too (http://localhost:3000): it is the self-review camera.
// A manifest <slug>.json lists the files, the final URL, the title and the viewports.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { open, parseArgs, playwright, quote, size, slug, wake } from './_lib.mjs';

const a = parseArgs(process.argv.slice(2), { out: 'design/references/shots', depth: '6', desktop: '1440x900', mobile: '390x844', dark: false, fullMax: '9000', wait: '1200' });
if (!a._.length) {
  console.error('usage: node capture.mjs <url...> [--out dir] [--depth n] [--dark] [--selector css]');
  process.exit(1);
}
const { chromium } = playwright();
const [dw, dh] = size(a.desktop);
const [mw, mh] = size(a.mobile);
mkdirSync(a.out, { recursive: true });
const browser = await chromium.launch();
const scheme = a.dark ? 'dark' : 'light';

for (const url of a._) {
  const name = slug(url) + (a.dark ? '-dark' : '');
  const files = [];
  const shot = async (page, file, opts = {}) => {
    await page.screenshot({ path: join(a.out, file), ...opts });
    files.push(file);
  };
  try {
    const ctx = await browser.newContext({ viewport: { width: dw, height: dh }, colorScheme: scheme, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    await open(page, url, { wait: +a.wait });
    await shot(page, `${name}-1-hero.png`);
    await wake(page);
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    await shot(page, `${name}-2-full.png`, { fullPage: true, clip: { x: 0, y: 0, width: dw, height: Math.min(height, +a.fullMax) } });
    const steps = Math.min(+a.depth, Math.max(0, Math.ceil(height / (dh * 0.9)) - 1));
    for (let i = 1; i <= steps; i++) {
      await page.evaluate((y) => scrollTo(0, y), Math.round(i * dh * 0.9));
      await page.waitForTimeout(450);
      await shot(page, `${name}-${3 + i}-scroll.png`);
    }
    if (a.selector) {
      await page.evaluate(() => scrollTo(0, 0));
      const els = await page.$$(a.selector);
      for (const [i, el] of els.slice(0, 8).entries()) {
        if (!(await el.isVisible())) continue;
        await el.scrollIntoViewIfNeeded();
        await page.waitForTimeout(300);
        await el.screenshot({ path: join(a.out, `${name}-el${i + 1}.png`) });
        files.push(`${name}-el${i + 1}.png`);
      }
    }
    // the title and final address come from the page: quoted, since an agent reads this manifest
    const meta = { url, finalUrl: quote(page.url(), 300), title: quote(await page.title(), 160), scheme, desktop: [dw, dh], mobile: [mw, mh], height: Number(height) || null };
    await ctx.close();

    const mctx = await browser.newContext({ viewport: { width: mw, height: mh }, colorScheme: scheme, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    const mpage = await mctx.newPage();
    await open(mpage, url, { wait: +a.wait });
    await shot(mpage, `${name}-3-mobile.png`);
    await mctx.close();

    writeFileSync(join(a.out, `${name}.json`), JSON.stringify({ ...meta, captured: new Date().toISOString(), files }, null, 2));
    console.log(`✓ ${url} -> ${files.length} shots in ${a.out} (${name}-*)`);
  } catch (e) {
    console.log(`✗ ${url}: ${e.message.split('\n')[0]}`);
  }
}
await browser.close();
