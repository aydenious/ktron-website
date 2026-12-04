import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { tokenValue } from '../../src/styles/token';
import { LANGS } from '../../src/i18n';
import { ALL_PAGES, LANG_LIST } from '../helpers/pages';
import { page } from './dist';

const PAGES = [...ALL_PAGES.map((p) => p.path), '/404.html'];
const squash = (s: string) => s.replace(/\s+/g, ' ').trim().toLowerCase();

describe.each(PAGES)('%s accessible names', (path) => {
  const doc = page(path);
  it('an aria-label contains the visible text of its link or button (WCAG 2.5.3)', () => {
    const bad = doc.querySelectorAll('a[aria-label], button[aria-label]')
      .filter((el) => squash(el.text) !== '' && !squash(el.getAttribute('aria-label')!).includes(squash(el.text)))
      .map((el) => `${squash(el.text)} -> ${el.getAttribute('aria-label')}`);
    expect(bad).toEqual([]);
  });
  it('the logo is inline, with paths and the name KTRON, and no extra request', () => {
    const logos = doc.querySelectorAll('svg[aria-label="KTRON"]');
    expect(logos.length).toBeGreaterThanOrEqual(path === '/404.html' ? 1 : 2); // header + footer
    for (const svg of logos) expect(svg.querySelectorAll('path').length).toBeGreaterThan(3);
    expect(doc.querySelectorAll('img[src*="logo"]')).toHaveLength(0);
  });
});

describe.each(ALL_PAGES)('$path language switch', ({ path, lang, alternates, id }) => {
  it('the header and the footer switch each offer the other languages, named by a label that holds their visible text; on a home page they keep the hash', () => {
    const doc = page(path);
    const others = LANG_LIST.filter((code) => code !== lang);
    for (const where of ['header', 'footer']) {
      const group = doc.querySelector(`${where} [role=group]`)!;
      expect(group.getAttribute('aria-label')).toBeTruthy();
      const links = group.querySelectorAll('a[hreflang]');
      expect(links.map((a) => a.getAttribute('hreflang'))).toEqual(others.map((code) => LANGS[code].htmlLang));
      for (const a of links) {
        const code = others.find((c) => LANGS[c].htmlLang === a.getAttribute('hreflang'))!;
        expect(a.getAttribute('aria-label')).toBe(LANGS[code].accessibleName);
        expect(squash(a.getAttribute('aria-label')!)).toContain(squash(LANGS[code].label));
        expect(a.getAttribute('lang')).toBe(a.getAttribute('hreflang'));
        expect(a.text).toBe(LANGS[code].label);
        expect(a.hasAttribute('data-keep-hash')).toBe(!id);
        expect(a.getAttribute('href')).toBe(alternates[code]);
      }
      expect(group.querySelectorAll('[aria-current]').map((e) => e.text)).toEqual([LANGS[lang].label]);
    }
  });
});

describe('theme-color', () => {
  it('is the navy token', () => {
    const navy = tokenValue(readFileSync('src/styles/tokens.css', 'utf8'), 'navy');
    for (const path of PAGES) expect(page(path).querySelector('meta[name=theme-color]')?.getAttribute('content')).toBe(navy);
  });
});
