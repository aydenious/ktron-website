// Usage: npm run build && node scripts/make-og.mjs [lang ...] && npm run build
// Screenshots /og/<lang>/ into public/og/ for each language named (all three when none is). The Chinese image
// needs a machine with a Simplified Chinese font; CI never runs this. Re-run whenever hero.title or hero.sub changes.
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

const LANGS = ['en', 'zh', 'ms'];
const wanted = process.argv.slice(2);
const bad = wanted.filter((l) => !LANGS.includes(l));
if (bad.length) {
  console.error(`Unknown language: ${bad.join(', ')}. Use ${LANGS.join(', ')}.`);
  process.exit(1);
}
const langs = wanted.length ? wanted : LANGS;
const families = langs.includes('zh') ? execFileSync('fc-list', [':lang=zh-cn', 'family'], { encoding: 'utf8' }) : '';
if (langs.includes('zh') && !/Noto Sans CJK SC|Source Han Sans SC/.test(families)) {
  console.error('No Noto Sans CJK SC or Source Han Sans SC on this machine: the Chinese image would use a fallback font.');
  process.exit(1);
}

const BASE = 'http://localhost:4330';
// --ignore-lock keeps the preview in the foreground: an agent-run `astro preview` otherwise
// background itself, so this script could neither wait for it nor stop it. The server is its
// own process group (detached), so `finally` stops astro and anything it started, not just a wrapper.
const server = spawn('node_modules/.bin/astro', ['preview', '--ignore-lock', '--port', '4330'], { stdio: 'ignore', detached: true });
try {
  for (let i = 0; ; i++) {
    // A refused connection means the server is not up yet; an OK reply means it serves the page.
    const ready = await fetch(`${BASE}/og/en/`).then((r) => r.ok, () => false);
    if (ready) break;
    if (i === 50) throw new Error('astro preview did not start on :4330');
    await new Promise((r) => setTimeout(r, 200));
  }
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  mkdirSync('public/og', { recursive: true });
  for (const lang of langs) {
    await page.goto(`${BASE}/og/${lang}/`);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `public/og/${lang}.png` });
    console.log(`public/og/${lang}.png`);
  }
  await browser.close();
} finally {
  process.kill(-server.pid, 'SIGTERM'); // the whole group
}
