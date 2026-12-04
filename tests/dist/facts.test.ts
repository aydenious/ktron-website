import { readFileSync } from 'node:fs';
import { parse } from 'node-html-parser';
import { describe, expect, it } from 'vitest';
import { magnificationHits, METHODS, unconditionalMicroscope } from '../helpers/facts';
import { distFiles } from './dist';

// Owner rulings: 2026-11-17 10x only; 2026-12-02 3x added; 2026-12-04 microscopes only on request; 2026-12-04 no tools in alt text
describe('the built pages claim no magnification but 3x and 10x, those only on request, and name no tool', () => {
  const pages = distFiles().filter((f) => f.endsWith('.html'));
  it('finds pages', () => expect(pages.length).toBeGreaterThan(0));
  it.each(pages)('%s: visible text, alt text and meta content', (page) => {
    const doc = parse(readFileSync(`dist/${page}`, 'utf8'));
    for (const el of doc.querySelectorAll('style, script:not([type="application/ld+json"])')) el.remove();
    const attrs = doc.querySelectorAll('[alt], [title], [aria-label], meta[content]')
      .flatMap((el) => [el.getAttribute('alt'), el.getAttribute('title'), el.getAttribute('aria-label'), el.getAttribute('content')])
      .filter((v): v is string => !!v);
    const text = [doc.text, ...attrs].join('\n');
    expect(magnificationHits(text), page).toEqual([]);
    expect(unconditionalMicroscope(text), page).toEqual([]);
    expect(attrs.filter((a) => METHODS.test(a)), page).toEqual([]);
  });
});

describe('the plain-text file claims no magnification but 3x and 10x, those only on request', () => {
  it('llms.txt', () => {
    const text = readFileSync('dist/llms.txt', 'utf8');
    expect(magnificationHits(text)).toEqual([]);
    expect(unconditionalMicroscope(text)).toEqual([]);
  });
});
