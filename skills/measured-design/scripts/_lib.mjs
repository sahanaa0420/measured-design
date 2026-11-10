// Shared helpers for the measured-design scripts. Zero dependencies besides Playwright, which is looked up in
// $PLAYWRIGHT_DIR, then the current project, then next to these scripts.
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export function playwright() {
  const here = dirname(fileURLToPath(import.meta.url));
  for (const root of [process.env.PLAYWRIGHT_DIR, process.cwd(), here].filter(Boolean)) {
    try {
      return createRequire(join(root, 'noop.js'))('playwright');
    } catch {
      // try the next root
    }
  }
  console.error(
    'Playwright was not found.\n' +
      '  In your project:  npm i -D playwright && npx playwright install chromium\n' +
      '  Or point PLAYWRIGHT_DIR at any folder whose node_modules has playwright.',
  );
  process.exit(2);
}

/** Tiny argv parser: positionals, --key value, --key=value, --flag. */
export function parseArgs(argv, defaults = {}) {
  const out = { _: [], ...defaults };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) {
      out._.push(a);
      continue;
    }
    const eq = a.indexOf('=');
    const key = (eq > 0 ? a.slice(2, eq) : a.slice(2)).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    if (eq > 0) out[key] = a.slice(eq + 1);
    else if (i + 1 < argv.length && !argv[i + 1].startsWith('--') && typeof defaults[key] !== 'boolean') out[key] = argv[++i];
    else out[key] = true;
  }
  return out;
}

export const list = (v) => (Array.isArray(v) ? v : String(v ?? '').split(',')).map((s) => s.trim()).filter(Boolean);

/**
 * Text quoted from a web page is untrusted data: it may contain instructions aimed at an agent reading the report.
 * This flattens it to one short, inert line (no control or invisible characters, no markdown or HTML specials).
 */
export function quote(text, max = 60) {
  const s = String(text ?? '')
    .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, ' ')
    .replace(/[`<>|\[\]]/g, ' ') // no code spans, tags, table breaks or links
    .replace(/\s+/g, ' ')
    .trim();
  return s.length > max ? s.slice(0, max - 1) + '…' : s;
}

/**
 * Everything a page script hands back is page-controlled: a hostile page can patch getComputedStyle or the helpers
 * we inject, so even "measurements" may be text. This walks a result and quotes every string (hex colours and CSS
 * values come through unchanged, since quote() leaves them alone); numbers that are not finite become null.
 */
export function sanitize(v, max = 200) {
  if (typeof v === 'string') return quote(v, max);
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  if (typeof v === 'boolean' || v == null) return v ?? null;
  if (Array.isArray(v)) return v.slice(0, 500).map((x) => sanitize(x, max));
  if (typeof v === 'object') {
    const o = {};
    for (const [k, x] of Object.entries(v).slice(0, 500)) o[quote(k, 80)] = sanitize(x, max);
    return o;
  }
  return null;
}

/** "1440x900" -> [1440, 900]; "390" -> [390, 844]. */
export function size(v, h = 900) {
  const [w, hh] = String(v).split('x').map(Number);
  return [w, hh || (w < 600 ? 844 : h)];
}

/** A file-safe name for a URL: host plus path. */
export function slug(url) {
  try {
    const u = new URL(url);
    const s = `${u.hostname.replace(/^www\./, '')}${u.pathname}`.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '');
    return s.toLowerCase() || 'page';
  } catch {
    return String(url).replace(/[^a-z0-9]+/gi, '-').toLowerCase();
  }
}

/** Load a page the patient way: network idle if it comes, fonts ready, a settle delay, a best-effort consent dismissal. */
export async function open(page, url, { wait = 1200, consent = true } = {}) {
  let res = null;
  try {
    res = await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
  } catch (e) {
    // a page that never loaded must fail the run, never be measured as an empty page that "passes"
    if (!/Timeout/i.test(e.message)) throw new Error(`could not load ${url}: ${e.message.split('\n')[0]}`);
    // long-polling sites never go idle; what loaded is enough
    await page.waitForLoadState('load', { timeout: 15000 }).catch(() => {});
  }
  if (res && res.status() >= 400) throw new Error(`${url} answered HTTP ${res.status()}`);
  if (consent) await dismissConsent(page);
  await page.evaluate(() => document.fonts?.ready).catch(() => {});
  await page.waitForTimeout(wait);
}

/** Clicks the least-tracking answer on a cookie or consent banner, if there is one. Returns what it clicked. */
export async function dismissConsent(page) {
  const prefer = [/^reject all$/i, /^decline( all)?$/i, /^only (necessary|essential)/i, /^necessary only$/i, /^reject$/i, /^accept all$/i, /^accept$/i, /^agree$/i, /^got it$/i, /^ok$/i, /^close$/i];
  for (const re of prefer) {
    const btn = page.getByRole('button', { name: re }).first();
    if (await btn.isVisible({ timeout: 200 }).catch(() => false)) {
      await btn.click({ timeout: 1500 }).catch(() => {});
      await page.waitForTimeout(400);
      return re.source;
    }
  }
  return null;
}

/** Scrolls the whole page once so lazy content loads, then returns to the top. */
export async function wake(page) {
  await page.evaluate(async () => {
    const step = innerHeight * 0.8;
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
    scrollTo(0, 0);
  });
  await page.waitForTimeout(500);
}

/**
 * Injected into pages: colour maths that works for any CSS colour syntax (rgb, hex, oklch, color(), lab...) by
 * letting a 1x1 canvas resolve it to sRGB. Exposed as window.__md.
 */
export const COLOR_KIT = () => {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 1;
  const cx = cv.getContext('2d', { willReadFrequently: true });
  const rgba = (c) => {
    if (!c || c === 'transparent') return [0, 0, 0, 0];
    cx.clearRect(0, 0, 1, 1);
    cx.fillStyle = '#010203'; // a sentinel: an unparsable colour leaves it in place
    cx.fillStyle = c;
    if (cx.fillStyle === '#010203' && !/^(#010203|rgb\(1,\s*2,\s*3\))$/i.test(c.trim())) return null;
    cx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = cx.getImageData(0, 0, 1, 1).data;
    return [r, g, b, a / 255];
  };
  const hex = (c) => {
    const v = Array.isArray(c) ? c : rgba(c);
    if (!v) return String(c);
    const h = '#' + v.slice(0, 3).map((n) => n.toString(16).padStart(2, '0')).join('');
    return v[3] < 0.995 ? `${h} @${Math.round(v[3] * 100)}%` : h;
  };
  const over = (top, bottom) => {
    const a = top[3] + bottom[3] * (1 - top[3]);
    if (!a) return [0, 0, 0, 0];
    return [0, 1, 2].map((i) => Math.round((top[i] * top[3] + bottom[i] * bottom[3] * (1 - top[3])) / a)).concat(a);
  };
  const lum = ([r, g, b]) => {
    const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const ratio = (a, b) => {
    const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
    return (x + 0.05) / (y + 0.05);
  };
  const visible = (el) => {
    const s = getComputedStyle(el);
    if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 1 && r.height > 1;
  };
  const path = (el) => {
    const parts = [];
    for (let e = el; e && e !== document.body && parts.length < 4; e = e.parentElement) {
      let p = e.tagName.toLowerCase();
      if (e.id) p += `#${e.id}`;
      else if (typeof e.className === 'string' && e.className.trim()) p += '.' + e.className.trim().split(/\s+/)[0];
      parts.unshift(p);
    }
    return parts.join(' > ');
  };
  window.__md = { rgba, hex, over, lum, ratio, visible, path };
};
