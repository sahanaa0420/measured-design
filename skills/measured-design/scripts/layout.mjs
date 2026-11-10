#!/usr/bin/env node
// layout.mjs: the layout faults a screenshot hides, at every width that matters.
//
//   node layout.mjs <url...> [--widths 375,768,1024,1280,1440] [--dark] [--query "k=v"]
//
// Per width: sideways scroll (page scrollWidth, and each element past the viewport edge that no ancestor clips),
// cumulative layout shift over load and a full scroll (target under 0.1), images without intrinsic size, tap targets
// under 24x24px on narrow widths, and text under 12px. Exit 1 on sideways scroll or CLS over 0.1.
import { list, open, parseArgs, playwright, sanitize, wake } from './_lib.mjs';

const a = parseArgs(process.argv.slice(2), { widths: '375,768,1024,1280,1440', dark: false, query: '' });
if (!a._.length) {
  console.error('usage: node layout.mjs <url...> [--widths 375,768,1024,1280,1440]');
  process.exit(1);
}
const { chromium } = playwright();
const browser = await chromium.launch();
let failed = 0;

const CLS = () => {
  window.__cls = 0;
  new PerformanceObserver((l) => {
    for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value;
  }).observe({ type: 'layout-shift', buffered: true });
};

function inspect(narrow) {
  const vw = document.documentElement.clientWidth;
  const clipped = (el) => {
    for (let p = el.parentElement; p; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (s.overflowX === 'visible' && !s.contain.includes('paint')) continue;
      const r = p.getBoundingClientRect();
      if (r.right <= vw + 1 && r.left >= -1) return true;
    }
    return false;
  };
  const name = (el) => `${el.tagName.toLowerCase()}${typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/)[0] : ''}`;
  const past = [], tiny = [], small = [];
  for (const el of document.body.querySelectorAll('*')) {
    const s = getComputedStyle(el);
    if (s.display === 'none' || s.visibility === 'hidden' || s.position === 'fixed') continue;
    const b = el.getBoundingClientRect();
    // fully off to the left is a parked element (a skip link, a closed drawer), not overflow; cut by an edge is
    const cut = b.right > vw + 1 || (b.left < -1 && b.right > 0);
    if (b.width && cut && !clipped(el)) past.push(`${name(el)} ${Math.round(b.left)}..${Math.round(b.right)}`);
    if (narrow && /^(A|BUTTON|INPUT|SELECT|SUMMARY)$/.test(el.tagName) && b.width > 0 && (b.width < 24 || b.height < 24) && !el.closest('p, li > p')) tiny.push(`${name(el)} ${Math.round(b.width)}x${Math.round(b.height)} "${(el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 24)}"`);
    const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (own && parseFloat(s.fontSize) < 12 && b.width > 0) small.push(`${name(el)} ${s.fontSize}`);
  }
  const unsized = [...document.images].filter((i) => !i.getAttribute('width') && !i.getAttribute('height') && !getComputedStyle(i).aspectRatio.includes('/')).length;
  return { sw: document.documentElement.scrollWidth, vw, past: past.slice(0, 12), pastN: past.length, tiny: tiny.slice(0, 10), tinyN: tiny.length, small: [...new Set(small)].slice(0, 6), smallN: small.length, unsized, cls: Math.round((window.__cls || 0) * 1000) / 1000 };
}

for (const url of a._) {
  const target = a.query ? `${url}${url.includes('?') ? '&' : '?'}${a.query}` : url;
  console.log(`\n${target}`);
  for (const w of list(a.widths).map(Number)) {
    const ctx = await browser.newContext({ viewport: { width: w, height: w < 600 ? 812 : 900 }, colorScheme: a.dark ? 'dark' : 'light', deviceScaleFactor: 1 });
    await ctx.addInitScript(CLS);
    const page = await ctx.newPage();
    try {
      await open(page, target, { consent: false });
    } catch (e) {
      failed++;
      console.log(`  ✗ ${w}px: ${e.message}`);
      await ctx.close();
      continue;
    }
    await wake(page);
    const r = sanitize(await page.evaluate(inspect, w < 600)); // page text and class names, quoted
    const bad = r.sw > r.vw || r.pastN > 0 || r.cls > 0.1;
    if (bad) failed++;
    console.log(`  ${bad ? '✗' : '✓'} ${w}px: scrollWidth ${r.sw}/${r.vw}, ${r.pastN} past the edge, CLS ${r.cls}, ${r.unsized} unsized images${w < 600 ? `, ${r.tinyN} small tap targets` : ''}, ${r.smallN} text under 12px`);
    for (const p of r.past) console.log(`      past edge: ${p}`);
    for (const t of r.tiny) console.log(`      tap target: ${t}`);
    if (r.small.length) console.log(`      small text: ${r.small.join(', ')}`);
    await ctx.close();
  }
}
await browser.close();
process.exit(failed ? 1 : 0);
