import { t, type Key, type Lang } from './i18n';

/** How many questions the FAQ has: `faq.1` to `faq.<FAQ_COUNT>` in every language file. */
export const FAQ_COUNT = 11;

/** The questions and answers, in order: the visible FAQ and its FAQPage data both read this. */
export const faqItems = (lang: Lang) =>
  Array.from({ length: FAQ_COUNT }, (_, i) => ({
    q: t(lang, `faq.${i + 1}.q` as Key),
    a: t(lang, `faq.${i + 1}.a` as Key),
  }));

/** The schema.org FAQPage node for the home page's graph, from the same strings as the visible FAQ. */
export const faqPage = (lang: Lang) => ({
  '@type': 'FAQPage',
  mainEntity: faqItems(lang).map(({ q, a }) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
});
