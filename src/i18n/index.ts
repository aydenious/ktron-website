import en from './en.json';
import zh from './zh.json';
import ms from './ms.json';

export type Lang = 'en' | 'zh' | 'ms';
export type Key = keyof typeof en;

const DICT: Record<Lang, Record<Key, string>> = { en, zh, ms };

/**
 * `label` is what the language switch shows, `name` what a list of pages calls the language, `accessibleName` what a screen
 * reader says for the switch's link (it contains the label, WCAG 2.5.3), `ogLocale` the share-card locale.
 */
export const LANGS = {
  en: { path: '/', htmlLang: 'en', label: 'EN', name: 'English', accessibleName: 'EN, English', ogLocale: 'en_MY' },
  zh: { path: '/zh/', htmlLang: 'zh-Hans', label: '中文', name: '中文', accessibleName: '中文', ogLocale: 'zh_CN' },
  ms: { path: '/ms/', htmlLang: 'ms', label: 'BM', name: 'Bahasa Malaysia', accessibleName: 'BM, Bahasa Malaysia', ogLocale: 'ms_MY' },
} as const satisfies Record<Lang, { path: string; htmlLang: string; label: string; name: string; accessibleName: string; ogLocale: string }>;

export const LANG_CODES = Object.keys(LANGS) as Lang[];

export function t(lang: Lang, key: Key, vars: Record<string, string | number> = {}): string {
  return DICT[lang][key].replace(/\{(\w+)\}/g, (_, name: string) => String(vars[name] ?? `{${name}}`));
}

/** One page's address in every language: the hreflang set and the language switch both read it. */
export const alternatesOf = (pathIn: (lang: Lang) => string) =>
  Object.fromEntries(LANG_CODES.map((lang) => [lang, pathIn(lang)])) as Record<Lang, string>;

/** The home pages' own set, which a page that states none gets. */
export const HOME_ALTERNATES = alternatesOf((lang) => LANGS[lang].path);
