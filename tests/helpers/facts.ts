// Owner rulings: 2026-11-17 10x only (there is no 30x); 2026-12-02 3x added; 2026-12-04 the microscopes are used only
// when the customer asks. KTRON inspects every lot, and under 3x and 10x microscopes on request.
const ALLOWED = new Set(['3', '10']);
// A number, then x or × (English), or then 倍 (Chinese): a magnification claim.
const CLAIM = /(?<![\w.])(\d+(?:\.\d+)?)\s*(?:[x×](?!\w)|倍)/gi;
const MICROSCOPE = /microscope|显微镜|(?<![\w.])\d+(?:\.\d+)?\s*(?:[x×](?!\w)|倍)/i;
const ON_REQUEST = /on request|when the customer asks|客户要求/i;

/** Every magnification claim in `text` other than 3x or 10x, as written. */
export function magnificationHits(text: string): string[] {
  return [...text.matchAll(CLAIM)].filter((m) => !ALLOWED.has(m[1])).map((m) => m[0]);
}

/** The sentences of `text` that name a microscope or a magnification without saying it is done on request. */
export function unconditionalMicroscope(text: string): string[] {
  return text.split(/[.。\n]/).filter((s) => MICROSCOPE.test(s) && !ON_REQUEST.test(s)).map((s) => s.trim());
}

/** How a job is done is not a fact the owner stated: no tool or method may appear in the copy or in alt text. */
export const METHODS = /tweezers?|knife|blade|scissors?|cutters?|heat gun|镊子|美工刀|刀片|剪刀|热风/i;
