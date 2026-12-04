// Owner rulings: 2026-11-17 10x only (there is no 30x); 2026-12-02 3x added; 2026-12-04 the microscopes are used only
// when the customer asks. KTRON inspects every lot, and under 3x and 10x microscopes on request.
const ALLOWED = new Set(['3', '10']);
// A number, then x or × (English, Malay), 倍 (Chinese) or "kali ganda" (Malay): a magnification claim.
const CLAIM = /(?<![\w.])(\d+(?:\.\d+)?)\s*(?:[x×](?!\w)|倍|kali ganda\b)/gi;
// Anything that says magnification: the word, a lens tool, or a number with x, ×, 倍 or "times" on either side.
// ("lens" and "kanta" alone are not here: "lens holders", "pemegang kanta" is a part; "pembesar" covers kaca/kanta pembesar and pembesaran.)
const MICROSCOPE = new RegExp(
  [
    'microscop', 'magnif', 'loupe', '显微', '放大镜', '[一二三四五六七八九十百]+倍', 'mikroskop', 'pembesar',
    String.raw`(?<![\w.])\d+(?:\.\d+)?\s*(?:[x×](?!\w)|倍|times\b|kali ganda\b)`, String.raw`(?<!\w)[x×]\s*\d+`,
  ].join('|'),
  'i',
);
const ON_REQUEST = /on request|upon request|if requested|when (?:the )?customers? asks?|客户要求|客户需要|atas permintaan|jika diminta/i;

/** Every magnification claim in `text` other than 3x or 10x, as written. */
export function magnificationHits(text: string): string[] {
  return [...text.matchAll(CLAIM)].filter((m) => !ALLOWED.has(m[1])).map((m) => m[0]);
}

/** The clauses of `text` that name a microscope or a magnification without saying, in the same clause, that it is
 * done on request. Run it on one string at a time: joined text lets one "on request" cover a neighbour's claim. */
export function unconditionalMicroscope(text: string): string[] {
  return text.split(/[.。;；,，\n]/).filter((s) => MICROSCOPE.test(s) && !ON_REQUEST.test(s)).map((s) => s.trim());
}

/** How a job is done is not a fact the owner stated: no tool or method may appear in the copy or in alt text. */
export const METHODS = new RegExp(
  [
    String.raw`tweezers?|knife|knives|blade|scissors?|cutters?|heat gun|soldering (?:iron|tool)|pliers|\btools?\b`,
    '镊子|美工刀|刀片|剪刀|热风|烙铁|钳|工具',
    String.raw`pisau|penyepit|pinset|pencepit|forsep|playar|kikir|besi pateri|gunting|pemotong|pistol haba|\balat(?:an)?\b|perkakas|peralatan`,
  ].join('|'),
  'i',
);
