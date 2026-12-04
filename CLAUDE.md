# KTRON website

The marketing site for Ktron Engineering Enterprise at `ktron.my`: Astro, static output, English
at `/`, Chinese at `/zh/` and Malay at `/ms/`, built and served by Cloudflare Pages. The spec and the plan live in
the private KTRON system repo (`docs/plans/2026-11-16-ktron-website-*.md` there).

## Harness (read first)

The owner's standing rules for how AI agents write code here are in `docs/HARNESS.md`. Read it
before planning or writing code. In short: a rule that matters is a check in CI, not a sentence;
counts only go down (`npm run quality`, counts in `scripts/quality-baseline.json`); every PR
states its net lines; every fix also adds a guard against its whole class. The gate map is
`docs/plans/2026-11-16-harness-plan.md`; the reviewer's checklist is `docs/REVIEW_RUBRIC.md`.

## Commands

npm ci · npm run dev · npm run check · npm run build · npm test · npm run quality · npm run audit · npm run verify

Run npm on Node 24, the version in `.nvmrc` and CI (`nvm use`, or put `~/.nvm/versions/node/v24.*/bin` first on
PATH). `.npmrc` sets `engine-strict`, so npm on another Node refuses to install: a lockfile written by another
npm fails `npm ci` in CI.

## Rules

- The CI `npm audit` gate is `node scripts/audit.mjs` (`npm run audit`): a high or critical advisory fails unless `audit-allowlist.txt` names it with a reason (10 characters or more). The list may only shrink: a stale entry fails, and CI (`--base`) fails every entry the target branch's list lacks, also when that branch has no list. A new high advisory means update or replace the package. A PR that adds an entry fails this check; only the owner merges it, past the check; an agent never does.
- Never name a customer anywhere: pages, alt text, file names, commits, PR text.
- No real system screenshots, worker names or faces, prices, client logos or testimonials.
- This repo is public: no secrets, no `.env` values, and no self-hosted CI runner (HARNESS section 9).
- Structured data is one `@graph` script, built in `src/layouts/Base.astro`; no offers, prices, ratings, reviews or hours in it. The FAQPage reads the same strings as the visible FAQ (`src/faq.ts`). `/llms.txt` is built from `en.json` and `src/site.ts`: never type its copy twice (`tests/dist/seo.test.ts`).
- Each service has a page per language, `/services/<id>/`, `/zh/services/<id>/` and `/ms/services/<id>/`, from `SERVICE_IDS` in `src/site.ts` through `src/components/ServicePage.astro`; the home cards, the Footer and `/llms.txt` link them. A page's points are facts the owner stated, chosen in `SERVICE_POINTS` (`src/services.ts`): a part is named only as "parts such as ...", never tied to one service, and no tool or method is named. The copy facts are the design doc's Facts list (`docs/plans/2026-12-03-seo-geo-design.md`), and `tests/dist/services.test.ts` checks them.
- Every page states its own `hreflang` pair through `Base.astro`'s `alternates` prop (a page without it is a home page); the sitemap pairs the same twins, and a page's title, description and H1 are unique (`tests/dist/seo.test.ts`). Section links in the Header go to the home page's section from any other page.
- The languages are `LANGS` in `src/i18n/index.ts` (`en`, `zh`, `ms`; the switch shows `EN`, `中文`, `BM`); a page states its address in every language (`alternatesOf`, `serviceAlternates`), and Base, the Header and Footer switch (`LangSwitch.astro`), the sitemap and `/llms.txt` read that one list. `ms.json` has exactly the keys of `en.json` and says no more than it (`tests/unit/i18n.test.ts`: key and number parity, Malaysian not Indonesian words); the facts guards (`tests/helpers/facts.ts`) know the Malay words for microscope, "on request" and tools. A new language adds its JSON, its two page files under `src/pages/<code>/`, its `og/<code>.png` (`scripts/make-og.mjs <code>`), and a block on the 404 page; every test loops over `LANG_LIST`/`LANG_CODES`, and the browser tests' copy of the list (`tests/e2e/langs.ts`) is checked against it.
- A task that adds a file a rule here should name adds the rule in the same commit.
- Merging is the owner's call. Merge with `gh pr merge <n> --squash --delete-branch --match-head-commit <sha>`
  only when no check is outside SUCCESS and the review verdict names that sha.
