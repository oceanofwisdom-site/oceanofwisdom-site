// The Astrology Engine end to end, on every device project (desktop, laptop, Android phone and tablet, iPhone and iPad):
// a full reading with the divisional charts, the phone lock, and offline use.
// Birth details here are made up.
const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { try { localStorage.setItem('owlGuide.seen', '1'); localStorage.setItem('owlGuide.muted', '1'); } catch (e) {} });
});

async function noOverflow(page, what) {
  const d = await page.evaluate(() => ({ v: document.documentElement.clientWidth, d: document.documentElement.scrollWidth }));
  expect(d.d, 'horizontal overflow: ' + what).toBeLessThanOrEqual(d.v + 1);
}

async function makeReading(page, { acc = '0' } = {}) {
  await page.goto('/prophecy/');
  await page.fill('#f-name', 'Test Reader');
  await page.fill('#f-date', '1990-02-20');
  await page.fill('#f-time', '06:30');
  await page.locator(`label:has(input[name="acc"][value="${acc}"])`).click();
  await page.locator('label:has(input[name="gender"][value="male"])').click();
  await page.locator('#f-place').click();
  await page.locator('#f-place').pressSequentially('Madurai', { delay: 30 });
  await page.locator('#pe-results button').first().click();
  await page.locator('#pe-next').click();
  await page.locator('label:has(#f-adult)').click();
  await page.locator('#pe-next').click();
  await page.locator('#pe-next').click();
  await page.locator('#pe-ready:not([disabled])').waitFor({ timeout: 20000 });
  await page.evaluate(() => document.getElementById('pe-ready').click());
  await page.locator('#pe-plain-body .pl-block').first().waitFor({ timeout: 30000 });
  await page.locator('#pe-workings-open').click();
  await page.locator('#pe-rd-body:not([hidden])').waitFor({ timeout: 30000 });
}

test('a full reading, with the divisional charts and each life area in its own chart', async ({ page }) => {
  test.setTimeout(120000);
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await makeReading(page);
  await expect(page.locator('#pe-chart .pe-planet')).toHaveCount(9);
  await expect(page.locator('#pe-vg-tabs button')).toHaveCount(16);
  await expect(page.locator('#pe-vg-chart .pe-planet')).toHaveCount(9);
  await page.locator('#pe-vg-tabs button', { hasText: /^D10$/ }).click();
  await expect(page.locator('#pe-vg-about')).toContainText('D10 · Dasamsa');
  await expect(page.locator('#pe-vg-table tbody tr')).toHaveCount(10);
  expect(await page.locator('#pe-vg-table tbody tr').first().locator('td').count()).toBe(16);
  await expect(page.locator('#pe-vg-areas article')).toHaveCount(9);
  await expect(page.locator('#vg-area-career')).toContainText('Career · D10');
  await expect(page.locator('.pe-vg-bars li')).toHaveCount(7);
  await expect(page.locator('#lq-marriage-d9')).toContainText('navamsa (D-9)');
  await expect(page.locator('#pe-vg-b7')).toContainText('Shashtiamsa of each planet');
  await expect(page.locator('#pe-vg-b7')).toContainText('BPHS 7.8');
  for (const id of ['lq-work', 'lq-home', 'lq-learning', 'lq-vehicles', 'lq-spirit']) await expect(page.locator('#' + id + ' .pe-vg-line')).toHaveCount(1);
  const text = await page.locator('#pe-result').innerText();
  expect(text).not.toMatch(/\b(undefined|NaN)\b/);
  expect(text).not.toMatch(/\b(will die|death of|widow|imprison|sons|daughters)\b/i);
  await noOverflow(page, 'the reading');
  expect(errors, 'uncaught JavaScript errors').toEqual([]);
});

test('where the books disagree: each choice beside the other view, with what it changes in this chart', async ({ page }) => {
  test.setTimeout(120000);
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await makeReading(page);
  const box = page.locator('#pe-dis-body');
  await expect(box.locator('.pe-dis-item').first()).toBeVisible();
  await expect(box).toContainText(/For your chart, \d+ of these \d+ choices change something/);
  await expect(box).toContainText('This reading follows:');
  await expect(box).toContainText('The other view:');
  await expect(box).toContainText('Which houses Rahu and Ketu aspect');
  await expect(box).toContainText('Brihat Parashara Hora Shastra (26.2–5)');
  await expect(box.locator('.pe-dis-item', { hasText: 'Which houses Rahu and Ketu aspect' })).toContainText(/Rahu would also aspect your/);
  await expect(box.locator('details summary')).toContainText(/Choices that make no difference to your chart \(\d+\)/);
  // Madurai 1990 is not an Indian-clock case, so those choices are left out.
  await expect(box).not.toContainText('When Indian Standard Time began');
  const text = await box.innerText();
  expect(text).not.toMatch(/\b(undefined|NaN|null)\b/);
  await noOverflow(page, 'where the books disagree');
  expect(errors, 'uncaught JavaScript errors').toEqual([]);
});

test('old Indian clocks: the question appears for a 1935 Kolkata birth and the chart uses Calcutta time', async ({ page }) => {
  test.setTimeout(120000);
  await page.goto('/prophecy/');
  await page.fill('#f-date', '1990-02-20');
  await page.locator('#f-place').click();
  await page.locator('#f-place').pressSequentially('London', { delay: 30 });
  await page.locator('#pe-results button').first().click();
  await expect(page.locator('#pe-clock-row')).toBeHidden();
  await page.locator('#f-place').fill('');
  await page.locator('#f-place').pressSequentially('Kolkata', { delay: 30 });
  await page.locator('#pe-results button').first().click();
  await expect(page.locator('#pe-clock-row')).toBeVisible();
  await page.fill('#f-date', '1935-03-01');
  await page.fill('#f-time', '06:00');
  await expect(page.locator('#pe-clock-row')).toBeVisible();
  await expect(page.locator('#f-clock')).toHaveValue('auto');
  await page.locator('label:has(input[name="gender"][value="female"])').click();
  await page.locator('#pe-next').click();
  await page.locator('label:has(#f-adult)').click();
  await page.locator('#pe-next').click();
  await expect(page.locator('#pe-summary')).toContainText('The ordinary clock');
  await page.locator('#pe-next').click();
  await page.locator('#pe-ready:not([disabled])').waitFor({ timeout: 20000 });
  await page.evaluate(() => document.getElementById('pe-ready').click());
  await page.locator('#pe-plain-body .pl-block').first().waitFor({ timeout: 30000 });
  await page.locator('#pe-workings-open').click();
  await page.locator('#pe-rd-body:not([hidden])').waitFor({ timeout: 30000 });
  await expect(page.locator('#pe-r-meta')).toContainText('UTC+5:53:20');
});

test('a 1930 Mumbai birth is read in Bombay time and the Lagna on the other clock is shown', async ({ page }) => {
  test.setTimeout(120000);
  await page.goto('/prophecy/');
  await page.fill('#f-date', '1930-05-10'); await page.fill('#f-time', '08:15');
  await page.locator('#f-place').click();
  await page.locator('#f-place').pressSequentially('Mumbai', { delay: 30 });
  await page.locator('#pe-results button').first().click();
  await page.locator('label:has(input[name="gender"][value="male"])').click();
  await page.locator('#pe-next').click();
  await page.locator('label:has(#f-adult)').click();
  await page.locator('#pe-next').click(); await page.locator('#pe-next').click();
  await page.locator('#pe-ready:not([disabled])').waitFor({ timeout: 20000 });
  await page.evaluate(() => document.getElementById('pe-ready').click());
  await page.locator('#pe-plain-body .pl-block').first().waitFor({ timeout: 30000 });
  await page.locator('#pe-workings-open').click();
  await page.locator('#pe-rd-body:not([hidden])').waitFor({ timeout: 30000 });
  await expect(page.locator('#pe-r-meta')).toContainText('UTC+4:51');
  await expect(page.locator('#pe-result')).toContainText('Bombay kept two clocks until 1955');
});

test('a 1925 Hyderabad birth gets the note with the Lagna on Hyderabad local time; a 1950 birth does not', async ({ page }) => {
  test.setTimeout(150000);
  async function reading(date) {
    await page.goto('/prophecy/');
    await page.fill('#f-date', date); await page.fill('#f-time', '08:15');
    await page.locator('#f-place').click();
    await page.locator('#f-place').pressSequentially('Hyderabad', { delay: 30 });
    await page.locator('#pe-results button', { hasText: /Telangana/ }).first().click();
    await page.locator('label:has(input[name="gender"][value="male"])').click();
    await page.locator('#pe-next').click();
    await page.locator('label:has(#f-adult)').click();
    await page.locator('#pe-next').click(); await page.locator('#pe-next').click();
    await page.locator('#pe-ready:not([disabled])').waitFor({ timeout: 20000 });
    await page.evaluate(() => document.getElementById('pe-ready').click());
    await page.locator('#pe-plain-body .pl-block').first().waitFor({ timeout: 30000 });
    await page.locator('#pe-workings-open').click();
    await page.locator('#pe-rd-body:not([hidden])').waitFor({ timeout: 30000 });
  }
  await reading('1925-05-10');
  await expect(page.locator('#pe-r-meta')).toContainText('UTC+5:30');
  await expect(page.locator('#pe-r-uncertain')).toContainText('Hyderabad State is reported to have kept its own local time');
  await expect(page.locator('#pe-r-uncertain')).toContainText(/If the record was in Hyderabad local time, the Lagna would be \w+ \d+\.\d°/);
  await reading('1950-05-10');
  await expect(page.locator('#pe-result')).not.toContainText('Hyderabad State is reported');
});

test('birthplaces: Palakkad by its old name, and a village with its district', async ({ page }) => {
  test.setTimeout(60000);
  await page.goto('/prophecy/');
  await page.locator('#f-place').click();
  await page.locator('#f-place').pressSequentially('Palghat', { delay: 30 });
  await expect(page.locator('#pe-results button').first()).toContainText('Palakkad, Kerala, India');
  await page.locator('#f-place').fill('');
  await page.locator('#f-place').pressSequentially('Kollengode', { delay: 30 });
  await expect(page.locator('#pe-results')).toContainText('Kollengode, Palakkad district, Kerala, India');
  await page.locator('#pe-results button', { hasText: 'Kollengode, Palakkad district' }).first().click();
  await expect(page.locator('#pe-placeinfo')).toContainText('Asia/Kolkata');
});

test('a traditional horoscope time in ghatikas after sunrise is accepted', async ({ page }) => {
  test.setTimeout(120000);
  await page.goto('/prophecy/');
  await page.fill('#f-date', '1975-08-10');
  await page.locator('#f-place').click();
  await page.locator('#f-place').pressSequentially('Thiruvananthapuram', { delay: 30 });
  await page.locator('#pe-results button').first().click();
  await page.selectOption('#f-clock', 'ghati');
  await expect(page.locator('#pe-ghati')).toBeVisible();
  await expect(page.locator('#f-time')).toBeDisabled();
  await page.fill('#f-ghati', '12'); await page.fill('#f-pala', '30');
  await page.locator('label:has(input[name="gender"][value="female"])').click();
  await page.locator('#pe-next').click();
  await page.locator('label:has(#f-adult)').click();
  await page.locator('#pe-next').click();
  await expect(page.locator('#pe-summary')).toContainText('12 ghatikas 30 palas after sunrise');
  await page.locator('#pe-next').click();
  await page.locator('#pe-ready:not([disabled])').waitFor({ timeout: 20000 });
  await page.evaluate(() => document.getElementById('pe-ready').click());
  await page.locator('#pe-plain-body .pl-block').first().waitFor({ timeout: 30000 });
  await page.locator('#pe-workings-open').click();
  await page.locator('#pe-rd-body:not([hidden])').waitFor({ timeout: 30000 });
  await expect(page.locator('#pe-r-meta')).toContainText('12 ghatikas 30 palas after sunrise');
});

test('without an exact birth time the higher divisional charts are not read', async ({ page }) => {
  test.setTimeout(120000);
  await makeReading(page, { acc: 'unknown' });
  await expect(page.locator('#pe-vg-areas article').first()).toContainText('Needs a birth time');
  await expect(page.locator('#lq-marriage-d9')).not.toContainText('Navamsa lagna');
  // The dasha dates come from the Moon, which moves about 13 degrees in the day: the report says how far they can move.
  await expect(page.locator('#pe-r-uncertain')).toContainText(/dasha dates can be off by up to [\d.]+ years|changed nakshatra on this day/);
});

test('the match report warns when an unknown birth time leaves the Moon\'s nakshatra open', async ({ page }) => {
  test.setTimeout(120000);
  await page.goto('/prophecy/match.html');
  for (const [i, date, town] of [[0, '1992-07-01', 'Madurai'], [1, '1990-02-20', 'Chennai']]) {
    await page.fill(`#m${i}-date`, date);
    if (i === 0) await page.locator('label:has(#m0-unknown)').click();
    await page.locator(`#m${i}-place`).pressSequentially(town, { delay: 30 });
    await page.locator(`#m${i}-results button`).first().click();
  }
  await page.locator('label:has(#m-consent)').click();
  await page.locator('label:has(#m-adult)').click();
  await page.locator('#m-go').click();
  await expect(page.locator('#mt-result')).toBeVisible({ timeout: 30000 });
  // On that day the Moon passed Ardra > Punarvasu > Pushya: both changes are named.
  await expect(page.locator('#mt-charts .pe-rd-note.warn')).toContainText(/Ardra into Punarvasu.*then from Punarvasu into Pushya/);
  await expect(page.locator('#mt-charts .pe-rd-note.warn')).toHaveCount(1);
});

test('a reading saved on the phone is locked with the visitor\'s passcode', async ({ page }) => {
  test.setTimeout(120000);
  await makeReading(page);
  await page.locator('#pe-save').click();
  await page.fill('#pe-save-pass', 'lotus-2026');
  await page.fill('#pe-save-pass2', 'lotus-2026');
  await page.locator('#pe-save-go').click();
  await expect(page.locator('#pe-save')).toContainText('Saved on this phone', { timeout: 20000 });
  const stored = await page.evaluate(() => localStorage.getItem('oowEngine.saved'));
  expect(stored).toBeTruthy();
  expect(stored).not.toMatch(/Test Reader|Madurai|1990|06:30/);
  await page.reload();
  await expect(page.locator('#pe-saved')).toBeVisible();
  await page.locator('.pe-saved-item input').fill('wrong-code');
  await page.locator('.pe-saved-item button', { hasText: 'Open' }).click();
  await expect(page.locator('#pe-saved-msg')).toContainText('does not open', { timeout: 20000 });
  await page.locator('.pe-saved-item input').fill('lotus-2026');
  await page.locator('.pe-saved-item button', { hasText: 'Open' }).click();
  await page.locator('#pe-plain-body .pl-block').first().waitFor({ timeout: 30000 });
  await page.locator('#pe-workings-open').click();
  await page.locator('#pe-rd-body:not([hidden])').waitFor({ timeout: 30000 });
  await expect(page.locator('#pe-r-meta')).toContainText('20 February 1990');
  page.on('dialog', d => d.accept());
  await page.locator('#pe-edit').click();
  await page.locator('#pe-saved-clear').click();
  expect(await page.evaluate(() => localStorage.getItem('oowEngine.saved'))).toBeNull();
});

test('the engine keeps working with the internet switched off', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'Playwright drives service workers only in Chromium; WebKit offline use is checked by hand');
  test.setTimeout(120000);
  await page.goto('/prophecy/');
  await expect(page.locator('#pe-offline')).toHaveAttribute('data-state', 'ready', { timeout: 60000 });
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('#pe-offline')).toHaveAttribute('data-state', 'offline');
  await page.fill('#f-date', '1990-02-20');
  await page.locator('#f-place').click();
  await page.locator('#f-place').pressSequentially('Madurai', { delay: 30 });
  await expect(page.locator('#pe-results button').first()).toBeVisible();
  await context.setOffline(false);
});

test('one report, for adults only: a birth date under 18 gets no reading, and an adult must say so', async ({ page }) => {
  test.setTimeout(120000);
  await page.goto('/prophecy/');
  const y = new Date().getFullYear() - 10;
  await page.fill('#f-date', `${y}-06-15`);
  await page.locator('#f-place').click();
  await page.locator('#f-place').pressSequentially('Madurai', { delay: 30 });
  await page.locator('#pe-results button').first().click();
  await page.locator('#pe-next').click();
  await expect(page.locator('#pe-pg')).toBeVisible();
  await page.locator('#pe-next').click();
  await expect(page.locator('#pe-error')).toContainText('under 18');
  await expect(page.locator('input[name="level"]')).toHaveCount(0);
  await page.locator('#pe-back').click();
  await page.fill('#f-date', '1990-02-20');
  await page.locator('#pe-next').click();
  await expect(page.locator('#pe-pg')).toBeHidden();
  await page.locator('#pe-next').click();
  await expect(page.locator('#pe-error')).toContainText('18 or older');
  await page.locator('label:has(#f-adult)').click();
  await page.locator('#pe-next').click();
  await expect(page.locator('#pe-summary')).toBeVisible();
});

test('the reading opens in plain words, after one short line on its sources, with the full workings folded until asked for', async ({ page }) => {
  test.setTimeout(120000);
  await page.goto('/prophecy/');
  await page.fill('#f-name', 'Test Reader'); await page.fill('#f-date', '1990-02-20'); await page.fill('#f-time', '06:30');
  await page.locator('label:has(input[name="acc"][value="0"])').click();
  await page.locator('label:has(input[name="gender"][value="male"])').click();
  await page.locator('#f-place').click(); await page.locator('#f-place').pressSequentially('Madurai', { delay: 30 });
  await page.locator('#pe-results button').first().click();
  await page.locator('#pe-next').click();
  await page.locator('label:has(#f-adult)').click();
  await page.locator('#pe-next').click(); await page.locator('#pe-next').click();
  await page.locator('#pe-ready:not([disabled])').waitFor({ timeout: 20000 });
  await page.evaluate(() => document.getElementById('pe-ready').click());
  const plain = page.locator('#pe-plain-body');
  await expect(plain.locator('.pl-block').first()).toBeVisible({ timeout: 30000 });
  await expect(page.locator('#pe-disclaimer')).toBeVisible();
  // The disclaimer comes before the plain reading, and every plain line names its book.
  expect(await page.evaluate(() => !!(document.getElementById('pe-disclaimer').compareDocumentPosition(document.getElementById('pe-plain')) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
  const lines = await plain.locator('.pl-line').count();
  expect(lines).toBeGreaterThan(5);
  await expect(plain).toContainText('From:');
  // No reading line speaks of death (the hard block's own note says death is never predicted).
  expect((await plain.locator('.pl-line').allTextContents()).join(' ')).not.toMatch(/\bdeath\b|\bdie\b/i);
  // The chart and verses wait behind one button, and open with it.
  await expect(page.locator('#pe-chart')).toBeHidden();
  await page.locator('#pe-workings-open').click();
  await expect(page.locator('#pe-chart')).toBeVisible();
  await expect(page.locator('#pe-workings-open')).toHaveAttribute('aria-expanded', 'true');
});
