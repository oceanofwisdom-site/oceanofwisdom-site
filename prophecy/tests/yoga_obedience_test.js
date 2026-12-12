// The yoga obedience test (2026-12-12): the five yogas the obedience audit added are checked against a separate,
// independent reading of each verse's condition, written here from the library's own condition text and not from the
// engine's code. For each birth the test asks both ways: when the condition holds, does the reading show the yoga; and
// when the reading shows it, does the condition hold? It uses its own sign lords and its own aspects (BPHS 26.2-5),
// and reads only the node-aspect switch from the engine's settings.
// Run: node prophecy/tests/yoga_obedience_test.js [number of births, default 4000]
const P = require('path').join(__dirname, '..') + '/';
const C = require(P + 'js/calc.js'), Rd = require(P + 'js/reading.js'), R = require(P + 'data/reading.json'), CFG = require(P + 'js/config.js');
const N = +process.argv[2] || 4000, now = Date.UTC(2026, 11, 12);
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };

// Sign lords, Aries to Pisces (BPHS 4), written out here so the test does not borrow the engine's table.
const LORD = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
const m12 = x => ((x % 12) + 12) % 12;
// Full aspects (BPHS 26.2-5): all the 7th; Mars also the 4th and 8th, Jupiter the 5th and 9th, Saturn the 3rd and 10th.
// The nodes follow the owner's switch: the 7th only, or the 5th, 7th, 9th and 12th.
const NODE = CFG.get('node_aspects') === '5_7_9_12' ? [5, 7, 9, 12] : [7];
const SPECIAL = { Mars: [4, 7, 8], Jupiter: [5, 7, 9], Saturn: [3, 7, 10], Rahu: NODE, Ketu: NODE };
const BEN = ['Jupiter', 'Venus', 'Mercury'], MAL = ['Sun', 'Mars', 'Saturn', 'Rahu', 'Ketu'];
// BPHS 41.9-15: the planets named for each Lagna lord.
const NAMED = { Sun: ['Mars', 'Jupiter'], Moon: ['Mercury', 'Jupiter'], Mars: ['Mercury', 'Venus', 'Saturn'], Mercury: ['Saturn', 'Jupiter'], Jupiter: ['Mercury', 'Mars'], Venus: ['Saturn', 'Mercury'], Saturn: ['Mars', 'Jupiter'] };

function expected(ch) {
  const S = {}; ch.planets.forEach(q => S[q.name] = q.sign); const lag = ch.ascendant.sign;
  const house = n => m12(S[n] - lag) + 1, lord = h => LORD[m12(lag + h - 1)];
  const aspects = (a, b) => (SPECIAL[a] || [7]).includes(m12(S[b] - S[a]) + 1);
  const joined = (a, b) => S[a] === S[b];
  const want = {};
  // BPHS 39.33-37, the clauses this yoga carries (the first clause belongs to the main raja yoga):
  // the 5th and 9th lords joined or in mutual aspect; or the 4th and 10th lords exchanged, each joined or aspected by
  // both the 5th and the 9th lords.
  const l4 = lord(4), l5 = lord(5), l9 = lord(9), l10 = lord(10);
  const a = l5 !== l9 && (joined(l5, l9) || (aspects(l5, l9) && aspects(l9, l5)));
  const b = l4 !== l10 && LORD[S[l4]] === l10 && LORD[S[l10]] === l4 && [l5, l9].every(x => [l4, l10].every(y => joined(x, y) || aspects(x, y)));
  want.raja_9_10 = a || b;
  // BPHS 39.21: Jupiter, Venus and Mercury all in angles.
  want.benefics_in_angles = BEN.every(n => [1, 4, 7, 10].includes(house(n)));
  // BPHS 39.48: stronger still when the Sun, Mars and Saturn are all in the 3rd, 6th or 11th.
  want.stronger_48 = want.benefics_in_angles && ['Sun', 'Mars', 'Saturn'].every(n => [3, 6, 11].includes(house(n)));
  // BPHS 36.37: all three in the 7th and 8th from the Lagna, no malefic joining or aspecting any of them.
  want.lagnadhi = BEN.every(n => [7, 8].includes(house(n))) && !MAL.some(m => BEN.some(n => joined(m, n) || aspects(m, n)));
  // BPHS 41.9-15: the Lagna lord in the Lagna (so the Lagna is its own sign), joined or aspected by each planet named for it.
  const ll = lord(1);
  want.dhana_lagna = house(ll) === 1 && NAMED[ll].every(x => joined(x, ll) || aspects(x, ll));
  // BPHS 37.5: Jupiter, Venus and Mercury each in the 6th, 7th or 8th from the Moon.
  want.adhi = BEN.every(n => [6, 7, 8].includes(m12(S[n] - S.Moon) + 1));
  return want;
}

const IDS = ['raja_9_10', 'benefics_in_angles', 'lagnadhi', 'dhana_lagna', 'adhi'];
const held = {}, wrong = {}; IDS.forEach(k => { held[k] = 0; wrong[k] = []; }); let s48 = 0; const w48 = [];
const places = [[13, 77.5, 'Asia/Kolkata'], [28.6, 77.2, 'Asia/Kolkata'], [51.5, -0.1, 'Europe/London'], [40.7, -74, 'America/New_York'], [-33.9, 151.2, 'Australia/Sydney']];
for (let i = 0; i < N; i++) {
  const p = places[i % 5], input = { y: 1925 + (i * 37) % 90, m: 1 + (i * 7) % 12, d: 1 + (i * 13) % 28, hh: (i * 5 + (i >> 3)) % 24, mi: (i * 17) % 60, lat: p[0], lon: p[1], tz: p[2] };
  const ch = C.chart(input), rd = Rd.read(ch, R, { level: ['reserved', 'candid', 'explicit'][i % 3], now, lagnaStable: true });
  const shown = new Set((rd.yogas || []).map(y => y.id)), want = expected(ch);
  const ba = (rd.yogas || []).find(y => y.id === 'benefics_in_angles'), note = !!(ba && /BPHS 39\.48/.test(ba.why));
  if (want.stronger_48) s48++; if (ba && note !== want.stronger_48 && w48.length < 3) w48.push(input.y + '-' + input.m + '-' + input.d);
  IDS.forEach(k => { if (want[k]) held[k]++; if (want[k] !== shown.has(k) && wrong[k].length < 3) wrong[k].push(input.y + '-' + input.m + '-' + input.d + ' ' + input.hh + ':' + input.mi + (want[k] ? ' (holds, not shown)' : ' (shown, does not hold)')); });
}
IDS.forEach(k => {
  ok(R.yogas[k] && R.yogas[k].source, k + ': in the library with its source (' + (R.yogas[k] || {}).source + ')');
  ok(!wrong[k].length, k + ': shown exactly when its condition holds, over ' + N + ' births (held ' + held[k] + ' times)' + (wrong[k].length ? ': ' + wrong[k].join('; ') : ''));
  ok(held[k] > 0, k + ': the condition was reached at least once');
});
ok(s48 > 0, 'benefics_in_angles: the stronger form was reached at least once');
ok(!w48.length, 'benefics_in_angles: the stronger form (BPHS 39.48) is named exactly when the Sun, Mars and Saturn are all in the 3rd, 6th or 11th (held ' + s48 + ' times)' + (w48.length ? ': ' + w48.join('; ') : ''));
console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); process.exit(fails ? 1 : 0);
