const { test, expect } = require('@playwright/test');

test.describe('Engine 2 — World Ancient Languages & Living Scripts', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/world-ancient-languages.html');
  });

  test('loads all eleven Indian classical-language links and sixteen global profiles', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'World Ancient Languages & Living Scripts Engine' })).toBeVisible();
    await expect(page.locator('#indian-languages .lang-card')).toHaveCount(11);
    await expect(page.locator('#world-languages .lang-card')).toHaveCount(16);
    await expect(page.locator('#language-count')).toHaveText('Showing 16 world-language profiles');
    await expect(page.getByRole('link', { name: /Open the full Bharata Bhasha Atlas/ })).toHaveAttribute('href', '/classical-languages.html');
    await expect(page.getByRole('link', { name: /Open the 11-language Bhasha tool/ })).toHaveAttribute('href', '/classical-languages/translator.html');
  });

  test('search filters global languages by name, script and region', async ({ page }) => {
    const search = page.locator('#language-search');
    await search.fill('Cyrillic');
    await expect(page.locator('#world-languages .lang-card:visible')).toHaveCount(1);
    await expect(page.locator('#world-languages .lang-card:visible')).toContainText('Russian');
    await search.fill('East Africa');
    await expect(page.locator('#world-languages .lang-card:visible')).toContainText('Swahili');
    await search.fill('not-a-language');
    await expect(page.locator('#language-empty')).toBeVisible();
    await expect(page.locator('#language-count')).toContainText('Showing 0 of 16');
  });

  test('family filter narrows results and can be reset', async ({ page }) => {
    await page.locator('#family-filter').selectOption('Japonic');
    await expect(page.locator('#world-languages .lang-card:visible')).toHaveCount(1);
    await expect(page.locator('#world-languages .lang-card:visible')).toContainText('Japanese');
    await page.locator('#family-filter').selectOption('');
    await expect(page.locator('#world-languages .lang-card:visible')).toHaveCount(16);
  });

  test('native scripts remain present in their own language cards', async ({ page }) => {
    await expect(page.locator('#indian-languages [lang="ta"]')).toHaveText('தமிழ்');
    await expect(page.locator('#indian-languages [lang="sa"]')).toContainText('संस्कृतम्');
    await expect(page.locator('#indian-languages [lang="te"]')).toHaveText('తెలుగు');
    await expect(page.locator('#world-languages [lang="zh"]')).toHaveText('汉字 · 中文');
    await expect(page.locator('#world-languages [lang="ar"]')).toHaveText('العربية');
    await expect(page.locator('#world-languages [lang="ja"]')).toHaveText('日本語 · あ ア');
  });

  test('page has no horizontal overflow on all six browser profiles', async ({ page }) => {
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth
    }));
    expect(dimensions.document - dimensions.viewport).toBeLessThanOrEqual(1);
    await expect(page.locator('#language-search')).toBeVisible();
    await expect(page.locator('#family-filter')).toBeVisible();
  });
});

  test('Bhasha translator pages do not show the four site-language buttons', async ({ page }) => {
    for (const route of [
      '/classical-languages/translator.html',
      '/classical-languages/translator-hi.html',
      '/classical-languages/translator-ta.html',
      '/classical-languages/translator-es.html'
    ]) {
      await page.goto(route);
      await expect(page.locator('nav.lang-switcher')).toHaveCount(0);
      await expect(page.locator('.home')).toBeVisible();
      await expect(page.locator('#text')).toBeVisible();
    }
  });
