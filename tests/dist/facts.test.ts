import { readFileSync } from 'node:fs';
import { type HTMLElement, type Node, parse } from 'node-html-parser';
import { describe, expect, it } from 'vitest';
import { magnificationHits, METHODS, unconditionalMicroscope } from '../helpers/facts';
import { distFiles } from './dist';

/** Every string a reader or a crawler gets from a page, one by one: each text node, each attribute that carries
 * words, and each string inside the JSON-LD. Checked one at a time so a neighbour's "on request" cannot cover a claim. */
function strings(doc: HTMLElement): string[] {
  const jsonStrings = (v: unknown): string[] =>
    typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(jsonStrings) : [];
  const ld = doc.querySelectorAll('script[type="application/ld+json"]').flatMap((s) => jsonStrings(JSON.parse(s.text)));
  for (const el of doc.querySelectorAll('style, script')) el.remove();
  const nodes: string[] = [];
  const walk = (n: Node) => (n.nodeType === 3 ? nodes.push(n.text.trim()) : n.childNodes.forEach(walk));
  walk(doc);
  const attrs = doc.querySelectorAll('[alt], [title], [aria-label], meta[content]')
    .flatMap((el) => [el.getAttribute('alt'), el.getAttribute('title'), el.getAttribute('aria-label'), el.getAttribute('content')]);
  return [...nodes, ...attrs, ...ld].filter((v): v is string => !!v);
}

// Owner rulings: 2026-11-17 10x only; 2026-12-02 3x added; 2026-12-04 microscopes only on request, and no tools named
describe('the built pages claim no magnification but 3x and 10x, those only on request, and name no tool', () => {
  const pages = distFiles().filter((f) => f.endsWith('.html'));
  it('finds pages, and reads the home page string by string', () => {
    expect(pages.length).toBeGreaterThan(0);
    expect(strings(parse(readFileSync('dist/index.html', 'utf8'))).length).toBeGreaterThan(100);
  });
  it.each(pages)('%s: every text node, attribute and JSON-LD string', (page) => {
    const all = strings(parse(readFileSync(`dist/${page}`, 'utf8')));
    expect(all.length, page).toBeGreaterThan(0);
    expect(all.flatMap(magnificationHits), page).toEqual([]);
    expect(all.flatMap(unconditionalMicroscope), page).toEqual([]);
    expect(all.filter((s) => METHODS.test(s)), page).toEqual([]);
  });
});

describe('the plain-text file claims no magnification but 3x and 10x, those only on request, and names no tool', () => {
  it('llms.txt', () => {
    const lines = readFileSync('dist/llms.txt', 'utf8').split('\n');
    expect(lines.flatMap(magnificationHits)).toEqual([]);
    expect(lines.flatMap(unconditionalMicroscope)).toEqual([]);
    expect(lines.filter((l) => METHODS.test(l))).toEqual([]);
  });
});
