// Ask the Owl: the hub, all 30 answer pages, the menu and footer links and the owl's reflection invitation,
// checked in every device profile of playwright.config.js. Screenshots of a few views go to test-results/shots/.
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const pages = fs.readdirSync(path.join(__dirname, '..', '..', 'ask'))
  .filter(f => f.endsWith('.html') && f !== 'index.html')
  .map(f => '/ask/' + f);

async function shot(page, testInfo, name, opts = {}) {
  const dir = path.join('test-results', 'shots');
  fs.mkdirSync(dir, { recursive: true });
  await page.screenshot({ path: path.join(dir, `${testInfo.project.name}--${name}.png`), ...opts });
}

async function healthy(page, route) {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const res = await page.goto(route);
  expect(res && res.status(), `${route} status`).toBe(200);
  await expect(page.locator('h1').first()).toBeVisible();
  const dims = await page.evaluate(() => ({ w: document.documentElement.clientWidth, s: document.documentElement.scrollWidth }));
  expect(dims.s, `horizontal overflow on ${route}`).toBeLessThanOrEqual(dims.w + 1);
  const broken = await page.locator('img').evaluateAll(imgs => imgs.filter(i => i.getAttribute('src') && i.complete && i.naturalWidth === 0).map(i => i.src));
  expect(broken, `broken images on ${route}`).toEqual([]);
  return errors;
}

test('Ask the Owl hub lists every answer page', async ({ page }, testInfo) => {
  const errors = await healthy(page, '/ask/');
  for (const p of pages) await expect(page.locator(`a[href="${p}"]`).first()).toBeAttached();
  await shot(page, testInfo, 'ask-hub');
  expect(errors, 'uncaught JavaScript errors').toEqual([]);
});

for (const route of pages) {
  test(`answer page reads well: ${route}`, async ({ page }, testInfo) => {
    const errors = await healthy(page, route);
    await expect(page.locator('.ask-answer')).toBeVisible();
    await expect(page.locator('#sources')).toBeAttached();
    expect(await page.locator('.ask-sources li').count(), 'at least two named sources').toBeGreaterThanOrEqual(2);
    await expect(page.locator('.ask-checked')).toBeAttached();
    await expect(page.locator('.ask-deeper a.go').first()).toBeAttached();
    if (route.endsWith('what-is-a-raga.html')) {
      await shot(page, testInfo, 'ask-page-top');
      await page.locator('#sources').scrollIntoViewIfNeeded();
      await shot(page, testInfo, 'ask-page-sources');
    }
    expect(errors, 'uncaught JavaScript errors').toEqual([]);
  });
}

test('Ask the Owl link in the top menu and the footer opens the hub', async ({ page }, testInfo) => {
  await page.goto('/');
  const menuButton = page.locator('#oow-global-brand .oow-ico-menu');
  if (await menuButton.isVisible()) await menuButton.click();
  const link = page.locator('#oow-nav').getByRole('link', { name: 'Ask the Owl', exact: true });
  await expect(link).toBeVisible();
  await shot(page, testInfo, 'menu-with-ask-the-owl');
  await link.click();
  await expect(page).toHaveURL(/\/ask\/$/);
  await page.goto('/');
  const foot = page.locator('.oow-footer-cols a[href="/ask/"]');
  await foot.scrollIntoViewIfNeeded();
  await expect(foot).toBeVisible();
  await foot.click();
  await expect(page).toHaveURL(/\/ask\/$/);
});

test('the owl invites a reflection when a reader is about to leave', async ({ page }, testInfo) => {
  await page.clock.install();
  await page.goto('/ask/what-is-a-raga.html');
  await page.waitForFunction(() => !!window.OwlGuide);
  await page.clock.fastForward(21000);
  const desk = await page.evaluate(() => matchMedia('(hover:hover) and (pointer:fine)').matches);
  if (desk) {
    await page.evaluate(() => document.dispatchEvent(new MouseEvent('mouseout', { clientY: 0, relatedTarget: null, bubbles: true })));
  } else {
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  }
  const card = page.locator('.owlg-bye');
  await expect(card).toBeVisible();
  await expect(card.locator('a.go')).toHaveAttribute('href', '/contact.html#reflection');
  const box = await card.boundingBox();
  const vw = page.viewportSize().width;
  expect(box.x, 'card inside the screen on the left').toBeGreaterThanOrEqual(0);
  expect(box.x + box.width, 'card inside the screen on the right').toBeLessThanOrEqual(vw + 1);
  await shot(page, testInfo, 'reflection-invite');
  await card.getByRole('button', { name: 'No, thank you' }).click();
  await expect(card).toHaveCount(0);
  // Once a week at most: a fresh page in the same browser does not ask again.
  await page.reload();
  await page.clock.fastForward(21000);
  if (desk) await page.evaluate(() => document.dispatchEvent(new MouseEvent('mouseout', { clientY: 0, relatedTarget: null, bubbles: true })));
  else await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(page.locator('.owlg-bye')).toHaveCount(0);
});
