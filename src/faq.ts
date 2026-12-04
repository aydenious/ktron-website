import { t, type Key, type Lang } from './i18n';

/** How many questions the FAQ has: `faq.1` to `faq.<FAQ_COUNT>` in every language file. */
export const FAQ_COUNT = 11;

/** The questions and answers, in order (or the numbered ones asked for): the visible FAQ and its FAQPage data both read this. */
export const faqItems = (lang: Lang, numbers: readonly number[] = Array.from({ length: FAQ_COUNT }, (_, i) => i + 1)) =>
  numbers.map((n) => ({
    q: t(lang, `faq.${n}.q` as Key),
    a: t(lang, `faq.${n}.a` as Key),
  }));

/** The schema.org FAQPage node for a page's graph, from the same strings as the visible FAQ. */
export const faqPage = (lang: Lang, numbers?: readonly number[]) => ({
  '@type': 'FAQPage',
  mainEntity: faqItems(lang, numbers).map(({ q, a }) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
});
