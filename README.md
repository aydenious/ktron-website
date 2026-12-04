# KTRON website

The static English, Chinese and Malay marketing site for KTRON Engineering Enterprise (ktron.my), covering its outsourced
post-molding work: a home page per language (`/`, `/zh/`, `/ms/`) built with Astro, with every visible string kept in
`src/i18n/`.

```bash
npm ci
npm run dev                 # http://localhost:4321
npm run check               # astro check (types)
npm run build               # dist/
npm test                    # vitest: tests/unit + tests/dist (needs dist/)
npx playwright test         # tests/e2e against `astro preview` on :4321
npx lhci autorun            # Lighthouse gates on dist/
npm run quality             # harness counts vs scripts/quality-baseline.json (may only fall)
npm run verify              # check + build + test + quality, the same commands CI runs
```

Spec and plan live in the KTRON system repo, `docs/plans/2026-11-16-ktron-website-*.md`.

## Live

The site is live at https://ktron.my (Chinese at `/zh/`, Malay at `/ms/`), served by Cloudflare Pages from `main`, and
`www.ktron.my` redirects to it. Every merge to `main` deploys; every pull request gets a preview link.
The share images in `public/og/` are made by `node scripts/make-og.mjs [en|zh|ms ...]` (after `npm run build`; the
Chinese one needs a Simplified Chinese font), which must be run again, with the result committed, whenever
`hero.title` or `hero.sub` changes.
