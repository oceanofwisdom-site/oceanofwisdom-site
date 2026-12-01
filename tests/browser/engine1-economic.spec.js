const { test, expect } = require('@playwright/test');

const csv = [
  'Entity,Code,Year,"GDP per capita, PPP (constant 2011 international $)"',
  'India,IND,2018,6500',
  'China,CHN,2018,15000',
  'Netherlands,NLD,2018,52000',
  'United Kingdom,GBR,2018,46000',
  'United States,USA,2018,58000',
  'Japan,JPN,2018,42000',
  'South Korea,KOR,2018,39000',
  'India,IND,1950,1000',
  'China,CHN,1950,500'
].join('\n');

test.describe('Engine 1 — World Economic Power & Development Explorer', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('https://ourworldindata.org/grapher/gdp-per-capita-maddison-project-database.csv**', route =>
      route.fulfill({ status: 200, contentType: 'text/csv; charset=utf-8', body: csv })
    );
    await page.goto('/world-economic-power.html');
  });

  test('loads the engine and all five learning sections without browser errors', async ({ page }) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await expect(page.getByRole('heading', { name: 'World Economic Power & Development Explorer' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'How economic power changed' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Long-run income and population comparison' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Explore development pathways to 2047' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Seven economies, different historical paths' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'What the numbers can—and cannot—tell us' })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('historical period controls update the explanation and accessible state', async ({ page }) => {
    const periods = [
      ['1500–1699', '1500–1699 · Oceanic trade and expanding global connections'],
      ['1700–1857', '1700–1857 · Industrialisation and the colonial transition'],
      ['1858–1947', '1858–1947 · High imperialism and uneven industrial growth'],
      ['1947–1990', '1947–1990 · Independence, reconstruction and competing development models'],
      ['1991–2100', '1991–2100 · Globalisation, digital transformation and possible futures']
    ];
    for (const [label, heading] of periods) {
      await page.getByRole('button', { name: label }).click();
      await expect(page.locator('#period-heading')).toHaveText(heading);
      await expect(page.getByRole('button', { name: label })).toHaveAttribute('aria-pressed', 'true');
    }
  });

  test('comparison chart renders source observations and updates by year', async ({ page }) => {
    await expect(page.locator('#data-status')).toContainText('GDP-per-person series loaded');
    await expect(page.locator('#comparison-chart')).toContainText('India');
    await expect(page.locator('#comparison-chart')).toContainText('6,500 int-$');
    await expect(page.locator('#country-summary .country')).toHaveCount(7);
    await page.locator('#compare-year').selectOption('1950');
    await expect(page.locator('#comparison-chart')).toContainText('1,000 int-$');
    await expect(page.locator('#data-status')).toContainText('Showing 2 of 7');
  });

  test('India 2047 scenario recalculates from user inputs and rejects invalid values', async ({ page }) => {
    await page.locator('#base-gdp').fill('300');
    await page.locator('#growth-rate').fill('6');
    await page.locator('#base-year').fill('2025');
    const expected = 300 * Math.pow(1.06, 22);
    await expect(page.locator('#years-out')).toHaveText('22');
    await expect(page.locator('#gdp-out')).toContainText(Math.round(expected).toLocaleString('en-IN'));
    await page.locator('#growth-rate').fill('-10');
    await expect(page.locator('#gdp-out')).toHaveText('Check inputs');
  });

  test('page stays within the viewport on mobile, tablet and desktop', async ({ page }) => {
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth
    }));
    expect(dimensions.document - dimensions.viewport).toBeLessThanOrEqual(1);
    await expect(page.locator('#periods')).toBeVisible();
    await expect(page.locator('#base-gdp')).toBeVisible();
  });
});
