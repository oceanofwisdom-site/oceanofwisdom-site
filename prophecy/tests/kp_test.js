// KP layer tests: cusps against the Python harness, sub-lord boundaries, the ayanamsa table, safety.
// Run: node prophecy/tests/kp_test.js
const C = require('../js/calc.js'), KP = require('../js/kp.js'), R = require('../data/reading.json');
const ref = require('./kp_reference.json'), core = require('../rules/kp/core.json');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const d360 = (a, b) => Math.abs(((a - b + 540) % 360) - 180);

// 1. Placidus cusps with the KP ayanamsa, against the back-test harness (pyephem)
let worst = 0;
ref.forEach(r => {
  const ms = Date.UTC(r.utc[0], r.utc[1] - 1, r.utc[2], r.utc[3], r.utc[4]);
  const pl = KP.placidus(ms, r.lat, r.lon), ay = KP.ayanamsa(pl.jd, R.kp.ayanamsa);
  pl.tropical.forEach((c, i) => { worst = Math.max(worst, d360(((c - ay) % 360 + 360) % 360, r.cusps[i]) * 60); });
});
ok(worst < 1.5, `Placidus cusps agree with the harness on ${ref.length} charts (worst ${worst.toFixed(2)}′, latitudes −34° to 60°)`);

// 2. The ayanamsa formula against every clean entry of Krishnamurti's table
const tab = core.setup.ayanamsa.table_from_book, flagged = ['1955', '1973']; let tw = 0;
Object.keys(tab).filter(y => !flagged.includes(y)).forEach(y => {
  const m = tab[y].match(/(\d+)°(\d+)/), val = +m[1] * 60 + +m[2];
  const jd = 2451545.0 + (+y + 0.5 - 2000) * 365.25, f = KP.ayanamsa(jd, R.kp.ayanamsa) * 60;
  tw = Math.max(tw, Math.abs(f - val));
});
ok(tw <= 1.25, `KP ayanamsa within ${tw.toFixed(2)}′ of every clean entry of the book's table`);

// 3. Star and sub-lords
const L = (x) => KP.lords(x);
ok(L(0).star === 'Ketu' && L(0).sub === 'Ketu', '0° Aries: Ashwini, star Ketu, sub Ketu');
ok(L(0.7777).sub === 'Ketu' && L(0.7779).sub === 'Venus', 'the Ketu sub ends at 0°46′40″ (13°20′ × 7/120), then Venus');
ok(L(13.3333 - 0.01).sub === 'Mercury' && L(13.34).star === 'Venus' && L(13.34).sub === 'Venus', 'each star\'s last sub is the lord before its own; Bharani starts with the Venus sub');
let subs = 0; for (let k = 0; k < 27; k++) { let prev = null; for (let x = k * 360 / 27 + 1e-7; x < (k + 1) * 360 / 27 - 1e-7; x += 0.01) { const s = L(x).sub; if (s !== prev) { subs++; prev = s; } } }
ok(subs === 243, '243 subs in the zodiac (27 × 9)');

// 4. The test chart (a made-up birth with a Pisces Lagna)
const input = { y: 1988, m: 3, d: 5, hh: 7, mi: 25, lat: 10, lon: 77, tz: 'Asia/Kolkata' };
const ch = C.chart(input), kp = KP.build(ch, input, R);
ok(C.SIGNS[kp.cusps[0].sign] === 'Pisces' && d360(kp.cusps[0].lon, ref[0].cusps[0]) * 60 < 1.5, 'KP Lagna in Pisces, as in the harness');
ok(Object.values(kp.sig).every(s => s.length >= 1), 'every planet signifies at least one house');
const pr = KP.promises(kp, R, 'candid');
ok(pr.length === 3 && pr.every(p => p.signifies.length && ['good', 'mixed', 'bad', 'neutral'].includes(p.verdict)), 'marriage, career and family promises judged from the 7th, 10th and 5th cusp sub-lords');
const rsv = KP.promises(kp, R, 'reserved');
ok(rsv.every(p => !/denial/.test(p.text)), 'Reserved: no "denial" wording');
const cr = KP.cuspReadings(kp, R, 'reserved');
ok(cr.asc.every(r => !r.health) && cr.second.every(r => !r.health), 'Reserved: no health readings from the cusp sub-lords');
ok(!/opposite sex|fidelity|careless|not always faithful|unreliable|vindictive|delicate health/i.test(JSON.stringify(R.kp)), 'no fidelity remarks, verdicts on character or partner-health remarks in the KP texts');
ok(!/\b(death|die|longevity|maraka|badhaka)\b/i.test(JSON.stringify(R.kp.asc.concat(R.kp.second))), 'no death, maraka or badhaka readings');
const rp = KP.rulingPlanets(Date.UTC(2026, 11, 8, 6, 0), 10, 77, 'Asia/Kolkata', R);
ok(rp.length === 5 && rp.every(x => C.GRAHAS.includes(x.planet)), 'five ruling planets at the moment of judgement');
const pv = KP.periodView(kp, R, 'Jupiter', 'Saturn', 'candid');
ok(Array.isArray(pv.on) && KP.vote(pv) === null, 'a period gives KP\'s areas, and no vote of the engine\'s making (HOW, 2026-12-12)');
// High latitude: cusp rules are skipped
const hi = KP.build(C.chart({ y: 1990, m: 6, d: 1, hh: 12, mi: 0, lat: 69.65, lon: 18.96, tz: 'Europe/Oslo' }), { lat: 69.65, lon: 18.96 }, R);
ok(hi.highLatitude && KP.promises(hi, R, 'candid').length === 0, 'above 66° latitude the cusp sub-lord rules are skipped');

// KP Reader II: a node is the agent of the planet conjoined with it; if none, of the planet aspecting it; else its sign lord.
{ const kp = KP.build(C.chart({ y: 1988, m: 3, d: 5, hh: 7, mi: 25, lat: 10, lon: 77, tz: 'Asia/Kolkata' }), { lat: 10, lon: 77 }, R);
  const SEVEN = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
  const check = n => { const ns = kp.planets[n].sign, conj = SEVEN.filter(p => kp.planets[p].sign === ns);
    const asp = SEVEN.filter(p => { const h = ((ns - kp.planets[p].sign + 12) % 12) + 1; return h === 7 || ({ Mars: [4, 8], Jupiter: [5, 9], Saturn: [3, 10] }[p] || []).includes(h); });
    const want = conj.length ? conj : asp.length ? asp : [C.SIGN_LORD[ns]];
    return JSON.stringify(kp.agents[n]) === JSON.stringify(want) && want.every(a => [kp.planets[a].bhava].concat(kp.owns[a]).every(h => kp.sig[n].includes(h))); };
  ok(check('Rahu') && check('Ketu'), 'Rahu and Ketu signify the houses of the planets they act for (conjoined, else aspecting, else sign lord: KP Reader II)'); }

console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); process.exit(fails ? 1 : 0);
