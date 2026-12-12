// Obedience audit tool 2: the same in the real page (Chromium); serve the site on 127.0.0.1:4173 first
// (python3 -m http.server 4173 --bind 127.0.0.1). Usage: OUT=dir node scripts/obedience/browser.js [readings]
// Fills the real Prophecy Engine form many times in Chromium and records every rule-library path the page reads.
const { chromium } = require('playwright');
const fs = require('fs');
const INIT = () => {
  window.__seen = new Set();
  const wrap = (o, path) => (o === null || typeof o !== 'object') ? o : new Proxy(o, {
    get(t, k) { const v = t[k]; if (typeof k === 'symbol' || (Array.isArray(t) && (k === 'length' || typeof Array.prototype[k] === 'function'))) return v;
      if (!Object.prototype.hasOwnProperty.call(t, k)) return v; const p = path ? path + '.' + k : String(k); window.__seen.add(p); return wrap(v, p); },
    has(t, k) { if (typeof k !== 'symbol') window.__seen.add((path ? path + '.' : '') + k + '?'); return k in t; } });
  const orig = Response.prototype.json;
  Response.prototype.json = function () { const u = this.url; return orig.call(this).then(d => /reading\.json/.test(u) ? wrap(d, '') : d); };
  try { localStorage.setItem('owlGuide.seen', '1'); localStorage.setItem('owlGuide.muted', '1'); } catch (e) {}
};
const cities = ['Madurai', 'Chennai', 'Mumbai', 'Delhi', 'Kolkata', 'Pune', 'London', 'New York', 'Sydney', 'Toronto', 'Tokyo', 'Bengaluru'];
(async () => {
  const browser = await chromium.launch();
  const all = new Set(); let runs = 0, errs = [];
  const N = +process.argv[2] || 24;
  for (let i = 0; i < N; i++) {
    const ctx = await browser.newContext({ serviceWorkers: 'block' }); const page = await ctx.newPage();
    page.on('pageerror', e => errs.push(e.message));
    await page.addInitScript(INIT);
    try {
      const y = 1945 + (i * 7) % 60, m = 1 + (i * 5) % 12, d = 1 + (i * 11) % 28, hh = (i * 7) % 24, mi = (i * 13) % 60;
      const level = ['reserved', 'candid', 'explicit'][i % 3], gender = ['male', 'female', 'other'][(i >> 1) % 3], status = ['single', 'married', 'unsaid'][i % 3];
      const acc = i % 8 === 7 ? 'unknown' : '0';
      await page.goto('http://127.0.0.1:4173/prophecy/');
      await page.fill('#f-name', 'Audit');
      await page.fill('#f-date', `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
      await page.fill('#f-time', `${String(hh).padStart(2, '0')}:${String(mi).padStart(2, '0')}`);
      await page.locator(`label:has(input[name="acc"][value="${acc}"])`).click();
      await page.locator(`label:has(input[name="gender"][value="${gender}"])`).click();
      await page.locator(`label:has(input[name="status"][value="${status}"])`).click().catch(() => {});
      await page.locator('#f-place').click();
      await page.locator('#f-place').pressSequentially(cities[i % cities.length], { delay: 15 });
      await page.locator('#pe-results button').first().click();
      await page.locator('#pe-next').click();
      await page.locator(`label:has(input[name="level"][value="${level}"])`).click();
      if (level !== 'reserved') await page.locator('label:has(#f-understand)').click();
      if (level !== 'reserved') await page.locator('label:has(#f-adult)').click().catch(() => {});
      if (level === 'candid') await page.locator('label:has(#f-candid-ok)').click().catch(() => {});
      if (level === 'explicit') await page.locator('label:has(#f-explicit-ok)').click().catch(() => {});
      if (i % 2 === 0) await page.locator('label:has(#f-remedies)').click().catch(() => {});
      await page.locator('#pe-next').click();
      await page.locator('#pe-next').click();
      await page.locator('#pe-ready:not([disabled])').waitFor({ timeout: 20000 });
      await page.evaluate(() => document.getElementById('pe-ready').click());
      await page.locator('#pe-rd-body:not([hidden])').waitFor({ timeout: 40000 });
      // open every collapsible part and every divisional-chart tab, so the page paints them all
      await page.evaluate(() => document.querySelectorAll('details').forEach(d => d.open = true));
      const tabs = await page.locator('#pe-vg-tabs button').count();
      for (let t = 0; t < tabs; t++) await page.locator('#pe-vg-tabs button').nth(t).click().catch(() => {});
      (await page.evaluate(() => [...window.__seen])).forEach(p => all.add(p)); runs++;
    } catch (e) { errs.push('run ' + i + ': ' + e.message.split('\n')[0]); }
    await ctx.close();
  }
  // the match page
  for (let i = 0; i < 4; i++) {
    const ctx = await browser.newContext({ serviceWorkers: 'block' }); const page = await ctx.newPage(); await page.addInitScript(INIT);
    try { await page.goto('http://127.0.0.1:4173/prophecy/match.html'); await page.waitForTimeout(1500);
       } catch (e) { errs.push('match ' + e.message.split('\n')[0]); }
    await ctx.close(); break;
  }
  await browser.close();
  fs.writeFileSync((process.env.OUT || '.') + '/seen_browser.json', JSON.stringify([...all]));
  console.log('runs', runs, 'paths read', all.size, 'errors', errs.length); errs.slice(0, 6).forEach(e => console.log(' ', e));
})();
