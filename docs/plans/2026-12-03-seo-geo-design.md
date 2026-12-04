# Search and AI-answer work (SEO + GEO), 2026-12-03

The owner asked on 2026-12-03 for the four items proposed after launch: richer structured data, one page per
service, a Malay version, and plain facts for AI answers (FAQ and `llms.txt`). This overrides two lines of the
launch PRD: "one long page per language" and "Malay" under out of scope.

The PRD's other rules still hold. Every claim is one the owner has made (facts below). There are no prices,
offers, ratings, reviews or testimonials, and no customer names. Every language says the same, no more. Every
visible string is in `src/i18n/*.json`.

## Facts the copy may use (and nothing else)

- Ktron Engineering Enterprise (JM0870519-U), founded 2018, in Skudai, Johor.
- Hand finishing of injection-molded plastic and rubber parts: trimming and rework (gates, runners, gate marks,
  burrs), deflashing (flash peeled off by hand), inspection (defects counted per lot; under 3x and 10x
  microscopes only when the customer asks, owner 2026-12-04), sorting (good parts separated from rejects by eye), and hand soldering (wires soldered to boards, and
  rework, by hand).
- Parts the copy may name: o-rings, seals, caps, lens holders, connectors, housings. Industries served: electronics
  and electrical.
- Daily collection and return within 50 km of Kulai (Kulai, Senai, Sedenak, Seelong, Skudai, Johor Bahru, Tebrau,
  Pasir Gudang); elsewhere nearby, ask on WhatsApp.
- Back in 2–3 working days. Urgent lots or the customer's own schedule can be met.
- 20–25 skilled home-based workers; up to 2 million pieces a month.
- Every lot is tracked by its control number. Accepted and rejected counts are on every delivery order. Rejected
  parts are counted, kept separate and returned with the lot. A returned lot is re-worked as a new pass of the
  same lot. Delivery orders and invoices are digital.
- Billing is per piece handled, accepted and rejected alike.
- There is a minimum order per lot, set to cover labour and transport costs. No number is given; never invent one.
- A trial lot is available for new customers. The copy does not say free or paid.
- KTRON will sign an NDA (non-disclosure agreement) on request.

Facts the owner has not given yet stay off the site: opening hours, and the minimum order's number. Each one goes in
when the owner states it.

## PR A: structured data, FAQ, llms.txt

- One JSON-LD script per page, holding an `@graph`. `set:html` stays at its present count.
- Home pages carry:
  - `LocalBusiness`, gaining `@id` `https://ktron.my/#business`, `knowsAbout` (the five service names) and
    `sameAs` from `PROFILES` in `src/site.ts`. `PROFILES` is empty until the Google Business Profile and other
    profiles exist, and the key is omitted while the list is empty.
  - A `FAQPage` built from the same strings as the visible FAQ.
- The FAQ grows from 4 to 11 questions, each answered only from the facts above:
  - where we collect from;
  - what parts we work on;
  - how much we can take on;
  - how to start;
  - the minimum order;
  - starting with a trial lot;
  - signing an NDA.
- `/llms.txt` is built from the English strings and `src/site.ts`, so it cannot drift from the page. It lists the
  pages too.
- Guards:
  - The FAQPage questions and answers equal the visible ones, in each language.
  - The forbidden JSON-LD keys stay forbidden: offers, prices, ratings, reviews, opening hours.
  - The magnification gate also scans `.txt` output.
  - `llms.txt` holds no number the facts list lacks.

## PR B: one page per service

- `/services/<slug>/` and `/zh/services/<slug>/` for `trimming`, `deflashing`, `inspection`, `sorting` and
  `soldering`.
- Each page has:
  - a title and H1 naming the service and Johor;
  - an intro;
  - three or four points specific to the service;
  - the materials;
  - the five "How it works" steps as text (no animation);
  - turnaround and collection area;
  - the related FAQ answers;
  - the WhatsApp call;
  - links to the other four services.
- The home service cards link to their pages.
- Per-page `hreflang` alternates replace the fixed `/` and `/zh/` pair. The sitemap lists every page.
- JSON-LD on each page: `Service` (provider = `#business`, `areaServed`, `serviceType`, no offers),
  `BreadcrumbList` and `FAQPage`.
- Guards:
  - Every service page exists in every language, with matching alternates.
  - The sitemap lists exactly the pages.
  - Each page's H1 and title are unique.

## PR C: Malay (`/ms/`)

- `ms.json` gets the same keys as `en.json`.
- `LANGS` gains `ms` (`ms`, label `BM`). The header language switch becomes a three-way choice.
- `/ms/` and `/ms/services/<slug>/` exist, with `og/ms.png`.
- `hreflang` `ms` is added, and the sitemap `i18n` adds `ms`.
- The 404 page adds a Malay block.
- The owner (or a Malay reader) checks the wording before merge; this is an owner stop.
