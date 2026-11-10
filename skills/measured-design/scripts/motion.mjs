#!/usr/bin/env node
// motion.mjs: does the page hold still for people who ask it to?
//
//   node motion.mjs <url...> [--width 1440] [--height 900] [--gap 2000] [--dark] [--query "k=v"]
//
// With prefers-reduced-motion: reduce, it steps down the page one viewport at a time and takes two screenshots
// --gap ms apart at each stop; any difference means something still moves there. It also lists infinite animations
// still running under reduced motion (with the element they run on), and, for contrast, how many run without it.
// Exit 1 if anything moves under reduced motion.
import { open, parseArgs, playwright, sanitize } from './_lib.mjs';

const a = parseArgs(process.argv.slice(2), { width: '1440', height: '900', gap: '2000', dark: false, query: '' });
if (!a._.length) {
  console.error('usage: node motion.mjs <url...> [--gap 2000]');
  process.exit(1);
}
const { chromium } = playwright();
const browser = await chromium.launch();
let failed = 0;
const W = +a.width, H = +a.height;

const running = () =>
  (document.getAnimations ? document.getAnimations() : [])
    .filter((x) => x.playState === 'running' && x.effect?.getTiming?.().iterations === Infinity)
    .map((x) => {
      const t = x.effect.target;
      return t ? `${t.tagName.toLowerCase()}${typeof t.className === 'string' && t.className ? '.' + t.className.split(/\s+/)[0] : ''} (${x.animationName || x.constructor.name})` : x.constructor.name;
    });

for (const url of a._) {
  const target = a.query ? `${url}${url.includes('?') ? '&' : '?'}${a.query}` : url;
  const loose = await browser.newContext({ viewport: { width: W, height: H }, colorScheme: a.dark ? 'dark' : 'light' });
  const lp = await loose.newPage();
  try {
    await open(lp, target, { consent: false });
  } catch (e) {
    failed++;
    console.log(`✗ ${e.message}`);
    await loose.close();
    continue;
  }
  const normal = sanitize(await lp.evaluate(running)).length;
  await loose.close();

  const ctx = await browser.newContext({ viewport: { width: W, height: H }, colorScheme: a.dark ? 'dark' : 'light', reducedMotion: 'reduce', deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await open(page, target, { consent: false });
  const still = sanitize(await page.evaluate(running));
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  const moving = [];
  for (let y = 0; y < height; y += H) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(1000);
    const one = await page.screenshot();
    await page.waitForTimeout(+a.gap);
    const two = await page.screenshot();
    if (!one.equals(two)) moving.push(y);
  }
  const bad = moving.length > 0;
  if (bad) failed++;
  console.log(`${bad ? '✗' : '✓'} ${target}: ${Math.ceil(height / H) - moving.length} of ${Math.ceil(height / H)} screens still under reduced motion; ${still.length} infinite animations still running (${normal} without the preference)`);
  if (moving.length) console.log(`    moving at scroll y = ${moving.join(', ')}`);
  for (const s of [...new Set(still)].slice(0, 12)) console.log(`    still running: ${s}`);
  await ctx.close();
}
await browser.close();
process.exit(failed ? 1 : 0);
