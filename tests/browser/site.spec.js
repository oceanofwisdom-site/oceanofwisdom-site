const { test, expect } = require('@playwright/test');

const routes = [
  '/',
  '/explore.html',
  '/search.html',
  '/what-is-all-this.html',
  '/am-i-connected.html',
  '/i-am-that.html',
  '/what-is-truth.html',
  '/what-is-bliss.html',
  '/classical-languages.html',
  '/classical-languages/translator.html',
  '/ancient-indian-tools.html',
  '/ancient-world-tools.html',
  '/library/index.html',
  '/calendar/'
];

test('homepage renders without horizontal overflow or failed local assets', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  await page.goto('/');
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
    const response = await page.goto(route);
    expect(response, `no document response for ${route}`).not.toBeNull();
    expect(response.status(), `HTTP status for ${route}`).toBeLessThan(400);
    await expect(page.locator('body')).toBeVisible();
    const overflow = await page.evaluate(() =>
      document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow, `horizontal overflow on ${route}`).toBeLessThanOrEqual(1);
  });
}

const KEY_PAGES = ['/', '/ancient-indian-tools.html', '/ancient-world-tools.html', '/classical-languages.html'];

test('all local image elements on key pages resolve', async ({ page }) => {
  for (const route of KEY_PAGES) {
    await page.goto(route, { waitUntil: 'load' });
    await expect(page.locator('body')).toBeVisible();
    const broken = await page.locator('img').evaluateAll(async imgs => {
      const local = imgs.filter(img => {
        const raw = img.getAttribute('src');
        return raw && new URL(raw, location.href).origin === location.origin;
      });
      await Promise.all(local.map(async img => {
        img.loading = 'eager';
        try { await img.decode(); } catch (_) {}
      }));
      return local.filter(img => !img.complete || img.naturalWidth === 0)
        .map(img => img.currentSrc || img.src);
    });
    expect(broken, `broken local images on ${route}`).toEqual([]);
  }
});

test('no broken Wikimedia hotlink remains on the Bengali atlas page', async ({ page }) => {
  await page.goto('/classical-languages.html', { waitUntil: 'load' });
  const matches = await page.locator('img[src*="upload.wikimedia.org"]').evaluateAll(images =>
    images.map(img => img.getAttribute('src')).filter(src => /Durga_puja_pandal_in_West_Bengal/i.test(src))
  );
  expect(matches, 'obsolete nonexistent Durga Puja Commons filename is still referenced').toEqual([]);
});


const atlasRoutes = [
  '/classical-languages.html',
  '/classical-languages-hi.html',
  '/classical-languages-ta.html',
  '/classical-languages-es.html',
  ...['assamese','bengali','kannada','malayalam','marathi','odia','pali','prakrit','sanskrit','tamil','telugu']
    .flatMap(name => ['', '-hi', '-ta', '-es'].map(suffix => `/classical-languages/${name}${suffix}.html`)),
  ...['', '-hi', '-ta', '-es'].map(suffix => `/classical-languages/connections${suffix}.html`),
  ...['', '-hi', '-ta', '-es'].map(suffix => `/classical-languages/translator${suffix}.html`)
];

test('all 56 Classical Languages Atlas routes load with four-way language navigation', async ({ page }) => {
  test.setTimeout(180000);
  expect(atlasRoutes).toHaveLength(56);
  for (const route of atlasRoutes) {
    const response = await page.goto(route, { waitUntil: 'domcontentloaded', timeout: 15000 });
    expect(response, `no response for Atlas route ${route}`).not.toBeNull();
    expect(response.status(), `HTTP status for Atlas route ${route}`).toBeLessThan(400);
    await expect(page.locator('body')).toBeVisible();
    const isBhashaTranslator = route.startsWith('/classical-languages/translator');
    if (isBhashaTranslator) {
      await expect(page.locator('nav.lang-switcher')).toHaveCount(0);
    } else {
      await expect(page.locator('a.lang-btn')).toHaveCount(4);
      await expect(page.locator('a.lang-btn.active')).toHaveCount(1);
    }
    await expect(page.locator('a.home')).toHaveCount(1);
    const lang = await page.locator('html').getAttribute('lang');
    expect(lang, `missing document language on ${route}`).toBeTruthy();
  }
});

test('shared navigation dropdowns open exclusively and close with Escape or outside click', async ({ page }) => {
  await page.goto('/');
  const dropdowns = page.locator('#oow-nav .oow-nav-dd');
  await expect(dropdowns).toHaveCount(2);
  const first = dropdowns.nth(0), second = dropdowns.nth(1);
  const menuButton = page.locator('#oow-global-brand .oow-ico-menu');
  if (await menuButton.isVisible()) {
    await menuButton.click();
    await expect(menuButton).toHaveAttribute('aria-expanded', 'true');
  }
  await expect(first.locator('.oow-nav-ddbtn')).toBeVisible();
  await first.locator('.oow-nav-ddbtn').click();
  await expect(first).toHaveClass(/open/);
  await second.locator('.oow-nav-ddbtn').click();
  await expect(second).toHaveClass(/open/);
  await expect(first).not.toHaveClass(/open/);
  await page.keyboard.press('Escape');
  await expect(second).not.toHaveClass(/open/);
  // Escape closes the mobile menu as well; assert its closed state directly.
  if (await menuButton.isVisible()) {
    await expect(menuButton).toHaveAttribute('aria-expanded', 'false');
    // Reopen once, then verify an actual outside click closes it.
    await menuButton.click();
    await expect(menuButton).toHaveAttribute('aria-expanded', 'true');
    const viewport = page.viewportSize();
    // The expanded mobile nav overlays the page while open. Click the exposed
    // bottom strip of the viewport directly, avoiding locator auto-scroll
    // (which can move the footer underneath the sticky navigation).
    await page.mouse.click(viewport.width - 8, viewport.height - 8);
    await expect(menuButton).toHaveAttribute('aria-expanded', 'false');
  }
});

test('shared navigation remains usable across desktop, tablet and mobile widths', async ({ page }) => {
  await page.goto('/');
  for (const size of [{width:1440,height:900},{width:1024,height:768},{width:768,height:1024},{width:390,height:844}]) {
    await page.setViewportSize(size);
    const menuButton = page.locator('#oow-global-brand .oow-ico-menu');
    if (size.width <= 860) {
      await menuButton.click();
      await expect(menuButton).toHaveAttribute('aria-expanded', 'true');
      await expect(page.locator('#oow-nav')).toBeVisible();
    }
    const dims = await page.evaluate(() => ({w:document.documentElement.clientWidth,s:document.documentElement.scrollWidth}));
    expect(dims.s).toBeLessThanOrEqual(dims.w + 1);
    if (size.width <= 860) {
      await menuButton.click();
      await expect(menuButton).toHaveAttribute('aria-expanded', 'false');
    }
  }
});

test('homepage exposes the current tool-first engine launch links', async ({ page }) => {
  await page.goto('/');
  for (const [label, href] of [
    ['World Economic Power & Development Explorer', '/world-economic-power.html'],
    ['World Ancient Languages & Living Scripts', '/world-ancient-languages.html'],
    ['Millennial Sustainable Building Simulator', '/millennial-building-simulator.html']
  ]) {
    await expect(page.getByRole('link', { name: new RegExp(label, 'i') })).toHaveAttribute('href', href);
  }
});

test('core question pages expose all four language controls', async ({ page }) => {
  for (const route of ['/what-is-all-this.html','/am-i-connected.html','/what-is-truth.html','/what-is-bliss.html']) {
    await page.goto(route);
    const buttons = page.locator('.lang-switcher .lang-btn[data-lang]');
    await expect(buttons).toHaveCount(4);
    for (const lang of ['en','hi','ta','es']) {
      await expect(page.locator(`.lang-switcher .lang-btn[data-lang="${lang}"]`)).toHaveCount(1);
    }
  }
});

test('primary navigation exposes the current site sections and tradition links', async ({ page }) => {
  await page.goto('/');
  const nav = page.locator('#oow-nav');
  const menuButton = page.locator('#oow-global-brand .oow-ico-menu');
  if (await menuButton.isVisible()) await menuButton.click();
  for (const [label, href] of [
    ['Tools', '/tools.html'],
    ['Pilgrimage Atlas', '/sacred-india-pilgrimage-map.html'],
    ['Sacred Calendar', '/sacred-calendar.html']
  ]) {
    await expect(nav.getByRole('link', {name:label})).toHaveAttribute('href', href);
  }
  const traditionsButton = nav.getByRole('button', {name:'Traditions'});
  await expect(traditionsButton).toBeVisible();
  await traditionsButton.click();
  const traditions = traditionsButton.locator('xpath=..');
  for (const href of ['/hinduism.html','/buddhism.html','/jainism.html','/sikhism.html','/islam.html','/christianity.html','/zoroastrianism.html']) {
    await expect(traditions.locator(`.oow-nav-ddmenu a[href="${href}"]`)).toHaveCount(1);
  }
});

test('question-page scroll cues target the current main content', async ({ page }) => {
  for (const route of ['/who-am-i.html','/what-is-all-this.html','/am-i-connected.html','/i-am-that.html','/what-is-truth.html','/what-is-bliss.html','/eternal-now.html','/sanatana-dharma.html']) {
    await page.goto(route, {waitUntil:'domcontentloaded'});
    await page.waitForLoadState('networkidle').catch(()=>{});
    const cue = page.locator('#oow-cinematic-hero .oow-global-scroll-cue');
    if (await cue.count()) {
      const href = await cue.getAttribute('href');
      expect(href).toMatch(/^#[A-Za-z][\w-]*$/);
      const target = page.locator(href);
      await expect(target).toHaveCount(1);
      await cue.click();
      await expect.poll(() => target.evaluate(el => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(32);
    }
  }
});

test('verified language controls remain available and selectable on core question pages', async ({ page }) => {
  for (const route of ['/what-is-all-this.html','/am-i-connected.html','/what-is-truth.html','/what-is-bliss.html']) {
    await page.goto(route);
    const buttons = page.locator('.lang-switcher .lang-btn[data-lang]');
    await expect(buttons).toHaveCount(4);
    for (const lang of ['en','hi','ta','es']) {
      const button = page.locator(`.lang-switcher .lang-btn[data-lang="${lang}"]`);
      await expect(button).toHaveCount(1);
      await button.click();
      await expect(button).toHaveClass(/active/);
    }
  }
});

// CI retrigger: execute the one-pass language verification on the updated PR head.
