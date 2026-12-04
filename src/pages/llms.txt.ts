import type { APIRoute } from 'astro';
import { AREA_KEYS, COMPANY, CONTACT, SERVICE_IDS, SITE_URL } from '../site';
import { servicePath } from '../services';
import { LANGS, t, type Key } from '../i18n';

const en = (key: Key) => t('en', key);
// Hand-picked strings: tests/dist/seo.test.ts checks traceKeys covers every `trace.<n>` and faq.5 names every place.
export const traceKeys: Key[] = ['trace.1', 'trace.2', 'trace.3', 'trace.4'];

/** Plain-text facts for AI answers (llmstxt.org), built from the English strings so it cannot drift from the page. */
export const GET: APIRoute = () => {
  const lines = [
    `# ${COMPANY.line}`,
    '',
    `> ${en('meta.description')}`,
    '',
    `## ${en('services.title')}`,
    '',
    ...SERVICE_IDS.map((id) => `- ${en(`services.${id}.name` as Key)}: ${en(`services.${id}.text` as Key)}`),
    '',
    `## ${en('area.title')}`,
    '',
    en('area.lead'),
    '',
    AREA_KEYS.map(en).join(', '),
    '',
    `${en('area.more')}: ${CONTACT.whatsapp}`,
    '',
    '## Parts and industries',
    '',
    en('faq.6.a'),
    '',
    '## Turnaround and capacity',
    '',
    `- ${en('faq.1.a')}`,
    `- ${en('numbers.workers.value')} ${en('numbers.workers.label')}`,
    `- ${en('numbers.capacity.value')} ${en('numbers.capacity.label')}`,
    '',
    `## ${en('nav.trace')}`,
    '',
    ...traceKeys.map((k) => `- ${en(k)}`),
    '',
    '## Billing and ordering',
    '',
    `- ${en('faq.4.a')}`,
    `- ${en('faq.9.q')} ${en('faq.9.a')}`,
    `- ${en('faq.10.q')} ${en('faq.10.a')}`,
    `- ${en('faq.11.q')} ${en('faq.11.a')}`,
    '',
    `## ${en('nav.contact')}`,
    '',
    `- WhatsApp: ${CONTACT.whatsapp}`,
    `- ${en('contact.phone')}: ${CONTACT.phoneShown}`,
    `- ${en('contact.email')}: ${CONTACT.email}`,
    `- ${en('contact.address')}: ${CONTACT.address}`,
    '',
    '## Pages',
    '',
    `- [English](${new URL(LANGS.en.path, SITE_URL).href})`,
    `- [${en('lang.other')}](${new URL(LANGS.zh.path, SITE_URL).href})`,
    ...SERVICE_IDS.map((id) => `- [${en(`services.${id}.name` as Key)}](${new URL(servicePath('en', id), SITE_URL).href})`),
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
