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
  ...['assamese','bengali','kannada','malayalam','marathi','odia','pali','prakrit','sanskrit','tamil','telugu']
    .map(name => `/classical-languages/${name}.html`),
  '/classical-languages/connections.html',
  '/classical-languages/translator.html'
];

test('all Classical Languages Atlas routes load with a document language and global home', async ({ page }) => {
  test.setTimeout(180000);
  expect(atlasRoutes).toHaveLength(14);
  for (const route of atlasRoutes) {
    const response = await page.goto(route, { waitUntil: 'domcontentloaded', timeout: 15000 });
    expect(response, `no response for Atlas route ${route}`).not.toBeNull();
    expect(response.status(), `HTTP status for Atlas route ${route}`).toBeLessThan(400);
    await expect(page.locator('body')).toBeVisible();
    // The Bhasha translator must never surface the four-way site-language switcher.
    if (route.startsWith('/classical-languages/translator')) {
      await expect(page.locator('nav.lang-switcher')).toHaveCount(0);
    }
    // Every atlas page carries the shared header, whose brand links home.
    await expect(page.locator('a.oow-brand-home')).toHaveCount(1);
    const lang = await page.locator('html').getAttribute('lang');
    expect(lang, `missing document language on ${route}`).toBeTruthy();
  }
});

test('shared navigation dropdowns open exclusively and close with Escape or outside click', async ({ page }) => {
  await page.goto('/');
  const dropdowns = page.locator('#oow-nav .oow-nav-dd');
  await expect(dropdowns).toHaveCount(3); // The Eight Engines, Wisdom, About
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

test('homepage circles the eight engines around the Shree Yantra, then the questions, philosophies and world culture', async ({ page }) => {
  await page.goto('/');
  const main = page.locator('#oow-page-content');
  await expect(main.getByRole('heading', { level: 1, name: 'Eight engines of knowledge, one ocean' })).toBeVisible();
  const nodes = main.locator('.ow-orbit a[data-engine]');
  await expect(nodes).toHaveCount(8);
  // The Astrology Engine panel shows first and begins a reading.
  await expect(main.locator('#eng-astrology')).toBeVisible();
  await expect(main.locator('#eng-astrology a[href="/prophecy/"]').first()).toBeVisible();
  await expect(main.locator('#eng-astrology a[href="/prophecy/match.html"]')).toHaveCount(1);
  // Choosing another engine shows its own panel.
  await main.locator('.ow-orbit a[data-engine="economy"]').dispatchEvent('click'); // the ring keeps turning, so press the node itself rather than a screen point
  await expect(main.locator('#eng-economy')).toBeVisible();
  await expect(main.locator('#eng-astrology')).toBeHidden();
  await expect(main.locator('#eng-economy a[href="/world-economic-power.html"]').first()).toBeVisible();
  for (const [id, href] of [
    ['great-questions', '/who-am-i.html'],
    ['philosophies', '/hinduism.html'],
    ['world-culture', '/cultures-of-the-world.html']
  ]) {
    await expect(main.locator('#' + id + ' a[href="' + href + '"]').first()).toBeVisible();
  }
  // The audit's protected destinations remain reachable from the homepage.
  await expect(main.locator('a[href="/calendar/"]').first()).toBeAttached();
  await expect(main.locator('a[href="/tools.html"]').first()).toBeVisible();
});

test('primary navigation exposes the eight engines, the wisdom pages and all tools', async ({ page }) => {
  await page.goto('/');
  const nav = page.locator('#oow-nav');
  const menuButton = page.locator('#oow-global-brand .oow-ico-menu');
  if (await menuButton.isVisible()) await menuButton.click();
  await expect(nav.getByRole('link', {name:'All Tools', exact:true})).toHaveAttribute('href', '/tools.html');
  await expect(nav.getByRole('link', {name:'Ask the Owl', exact:true})).toHaveAttribute('href', '/ask/');
  // The footer no longer repeats menu links (All Tools, Ask the Owl); it keeps the Jyotish guide and the project pages.
  await expect(page.locator('.oow-footer-cols a[href="/privacy.html"]')).toBeAttached();
  const enginesButton = nav.getByRole('button', {name:'The Eight Engines'});
  await enginesButton.click();
  const engines = enginesButton.locator('xpath=..');
  await expect(engines).toHaveClass(/open/);
  for (const href of ['/prophecy/','/world-economic-power.html','/world-ancient-languages.html','/millennial-building-simulator.html','/environmental-industrial-microbiology.html','/metallurgy-minerals.html','/healing-traditions.html','/world-music-scales.html']) {
    await expect(engines.locator(`.oow-nav-ddmenu a[href="${href}"]`).first()).toBeAttached();
  }
  const wisdomButton = nav.getByRole('button', {name:/^Wisdom\b/});
  await wisdomButton.click();
  const wisdom = wisdomButton.locator('xpath=..');
  await expect(wisdom).toHaveClass(/open/);
  for (const href of ['/who-am-i.html','/sacred-calendar.html','/sacred-india-pilgrimage-map.html','/hinduism.html','/buddhism.html','/jainism.html','/sikhism.html','/islam.html','/christianity.html','/zoroastrianism.html']) {
    await expect(wisdom.locator(`.oow-nav-ddmenu a[href="${href}"]`).first()).toBeAttached();
  }
  // The Jyotish guide and its sources sit in the footer.
  await expect(page.locator('.oow-footer-jy a[href="/jyotish/"]')).toBeAttached();
  await expect(page.locator('.oow-footer-jy a[href="/jyotish/sources.html"]')).toBeAttached();
});

test('question-page scroll cues target the current main content', async ({ page }) => {
  for (const route of ['/who-am-i.html','/what-is-all-this.html','/am-i-connected.html','/i-am-that.html','/what-is-truth.html','/what-is-bliss.html','/hinduism.html']) {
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

// The service worker is blocked here: on WebKit it would carry the note past page.route (that is how test notes once
// reached the owner's inbox). Off the real site the box posts to /__oow-feedback-test__, never to FormSubmit.
test.describe('feedback box', () => {
test.use({ serviceWorkers: 'block' });
test('"Was this useful?" box: vote, optional note, success only on FormSubmit success, not on the contact page', async ({ page }) => {
  const sent = [], leaked = [];
  let reply = { success: 'true' };
  await page.route('https://formsubmit.co/**', route => { leaked.push(route.request().url()); return route.abort(); });
  await page.route('**/__oow-feedback-test__', async route => {
    if (route.request().method() === 'OPTIONS') { sent.push('preflight'); return route.fulfill({ status: 204, headers: { 'Access-Control-Allow-Origin': '*' } }); }
    sent.push(Object.fromEntries(new URLSearchParams(route.request().postData() || '')));
    await route.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(reply) });
  });
  await page.goto('/who-am-i.html');
  const box = page.locator('aside.oow-feedback');
  await expect(box).toHaveCount(1);
  // It sits after the page's content and before the footer.
  expect(await page.evaluate(() => {
    const b = document.querySelector('.oow-feedback'), f = document.querySelector('footer.oow-footer');
    return !!(b.compareDocumentPosition(f) & Node.DOCUMENT_POSITION_FOLLOWING);
  })).toBe(true);
  await box.getByRole('button', { name: /Yes/ }).click();
  const note = box.locator('textarea');
  await expect(note).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('oow_fb_who-am-i'))).toBe('up');
  // FormSubmit answers 200 with success "false": the box must not claim the note arrived.
  reply = { success: 'false', message: 'not activated' };
  await note.fill('A clear page, thank you.');
  await box.getByRole('button', { name: 'Send' }).click();
  await expect(box.locator('.oow-fb-done')).toContainText('could not be sent');
  reply = { success: 'true' };
  await box.getByRole('button', { name: 'Send' }).click();
  await expect(box.locator('.oow-fb-done')).toContainText('reached Prashob');
  expect(sent.length, 'two plain posts and no CORS preflight').toBe(2);
  expect(sent[1]).toMatchObject({ page: '/who-am-i.html', useful: 'Yes', message: 'A clear page, thank you.' });
  expect(Object.keys(sent[1]).sort()).toEqual(['_captcha', '_subject', '_template', 'message', 'page', 'useful']);
  // Coming back: the question is not asked again.
  await page.reload();
  await expect(page.locator('.oow-feedback .oow-fb-btns')).toBeHidden();
  await expect(page.locator('.oow-feedback .oow-fb-done')).toContainText('useful');
  // The contact page has its own form, so no box there.
  await page.goto('/contact.html');
  await expect(page.locator('aside.oow-feedback')).toHaveCount(0);
  expect(leaked, 'nothing was sent to the real FormSubmit').toEqual([]);
});
});

test('each of the 18 tool pages has its own introduction and shows only the tool inside its frame', async ({ page }) => {
  test.setTimeout(120000);
  const fs = require('fs'), path = require('path');
  const slugs = fs.readdirSync(path.join(__dirname, '../../tools')).filter(f => f.endsWith('.html')).map(f => f.replace(/\.html$/, ''));
  expect(slugs.length).toBe(18);
  for (const slug of slugs) {
    const html = fs.readFileSync(path.join(__dirname, '../../tools', slug + '.html'), 'utf8');
    const words = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<head>[\s\S]*?<\/head>/g, ' ').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
    expect(words, slug + ': words of its own').toBeGreaterThan(120);
    for (const h of ['<h1>', 'How to use it', 'How it works', 'Good to know', 'tools.html?tool=' + slug + '&amp;embed=1']) expect(html, slug + ' has ' + h).toContain(h);
  }
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto('/tools/rainwater-harvesting.html');
  await expect(page.locator('h1')).toHaveText('Rainwater Harvesting Calculator');
  const frame = page.frameLocator('.oow-tool-frame iframe');
  await expect(frame.locator('.tool-card')).toBeVisible();
  await expect(frame.locator('#oow-global-brand')).toBeHidden();
  await expect(frame.locator('footer.oow-footer')).toBeHidden();
  await frame.locator('button', { hasText: 'Estimate' }).click();
  await expect(frame.locator('.tool-card')).toContainText(/litres|L\b/);
  await expect.poll(async () => parseInt(await page.locator('.oow-tool-frame iframe').evaluate(f => f.style.height), 10)).toBeGreaterThan(300);
  expect(await page.locator('.oow-tool-frame iframe').evaluate(f => !f.contentWindow.document.getElementById('owl-guide-root') && !f.contentWindow.__owlGuideLoaded)).toBe(true);
  expect(errors).toEqual([]);
});

test('language panel lists 25 languages, fits the screen, scrolls to the last one and hides the owl', async ({ page }) => {
  await page.goto('/');
  const toggle = page.locator('#oow-global-brand .oow-ico-translate');
  await toggle.click();
  const panel = page.locator('#oow-header-translate .oow-translate-panel');
  await expect(panel).toBeVisible();
  const buttons = panel.locator('.oow-lang-btn');
  await expect(buttons).toHaveCount(25);
  const geo = await panel.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const hint = el.querySelector('.oow-translate-hint').getBoundingClientRect();
    const heights = [...el.querySelectorAll('.oow-lang-btn')].map((b) => b.getBoundingClientRect().height);
    return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, vw: innerWidth, vh: innerHeight,
      overflowY: getComputedStyle(el).overflowY, hintInside: hint.left >= r.left - 1 && hint.right <= r.right + 1 && hint.top >= r.top - 1,
      tallest: Math.max(...heights) };
  });
  expect(geo.bottom).toBeLessThanOrEqual(geo.vh + 1);
  expect(geo.left).toBeGreaterThanOrEqual(-1);
  expect(geo.right).toBeLessThanOrEqual(geo.vw + 1);
  expect(['auto', 'scroll']).toContain(geo.overflowY);
  expect(geo.hintInside).toBe(true);
  expect(geo.tallest).toBeLessThan(70);
  // Every language can be reached inside the panel.
  const last = buttons.last();
  await last.scrollIntoViewIfNeeded();
  await expect(last).toBeInViewport();
  const owl = page.locator('.owlg-btn');
  if (await owl.count()) {
    await expect.poll(() => owl.evaluate((el) => getComputedStyle(el).visibility)).toBe('hidden');
  }
  await toggle.click();
  await expect(panel).toBeHidden();
});

test('homepage shows the engine pictures, the Shree Yantra picture and the sky now band', async ({ page }) => {
  await page.goto('/');
  const main = page.locator('#oow-page-content');
  const meds = main.locator('.ow-orbit .ow-med');
  await expect(meds).toHaveCount(8);
  await main.locator('.ow-orbit-row').scrollIntoViewIfNeeded();
  await expect.poll(() => meds.evaluateAll((imgs) => imgs.filter((i) => i.complete && i.naturalWidth > 0).length), { timeout: 15000 }).toBe(8);
  await expect(main.locator('svg.sy image.sy-pic')).toHaveCount(1);
  const sky = main.locator('#ow-skynow');
  await sky.scrollIntoViewIfNeeded();
  await expect(sky).toBeVisible({ timeout: 20000 });
  await expect(sky.locator('.pl')).toHaveCount(9);
});

test('the owner can mark a browser so its visits are not counted, and take the mark off', async ({ page }) => {
  await page.goto('/?owner-device=skip');
  await expect(page.getByRole('status').filter({ hasText: 'no longer counted' })).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
  expect(await page.evaluate(() => localStorage.getItem('oow_owner_device'))).toBe('1');
  await page.goto('/ask/?owner-device=count');
  await expect(page.getByRole('status').filter({ hasText: 'counted again' })).toBeVisible();
  await expect(page).toHaveURL(/\/ask\/$/);
  expect(await page.evaluate(() => localStorage.getItem('oow_owner_device'))).toBeNull();
});
