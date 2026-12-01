const { test, expect } = require('@playwright/test');

test.describe('Engine 2 — Ecology / Predator–Prey Simulator', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/nature-and-the-price-of-progress.html');
  });

  test('runs twelve seasonal steps and renders twelve population groups', async ({ page }) => {
    await page.locator('#simulate').click();

    await expect(page.locator('#bars > div')).toHaveCount(12);
    await expect(page.locator('#model-output')).toContainText('After 12 seasonal steps');
    await expect(page.locator('#model-output')).toContainText('Prey / pest index:');
    await expect(page.locator('#model-output')).toContainText('Predator / natural-enemy index:');

    const output = await page.locator('#model-output').innerText();
    const values = [...output.matchAll(/index:\s*([0-9]+(?:\.[0-9]+)?)/g)].map(match => Number(match[1]));
    expect(values).toHaveLength(2);
    for (const value of values) {
      expect(Number.isFinite(value)).toBeTruthy();
      expect(value).toBeGreaterThanOrEqual(0);
    }
  });

  test('slider changes update their displayed values and produce a different scenario', async ({ page }) => {
    await page.locator('#simulate').click();
    const defaultResult = await page.locator('#model-output').innerText();

    await page.locator('#pest').evaluate(el => {
      el.value = '95';
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.locator('#pred').evaluate(el => {
      el.value = '0';
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.locator('#habitat').evaluate(el => {
      el.value = '10';
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });

    await expect(page.locator('#pest-v')).toHaveText('95');
    await expect(page.locator('#pred-v')).toHaveText('0');
    await expect(page.locator('#habitat-v')).toHaveText('10');

    await page.locator('#simulate').click();
    const changedResult = await page.locator('#model-output').innerText();
    expect(changedResult).not.toBe(defaultResult);
    await expect(page.locator('#bars > div')).toHaveCount(12);
  });

  test('keeps the simulator usable without horizontal page overflow', async ({ page }) => {
    await expect(page.locator('#simulate')).toBeVisible();
    await expect(page.locator('#pest')).toBeVisible();
    await expect(page.locator('#pred')).toBeVisible();
    await expect(page.locator('#habitat')).toBeVisible();

    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth
    }));
    expect(dimensions.document - dimensions.viewport).toBeLessThanOrEqual(1);
  });
});
