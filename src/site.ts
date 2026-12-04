export const SITE_URL = 'https://ktron.my';

export const ADDRESS = {
  street: 'Jalan Paprika 5, Taman Pulai Hijauan',
  postalCode: '81300',
  locality: 'Skudai',
  region: 'Johor',
} as const;

const address = `${ADDRESS.street}, ${ADDRESS.postalCode} ${ADDRESS.locality}, ${ADDRESS.region}`;

export const CONTACT = {
  whatsapp: 'https://wa.me/60105454173',
  tel: 'tel:+60105454173',
  phoneE164: '+60105454173',
  phoneShown: '010-545 4173',
  email: 'sales@ktron.my',
  mailto: 'mailto:sales@ktron.my',
  address,
  directions: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`,
} as const;

export const COMPANY = {
  name: 'Ktron Engineering Enterprise',
  reg: 'JM0870519-U',
  line: 'Ktron Engineering Enterprise (JM0870519-U)',
  founded: '2018',
} as const;

/** Area list (PRD §3), in this order; names come from the i18n files. */
export const AREA_KEYS = [
  'area.place.kulai', 'area.place.senai', 'area.place.sedenak', 'area.place.seelong',
  'area.place.skudai', 'area.place.jb', 'area.place.tebrau', 'area.place.pasirgudang',
] as const;
const AREA_NAMES_EN = ['Kulai', 'Senai', 'Sedenak', 'Seelong', 'Skudai', 'Johor Bahru', 'Tebrau', 'Pasir Gudang'];
/** schema.org `areaServed` of the business and of every service page. */
export const AREA_SERVED = AREA_NAMES_EN.map((name) => ({ '@type': 'Place', name }));

/** The five services, in page order; each has `services.<id>.name` and `.text` strings and a photo of the same id. */
export const SERVICE_IDS = ['trimming', 'deflashing', 'inspection', 'sorting', 'soldering'] as const;
export type ServiceId = (typeof SERVICE_IDS)[number];

/**
 * Profile pages for the business (schema.org `sameAs`). The owner adds the Google Business Profile and any other
 * profile URLs here; `sameAs` is left out of the page data while the list is empty.
 */
export const PROFILES: readonly string[] = [];
