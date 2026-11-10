#!/usr/bin/env node
// freeze.mjs: exact screenshot baselines, so a change shows up as pixels before a person has to spot it.
//
//   node freeze.mjs --base http://localhost:3000 [--routes /,/pricing] [--widths 1440,390]
//                   [--variants "light=,dark=theme=dark"] [--dir design/freeze] [--update] [--limit 0] [--wait 1200]
//
// Full-page shots under reduced motion with fonts loaded, one per route x width x variant (a variant is a name and
// a query string, for themes or states). First run, or --update, writes baselines. Later runs compare pixel by
// pixel; a changed shot is saved beside its baseline as .now.png with a .diff.png (changes in magenta), and the
// report gives the changed share and the bounding box of the change, so you know where to look.
// --limit is the share of pixels allowed to differ (0 = exact). Exit 1 on any difference.
// Flaky single-pixel edges usually mean an element sits on a half pixel (translate: -50% of an odd width): snap it.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { list, open, parseArgs, playwright } from './_lib.mjs';

if (!process.argv.slice(2).some((x) => x.startsWith('--base'))) {
  console.error('usage: node freeze.mjs --base http://localhost:3000 [--routes /,/pricing] [--widths 1440,390] [--variants "light=,dark=theme=dark"] [--dir design/freeze] [--update] [--limit 0]');
  process.exit(1);
}
const a = parseArgs(process.argv.slice(2), { base: 'http://localhost:3000', routes: '/', widths: '1440,390', variants: 'default=', dir: 'design/freeze', update: false, limit: '0', wait: '1200' });
const { chromium } = playwright();
const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1, reducedMotion: 'reduce' });
const variants = list(a.variants).map((v) => {
  const i = v.indexOf('=');
  return i < 0 ? [v, ''] : [v.slice(0, i), v.slice(i + 1)];
});
let changed = 0, total = 0, written = 0;

const compare = async ([A64, B64]) => {
  const load = (src) => new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = no;
    i.src = src;
  });
  const [x, y] = await Promise.all([load(A64), load(B64)]);
  if (x.width !== y.width || x.height !== y.height) return { size: `${x.width}x${x.height} -> ${y.width}x${y.height}` };
  const c = new OffscreenCanvas(x.width, x.height), g = c.getContext('2d');
  g.drawImage(x, 0, 0);
  const A = g.getImageData(0, 0, x.width, x.height);
  g.clearRect(0, 0, x.width, x.height);
  g.drawImage(y, 0, 0);
  const B = g.getImageData(0, 0, x.width, x.height);
  const D = new ImageData(x.width, x.height);
  let n = 0, x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1;
  for (let i = 0; i < A.data.length; i += 4) {
    const d = Math.abs(A.data[i] - B.data[i]) + Math.abs(A.data[i + 1] - B.data[i + 1]) + Math.abs(A.data[i + 2] - B.data[i + 2]);
    const p = i / 4, px = p % x.width, py = (p / x.width) | 0;
    if (d > 0) {
      n++;
      x0 = Math.min(x0, px); y0 = Math.min(y0, py); x1 = Math.max(x1, px); y1 = Math.max(y1, py);
      D.data.set([255, 0, 255, 255], i);
    } else {
      const v = (B.data[i] + B.data[i + 1] + B.data[i + 2]) / 3;
      D.data.set([v, v, v, 60], i); // the new shot, faint, for orientation
    }
  }
  if (!n) return { share: 0 };
  g.putImageData(D, 0, 0);
  const blob = await c.convertToBlob({ type: 'image/png' });
  const buf = new Uint8Array(await blob.arrayBuffer());
  let s = '';
  for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  return { share: n / (A.data.length / 4), box: [x0, y0, x1, y1], diff: btoa(s) };
};

for (const [vname, query] of variants) {
  const dir = join(a.dir, vname);
  mkdirSync(dir, { recursive: true });
  for (const w of list(a.widths).map(Number)) {
    await page.setViewportSize({ width: w, height: 900 });
    for (const route of list(a.routes)) {
      const url = `${a.base.replace(/\/$/, '')}${route}${query ? (route.includes('?') ? '&' : '?') + query : ''}`;
      try {
        await open(page, url, { consent: false, wait: +a.wait });
      } catch (e) {
        changed++;
        total++;
        console.log(`✗ ${vname} ${route} @${w}: ${e.message}`);
        continue;
      }
      const shot = await page.screenshot({ fullPage: true });
      const file = join(dir, `${route.replace(/[^a-z0-9]+/gi, '_') || '_'}-${w}.png`);
      total++;
      if (a.update || !existsSync(file)) {
        writeFileSync(file, shot);
        written++;
        continue;
      }
      const r = await page.evaluate(compare, [`data:image/png;base64,${readFileSync(file).toString('base64')}`, `data:image/png;base64,${shot.toString('base64')}`]);
      const bad = r.size || r.share > +a.limit;
      if (bad) {
        changed++;
        writeFileSync(file.replace(/\.png$/, '.now.png'), shot);
        if (r.diff) writeFileSync(file.replace(/\.png$/, '.diff.png'), Buffer.from(r.diff, 'base64'));
      }
      const what = r.size ? `size ${r.size}` : `${(r.share * 100).toFixed(3)}% differ${r.box ? ` in box x${r.box[0]}..${r.box[2]} y${r.box[1]}..${r.box[3]}` : ''}`;
      console.log(`${bad ? '✗' : '✓'} ${vname} ${route} @${w}: ${what}`);
    }
  }
}
await browser.close();
if (written) console.log(`${written} baseline${written === 1 ? '' : 's'} written to ${a.dir}: run again to compare`);
const compared = total - written;
if (compared) console.log(changed ? `\n${changed} of ${compared} shots changed (see the .diff.png files)` : `\nfreeze: ${compared}/${compared} exact`);
process.exit(changed ? 1 : 0);
