// The site's languages as the browser tests need them. Playwright's loader cannot import the i18n JSON, so this
// file repeats src/i18n's `LANGS` paths and codes; tests/unit/i18n.test.ts fails if the two differ.
export const E2E_LANGS = {
  en: { path: '/', htmlLang: 'en' },
  zh: { path: '/zh/', htmlLang: 'zh-Hans' },
  ms: { path: '/ms/', htmlLang: 'ms' },
} as const;
type E2ELang = keyof typeof E2E_LANGS;
export const LANG_CODES = Object.keys(E2E_LANGS) as E2ELang[];
export const servicePath = (lang: E2ELang, id: string) => `${E2E_LANGS[lang].path}services/${id}/`;
