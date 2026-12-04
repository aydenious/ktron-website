import { describe, expect, it } from 'vitest';
import { FAQ_COUNT } from '../../src/faq';
import { SERVICE_FAQ, SERVICE_POINTS, serviceNodes, servicePath } from '../../src/services';
import { SERVICE_IDS } from '../../src/site';
import { DICT, LANG_LIST } from '../helpers/pages';

describe('service pages: their copy and the lists that choose it', () => {
  it.each(SERVICE_IDS)('%s has three or four points, two to four FAQ entries, and every string it needs in both languages', (id) => {
    expect(SERVICE_POINTS[id].length).toBeGreaterThanOrEqual(3);
    expect(SERVICE_POINTS[id].length).toBeLessThanOrEqual(4);
    expect(new Set(SERVICE_POINTS[id]).size).toBe(SERVICE_POINTS[id].length);
    expect(SERVICE_FAQ[id].length).toBeGreaterThanOrEqual(2);
    expect(SERVICE_FAQ[id].length).toBeLessThanOrEqual(4);
    for (const n of SERVICE_FAQ[id]) expect(n >= 1 && n <= FAQ_COUNT, `faq.${n}`).toBe(true);
    for (const lang of LANG_LIST) {
      const s: Record<string, string> = DICT[lang];
      for (const key of [...SERVICE_POINTS[id], `svc.${id}.intro`, `svc.${id}.desc`, `services.${id}.name`]) expect(s[key], `${lang} ${key}`).toBeTruthy();
    }
  });
  it('every service description is at most 150 characters, in both languages', () => {
    for (const lang of LANG_LIST) {
      for (const id of SERVICE_IDS) expect(DICT[lang][`svc.${id}.desc`].length, `${lang} ${id}`).toBeLessThanOrEqual(150);
    }
  });
  it('the Chinese description and intro of a service carry the same numbers as the English: no claim on one side only', () => {
    const digits = (text: string) => (text.match(/\d+/g) ?? []).sort();
    for (const id of SERVICE_IDS) {
      for (const part of ['desc', 'intro'] as const) {
        const key = `svc.${id}.${part}` as const;
        expect(digits(DICT.zh[key]), key).toEqual(digits(DICT.en[key]));
      }
    }
  });
  it('a service page is at /services/<id>/ in English and /zh/services/<id>/ in Chinese', () => {
    expect(servicePath('en', 'sorting')).toBe('/services/sorting/');
    expect(servicePath('zh', 'sorting')).toBe('/zh/services/sorting/');
  });
  it('the graph nodes name no offer, price or rating key', () => {
    for (const id of SERVICE_IDS) expect(JSON.stringify(serviceNodes('en', id))).not.toMatch(/"(?:offers|price|priceRange|aggregateRating|review)"/);
  });
});
