#!/usr/bin/env node
// contrast.mjs: every piece of visible text against the pixels it actually sits on (WCAG 2.x ratio).
//
//   node contrast.mjs <url...> [--widths 1440,390] [--dark] [--query "theme=dark"] [--near]
//
// How: it records each text element's colour, hides all text, screenshots the page one viewport at a time, and reads
// the real background pixels under every line of text. So text over gradients, images, video stills and canvas art
// is measured, not guessed. Per element it reports the median ratio across the sampled points (the verdict) and the
// worst point (text that crosses a busy image). Thresholds: 4.5:1, or 3:1 for large text (24px+, or 18.66px+ bold)
// and for lone symbols such as ✓ or → (graphical objects, WCAG 1.4.11).
// Text hidden behind something else at that scroll position is skipped. Exit 1 if any median fails.
// --near also lists text that passes with little room (under 5.5:1 for body text).
import { COLOR_KIT, list, open, parseArgs, playwright, sanitize, wake } from './_lib.mjs';

const a = parseArgs(process.argv.slice(2), { widths: '1440,390', dark: false, query: '', near: false });
if (!a._.length) {
  console.error('usage: node contrast.mjs <url...> [--widths 1440,390] [--dark] [--query "k=v"] [--near]');
  process.exit(1);
}
const { chromium } = playwright();
const browser = await chromium.launch();
let failed = 0;

// 1. note every visible text element and its ink before the text is hidden
function collect() {
  const M = window.__md;
  window.__items = [];
  for (const el of document.body.querySelectorAll('*')) {
    const text = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(' ').trim();
    if (!text || !M.visible(el)) continue;
    const s = getComputedStyle(el);
    if (s.clipPath.startsWith('inset(50%') || s.clip === 'rect(0px, 0px, 0px, 0px)') continue; // screen-reader-only
    const fg = M.rgba(s.color);
    if (!fg || fg[3] < 0.05) continue; // gradient-clipped text: its own background paints the glyphs
    const size = parseFloat(s.fontSize), bold = +s.fontWeight >= 700;
    // a lone symbol (✓, ✗, →, •) is a graphical object under WCAG 1.4.11: 3:1, like an icon
    const symbol = text.length <= 2 && !/[\p{L}\p{N}]/u.test(text);
    window.__items.push({ el, fg, sample: text.slice(0, 50), need: symbol || size >= 24 || (size >= 18.66 && bold) ? 3 : 4.5, size: `${size}px${bold ? ' bold' : ''}${symbol ? ' symbol' : ''}`, where: M.path(el), done: false });
  }
  return { count: window.__items.length, height: document.documentElement.scrollHeight };
}

// 2. with text hidden, sample the screenshot under each line of text that is fully in view and not covered
async function sample(b64) {
  const M = window.__md;
  const img = await new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = no;
    i.src = `data:image/png;base64,${b64}`;
  });
  const c = new OffscreenCanvas(img.width, img.height), g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  const px = g.getImageData(0, 0, img.width, img.height).data;
  const at = (x, y) => {
    const i = (Math.round(y) * img.width + Math.round(x)) * 4;
    return [px[i], px[i + 1], px[i + 2], 1];
  };
  // the part of the page an element can paint into: its clipping ancestors' boxes intersected
  const clipOf = (el) => {
    let l = -Infinity, t = -Infinity, rr = Infinity, b = Infinity;
    for (let p = el.parentElement; p && p !== document.documentElement; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (s.overflowX === 'visible' && s.overflowY === 'visible' && !s.contain.includes('paint') && s.clipPath === 'none') continue;
      const r = p.getBoundingClientRect();
      [l, t, rr, b] = [Math.max(l, r.left), Math.max(t, r.top), Math.min(rr, r.right), Math.min(b, r.bottom)];
    }
    return [l, t, rr, b];
  };
  const out = [];
  for (const it of window.__items) {
    if (it.done) continue;
    const [cl, ct, cr, cb] = clipOf(it.el);
    // only the element's own text nodes: a range over the whole element would also cover child boxes (an icon, a
    // status dot, a badge) and sample them as "background" for text that never sits on them
    const rects = [...it.el.childNodes]
      .filter((n) => n.nodeType === 3 && n.textContent.trim())
      .flatMap((n) => {
        const r = document.createRange();
        r.selectNodeContents(n);
        return [...r.getClientRects()];
      })
      .map((r) => {
        const left = Math.max(r.left, cl), top = Math.max(r.top, ct), right = Math.min(r.right, cr), bottom = Math.min(r.bottom, cb);
        return { left, top, width: right - left, height: bottom - top, bottom, right };
      })
      .filter((r) => r.width > 2 && r.height > 2 && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth)
      .slice(0, 3);
    if (!rects.length) continue;
    const mid = rects[0];
    const hit = document.elementFromPoint(mid.left + mid.width / 2, mid.top + mid.height / 2);
    if (hit && !(it.el.contains(hit) || hit.contains(it.el))) continue; // covered here (a sticky bar, a dialog)
    const ratios = [];
    for (const r of rects)
      for (const fx of [0.08, 0.3, 0.5, 0.7, 0.92])
        for (const fy of [0.3, 0.5, 0.7]) {
          const bg = at(r.left + r.width * fx, r.top + r.height * fy);
          const ink = it.fg[3] < 1 ? M.over(it.fg, bg) : it.fg;
          ratios.push(M.ratio(ink, bg));
        }
    ratios.sort((x, y) => x - y);
    it.done = true;
    const median = ratios[ratios.length >> 1];
    const bgMid = at(mid.left + mid.width / 2, mid.top + mid.height * 0.5);
    out.push({ sample: it.sample, where: `${it.where} @ y${Math.round(mid.top + scrollY)}`, fg: M.hex(it.fg), bg: M.hex(bgMid), need: it.need, size: it.size, median: Math.round(median * 100) / 100, worst: Math.round(ratios[0] * 100) / 100 });
  }
  return out;
}

for (const url of a._) {
  for (const w of list(a.widths).map(Number)) {
    const h = w < 600 ? 844 : 900;
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: a.dark ? 'dark' : 'light', deviceScaleFactor: 1, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    const target = a.query ? `${url}${url.includes('?') ? '&' : '?'}${a.query}` : url;
    try {
      await open(page, target, { consent: false });
    } catch (e) {
      failed++;
      console.log(`\n✗ ${e.message}`);
      await ctx.close();
      continue;
    }
    await wake(page); // reveal-on-scroll content is invisible until it has been scrolled past
    await page.evaluate(COLOR_KIT);
    const { count, height } = sanitize(await page.evaluate(collect));
    await page.addStyleTag({ content: '*, *::before, *::after { color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important; text-decoration-color: transparent !important; caret-color: transparent !important; }' });
    const rows = [];
    let skipped = 0;
    for (let y = 0; y < height; y += Math.round(h * 0.8)) {
      await page.evaluate((top) => scrollTo(0, top), y);
      await page.waitForTimeout(150);
      const shot = await page.screenshot({ timeout: 15000, animations: 'disabled' }).catch(() => null);
      if (!shot) {
        skipped++;
        continue;
      }
      rows.push(...sanitize(await page.evaluate(sample, shot.toString('base64')))); // page text, quoted
    }
    const fails = rows.filter((r) => r.median < r.need).sort((x, y) => x.median - y.median);
    const uneven = rows.filter((r) => r.median >= r.need && r.worst < r.need);
    const near = rows.filter((r) => r.median >= r.need && r.median < r.need + 1);
    failed += fails.length;
    console.log(`\n${fails.length ? '✗' : '✓'} ${target} @${w}: ${rows.length} of ${count} text elements measured, ${fails.length} fail, ${uneven.length} cross low-contrast patches${skipped ? `, ${skipped} screens skipped (screenshot timed out: always-animating content)` : ''}`);
    for (const f of fails.slice(0, 40)) console.log(`  FAIL ${f.median}:1 (needs ${f.need}) ${f.fg} on ${f.bg} ${f.size}  "${f.sample}"  ${f.where}`);
    if (fails.length > 40) console.log(`  ... and ${fails.length - 40} more`);
    for (const f of uneven.slice(0, 10)) console.log(`  uneven ${f.median}:1, worst ${f.worst}:1  "${f.sample}"  ${f.where}`);
    if (a.near) for (const f of near.slice(0, 15)) console.log(`  near ${f.median}:1 (needs ${f.need})  "${f.sample}"  ${f.where}`);
    await ctx.close();
  }
}
await browser.close();
process.exit(failed ? 1 : 0);
