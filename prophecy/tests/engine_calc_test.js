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
  if (Math.floor(sp.Moon / (360 / 27)) !== Math.floor(r.P.Moon / (360 / 27))) nakMiss++;
  worstAsc = Math.max(worstAsc, diff(asc, r.asc) * 60);
  if (Math.floor(asc / 30) !== Math.floor(r.asc / 30)) signMiss++;
}
ok(worst < 1.0, `planet positions within 1 arc-minute of the Python harness on ${ref.length} charts (worst ${worst.toFixed(2)}')`);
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

// 4. Dignities follow BPHS 3.49-54.
ok(C.dignity('Sun', 10) === 'exalted' && C.dignity('Sun', 190) === 'debilitated' && C.dignity('Sun', 125) === 'moolatrikona', 'Sun exalted in Aries, debilitated in Libra, moolatrikona Leo 0-20');
ok(C.dignity('Moon', 32) === 'exalted' && C.dignity('Moon', 40) === 'moolatrikona' && C.dignity('Mercury', 165) === 'exalted' && C.dignity('Mercury', 168) === 'moolatrikona' && C.dignity('Mercury', 175) === 'own sign', 'shared signs split by degree: Moon in Taurus (exalted to 4, then moolatrikona); Mercury in Virgo (exalted to 16, moolatrikona 16-20, then own sign)');

console.log(fails ? fails + ' FAILED' : 'ALL PASSED');
process.exit(fails ? 1 : 0);
