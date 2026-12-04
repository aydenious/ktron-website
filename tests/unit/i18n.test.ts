import { describe, expect, it } from 'vitest';
import en from '../../src/i18n/en.json';
import zh from '../../src/i18n/zh.json';
import ms from '../../src/i18n/ms.json';
import { FAQ_COUNT } from '../../src/faq';
import { LANG_CODES, LANGS } from '../../src/i18n';
import { servicePath } from '../../src/services';
import { E2E_LANGS, LANG_CODES as E2E_CODES, servicePath as e2eServicePath } from '../e2e/langs';

// Values that are the same in every language on purpose (numbers, the company name).
const SAME_OK = new Set(['footer.rights', 'numbers.since.value', 'numbers.turnaround.value']);
// Malay shares more with English: numbers, place names, and words both languages write alike (Menu, QC).
// services.deflashing.name: the owner keeps the English trade word "Deflashing" in Malay (2026-12-04)
const SAME_OK_MS = new Set([...SAME_OK, 'numbers.workers.value', 'numbers.area.value', 'nav.menu', 'scene.qc', 'services.deflashing.name',
  ...Object.keys(en).filter((k) => k.startsWith('area.place.'))]);
const OTHERS = [['zh', zh], ['ms', ms]] as const;

describe('i18n strings (gate 2)', () => {
  it('the site is built in English, Chinese and Malay, and the language switch labels are EN, 中文 and BM', () => {
    expect(LANG_CODES).toEqual(['en', 'zh', 'ms']);
    expect(LANG_CODES.map((l) => LANGS[l].label)).toEqual(['EN', '中文', 'BM']);
    expect(LANGS.ms).toMatchObject({ path: '/ms/', htmlLang: 'ms', ogLocale: 'ms_MY' });
    expect(LANG_CODES.map((l) => LANGS[l].accessibleName)).toEqual(['EN, English', '中文', 'BM, Bahasa Malaysia']);
    for (const l of LANG_CODES) expect(LANGS[l].accessibleName.toLowerCase(), l).toContain(LANGS[l].label.toLowerCase()); // WCAG 2.5.3, and axe reads the label as whole words: "EN, English", not "English"
  });
  it('the browser tests know the same languages, paths and service pages', () => {
    expect(E2E_CODES).toEqual(LANG_CODES);
    for (const code of LANG_CODES) {
      expect(E2E_LANGS[code], code).toEqual({ path: LANGS[code].path, htmlLang: LANGS[code].htmlLang });
      expect(e2eServicePath(code, 'sorting'), code).toBe(servicePath(code, 'sorting'));
    }
  });
  it.each(OTHERS)('%s has exactly the keys of en.json', (_, d) => {
    expect(Object.keys(d).sort()).toEqual(Object.keys(en).sort());
  });
  it('the FAQ has FAQ_COUNT questions, each with an answer, and no others', () => {
    const faq = (d: Record<string, string>) => Object.keys(d).filter((k) => /^faq\.\d+\./.test(k)).sort();
    const want = Array.from({ length: FAQ_COUNT }, (_, i) => [`faq.${i + 1}.a`, `faq.${i + 1}.q`]).flat().sort();
    expect(faq(en)).toEqual(want);
    expect(faq(zh)).toEqual(want);
    expect(faq(ms)).toEqual(want);
  });
  it.each([['en', en], ['zh', zh], ['ms', ms]] as const)('%s: faq.5.a names every service area', (_, d) => {
    const places = Object.keys(d).filter((k) => k.startsWith('area.place.')).map((k) => d[k as keyof typeof d]);
    expect(places).toHaveLength(8);
    expect(places.filter((p) => !d['faq.5.a'].includes(p))).toEqual([]);
  });
  it('no value is empty', () => {
    for (const [k, v] of [...Object.entries(en), ...Object.entries(zh), ...Object.entries(ms)]) expect(v.trim(), k).not.toBe('');
  });
  it.each(OTHERS)('%s is translated, not copied', (lang, d) => {
    const same = lang === 'ms' ? SAME_OK_MS : SAME_OK;
    for (const k of Object.keys(en) as (keyof typeof en)[]) if (!same.has(k)) expect(d[k], k).not.toBe(en[k]);
  });
  it.each(OTHERS)('%s: placeholders match', (_, d) => {
    for (const k of Object.keys(en) as (keyof typeof en)[]) {
      expect(d[k].match(/\{\w+\}/g) ?? [], k).toEqual(en[k].match(/\{\w+\}/g) ?? []);
    }
  });
  it('every number in the English text is in the Malay text, and no other: no claim on one side only', () => {
    const digits = (text: string) => (text.replace(/\{\w+\}/g, '').match(/\d+/g) ?? []).sort();
    for (const k of Object.keys(en) as (keyof typeof en)[]) expect(digits(ms[k]), k).toEqual(digits(en[k]));
  });
  it('Chinese spacing: one space around Latin letters, none around digits', () => {
    const HAN = '\\p{Script=Han}';
    const bad = [
      new RegExp(`(?<=${HAN})(?=[A-Za-z])|(?<=[A-Za-z])(?=${HAN})`, 'u'), // Han touching Latin
      new RegExp(`(?<=${HAN})\\s{2,}(?=[A-Za-z])|(?<=[A-Za-z])\\s{2,}(?=${HAN})`, 'u'), // more than one space
      new RegExp(`(?<=${HAN})\\s+(?=\\d)|(?<=\\d)\\s+(?=${HAN})`, 'u'), // space between Han and a digit
    ];
    const offenders = Object.entries(zh)
      .map(([k, v]) => [k, v.replace(/\{\w+\}/g, '0')] as const) // a placeholder stands for a number
      .filter(([, v]) => bad.some((re) => re.test(v)))
      .map(([k]) => k);
    expect(offenders).toEqual([]);
  });
  it('Chinese copy rulings', () => {
    expect(en['numbers.since.label']).toBe('the year we started');
    expect(zh['numbers.since.label']).toBe('创立年份');
    expect(zh['numbers.workers.value']).toBe('20–25名');
    expect(zh['numbers.workers.label']).toBe('熟练居家工人');
    expect(zh['faq.3.q']).toBe('如果我们把批次退回给贵公司呢？');
    expect(zh['trace.mock.control']).toBe('控制编号');
    expect(zh['nav.trace']).toBe('批次追溯');
    // Owner's choices, 2026-12-04: 导线 for wires, 最低单量 for the minimum order, and the soldering line as written.
    expect(zh['services.soldering.text']).toBe('人工焊接导线到电路板及返工。');
    expect(zh['faq.9.q']).toContain('最低单量');
    expect(zh['faq.9.a']).toContain('最低单量');
    // Retired terms: one word per idea across the whole page.
    const RETIRED = ['手工具', '控制号'];
    const hits = Object.entries(zh).filter(([, v]) => RETIRED.some((t) => v.includes(t))).map(([k]) => k);
    expect(hits).toEqual([]);
  });
  it('Malay copy rulings', () => {
    expect(ms['numbers.since.label']).toBe('tahun kami bermula');
    expect(ms['faq.9.q']).toContain('pesanan minimum');
    expect(ms['faq.9.a']).toContain('pesanan minimum');
    expect(ms['svc.h1']).toBe('{name} di Johor');
    expect(ms['svc.inspection.intro']).toContain('jika diminta pelanggan');
    expect(ms['svc.inspection.desc']).toContain('atas permintaan');
    expect(ms['lang.label']).toBe('Bahasa');
  });
  it('Malay is Malaysian, not Indonesian: no Indonesian word', () => {
    // pabrik (kilang), bisa (boleh), kualitas (kualiti), minimal (minimum), pengiriman (penghantaran), gratis (percuma),
    // tagihan (bil), faktur (invois), silakan (sila)
    const INDONESIAN = /\b(?:pabrik|bisa|kualitas|minimal|pengiriman|dikirim|gratis|silakan|tagihan|faktur)\b/i;
    const hits = Object.entries(ms).filter(([, v]) => INDONESIAN.test(v)).map(([k]) => k);
    expect(hits).toEqual([]);
  });
});
