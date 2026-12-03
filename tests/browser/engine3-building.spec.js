const { test, expect } = require('@playwright/test');

test.describe('Engine 3 — Millennial Sustainable Building Simulator', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/millennial-building-simulator.html', { waitUntil: 'domcontentloaded' });
  });

  test('loads the simulator and exposes all scenario controls', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Millennial Sustainable Building Simulator' })).toBeVisible();
    for (const id of ['type', 'climate', 'material', 'roof', 'horizon', 'maint', 'area']) {
      await expect(page.locator('#' + id)).toBeVisible();
    }
    await expect(page.locator('#output')).toContainText('Scenario results');
    await expect(page.locator('#output')).toContainText('Relative resilience index');
    await expect(page.locator('#output')).toContainText('Indicative upfront embodied carbon');
  });

  test('recalculates coastal concrete and slab scenario with climate-specific advice', async ({ page }) => {
    await page.locator('#climate').selectOption('coastal');
    await page.locator('#material').selectOption('concrete');
    await page.locator('#roof').selectOption('slab');
    await page.locator('#area').fill('240');
    await page.locator('#run').click();
    await expect(page.locator('#output')).toContainText('salt-resistant materials');
    await expect(page.locator('#output')).toContainText('corrosion control');
    await expect(page.locator('#output')).toContainText('tCO₂e');
    await expect(page.locator('#output')).toContainText('Scenario results');
  });

  test('changes building type, horizon and maintenance inputs without losing results', async ({ page }) => {
    const before = await page.locator('#output').innerText();
    await page.locator('#type').selectOption('temple');
    await page.locator('#horizon').selectOption('500');
    await page.locator('#maint').selectOption('high');
    const after = await page.locator('#output').innerText();
    expect(after).not.toBe(before);
    await expect(page.locator('#output')).toContainText('Scenario results');
    await expect(page.locator('#output')).toContainText('Inspection / care planning index');
  });

  test('rejects floor areas outside 20–10,000 square metres and recovers', async ({ page }) => {
    await page.locator('#area').fill('10');
    await expect(page.locator('#output')).toContainText('20 to 10,000');
    await expect(page.locator('#area')).toHaveAttribute('aria-invalid', 'true');
    await page.locator('#area').fill('240');
    await expect(page.locator('#output')).toContainText('Scenario results');
    await expect(page.locator('#area')).not.toHaveAttribute('aria-invalid', 'true');
    await page.locator('#area').fill('10001');
    await expect(page.locator('#area')).toHaveAttribute('aria-invalid', 'true');
  });

  test('keeps the simulator usable without horizontal overflow on all six browser profiles', async ({ page }) => {
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth
    }));
    expect(dimensions.document - dimensions.viewport).toBeLessThanOrEqual(1);
    await expect(page.locator('#run')).toBeVisible();
    await expect(page.locator('#area')).toBeVisible();
    await expect(page.locator('#output')).toBeVisible();
  });
});
