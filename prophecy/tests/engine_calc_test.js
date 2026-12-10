// Tests for the Prophecy Engine's browser calculation core (prophecy/js/calc.js).
// Run: node prophecy/tests/engine_calc_test.js   (no npm install needed: uses the self-hosted astronomy library)
'use strict';
const path = require('path');
const C = require(path.join(__dirname, '../js/calc.js'));
const A = require(path.join(__dirname, '../../assets/sky/astronomy.browser.min.js'));
const ref = require('./engine_reference.json').charts;
let fails = 0;
const ok = (cond, msg) => { console.log((cond ? 'PASS ' : 'FAIL ') + msg); if (!cond) fails++; };
const diff = (a, b) => Math.abs(((a - b + 540) % 360) - 180);

// 1. Positions agree with the validated Python harness on 138 charts.
let worst = 0, worstAsc = 0, signMiss = 0, nakMiss = 0;
for (const r of ref) {
  const t = A.MakeTime(new Date(r.utc + 'Z'));
  const sp = C.siderealPositions(t).lon, asc = C.ascendant(t, r.lat, r.lon);
  for (const k of Object.keys(r.P)) {
    worst = Math.max(worst, diff(sp[k], r.P[k]) * 60);
    if (Math.floor(sp[k] / 30) !== Math.floor(r.P[k] / 30)) signMiss++;
  }
  // A Moon within 0.05' of a nakshatra edge is beyond what two ephemerides can settle (one 1963 chart sits 0.2" from it).
  const edge = Math.min(sp.Moon % (360 / 27), 360 / 27 - sp.Moon % (360 / 27)) * 60;
  if (edge > 0.05 && Math.floor(sp.Moon / (360 / 27)) !== Math.floor(r.P.Moon / (360 / 27))) nakMiss++;
  worstAsc = Math.max(worstAsc, diff(asc, r.asc) * 60);
  if (Math.floor(asc / 30) !== Math.floor(r.asc / 30)) signMiss++;
}
ok(worst < 0.25, `planet positions within 0.25 arc-minute of the Python harness on ${ref.length} charts (worst ${worst.toFixed(2)}')`);
ok(worstAsc < 0.1, `ascendant within 0.1 arc-minute (worst ${worstAsc.toFixed(3)}')`);
ok(signMiss === 0 && nakMiss === 0, `no sign or Moon-nakshatra mismatches (${signMiss}, ${nakMiss})`);

// 2. Worked example: a made-up birth, 5 March 1988, 07:25 IST at 10°N 77°E (values checked against the Python harness, prophecy/backtest/chart.py).
const c = C.chart({ y: 1988, m: 3, d: 5, hh: 7, mi: 25, lat: 10, lon: 77, tz: 'Asia/Kolkata' });
const pa = c.panchanga;
ok(new Date(c.utcMs).toISOString() === '1988-03-05T01:55:00.000Z', 'local time to UTC (IST +5:30)');
ok(c.ascendant.signName === 'Pisces' && Math.abs(c.ascendant.deg - 4.88) < 0.05, 'ascendant Pisces 4°53′');
ok(pa.weekday === 6 && !pa.beforeSunrise, 'weekday Saturday (birth after sunrise)');
ok(pa.paksha === 'Krishna' && pa.tithi === 'Dvitiya', 'tithi Krishna Dvitiya');
ok(pa.nakshatra.name === 'Uttara Phalguni' && pa.yoga === 'Shula' && pa.karana === 'Taitila', 'nakshatra, yoga and karana');
ok(pa.lunarMonth === 'Phalguna' && pa.shaka === 1909 && pa.vikram === 2044 && pa.kollam === 1163, 'month Phalguna (amanta); Shaka 1909, Vikram 2044, Kollam 1163');
ok(c.dasha.firstLord === 'Sun' && c.dasha.method === 'time' && Math.abs(c.dasha.balanceYears - 1.57) < 0.01, 'Vimshottari starts in the Sun period with 1.57 years left (BPHS 46.16, by time)');
const arc = C.chart({ y: 1988, m: 3, d: 5, hh: 7, mi: 25, lat: 10, lon: 77, tz: 'Asia/Kolkata', dashaMethod: 'arc' });
ok(Math.abs(arc.dasha.balanceYears - 1.57) < 0.01 && Math.abs(arc.dasha.balanceYears - c.dasha.balanceYears) < 0.05, 'the modern arc method gives 1.57 years; the two differ by days, not months');

// 3. Historical time zones come from the browser's database.
ok(C.zoneOffsetMinutes(Date.UTC(1943, 5, 1), 'Asia/Kolkata') === 390, 'India war time 1943: +6:30');
ok(C.zoneOffsetMinutes(Date.UTC(1970, 5, 1), 'Europe/London') === 60, 'British Standard Time 1970: +1:00');

// 3b. Old Indian clocks follow N.C. Lahiri, Tables of Ascendants, "Changes in the timings in India" (p. v).
const offIN = (y, m, d, lon, region, clock) => C.birthOffsetMinutes({ y, m, d, lon, tz: 'Asia/Kolkata', region, clock });
ok(offIN(1930, 6, 1, 76.95, 'india') === 330 && offIN(1930, 6, 1, 88.36, 'bengal') === 353 + 20 / 60, '1930: I.S.T. in Kerala; Calcutta time (I.S.T. + 23 m) in Bengal');
ok(offIN(1942, 1, 10, 76.95, 'india') === 330 && offIN(1942, 1, 10, 88.36, 'bengal') === 390 && offIN(1942, 1, 10, 91.77, 'assam') === 390 && offIN(1941, 11, 15, 85.13, 'bihar') === 330, 'Oct 1941 - May 1942: Bengal time in Bengal and Assam only (Bihar from 1 Dec 1941)');
ok(offIN(1943, 6, 1, 76.95, 'india') === 390 && offIN(1946, 6, 1, 76.95, 'india') === 330 && offIN(1946, 6, 1, 88.36, 'bengal') === 390 && offIN(1947, 9, 1, 88.36, 'bengal') === 330, 'war time 1942-45 everywhere; Bengal time in Bengal until 31 Aug 1947');
ok(Math.abs(offIN(1890, 6, 1, 72.83, 'india') - 291.32) < 0.01 && offIN(1890, 6, 1, 72.83, 'india', 'madras') === 321 + 10 / 60, 'before 1906: local mean time of the town (Bombay 4 h 51 m), or Madras railway time if chosen');
ok(C.birthOffsetMinutes({ y: 1990, m: 1, d: 1, lon: -74, tz: 'America/New_York' }) === null, 'outside South Asia the time-zone database decides');
const kol = C.chart({ y: 1935, m: 3, d: 1, hh: 6, mi: 0, lat: 22.57, lon: 88.36, tz: 'Asia/Kolkata', region: 'bengal' });
ok(kol.clockFixed && Math.abs(kol.offsetMinutes - 353.333) < 0.01 && kol.utcMs === Date.UTC(1935, 2, 1, 6, 0) - (353 * 60 + 20) * 1000, 'a 1935 Calcutta birth is read in Calcutta time');
const sh = C.chart({ y: 1935, m: 3, d: 1, hh: 6, mi: 0, lat: 22.57, lon: 88.36, tz: 'Asia/Kolkata', region: 'bengal', shiftMs: 600000 });
ok(sh.utcMs - kol.utcMs === 600000, 'shiftMs moves the moment and keeps the clock (used by the lagna stability check)');
ok(Math.abs(C.zoneOffsetMinutes(Date.UTC(1850, 0, 1), 'Asia/Kolkata') - (353 + 28 / 60)) < 1e-9, 'old local-mean-time offsets keep their seconds (Calcutta 5 h 53 m 28 s in 1850)');

// 3e. Ghatikas after sunrise (Swamikannu Pillai ch. I sec. 22; Raman p. vii): 1 ghatika = 24 min, 1 pala = 24 s.
{ const base = C.chart({ y: 1915, m: 4, d: 1, hh: 6, mi: 0, lat: 13.08, lon: 80.27, tz: 'Asia/Kolkata' }), rise = base.panchanga.sunrise;
  const g = C.chart({ y: 1915, m: 4, d: 1, hh: 0, mi: 0, ghatikas: 15, palas: 30, lat: 13.08, lon: 80.27, tz: 'Asia/Kolkata' });
  ok(Math.abs(g.utcMs - rise - (15 * 24 + 30 * 0.4) * 60000) < 1000, 'Madras, 1 April 1915: 15 ghatikas 30 palas = 6 h 12 min after that morning\'s sunrise'); }

// 3f. Adhika months (Lahiri, Advance Ephemeris p. ix): two new moons in one solar month, the first is adhika.
{ const pm = (y, m, d) => C.chart({ y, m, d, hh: 12, mi: 0, lat: 28.6, lon: 77.2, tz: 'Asia/Kolkata' }).panchanga;
  const a = pm(2023, 7, 25), b = pm(2023, 8, 25), c = pm(2020, 9, 25), e = pm(2022, 7, 25);
  ok(a.adhika && a.lunarMonth === 'Shravana' && !b.adhika && b.lunarMonth === 'Shravana' && c.adhika && c.lunarMonth === 'Ashvina' && !e.adhika, 'Adhika Shravana 2023 and Adhika Ashvina 2020 are marked; the real months and ordinary years are not'); }

// 3d. Clock changes: flagged, and the clock before the change is used.
ok(C.clockChange(2021, 3, 14, 2, 30, 'America/New_York') === 'gap' && C.localToUtc(2021, 3, 14, 2, 30, 'America/New_York') === Date.UTC(2021, 2, 14, 7, 30), 'a skipped hour (New York, March 2021) is flagged and read on the old clock');
ok(C.clockChange(1990, 10, 28, 1, 30, 'Europe/London') === 'overlap' && C.localToUtc(1990, 10, 28, 1, 30, 'Europe/London') === Date.UTC(1990, 9, 28, 0, 30), 'a repeated hour (London, October 1990) is flagged and read as its first occurrence');
ok(C.clockChange(2021, 6, 1, 12, 0, 'America/New_York') === null && C.clockChange(1990, 6, 1, 12, 0, 'Asia/Kolkata') === null, 'ordinary times are not flagged');

// Bombay: Bombay time (4 h 51 m) for 1906 - Sept 1941 (Lahiri p. v, 'big cities' kept local time; owner's research),
// the official clock after that; places beyond about 30 km of the city follow the ordinary rules.
{ const R = C.indiaRegion('Maharashtra', 19.017, 72.857), P = C.indiaRegion('Maharashtra', 18.52, 73.86);
  const off = (y, m, d) => C.birthOffsetMinutes({ y, m, d, lon: 72.857, tz: 'Asia/Kolkata', region: R });
  ok(R === 'bombay' && P === 'india' && off(1930, 6, 1) === 291 && off(1941, 9, 30) === 291 && off(1941, 10, 1) === 330 && off(1943, 6, 1) === 390 && off(1950, 6, 1) === 330 && off(1900, 6, 1) === 72.857 * 4,
    'Mumbai: Bombay time 1906 - Sept 1941, then I.S.T. (war time 1942-45); local mean time before 1906; Pune is not Bombay'); }

// 3c. Against the printed references the owner supplied.
// Lahiri, Advance Ephemeris 1951-2050, p. 52: mean ayanamsa on Jan 0 (to 0.1').
[[1950, 23, 9.5], [1970, 23, 26.3], [1990, 23, 43.0], [2000, 23, 51.4], [2010, 23, 59.8], [2030, 24, 16.6], [2050, 24, 33.3]].forEach(([y, d, m]) => {
  const t = A.MakeTime(new Date(Date.UTC(y - 1, 11, 31))), got = C.lahiri(t.ut + 2451545) * 60;
  ok(Math.abs(got - (d * 60 + m)) <= 0.1, `ayanamsa Jan 0 ${y}: ${Math.floor(got / 60)}°${(got % 60).toFixed(2)}' v Lahiri ${d}°${m}'`);
});
// Lahiri, Tables of Ascendants, worked examples 1-3 (published to the minute; the book interpolates its tables).
[['Calcutta, 12 Jun 1947, 2:55 pm IST', Date.UTC(1947, 5, 12, 9, 25), 22 + 35 / 60, 88 + 22.5 / 60, 192 + 55 / 60],
 ['16°43′N 74°14′E, 13 Apr 1908, 4:00 am IST', Date.UTC(1908, 3, 12, 22, 30), 16 + 43 / 60, 74 + 14 / 60, 315 + 39 / 60],
 ['Cape Town, 1 Feb 1940, 10 pm (southern hemisphere)', Date.UTC(1940, 1, 1, 20, 0), -(33 + 56 / 60), 18 + 29 / 60, 156]].forEach(([n, ms, la, lo, want]) => {
  const got = C.ascendant(A.MakeTime(new Date(ms)), la, lo);
  ok(diff(got, want) * 60 < 2, `ascendant ${n}: ${(got % 30).toFixed(2)}° of sign ${Math.floor(got / 30) + 1} (Lahiri ${(want % 30).toFixed(2)}°; off ${(diff(got, want) * 60).toFixed(1)}')`);
});
// Lahiri, Advance Ephemeris p. xii: his annual Indian Ephemeris for 4 Oct 1968, 5:30 a.m. IST (0h UT).
{ const P = C.siderealPositions(A.MakeTime(new Date(Date.UTC(1968, 9, 4)))).lon;
  const ie = { Sun: 167 + 24 / 60, Moon: 317 + 56 / 60, Rahu: 345.9, Mercury: 187.8, Venus: 195.5, Mars: 134.2 }, tol = { Sun: 0.6, Moon: 0.6, Rahu: 3, Mercury: 3, Venus: 3, Mars: 3 };
  ok(Object.keys(ie).every(k => diff(P[k], ie[k]) * 60 <= tol[k]), "Lahiri's Indian Ephemeris, 4 Oct 1968: Sun and Moon within 0.6' (printed to the minute), Rahu, Mercury, Venus, Mars within 3' (printed to 0.1 deg)"); }
// Lahiri, Advance Ephemeris: the nirayana Sun on the 0th of each month (0h UT, to the minute) for 1991-94, when the
// nutation was about +16", and 2003 and 2005-06, when it was about -11". Apparent minus the TRUE ayanamsa fits both.
{ const T = { 1991: '8 15 18|9 16 52|10 15 9|11 16 3|0 15 26|1 15 20|2 14 0|3 13 34|4 13 22|5 12 36|6 13 19|7 13 31',
    1992: '8 15 3|9 16 36|10 15 54|11 16 47|0 16 9|1 16 3|2 14 42|3 14 17|4 14 5|5 13 19|6 14 4|7 14 16',
    1993: '8 15 48|9 17 22|10 15 39|11 16 32|0 15 54|1 15 48|2 14 28|3 14 2|4 13 50|5 13 4|6 13 48|7 14 1',
    1994: '8 15 32|9 17 6|10 15 23|11 16 16|0 15 39|1 15 33|2 14 13|3 13 48|4 13 35|5 12 49|6 13 33|7 13 45',
    2003: '8 15 14|9 16 47|10 15 5|11 15 58|0 15 21|1 15 15|2 13 55|3 13 30|4 13 17|5 12 31|6 13 14|7 13 26',
    2005: '8 15 43|9 17 17||11 16 27|0 15 50|1 15 43|2 14 23|3 13 58|4 13 46|5 13 0|6 13 44|7 13 56',
    2006: '8 15 28|9 17 1|10 15 19|11 16 12|0 15 35|1 15 29|2 14 9|3 13 43|4 13 31|5 12 45|6 13 28|7 13 40' };
  const g = { early: [], late: [] };
  for (const y in T) T[y].split('|').forEach((v, i) => { if (!v) return; const [sg, d, m] = v.split(' ').map(Number);
    const e = ((C.siderealPositions(A.MakeTime(new Date(Date.UTC(+y, i, 0)))).lon.Sun - (sg * 30 + d + m / 60) + 540) % 360 - 180) * 60; g[y < 2000 ? 'early' : 'late'].push(e); });
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length, e1 = mean(g.early), e2 = mean(g.late), w = Math.max(...g.early.concat(g.late).map(Math.abs));
  ok(Math.abs(e1) < 0.2 && Math.abs(e2) < 0.2 && Math.abs(e1 - e2) < 0.2 && w <= 1.0, `Lahiri's nirayana Sun, ${g.early.length + g.late.length} monthly values: mean offset ${e1.toFixed(2)}' (1991-94) and ${e2.toFixed(2)}' (2003-06), worst ${w.toFixed(2)}'`); }
// B.V. Raman, 110-Year Ephemeris: tropical longitudes at 12h GMT (rounded to the minute).
const tropOf = (b, t) => { const v = A.RotateVector(A.Rotation_EQJ_ECT(t), A.GeoVector(b, t, true)); return (A.SphereFromVector(v).lon + 360) % 360; };
[[1900, 1, 5, { Sun: '284 45', Mars: '287 20', Mercury: '264 59', Jupiter: '242 0', Venus: '311 58', Saturn: '268 14' }],
 [1925, 4, 15, { Sun: '25 0', Mars: '74 25', Mercury: '30 17', Jupiter: '291 33', Venus: '22 47', Saturn: '222 13' }],
 [1945, 1, 5, { Sun: '284 48', Mars: '269 46', Mercury: '263 17', Jupiter: '177 25', Venus: '329 39', Saturn: '96 43' }]].forEach(([y, m, d, want]) => {
  const t = A.MakeTime(new Date(Date.UTC(y, m - 1, d, 12))); let w = 0;
  for (const b in want) { const [dd, mm] = want[b].split(' ').map(Number); w = Math.max(w, diff(tropOf(b, t), dd + mm / 60) * 60); }
  ok(w < 1.5, `Raman ${y}-${m}-${d}: six planets within ${w.toFixed(1)}' of the printed tropical longitudes`);
});

// 4. Dignities follow BPHS 3.49-54.
ok(C.dignity('Sun', 10) === 'exalted' && C.dignity('Sun', 190) === 'debilitated' && C.dignity('Sun', 125) === 'moolatrikona', 'Sun exalted in Aries, debilitated in Libra, moolatrikona Leo 0-20');
ok(C.dignity('Moon', 32) === 'exalted' && C.dignity('Moon', 33.5) === 'moolatrikona' && C.dignity('Moon', 40) === 'moolatrikona' && C.dignity('Mercury', 164.9) === 'exalted' && C.dignity('Mercury', 165.5) === 'moolatrikona' && C.dignity('Mercury', 168) === 'moolatrikona' && C.dignity('Mercury', 175) === 'own sign', 'shared signs split by degree (BPHS 3.51-54): Moon in Taurus exalted in the first 3°, then moolatrikona; Mercury in Virgo exalted to 15°, moolatrikona 15°-20°, then own sign');

// A fast Moon can cross a whole nakshatra in one day: both changes are found (1 July 1992, India).
{ const b = Date.UTC(1992, 6, 1) - 330 * 6e4, ch = C.moonNakChanges(b, b + 86340000);
  ok(ch.length === 2 && ch[0].to === 'Punarvasu' && ch[1].to === 'Pushya', `Moon nakshatra changes on 1 July 1992: ${ch.map(c => c.from + '>' + c.to).join(', ')}`); }
console.log(fails ? fails + ' FAILED' : 'ALL PASSED');
process.exit(fails ? 1 : 0);
