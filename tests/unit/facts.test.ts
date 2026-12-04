import { describe, expect, it } from 'vitest';
import en from '../../src/i18n/en.json';
import zh from '../../src/i18n/zh.json';
import ms from '../../src/i18n/ms.json';
import { magnificationHits, METHODS, unconditionalMicroscope } from '../helpers/facts';

// Owner rulings: 2026-11-17 10x only; 2026-12-02 3x added
describe('the magnification claim (a corrected fact must not come back)', () => {
  it.each(['30x', '30倍', '30 ×', '20X', '5x', '1.5x', '3.5x', '13x', '100倍', 'under 30x microscopes', '3x and 30x', 'di bawah mikroskop 30x', '3x dan 30x', '5 kali ganda', 'Diperiksa dengan pembesar 5 kali ganda', 'mikroskop 30 kali ganda', '2.5 kali ganda'])('the detector flags %s', (text) => {
    expect(magnificationHits(text), text).not.toEqual([]);
  });
  it.each(['10x', '10X', '10 x', '10×', '10倍', '10 倍', '3x', '3X', '3×', '3倍', 'Checked under 3x and 10x microscopes', '3倍及10倍', 'mikroskop 3x dan 10x', 'mikroskop 3x dan 10x atas permintaan', 'mikroskop 10 kali ganda', '0x1F', '010-545 4173', '2–3 working days'])(
    'the detector lets %s through',
    (text) => {
      expect(magnificationHits(text), text).toEqual([]);
    },
  );
  it('no string in the English, Chinese or Malay text claims any other magnification', () => {
    const bad = Object.entries({ en, zh, ms }).flatMap(([lang, strings]) =>
      Object.entries(strings).flatMap(([key, value]) => magnificationHits(value).map((hit) => `${lang} ${key}: ${hit}`)));
    expect(bad).toEqual([]);
  });
  it('the inspection copy says 3x and 10x', () => {
    expect(en['services.inspection.text']).toContain('3x and 10x');
    expect(zh['services.inspection.text']).toContain('3倍及10倍');
    expect(ms['services.inspection.text']).toContain('3x dan 10x');
  });
});

// Owner ruling 2026-12-04: the microscopes are used only when the customer asks
describe('a microscope claim always says it is on request', () => {
  it.each([
    'Checked under 3x and 10x microscopes.', 'Hands working under a microscope', '每批以3倍及10倍显微镜检查。', 'QC 10x',
    'on request. Lots are checked under 10x microscopes.', 'Every lot goes under 10x microscopes; NDA on request',
    'microscopic checks', 'microscopy', 'a magnifying glass', 'under a loupe', '用放大镜检查', '显微检查', '十倍检查',
    'checked at x10', 'checked at ×10', 'magnified 10 times',
    'Diperiksa di bawah mikroskop 3x dan 10x.', 'Tangan bekerja di bawah mikroskop', 'menggunakan kanta pembesar', 'pembesaran 10 kali ganda',
    'mikroskop digunakan; NDA atas permintaan', 'Mikroskop 3x dan 10x untuk setiap lot',
    'Kami guna kaca pembesar untuk memeriksa', 'Diperiksa dengan pembesar 5 kali ganda', 'mikroskop 10 kali ganda', 'dengan pembesar',
  ])('the detector flags %s', (text) => {
    expect(unconditionalMicroscope(text), text).not.toEqual([]);
  });
  it.each([
    'Every lot checked and its defects counted; 3x and 10x microscopes on request.', 'under 3x and 10x microscopes when the customer asks',
    '可按客户要求以3倍及10倍显微镜检查。', '每批记录缺陷数量；客户要求时以3倍及10倍显微镜检查。', 'microscopes upon request', 'microscopes if requested',
    'Lots are checked, counted and recorded.', 'lens holders', '0x1F', '2–3 working days',
    'mikroskop 3x dan 10x atas permintaan', 'di bawah mikroskop 3x dan 10x jika diminta pelanggan', 'Lot diperiksa, dikira dan direkodkan.', 'pemegang kanta',
  ])('the detector lets %s through', (text) => {
    expect(unconditionalMicroscope(text), text).toEqual([]);
  });
  it('no string in the English, Chinese or Malay text claims the microscopes without "on request"', () => {
    const bad = Object.entries({ en, zh, ms }).flatMap(([lang, strings]) =>
      Object.entries(strings).flatMap(([key, value]) => unconditionalMicroscope(value).map((hit) => `${lang} ${key}: ${hit}`)));
    expect(bad).toEqual([]);
  });
});

// Owner ruling 2026-12-04: no tool is named (the alt texts named a craft knife, tweezers and a soldering tool)
describe('no string names a tool', () => {
  it.each(['a craft knife', 'with tweezers', 'a soldering tool', 'a soldering iron', 'pliers', 'hand tools', '用美工刀', '镊子', '烙铁', '钳子', '工具', 'pisau', 'dengan penyepit', 'besi pateri', 'playar', 'alat tangan', 'menggunakan alat', 'gunting', 'dengan pinset', 'pencepit', 'forsep', 'kikir', 'peralatan', 'perkakasan', 'perkakas'])('the detector flags %s', (text) => {
    expect(text).toMatch(METHODS);
  });
  it.each(['melalui', 'kalatan', 'salat', 'Salatiga', 'Lot diperiksa, dikira dan direkodkan.', 'pematerian', 'Wayar dipateri pada papan litar'])('the detector lets %s through', (text) => {
    expect(text).not.toMatch(METHODS);
  });
  it('no string in the English, Chinese or Malay text names a tool', () => {
    const bad = Object.entries({ en, zh, ms }).flatMap(([lang, strings]) =>
      Object.entries(strings).filter(([, value]) => METHODS.test(value)).map(([key]) => `${lang} ${key}`));
    expect(bad).toEqual([]);
  });
});
