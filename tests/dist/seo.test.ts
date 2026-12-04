import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FAQ_COUNT } from '../../src/faq';
import { traceKeys } from '../../src/pages/llms.txt';
import { SERVICE_FAQ, servicePath } from '../../src/services';
import { ADDRESS, COMPANY, CONTACT, PROFILES, SERVICE_IDS } from '../../src/site';
import en from '../../src/i18n/en.json';
import { LANGS } from '../../src/i18n';
import { ALL_PAGES, HOME_PAGES, LANG_LIST, priceWords, SERVICE_PAGES } from '../helpers/pages';
import { page } from './dist';

interface Business {
  '@id': string; legalName: string; identifier: string; telephone: string; sameAs?: string[]; knowsAbout: string[];
  areaServed: unknown[]; address: { streetAddress: string; postalCode: string; addressLocality: string; addressRegion: string };
}
interface Faq { mainEntity: { name: string; acceptedAnswer: { text: string } }[] }
type GraphNode = { '@type': string } & Record<string, unknown>;
type NodeType = 'LocalBusiness' | 'FAQPage' | 'Service' | 'BreadcrumbList';

/** The longest a service page's description may be before a search result cuts it. */
const DESCRIPTION_MAX = 150;
const keys = (v: unknown): string[] =>
  Array.isArray(v) ? v.flatMap(keys) : v && typeof v === 'object' ? Object.entries(v).flatMap(([k, x]) => [k, ...keys(x)]) : [];
const FORBIDDEN_KEYS = ['openingHours', 'openingHoursSpecification', 'priceRange', 'aggregateRating', 'review', 'offers', 'makesOffer', 'hasOfferCatalog', 'price', 'priceCurrency'];

describe.each(ALL_PAGES)('$path search data', ({ path, lang, htmlLang, s, canonical, alternates, id, title, description, h1 }) => {
  const doc = page(path);
  const attr = (sel: string, a: string) => doc.querySelector(sel)?.getAttribute(a);
  const url = (p: string) => new URL(p, 'https://ktron.my').href;
  it('language, title, description, one H1', () => {
    expect(attr('html', 'lang')).toBe(htmlLang);
    expect(doc.querySelector('title')?.text).toBe(title);
    expect(attr('meta[name=description]', 'content')).toBe(description);
    expect(doc.querySelectorAll('h1').map((h) => h.text.trim())).toEqual([h1]);
    expect(doc.querySelector('meta[name=robots]')).toBeNull();
    if (id) expect(description.length).toBeLessThanOrEqual(DESCRIPTION_MAX);
  });
  it('canonical, and hreflang alternates pointing at this page in every language, itself included, x-default the English one', () => {
    expect(alternates[lang]).toBe(path);
    expect(attr('link[rel=canonical]', 'href')).toBe(canonical);
    expect(doc.querySelectorAll('link[rel=alternate][hreflang]').map((l) => `${l.getAttribute('hreflang')} ${l.getAttribute('href')}`)).toEqual([
      ...LANG_LIST.map((code) => `${LANGS[code].htmlLang} ${url(alternates[code])}`), `x-default ${url(alternates.en)}`,
    ]);
    expect(attr('meta[property="og:locale"]', 'content')).toBe(LANGS[lang].ogLocale);
  });
  it('share image and icons', () => {
    expect(attr('meta[property="og:image"]', 'content')).toBe(`https://ktron.my/og/${lang}.png`);
    expect(attr('meta[property="og:url"]', 'content')).toBe(canonical);
    expect(attr('meta[property="og:title"]', 'content')).toBe(title);
    expect(attr('link[rel=icon][type="image/svg+xml"]', 'href')).toBe('/favicon.svg');
    expect(attr('link[rel=apple-touch-icon]', 'href')).toBe('/apple-touch-icon.png');
  });
  const ldScripts = doc.querySelectorAll('script[type="application/ld+json"]');
  const graph = (): GraphNode[] => JSON.parse(ldScripts[0].text)['@graph'];
  const node = <T extends NodeType>(type: T) =>
    graph().find((n) => n['@type'] === type) as unknown as (T extends 'FAQPage' ? Faq : T extends 'LocalBusiness' ? Business : GraphNode);
  it('one JSON-LD script, holding one @graph of the types this kind of page carries', () => {
    expect(ldScripts).toHaveLength(1);
    expect(JSON.parse(ldScripts[0].text)['@context']).toBe('https://schema.org');
    expect(graph().map((n) => n['@type']).sort()).toEqual(id ? ['BreadcrumbList', 'FAQPage', 'LocalBusiness', 'Service'] : ['FAQPage', 'LocalBusiness']);
  });
  it('LocalBusiness data', () => {
    const ld = node('LocalBusiness');
    expect(ld['@id']).toBe('https://ktron.my/#business');
    expect(ld.legalName).toBe('Ktron Engineering Enterprise');
    expect(ld.identifier).toBe('JM0870519-U');
    expect(ld.telephone).toBe('+60105454173');
    expect(ld.address.postalCode).toBe('81300');
    expect(ld.areaServed).toHaveLength(8);
    expect(ld.knowsAbout).toHaveLength(5);
    expect(ld.knowsAbout).toEqual(SERVICE_IDS.map((sid) => s[`services.${sid}.name`]));
  });
  it('the business node is the same on every page of a language: one @id, one set of data', () => {
    expect(node('LocalBusiness')).toEqual(JSON.parse(page(HOME_PAGES.find((h) => h.lang === lang)!.path).querySelector('script[type="application/ld+json"]')!.text)['@graph'][0]);
  });
  it('sameAs is the profile list, and absent while the list is empty', () => {
    const ld = node('LocalBusiness');
    if (PROFILES.length) expect(ld.sameAs).toEqual(PROFILES);
    else expect('sameAs' in ld).toBe(false);
  });
  it('no offers, prices, ratings, reviews or hours anywhere in the graph', () => {
    expect(keys(graph()).filter((k) => FORBIDDEN_KEYS.includes(k))).toEqual([]);
  });
  it('the JSON-LD address is the contact address', () => {
    const a = node('LocalBusiness').address;
    expect(`${a.streetAddress}, ${a.postalCode} ${a.addressLocality}, ${a.addressRegion}`).toBe(CONTACT.address);
    expect(a.streetAddress).toBe(ADDRESS.street);
  });
  it('the visible FAQ makes no promise about price: no free, paid, RM, discount', () => {
    expect(priceWords(doc.querySelector('#faq')!.text)).toEqual([]);
  });
  it('the FAQPage is the visible FAQ: same questions and answers, same order', () => {
    const visible = doc.querySelectorAll('#faq details').map((d) => ({
      q: d.querySelector('summary')!.text,
      a: d.querySelector('p')!.text,
    }));
    const data = node('FAQPage').mainEntity.map((m) => ({ q: m.name, a: m.acceptedAnswer.text }));
    expect(visible).toHaveLength(id ? SERVICE_FAQ[id].length : FAQ_COUNT);
    expect(data).toEqual(visible);
  });
  if (id) {
    it('the service page has a Service for this page, provided by #business, and a BreadcrumbList to it', () => {
      const svc = node('Service') as Record<string, unknown>;
      expect(svc).toMatchObject({
        name: h1, serviceType: s[`services.${id}.name`], url: canonical, provider: { '@id': 'https://ktron.my/#business' },
      });
      expect(svc.areaServed).toEqual(node('LocalBusiness').areaServed);
      expect(typeof svc.description).toBe('string');
      const items = (node('BreadcrumbList') as unknown as { itemListElement: { position: number; name: string; item: string }[] }).itemListElement;
      expect(items.map((i) => i.position)).toEqual([1, 2, 3]);
      expect(items.map((i) => i.item)).toEqual([HOME_PAGES.find((h) => h.lang === lang)!.canonical, `${HOME_PAGES.find((h) => h.lang === lang)!.canonical}#services`, canonical]);
      expect(items.map((i) => i.name)).toEqual(doc.querySelectorAll('nav.crumbs li').map((li) => li.text.trim()));
    });
  }
});

describe('across pages', () => {
  const docs = ALL_PAGES.map((p) => ({ p, doc: page(p.path) }));
  const unique = (values: string[]) => values.filter((v, i) => values.indexOf(v) !== i);
  it('every title, description and H1 is unique', () => {
    expect(unique(docs.map(({ doc }) => doc.querySelector('title')!.text))).toEqual([]);
    expect(unique(docs.map(({ doc }) => doc.querySelector('meta[name=description]')!.getAttribute('content')!))).toEqual([]);
    expect(unique(docs.map(({ doc }) => doc.querySelector('h1')!.text.trim()))).toEqual([]);
  });
  it('the pages are the home pages and a page per service per language', () => {
    expect(ALL_PAGES).toHaveLength(LANG_LIST.length * (1 + SERVICE_IDS.length));
    expect(SERVICE_PAGES.map((p) => p.path).sort()).toEqual(SERVICE_IDS.flatMap((id) => LANG_LIST.map((lang) => servicePath(lang, id))).sort());
  });
});

describe('site files', () => {
  it('404 is not indexed and links every home page', () => {
    const doc = page('/404.html');
    expect(doc.querySelector('meta[name=robots]')?.getAttribute('content')).toContain('noindex');
    expect(doc.querySelector('link[rel=alternate]')).toBeNull();
    const hrefs = doc.querySelectorAll('a').map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual(expect.arrayContaining(LANG_LIST.map((lang) => LANGS[lang].path)));
  });
  const sitemap = () => readFileSync('dist/sitemap-0.xml', 'utf8');
  it('sitemap lists the home pages and every service page, in every language, and nothing else', () => {
    const locs = [...sitemap().matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).sort();
    expect(locs).toEqual(ALL_PAGES.map((p) => p.canonical).sort());
  });
  it('the sitemap pairs each page with itself and its twin in every other language', () => {
    for (const { canonical, alternates } of ALL_PAGES) {
      const entry = sitemap().match(new RegExp(`<url><loc>${canonical}</loc>(.*?)</url>`))![1];
      const links = [...entry.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => `${m[1]} ${m[2]}`).sort();
      expect(links).toEqual(LANG_LIST.map((code) => `${LANGS[code].htmlLang} ${new URL(alternates[code], canonical).href}`).sort());
    }
  });
  it('robots.txt points to the sitemap', () => {
    expect(readFileSync('dist/robots.txt', 'utf8')).toContain('Sitemap: https://ktron.my/sitemap-index.xml');
  });
  describe('llms.txt', () => {
    const txt = () => readFileSync('dist/llms.txt', 'utf8');
    it('exists and holds the contact details and every service', () => {
      const t = txt();
      for (const v of [CONTACT.whatsapp, CONTACT.phoneShown, CONTACT.email, CONTACT.address, COMPANY.line]) expect(t).toContain(v);
      for (const id of SERVICE_IDS) expect(t).toContain(en[`services.${id}.name`]);
    });
    it('lists the English pages: every home page and each English service page, and no other URL', () => {
      const urls = new Set(txt().match(/https?:\/\/[^\s)]+/g));
      const pages = [...HOME_PAGES, ...SERVICE_PAGES.filter((p) => p.lang === 'en')].map((p) => p.canonical);
      expect([...urls].sort()).toEqual([...pages, CONTACT.whatsapp].sort());
      for (const p of SERVICE_PAGES.filter((q) => q.lang === 'en')) expect(txt()).toContain(`[${en[`services.${p.id!}.name`]}](${p.canonical})`);
    });
    it('holds no number the owner has not stated', () => {
      const own = [CONTACT.phoneShown, CONTACT.address, COMPANY.reg, CONTACT.whatsapp];
      const rest = own.reduce((t, v) => t.replaceAll(v, ''), txt());
      const found = (rest.match(/\d[\d–.,]*/g) ?? []).map((n) => n.replace(/[.,]+$/, ''));
      const allowed = new Set(['3', '10', '50', '2–3', '20–25', '2']);
      expect(found.filter((n) => !allowed.has(n))).toEqual([]);
    });
    it('is not in the sitemap', () => {
      expect(sitemap()).not.toContain('llms');
    });
    it('traceKeys covers every trace.<n> string', () => {
      const all = Object.keys(en).filter((k) => /^trace\.\d+$/.test(k));
      expect([...traceKeys].sort()).toEqual(all.sort());
    });
    it('makes no promise about price: no free, paid, RM, discount', () => {
      expect(priceWords(txt())).toEqual([]);
    });
  });
});
