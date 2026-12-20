const { test, expect } = require('@playwright/test');

/* Ambience sound (oow-ambience.js): off by default, a theme for every page, remembered across pages. */
test.describe('ambience sound', () => {
  test.use({ serviceWorkers: 'block' });
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.__acCount = 0;
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return;
      const Wrapped = function (...a) { window.__acCount++; return new A(...a); };
      Wrapped.prototype = A.prototype;
      window.AudioContext = Wrapped;
      if (window.webkitAudioContext) window.webkitAudioContext = Wrapped;
    });
  });

  test('the note button is off by default and makes no sound until pressed', async ({ page }) => {
    await page.goto('/');
    const btn = page.locator('#oow-global-brand .oow-ico-amb');
    await expect(btn).toBeVisible();
    await expect(btn).toHaveAttribute('aria-pressed', 'false');
    await page.waitForFunction(() => window.OOWAmbience);
    await page.waitForTimeout(800);
    expect(await page.evaluate(() => window.__acCount), 'no audio before the visitor asks').toBe(0);
    expect(await page.evaluate(() => localStorage.getItem('oow-ambience'))).toBeNull();
  });

  test('switching it on is remembered across pages, and each page has its own sound', async ({ page }) => {
    await page.goto('/');
    await page.waitForFunction(() => window.OOWAmbience);
    const btn = page.locator('#oow-global-brand .oow-ico-amb');
    await btn.click();
    await expect(btn).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.oow-amb-toast')).toContainText('Ambience on');
    expect(await page.evaluate(() => localStorage.getItem('oow-ambience'))).toBe('on');
    expect(await page.evaluate(() => window.OOWAmbience.isPlaying())).toBe(true);

    await page.goto('/hinduism.html');
    await page.waitForFunction(() => window.OOWAmbience);
    await expect(btn).toHaveAttribute('aria-pressed', 'true');
    expect(await page.evaluate(() => window.OOWAmbience.about)).toContain('tanpura');
    await page.locator('main, body').first().click({ position: { x: 5, y: 300 } });
    await expect.poll(() => page.evaluate(() => window.OOWAmbience.isPlaying())).toBe(true);

    await btn.click();
    await expect(btn).toHaveAttribute('aria-pressed', 'false');
    expect(await page.evaluate(() => localStorage.getItem('oow-ambience'))).toBe('off');
    expect(await page.evaluate(() => window.OOWAmbience.isPlaying())).toBe(false);
  });

  test('every page has its own theme; the engine is near-silent; Islam has no instruments', async ({ page }) => {
    await page.goto('/');
    await page.waitForFunction(() => window.OOWAmbience);
    const r = await page.evaluate(() => {
      const A = window.OOWAmbience, specs = Object.values(A.pages);
      return {
        count: Object.keys(A.pages).length,
        engine: A.specFor('/prophecy/').spec, match: A.specFor('/prophecy/match.html').spec,
        islam: A.specFor('/islam.html').spec, sikh: A.describe(A.specFor('/sikhism.html').spec),
        lab: A.specFor('/world-music-scales.html').spec
      };
    });
    expect(r.count).toBeGreaterThanOrEqual(130);
    expect(r.engine).toMatch(/^B:/);
    expect(r.match).toMatch(/^B:/);
    expect(r.islam, 'Islam page: wind only, no instruments').toBe('W');
    expect(r.sikh).toContain('harmonium');
    expect(r.lab).toBe('raga');
  });

  test('the sound renders quietly and cleanly', async ({ page }) => {
    await page.goto('/');
    await page.waitForFunction(() => window.OOWAmbience);
    for (const p of ['/', '/hinduism.html', '/sikhism.html', '/prophecy/']) {
      const m = await page.evaluate(async (p) => {
        const b = await window.OOWAmbience.render(p, 12);
        let peak = 0, bad = 0;
        for (let ch = 0; ch < b.numberOfChannels; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < d.length; i++) { const v = d[i]; if (!isFinite(v)) bad++; else if (Math.abs(v) > peak) peak = Math.abs(v); } }
        return { peak, bad };
      }, p);
      expect(m.bad, `clean samples on ${p}`).toBe(0);
      expect(m.peak, `sound present on ${p}`).toBeGreaterThan(0.001);
      expect(m.peak, `quiet on ${p}`).toBeLessThan(0.5);
    }
  });

  test('the header still fits on one line with the fourth icon on a small phone', async ({ page }) => {
    for (const [w, route] of [[320, '/'], [360, '/'], [390, '/'], [390, '/calendar/'], [320, '/prophecy/']]) {
      await page.setViewportSize({ width: w, height: 700 });
      await page.goto(route);
      const m = await page.evaluate(() => {
        const bar = document.querySelector('#oow-global-brand .oow-brandbar').getBoundingClientRect();
        const icons = [...document.querySelectorAll('#oow-global-brand .oow-ico')].filter(e => e.offsetParent).map(e => e.getBoundingClientRect());
        const el = document.querySelector('#oow-global-brand .oow-brandbar');
        return { vw: document.documentElement.clientWidth, sw: el.scrollWidth, bw: el.clientWidth, h: bar.height, right: Math.max(...icons.map(r => r.right)), mids: [...new Set(icons.map(r => Math.round((r.top + r.bottom) / 2)))] };
      });
      expect(m.sw, `header bar does not overflow at ${w}px on ${route}`).toBeLessThanOrEqual(m.bw + 1);
      expect(m.right, `icons inside the screen at ${w}px on ${route}`).toBeLessThanOrEqual(m.vw);
      expect(Math.max(...m.mids) - Math.min(...m.mids), `icons on one line at ${w}px`).toBeLessThanOrEqual(2);
      expect(m.h, `header height at ${w}px`).toBeLessThanOrEqual(90);
    }
  });
});
