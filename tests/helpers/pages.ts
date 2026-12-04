import { serviceAlternates, servicePath } from '../../src/services';
import { SERVICE_IDS, SITE_URL, type ServiceId } from '../../src/site';
import { HOME_ALTERNATES, LANG_CODES, LANGS, type Lang } from '../../src/i18n';
import en from '../../src/i18n/en.json';
import zh from '../../src/i18n/zh.json';
import ms from '../../src/i18n/ms.json';

export const DICT = { en, zh, ms } as const;
/** Every language the site is built in: a test that loops over this one list covers a language added later. */
export const LANG_LIST: readonly Lang[] = LANG_CODES;

/** Every indexable page the site builds: the home page of each language, then each service page in each language. */
interface SitePage {
  path: string;
  lang: Lang;
  htmlLang: string;
  s: (typeof DICT)[Lang];
  canonical: string;
  /** This page's address in every language, its own included. */
  alternates: Record<Lang, string>;
  /** The service the page is about; absent on a home page. */
  id?: ServiceId;
  /** What the page must say in its title, its description and its one H1. */
  title: string;
  description: string;
  h1: string;
}
const make = (lang: Lang, path: string, alternates: Record<Lang, string>, id?: ServiceId): SitePage => {
  const s = DICT[lang];
  const name = id ? s[`services.${id}.name`] : '';
  return {
    path, lang, htmlLang: LANGS[lang].htmlLang, s, canonical: new URL(path, SITE_URL).href, alternates, id,
    title: id ? s['svc.title'].replace('{name}', name) : s['meta.title'],
    description: id ? s[`svc.${id}.desc`] : s['meta.description'],
    h1: id ? s['svc.h1'].replace('{name}', name) : s['hero.title'],
  };
};

export const HOME_PAGES = LANG_LIST.map((lang) => make(lang, LANGS[lang].path, HOME_ALTERNATES));
export const SERVICE_PAGES = SERVICE_IDS.flatMap((id) =>
  LANG_LIST.map((lang) => make(lang, servicePath(lang, id), serviceAlternates(id), id)));
export const ALL_PAGES = [...HOME_PAGES, ...SERVICE_PAGES];
/** Prices and promises of a price, in every language. The owner has stated none. */
export const priceWords = (text: string) =>
  text.match(/\b(?:[Ff]ree|[Pp]aid|RM|[Dd]iscount|[Pp]ercuma|[Bb]erbayar|[Dd]iskaun)\b|免费|付费|折扣/g) ?? [];
