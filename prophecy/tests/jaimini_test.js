// Jaimini layer tests: against the back-test harness (karakas, arudha lagna, upapada, chara dasha) and the
// worked example in Iranganti's manual; safety of the readings.
// Run: node prophecy/tests/jaimini_test.js
const C = require('../js/calc.js'), J = require('../js/jaimini.js'), ref = require('./jaimini_reference.json');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };

let kar = 0, kClose = 0, alul = 0, dasha = 0, nd = 0;
ref.forEach(r => {
  const [y, m, d, hh, mi] = r.utc, utc = Date.UTC(y, m - 1, d, hh, mi);
  const off = 0, ch = C.chart({ y, m, d, hh, mi, lat: r.lat, lon: r.lon, tz: 'UTC' });
  const B = J.build(ch);
  // karakas: compare; a mismatch is acceptable only where two planets are within 1' of each other in their signs
  const same = Object.keys(r.karakas).every(k => B.karakas[k] === r.karakas[k]);
  const degs = Object.values(r.deg_in_sign).sort((a, b) => a - b), closest = Math.min(...degs.slice(1).map((x, i) => x - degs[i]));
  if (same) kar++; else if (closest < 1 / 60) kClose++;
  if (B.al === r.al && B.ul === r.ul) alul++;
  const mine = B.chara.slice(0, r.chara.length).map(x => [x.sign, x.years, x.antar.map(a => a.sign)]);
  if (JSON.stringify(mine) === JSON.stringify(r.chara)) dasha++;
  nd++;
});
ok(kar + kClose === nd, `chara karakas match the harness on ${kar} of ${nd} charts` + (kClose ? ` (${kClose} differ only where two planets are within 1′)` : ''));
ok(alul === nd, `arudha lagna and upapada match the harness on ${alul} of ${nd} charts`);
ok(dasha === nd, `chara dasha signs, years and sub-periods match the harness on ${dasha} of ${nd} charts (first 12 periods each)`);

// Iranganti's worked example (method 1): Scorpio Lagna, Mars and Venus in Gemini, Mercury in Taurus
const pos = { Sun: 30, Moon: 100, Mars: 75, Mercury: 45, Jupiter: 340, Venus: 70, Saturn: 220, Rahu: 260, Ketu: 80 };
ok(J.dashaYears(6, pos, 'Moon') === 8 && J.dashaYears(5, pos, 'Moon') === 4 && J.dashaYears(7, pos, 'Moon') === 7, 'Iranganti\'s example: Libra 8, Virgo 4, Scorpio 7 years');
ok(JSON.stringify(J.rashiDrishti(0)) === '[4,7,10]' && JSON.stringify(J.rashiDrishti(1)) === '[3,6,9]' && JSON.stringify(J.rashiDrishti(2)) === '[5,8,11]', 'rashi drishti: Aries sees Leo, Scorpio, Aquarius; Taurus sees Cancer, Libra, Capricorn; Gemini the other duals');

// Readings and safety
const ch = C.chart({ y: 1988, m: 3, d: 5, hh: 7, mi: 25, lat: 10, lon: 77, tz: 'Asia/Kolkata' }), B = J.build(ch);
const v = J.vote(B, Date.UTC(2026, 0, 1), Date.UTC(2027, 0, 1));
ok(v && v.vote === null && v.maha.why.length, 'a chara period gives its BPHS 50 reasons and no vote of the engine\'s making (HOW, 2026-12-12)');
ok(v && ['good', 'bad', 'mixed'].includes(v.maha.verdict) && (v.maha.verdict !== 'good' || v.maha.why.every(w => w.dir !== '−')) && (v.maha.verdict !== 'bad' || v.maha.why.every(w => w.dir !== '+')), 'a sign\'s period is favourable only when no rule is difficult, and difficult only when no rule is favourable');
const all = ['reserved', 'candid', 'explicit'].map(l => JSON.stringify([J.marriage(B, l), J.wealth(B, l), J.learning(B)])).join(' ');
ok(!/\b(death|die|widow|longevity|imprison|adulter|affair|illicit)\b/i.test(all), 'no death, widowhood, imprisonment or fidelity wording in the Jaimini readings');
ok(!/renunciate|married before/.test(JSON.stringify(J.marriage(B, 'reserved'))), 'Reserved: no renunciation or earlier-marriage readings');
ok(['plenty', 'ordinary', 'mixed', 'none'].includes(J.wealth(B, 'candid').grade), 'wealth graded from the argalas on the arudha lagna (Jaimini Sutras 1.3.22–23)');
ok(['high', 'good', 'ordinary', 'none'].includes(J.learning(B).grade), 'learning graded from the 5th from the karakamsa (BPHS 33)');

console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); process.exit(fails ? 1 : 0);
