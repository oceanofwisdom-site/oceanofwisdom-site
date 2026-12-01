const { test, expect } = require('@playwright/test');

const routes = [
  '/',
  '/search.html',
  '/what-is-all-this.html',
  '/am-i-connected.html',
  '/i-am-that.html',
  '/what-is-truth.html',
  '/what-is-bliss.html',
  '/classical-languages.html',
  '/classical-languages/translator.html',
  '/tools.html',
  '/library/',
  '/who-am-i.html',
  '/calendar/',
  '/millennial-building-simulator.html',
  '/earth-materials-engine.html',
  '/nature-and-the-price-of-progress.html',
  '/image-credits.html'
];

test('homepage renders without horizontal overflow or failed local assets', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  await page.goto('/', { waitUntil: 'domcontentloaded', timeout: 15000 });
  await expect(page.locator('body')).toBeVisible();
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth
  }));
  expect(dimensions.document, 'horizontal overflow on homepage').toBeLessThanOrEqual(dimensions.viewport + 1);
  const brokenImages = await page.locator('img').evaluateAll(images =>
    images.filter(img => img.getAttribute('src') && img.complete && img.naturalWidth === 0)
      .map(img => img.currentSrc || img.src)
  );
  expect(brokenImages, 'broken or unloaded homepage images').toEqual([]);
  expect(pageErrors, 'uncaught JavaScript errors').toEqual([]);
});

for (const route of routes) {
  test(`route loads: ${route}`, async ({ page }) => {
    const response = await page.goto(route, { waitUntil: 'domcontentloaded', timeout: 15000 });
    expect(response, `no document response for ${route}`).not.toBeNull();
    expect(response.status(), `HTTP status for ${route}`).toBeLessThan(400);
    await expect(page.locator('body')).toBeVisible();
    const overflow = await page.evaluate(() =>
      document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow, `horizontal overflow on ${route}`).toBeLessThanOrEqual(1);
  });
}


test('Earth Materials Engine supports search, filters, profiles and the process model', async ({ page }) => {
  await page.goto('/earth-materials-engine.html', { waitUntil: 'domcontentloaded', timeout: 15000 });
  await expect(page.locator('#material-count')).toContainText('24 material profiles shown');
  await page.locator('#material-search').fill('sphalerite');
  await expect(page.locator('#material-grid .mat-card')).toHaveCount(1);
  await expect(page.locator('#material-grid')).toContainText('Zinc');
  await page.locator('#material-grid button').click();
  await expect(page.locator('#profile-title')).toHaveText('Zinc');
  await page.locator('#material-search').fill('no-such-material');
  await expect(page.locator('#material-grid')).toContainText('No materials match this search');
  await page.locator('#material-search').fill('');
  await page.locator('[data-filter="modern"]').click();
  await expect(page.locator('#material-grid .mat-card')).toHaveCount(3);
  await page.locator('#process-material').selectOption('iron');
  await page.locator('#run-process').click();
  await expect(page.locator('#process-result')).toContainText('Illustrative recovered output');
});

test('Ecology learning page runs the coupled predator-prey model', async ({ page }) => {
  await page.goto('/nature-and-the-price-of-progress.html', { waitUntil: 'domcontentloaded', timeout: 15000 });
  await page.locator('#simulate').click();
  await expect(page.locator('#bars > div')).toHaveCount(12);
  await expect(page.locator('#model-output')).toContainText('After 12 seasonal steps');
  await expect(page.locator('#model-output')).toContainText('Predator / natural-enemy index');
});

test('Tools directory links the new learning engines to their canonical pages', async ({ page }) => {
  await page.goto('/tools.html', { waitUntil: 'domcontentloaded', timeout: 15000 });
  await expect(page.locator('.tool-directory-card[href="/earth-materials-engine.html"]')).toHaveCount(1);
  await expect(page.locator('.tool-directory-card[href="/nature-and-the-price-of-progress.html"]')).toHaveCount(1);
  await page.locator('.tool-directory-search').fill('Earth');
  await expect(page.locator('.tool-directory-card[href="/earth-materials-engine.html"]')).toContainText('Earth');
});

const KEY_PAGES = ['/', '/tools.html', '/classical-languages.html', '/classical-languages/bengali.html', '/earth-materials-engine.html', '/nature-and-the-price-of-progress.html', '/library/'];

test('all local image elements on key pages resolve', async ({ page }) => {
  for (const route of KEY_PAGES) {
    await page.goto(route, { waitUntil: 'load' });
    await page.evaluate(async () => {
      const images = Array.from(document.images);
      for (const image of images) {
        image.loading = 'eager';
        image.scrollIntoView({ block: 'end' });
      }
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
    await expect.poll(
      () => page.evaluate(() => Array.from(document.images)
        .filter(img => new URL(img.currentSrc || img.src, location.href).origin === location.origin)
        .filter(img => !img.complete || img.naturalWidth === 0)
        .map(img => img.currentSrc || img.src)),
      { message: `broken local images on ${route}`, timeout: 10000 }
    ).toEqual([]);
  }
});

test('no broken Wikimedia hotlink remains on the Bengali atlas page', async ({ page }) => {
  await page.goto('/classical-languages/bengali.html', { waitUntil: 'domcontentloaded' });
  const matches = await page.locator('img[src*="upload.wikimedia.org"]').evaluateAll(images =>
    images.map(img => img.getAttribute('src')).filter(src => /Durga_puja_pandal_in_West_Bengal/i.test(src))
  );
  expect(matches, 'obsolete nonexistent Durga Puja Commons filename is still referenced').toEqual([]);
});


const atlasRoutes = [
  '/classical-languages.html',
  ...['assamese','bengali','kannada','malayalam','marathi','odia','pali','prakrit','sanskrit','tamil','telugu']
    .flatMap(name => ['', '-hi', '-ta', '-es'].map(suffix => `/classical-languages/${name}${suffix}.html`)),
  ...['', '-hi', '-ta', '-es'].map(suffix => `/classical-languages/connections${suffix}.html`),
  ...['', '-hi', '-ta', '-es'].map(suffix => `/classical-languages/translator${suffix}.html`)
];

test('all 53 Classical Languages Atlas routes load with four-way language navigation', async ({ page }) => {
  test.setTimeout(180000);
  expect(atlasRoutes).toHaveLength(53);
  for (const route of atlasRoutes) {
    const response = await page.goto(route, { waitUntil: 'domcontentloaded', timeout: 15000 });
    expect(response, `no response for Atlas route ${route}`).not.toBeNull();
    expect(response.status(), `HTTP status for Atlas route ${route}`).toBeLessThan(400);
    await expect(page.locator('body')).toBeVisible();
    if (route !== '/classical-languages.html') {
      await expect(page.locator('a.lang-btn')).toHaveCount(4);
      await expect(page.locator('a.lang-btn.active')).toHaveCount(1);
    } else {
      await expect(page.locator('a[href="/classical-languages/tamil.html"]')).toHaveCount(1);
      await expect(page.locator('a[href="/classical-languages/sanskrit.html"]')).toHaveCount(1);
    }
    await expect(page.locator('a.home')).toHaveCount(1);
    const lang = await page.locator('html').getAttribute('lang');
    expect(lang, `missing document language on ${route}`).toBeTruthy();
  }
});

test('global navigation dropdowns open exclusively and close with Escape or outside click', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded', timeout: 15000 });
  const menus = page.locator('.oow-nav-dd');
  await expect(menus).toHaveCount(3);
  await menus.nth(0).locator('.oow-nav-ddbtn').click();
  await expect(menus.nth(0)).toHaveClass(/open/);
  await menus.nth(1).locator('.oow-nav-ddbtn').click();
  await expect(menus.nth(1)).toHaveClass(/open/);
  await expect(menus.nth(0)).not.toHaveClass(/open/);
  await page.keyboard.press('Escape');
  await expect(menus.nth(1)).not.toHaveClass(/open/);
  await menus.nth(2).locator('.oow-nav-ddbtn').click();
  await page.locator('body').click({ position: { x: 8, y: 700 } });
  await expect(menus.nth(2)).not.toHaveClass(/open/);
});

test('global navigation remains usable across desktop, tablet and mobile widths', async ({ page }) => {
  const sizes = [
    { width: 1440, height: 900 },
    { width: 1024, height: 768 },
    { width: 768, height: 1024 },
    { width: 390, height: 844 }
  ];
  await page.goto('/', { waitUntil: 'domcontentloaded', timeout: 15000 });
  for (const size of sizes) {
    await page.setViewportSize({ width: size.width, height: size.height });
    const menuButton = page.locator('.oow-ico-menu');
    if (size.width <= 860) {
      await menuButton.click();
      await expect(page.locator('#oow-global-brand')).toHaveClass(/oow-nav-open/);
    }
    await page.locator('.oow-nav-ddbtn').filter({ hasText: 'Explore' }).click();
    await expect(page.locator('.oow-nav-dd').filter({ has: page.locator('.oow-nav-ddbtn', { hasText: 'Explore' }) })).toHaveClass(/open/);
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth
    }));
    expect(dimensions.document, 'horizontal overflow at responsive viewport').toBeLessThanOrEqual(dimensions.viewport + 1);
    await page.keyboard.press('Escape');
    if (size.width <= 900) {
      await expect(page.locator('#oow-global-brand')).not.toHaveClass(/oow-nav-open/);
    }
  }
});
test('homepage does not expose a non-functional search control', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded', timeout: 15000 });
  await expect(page.locator('.home-search')).toHaveCount(0);
  await expect(page.locator('.oow-nav a[href="/tools.html"]')).toHaveCount(1);
});
test('Core Questions use the shared browser-translation helper, not a translation proxy', async ({ page }) => {
  for (const route of ['/who-am-i.html','/what-is-all-this.html','/am-i-connected.html','/i-am-that.html','/what-is-truth.html','/what-is-bliss.html']) {
    await page.goto(route, { waitUntil: 'domcontentloaded', timeout: 15000 });
    await expect(page.locator('.oow-ico-translate')).toBeVisible();
    await expect(page.locator('script[src="/ocean-global.js"]')).toHaveCount(1);
  }
  await expect.poll(() => page.locator('#oow-translate-panel').count()).toBe(1);
  await page.locator('.oow-ico-translate').click();
  await expect(page.locator('#oow-translate-panel')).toBeVisible();
  await expect(page.locator('#oow-translate-panel')).toContainText('Other languages');
  await expect(page.locator('#oow-translate-panel')).toContainText('built-in Translate feature');
  await expect(page.locator('script[src*="translate.google.com"]')).toHaveCount(0);
});
test('Explore dropdown contains all six Core Questions and the Knowledge Library', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded', timeout: 15000 });
  const explore = page.locator('.oow-nav-dd').filter({ has: page.locator('.oow-nav-ddbtn', { hasText: 'Explore' }) });
  await explore.locator('.oow-nav-ddbtn').click();
  for (const href of ['/who-am-i.html','/what-is-all-this.html','/am-i-connected.html','/i-am-that.html','/what-is-truth.html','/what-is-bliss.html','/library/','/classical-languages.html']) {
    await expect(explore.locator(`.oow-nav-ddmenu a[href="${href}"]`), `missing Explore link ${href}`).toHaveCount(1);
  }
});

test('question-page scroll cues land on the main content across touch and desktop viewports', async ({ page }) => {
  for (const route of ['/who-am-i.html','/what-is-all-this.html','/am-i-connected.html','/i-am-that.html','/what-is-truth.html','/what-is-bliss.html']) {
    await page.goto(route, { waitUntil: 'domcontentloaded', timeout: 15000 });
    const cue = page.locator('.oow-scroll-cue[href="#main-content-start"]');
    const target = page.locator('#main-content-start');
    if (await cue.count()) {
      await cue.click();
      await expect.poll(() => page.evaluate(() => Math.abs(
        document.getElementById('main-content-start').getBoundingClientRect().top
      )), { message: `scroll cue did not land at main content on ${route}` }).toBeLessThan(26);
    }
    await expect(target).toHaveCount(1);
  }
});


test('language panel offers browser translation without loading a third-party proxy', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded', timeout: 15000 });
  await expect.poll(() => page.locator('#oow-translate-panel').count()).toBe(1);
  await page.locator('.oow-ico-translate').click();
  await expect(page.locator('#oow-translate-panel')).toBeVisible();
  await expect(page.locator('#oow-translate-panel')).toContainText('Original site language: English');
  await expect(page.locator('#oow-translate-panel')).toContainText('Other languages');
  await expect(page.locator('#oow-translate-panel')).toContainText('browser’s built-in Translate feature');
  await expect(page.locator('script[src*="translate.google.com"]')).toHaveCount(0);
});

test('Millennial Building Simulator recalculates and validates scenario inputs', async ({ page }) => {
  await page.goto('/millennial-building-simulator.html', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#output')).toContainText('Scenario results');
  await expect(page.locator('#output')).toContainText('Relative resilience index');
  await page.locator('#climate').selectOption('coastal');
  await page.locator('#material').selectOption('concrete');
  await page.locator('#roof').selectOption('slab');
  await page.locator('#run').click();
  await expect(page.locator('#output')).toContainText('salt-resistant');
  await expect(page.locator('#output')).toContainText('kgCO₂e');
  await page.locator('#area').fill('10');
  await page.locator('#run').click();
  await expect(page.locator('#output')).toContainText('20 to 10,000');
  await expect(page.locator('#area')).toHaveAttribute('aria-invalid','true');
  await page.locator('#area').fill('240');
  await expect(page.locator('#output')).toContainText('Scenario results');
  await expect(page.locator('#area')).not.toHaveAttribute('aria-invalid','true');
});
