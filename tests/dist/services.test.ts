import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LANGS } from '../../src/i18n';
import { SERVICE_FAQ, SERVICE_POINTS, servicePath } from '../../src/services';
import { AREA_KEYS, SERVICE_IDS } from '../../src/site';
import { METHODS } from '../helpers/facts';
import { LANG_LIST, DICT, HOME_PAGES, priceWords, SERVICE_PAGES } from '../helpers/pages';
import { page } from './dist';

/** Parts the owner named; they may appear on a service page only inside the "parts such as" sentence. */
const PART_NAMES = /o-rings?|seals?|caps?\b|lens holders?|connectors?|housings?|O 形圈|密封件|盖子|镜头支架|连接器|外壳|penutup|pemegang kanta|penyambung|casing/gi;
/** The numbers the facts hold, as they are written on the page (the Chinese 200万 is the 2 million; the Malay is "2 juta"). */
const NUMBERS = new Set(['3', '10', '50', '2–3', '20–25', '2', '200']);

describe('every service has a page in every language, and the home card for it links there', () => {
  it.each(SERVICE_IDS.flatMap((id) => LANG_LIST.map((lang) => [id, lang] as const)))('%s (%s)', (id, lang) => {
    const path = servicePath(lang, id);
    expect(existsSync(`dist${path}index.html`), path).toBe(true);
    const home = page(HOME_PAGES.find((h) => h.lang === lang)!.path);
    const card = home.querySelectorAll('#services li').find((li) => li.querySelector('h3')!.text.trim() === DICT[lang][`services.${id}.name`]);
    expect(card?.querySelector('h3 a')?.getAttribute('href'), `${lang} home card for ${id}`).toBe(path);
  });
  it('the home cards link in service order and to nothing else', () => {
    for (const { path, lang } of HOME_PAGES) {
      expect(page(path).querySelectorAll('#services li a').map((a) => a.getAttribute('href'))).toEqual(SERVICE_IDS.map((id) => servicePath(lang, id)));
    }
  });
});

describe.each(SERVICE_PAGES)('$path', ({ path, lang, id, s, alternates }) => {
  const doc = page(path);
  const main = doc.querySelector('main')!;
  const name = s[`services.${id!}.name`];
  const home = HOME_PAGES.find((h) => h.lang === lang)!.path;
  it('has the header, the footer and the floating WhatsApp button', () => {
    expect(doc.querySelectorAll('header.site-header')).toHaveLength(1);
    expect(doc.querySelectorAll('footer.site-footer')).toHaveLength(1);
    expect(doc.querySelectorAll('a.float-wa')).toHaveLength(1);
  });
  it('shows Home > Services > this service, the last one not a link', () => {
    const items = doc.querySelectorAll('nav.crumbs li');
    expect(items.map((li) => li.querySelector('a')?.getAttribute('href') ?? null)).toEqual([home, `${home}#services`, null]);
    expect(items.map((li) => li.text.trim())).toEqual([s['crumb.home'], s['nav.services'], name]);
    expect(doc.querySelector('nav.crumbs')?.getAttribute('aria-label')).toBe(s['crumb.label']);
    expect(doc.querySelector('nav.crumbs [aria-current=page]')?.text).toBe(name);
  });
  it('the header sections lead to the home page, never to a bare #anchor', () => {
    const hrefs = doc.querySelectorAll('header a[href*="#"]').map((a) => a.getAttribute('href'));
    expect(hrefs).toHaveLength(8); // the desktop links and the phone menu's
    expect(new Set(hrefs)).toEqual(new Set(['services', 'how', 'traceability', 'contact'].map((x) => `${home}#${x}`)));
    expect(doc.querySelector('header a.logo')?.getAttribute('href')).toBe(home);
  });
  it('the language switch, in the header and in the footer, goes to the same service in each other language and marks this one', () => {
    const others = LANG_LIST.filter((code) => code !== lang);
    for (const where of ['header', 'footer']) {
      const links = doc.querySelectorAll(`${where} a[hreflang]`);
      expect(links.map((a) => [a.getAttribute('hreflang'), a.getAttribute('href'), a.text])).toEqual(
        others.map((code) => [LANGS[code].htmlLang, alternates[code], LANGS[code].label]));
      for (const a of links) expect(a.hasAttribute('data-keep-hash')).toBe(false);
      expect(doc.querySelector(`${where} .langs [aria-current]`)?.text).toBe(LANGS[lang].label);
    }
    for (const code of others) {
      expect(page(alternates[code]).querySelector('link[rel=canonical]')?.getAttribute('href')).toBe(`https://ktron.my${alternates[code]}`);
    }
  });
  it('the footer lists the five service pages', () => {
    expect(doc.querySelectorAll('footer nav a').map((a) => a.getAttribute('href'))).toEqual(SERVICE_IDS.map((x) => servicePath(lang, x)));
  });
  it('the photo is the home card photo, with its alt text', () => {
    const imgs = main.querySelectorAll('img');
    expect(imgs).toHaveLength(1);
    expect(imgs[0].getAttribute('alt')).toBe(s[`photo.${id!}.alt`]);
    const homeCard = page(home).querySelectorAll('#services li img').find((i) => i.getAttribute('alt') === s[`photo.${id!}.alt`]);
    expect(homeCard?.getAttribute('src')?.split('/').pop()?.split('.')[0]).toBe(imgs[0].getAttribute('src')?.split('/').pop()?.split('.')[0]);
  });
  it('the intro and three or four points are the service strings', () => {
    expect(main.querySelector('.lead')?.text).toBe(s[`svc.${id!}.intro`]);
    const points = main.querySelectorAll('.points li').map((li) => li.text);
    expect(points).toEqual(SERVICE_POINTS[id!].map((k) => s[k]));
    expect(points.length).toBeGreaterThanOrEqual(3);
    expect(points.length).toBeLessThanOrEqual(4);
  });
  it('lists the five steps, the turnaround, the eight places and a WhatsApp call', () => {
    expect(main.querySelectorAll('#steps ol li').map((li) => li.text)).toEqual([1, 2, 3, 4, 5].map((n) => s[`how.${n}` as keyof typeof s]));
    expect(main.querySelector('#steps .turnaround')?.text).toBe(s['hero.sub']);
    expect(main.querySelectorAll('#area li').map((li) => li.text)).toEqual(AREA_KEYS.map((k) => s[k]));
    expect(main.querySelectorAll('a[href="https://wa.me/60105454173"]').length).toBeGreaterThanOrEqual(2);
  });
  it('shows two to four FAQ entries, the ones chosen for this service', () => {
    const shown = main.querySelectorAll('#faq summary').map((e) => e.text);
    expect(shown).toEqual(SERVICE_FAQ[id!].map((n) => s[`faq.${n}.q` as keyof typeof s]));
    expect(shown.length).toBeGreaterThanOrEqual(2);
    expect(shown.length).toBeLessThanOrEqual(4);
  });
  it('links to the other four services', () => {
    expect(main.querySelectorAll('#more a').map((a) => a.getAttribute('href'))).toEqual(
      SERVICE_IDS.filter((x) => x !== id).map((x) => servicePath(lang, x)));
  });
  // Every place the page says something: its text, its title, its description, and the data for search engines.
  // The business node holds the contact data (checked in seo.test.ts), so the copy checks read the other nodes.
  const strings = (v: unknown): string[] =>
    typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(strings) : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : [];
  const graph: { '@type': string }[] = JSON.parse(doc.querySelector('script[type="application/ld+json"]')!.text)['@graph'];
  const surfaces = {
    text: main.text,
    title: doc.querySelector('title')!.text,
    description: doc.querySelector('meta[name=description]')!.getAttribute('content')!,
    'JSON-LD': strings(graph.filter((n) => n['@type'] !== 'LocalBusiness')).join('\n'),
  };
  it.each(Object.entries(surfaces))('%s: names a part only as "parts such as ...", and no tool or method', (_, text) => {
    const rest = text.replaceAll(s['svc.fact.parts'], '').replaceAll(s['faq.6.a'], '');
    expect(rest.match(PART_NAMES) ?? []).toEqual([]);
    expect(text).not.toMatch(METHODS);
  });
  it.each(Object.entries(surfaces))('%s: holds no number the owner has not stated, and no price', (_, text) => {
    const found = (text.match(/\d[\d–.,]*/g) ?? []).map((n) => n.replace(/[.,]+$/, ''));
    expect(found.filter((n) => !NUMBERS.has(n))).toEqual([]);
    expect(priceWords(text)).toEqual([]);
  });
});
