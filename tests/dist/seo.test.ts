import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FAQ_COUNT } from '../../src/faq';
import { traceKeys } from '../../src/pages/llms.txt';
import { ADDRESS, COMPANY, CONTACT, PROFILES, SERVICE_IDS } from '../../src/site';
import en from '../../src/i18n/en.json';
import zh from '../../src/i18n/zh.json';
import { page } from './dist';

interface Business {
  '@id': string; legalName: string; identifier: string; telephone: string; sameAs?: string[]; knowsAbout: string[];
  areaServed: unknown[]; address: { streetAddress: string; postalCode: string; addressLocality: string; addressRegion: string };
}
interface Faq { mainEntity: { name: string; acceptedAnswer: { text: string } }[] }
type GraphNode = { '@type': string } & Partial<Business & Faq>;

/** Words that would promise or hint at a price, in either language. The owner has not said any of them. */
const priceWords = (text: string) => text.match(/\b(?:[Ff]ree|[Pp]aid|RM|[Dd]iscount)\b|免费|付费|折扣/g) ?? [];

const PAGES = [
  { path: '/', lang: 'en', s: en, canonical: 'https://ktron.my/' },
  { path: '/zh/', lang: 'zh-Hans', s: zh, canonical: 'https://ktron.my/zh/' },
] as const;

describe.each(PAGES)('$path search data', ({ path, lang, s, canonical }) => {
  const doc = page(path);
  const attr = (sel: string, a: string) => doc.querySelector(sel)?.getAttribute(a);
  it('language, title, description', () => {
    expect(attr('html', 'lang')).toBe(lang);
    expect(doc.querySelector('title')?.text).toBe(s['meta.title']);
    expect(attr('meta[name=description]', 'content')).toBe(s['meta.description']);
    expect(doc.querySelector('meta[name=robots]')).toBeNull();
  });
  it('canonical and hreflang', () => {
    expect(attr('link[rel=canonical]', 'href')).toBe(canonical);
    expect(attr('link[hreflang=en]', 'href')).toBe('https://ktron.my/');
    expect(attr('link[hreflang=zh-Hans]', 'href')).toBe('https://ktron.my/zh/');
    expect(attr('link[hreflang=x-default]', 'href')).toBe('https://ktron.my/');
  });
  it('share image and icons', () => {
    expect(attr('meta[property="og:image"]', 'content')).toBe(`https://ktron.my/og/${lang === 'en' ? 'en' : 'zh'}.png`);
    expect(attr('meta[property="og:url"]', 'content')).toBe(canonical);
    expect(attr('link[rel=icon][type="image/svg+xml"]', 'href')).toBe('/favicon.svg');
    expect(attr('link[rel=apple-touch-icon]', 'href')).toBe('/apple-touch-icon.png');
  });
  const ldScripts = doc.querySelectorAll('script[type="application/ld+json"]');
  const graph = (): GraphNode[] => JSON.parse(ldScripts[0].text)['@graph'];
  const node = <T extends 'LocalBusiness' | 'FAQPage'>(type: T) =>
    graph().find((n) => n['@type'] === type) as unknown as (T extends 'FAQPage' ? Faq : Business);
  it('one JSON-LD script, holding one @graph', () => {
    expect(ldScripts).toHaveLength(1);
    expect(JSON.parse(ldScripts[0].text)['@context']).toBe('https://schema.org');
    expect(graph().map((n) => n['@type']).sort()).toEqual(['FAQPage', 'LocalBusiness']);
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
    expect(ld.knowsAbout).toEqual(SERVICE_IDS.map((id) => s[`services.${id}.name`]));
  });
  it('sameAs is the profile list, and absent while the list is empty', () => {
    const ld = node('LocalBusiness');
    if (PROFILES.length) expect(ld.sameAs).toEqual(PROFILES);
    else expect('sameAs' in ld).toBe(false);
  });
  it('no offers, prices, ratings, reviews or hours anywhere in the graph', () => {
    const keys = (v: unknown): string[] =>
      Array.isArray(v) ? v.flatMap(keys) : v && typeof v === 'object' ? Object.entries(v).flatMap(([k, x]) => [k, ...keys(x)]) : [];
    const FORBIDDEN_KEYS = ['openingHours', 'openingHoursSpecification', 'priceRange', 'aggregateRating', 'review', 'offers', 'makesOffer', 'hasOfferCatalog'];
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
    expect(visible).toHaveLength(FAQ_COUNT);
    expect(data).toEqual(visible);
  });
});

describe('site files', () => {
  it('404 is not indexed and links both home pages', () => {
    const doc = page('/404.html');
    expect(doc.querySelector('meta[name=robots]')?.getAttribute('content')).toContain('noindex');
    const hrefs = doc.querySelectorAll('a').map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual(expect.arrayContaining(['/', '/zh/']));
  });
  it('sitemap lists both pages and nothing else', () => {
    const xml = readFileSync('dist/sitemap-0.xml', 'utf8');
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).sort();
    expect(locs).toEqual(['https://ktron.my/', 'https://ktron.my/zh/']);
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
    it('links the two home pages and no other URL', () => {
      const urls = new Set(txt().match(/https?:\/\/[^\s)]+/g));
      expect([...urls].sort()).toEqual(['https://ktron.my/', 'https://ktron.my/zh/', CONTACT.whatsapp].sort());
    });
    it('holds no number the owner has not stated', () => {
      const own = [CONTACT.phoneShown, CONTACT.address, COMPANY.reg, CONTACT.whatsapp];
      const rest = own.reduce((t, v) => t.replaceAll(v, ''), txt());
      const found = (rest.match(/\d[\d–.,]*/g) ?? []).map((n) => n.replace(/[.,]+$/, ''));
      const allowed = new Set(['3', '10', '50', '2–3', '20–25', '2']);
      expect(found.filter((n) => !allowed.has(n))).toEqual([]);
    });
    it('is not in the sitemap', () => {
      expect(readFileSync('dist/sitemap-0.xml', 'utf8')).not.toContain('llms');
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
