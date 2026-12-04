import { faqPage } from './faq';
import { AREA_SERVED, SITE_URL, type ServiceId } from './site';
import { alternatesOf, LANGS, t, type Key, type Lang } from './i18n';

/** `/services/<id>/` in English, `/zh/services/<id>/` in Chinese, `/ms/services/<id>/` in Malay. */
export const servicePath = (lang: Lang, id: ServiceId) => `${LANGS[lang].path}services/${id}/`;

/** One service page in every language. */
export const serviceAlternates = (id: ServiceId) => alternatesOf((lang) => servicePath(lang, id));

/** The points on a service page, in order. Each is a fact the owner has stated (docs/plans/2026-12-03-seo-geo-design.md). */
export const SERVICE_POINTS: Record<ServiceId, Key[]> = {
  trimming: ['services.trimming.text', 'svc.fact.rework', 'svc.fact.parts', 'svc.fact.control'],
  deflashing: ['services.deflashing.text', 'svc.fact.parts', 'svc.fact.billing', 'svc.fact.trial'],
  inspection: ['services.inspection.text', 'svc.inspection.counts', 'svc.fact.rejects', 'svc.fact.control'],
  sorting: ['services.sorting.text', 'svc.fact.rejects', 'svc.fact.control', 'svc.fact.billing'],
  soldering: ['services.soldering.text', 'svc.soldering.industries', 'svc.fact.control', 'svc.fact.nda'],
};

/** The home FAQ entries (`faq.<n>`) that bear on each service. */
export const SERVICE_FAQ: Record<ServiceId, number[]> = {
  trimming: [3, 6, 1],
  deflashing: [6, 1, 10],
  inspection: [2, 3, 4],
  sorting: [2, 7, 1],
  soldering: [6, 11, 8],
};

/** Home › Services › this service: the visible trail and the BreadcrumbList read this one list. */
export const breadcrumb = (lang: Lang, id: ServiceId) => [
  { name: t(lang, 'crumb.home'), path: LANGS[lang].path },
  { name: t(lang, 'nav.services'), path: `${LANGS[lang].path}#services` },
  { name: t(lang, `services.${id}.name` as Key), path: servicePath(lang, id) },
];

const url = (path: string) => new URL(path, SITE_URL).href;

/** The schema.org nodes a service page adds to its @graph. No offers, prices or ratings (tests/dist/seo.test.ts). */
export const serviceNodes = (lang: Lang, id: ServiceId) => [
  {
    '@type': 'Service',
    name: t(lang, 'svc.h1', { name: t(lang, `services.${id}.name` as Key) }),
    serviceType: t(lang, `services.${id}.name` as Key),
    description: t(lang, `svc.${id}.intro` as Key),
    provider: { '@id': url('/#business') },
    areaServed: AREA_SERVED,
    url: url(servicePath(lang, id)),
  },
  {
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumb(lang, id).map(({ name, path }, i) => ({ '@type': 'ListItem', position: i + 1, name, item: url(path) })),
  },
  faqPage(lang, SERVICE_FAQ[id]),
];
