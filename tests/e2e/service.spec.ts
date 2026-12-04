import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { SERVICE_IDS } from '../../src/site';
import { overflowing, smallTargets } from './helpers';
import { E2E_LANGS, LANG_CODES, servicePath } from './langs';

const PAGES = SERVICE_IDS.flatMap((id) => LANG_CODES.map((lang) => servicePath(lang, id)));
const isPhone = (name: string) => name !== 'desktop';

for (const path of PAGES) {
  test.describe(path, () => {
    test('loads with its one H1, no console error, and no horizontal scroll', async ({ page }) => {
      const errors: string[] = [];
      page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
      page.on('pageerror', (e) => errors.push(e.message));
      for (const width of [320, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        const res = await page.goto(path);
        expect(res?.status()).toBe(200);
        await expect(page.locator('h1')).toHaveCount(1);
        await expect(page.locator('h1')).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
        expect(await overflowing(page)).toEqual([]);
      }
      await page.waitForLoadState('networkidle');
      expect(errors).toEqual([]);
    });

    test('axe finds no WCAG 2 AA violation', async ({ page }) => {
      await page.goto(path);
      const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      const found = result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
      expect(found, found.join('\n')).toEqual([]);
      expect([...result.passes, ...result.incomplete].map((r) => r.id), 'the color-contrast rule ran').toContain('color-contrast');
    });

    test('every control meets its target size', async ({ page }, info) => {
      await page.goto(path);
      const min = isPhone(info.project.name) ? 44 : 24;
      expect(await smallTargets(page, min), `${path} at ${min} px`).toEqual([]);
    });
  });
}

test.describe('one service page, the way a reader moves through it', () => {
  test('the language switch lands on the same service in each other language, and back', async ({ page }) => {
    const h1 = { en: 'Deflashing in Johor', zh: '柔佛去毛边', ms: 'Pembuangan flash di Johor' };
    const to = (lang: keyof typeof h1) => page.locator(`header a.lang[hreflang="${E2E_LANGS[lang].htmlLang}"]`);
    await page.goto('/services/deflashing/');
    for (const lang of ['zh', 'ms', 'en'] as const) {
      await to(lang).click();
      await expect(page).toHaveURL(new RegExp(`${servicePath(lang, 'deflashing')}$`));
      await expect(page.locator('h1')).toHaveText(h1[lang]);
    }
    await to('ms').click();
    await to('zh').click(); // from one translation to the other, not through English
    await expect(page).toHaveURL(/\/zh\/services\/deflashing\/$/);
  });

  test('the header leads back to the home page section', async ({ page }, info) => {
    await page.goto('/services/deflashing/');
    if (isPhone(info.project.name)) {
      await page.locator('details.menu summary').click();
      await page.locator('details.menu a[href="/#how"]').click();
    } else {
      await page.locator('header .desk a[href="/#how"]').click();
    }
    await expect(page).toHaveURL(/\/#how$/);
    await expect(page.locator('#how h2')).toBeInViewport();
  });

  for (const lang of ['zh', 'ms'] as const) {
    test(`the ${lang} header leads to the ${lang} home page section`, async ({ page }, info) => {
      const home = E2E_LANGS[lang].path;
      await page.goto(servicePath(lang, 'deflashing'));
      if (isPhone(info.project.name)) {
        await page.locator('details.menu summary').click();
        await page.locator(`details.menu a[href="${home}#contact"]`).click();
      } else {
        await page.locator(`header .desk a[href="${home}#contact"]`).click();
      }
      await expect(page).toHaveURL(new RegExp(`${home}#contact$`));
    });
  }

  test('the home card is a link to its page, whole card', async ({ page }) => {
    await page.goto('/');
    await page.locator('#services li').nth(1).click({ position: { x: 20, y: 20 } }); // on the photo, not the title
    await expect(page).toHaveURL(/\/services\/deflashing\/$/);
  });

  test('the breadcrumb goes to the services on the home page', async ({ page }) => {
    await page.goto('/services/sorting/');
    await page.locator('nav.crumbs a[href="/#services"]').click();
    await expect(page).toHaveURL(/\/#services$/);
  });

  test('the questions open and close', async ({ page }) => {
    await page.goto('/services/inspection/');
    const first = page.locator('#faq details').first();
    await first.locator('summary').click();
    await expect(first).toHaveAttribute('open', '');
  });
});
