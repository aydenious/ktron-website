// Owner rulings: 2026-11-17 10x only (there is no 30x); 2026-12-02 3x added. KTRON inspects under 3x and 10x microscopes.
const ALLOWED = new Set(['3', '10']);
// A number, then x or × (English), or then 倍 (Chinese): a magnification claim.
const CLAIM = /(?<![\w.])(\d+(?:\.\d+)?)\s*(?:[x×](?!\w)|倍)/gi;

/** Every magnification claim in `text` other than 3x or 10x, as written. */
export function magnificationHits(text: string): string[] {
  return [...text.matchAll(CLAIM)].filter((m) => !ALLOWED.has(m[1])).map((m) => m[0]);
}
