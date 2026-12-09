// The sixteen divisional charts, their stability, Vimshopaka strength and the navamsa view of marriage.
// Run: node prophecy/tests/varga_test.js
const C = require('../js/calc.js'), V = require('../js/varga.js'), REF = require('./varga_reference.json').points;
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const S = n => C.SIGNS.indexOf(n);

// 1. Agreement with the independent Python implementation (prophecy/backtest/varga.py)
let bad = 0; for (const p of REF) for (const n in p.D) if (V.sign(p.lon, +n) !== p.D[n]) bad++;
ok(bad === 0 && REF.length > 2000, 'all 16 vargas agree with the independent implementation at ' + REF.length + ' longitudes, including both sides of every division boundary');
ok(V.LIST.length === 16 && V.LIST.map(v => v.n).join() === '1,2,3,4,7,9,10,12,16,20,24,27,30,40,45,60', 'the sixteen vargas of BPHS 6');

// 2. Worked examples from the BPHS 6 rules
const cases = [
  [30 * 1 + 0.5, 9, 'Capricorn', 'Navamsa: a fixed sign (Taurus) counts from its 9th'],
  [30 * 2 + 0.5, 9, 'Libra', 'Navamsa: a dual sign (Gemini) counts from its 5th'],
  [30 * 3 + 0.5, 9, 'Cancer', 'Navamsa: a movable sign (Cancer) counts from itself'],
  [10, 2, 'Leo', 'Hora: first half of an odd sign is the Sun\'s'], [40, 2, 'Cancer', 'Hora: first half of an even sign is the Moon\'s'],
  [15, 3, 'Leo', 'Drekkana: the middle third is the 5th sign'], [25, 3, 'Sagittarius', 'Drekkana: the last third is the 9th sign'],
  [30.5, 7, 'Scorpio', 'Saptamsa: an even sign counts from its 7th'], [30.5, 10, 'Capricorn', 'Dasamsa: an even sign counts from its 9th'],
  [3, 30, 'Aries', 'Trimsamsa: 0-5 degrees of an odd sign belong to Mars'], [33, 30, 'Taurus', 'Trimsamsa: 0-5 degrees of an even sign belong to Venus'],
  [0.4, 60, 'Aries', 'Shashtiamsa: the first half-degree is the sign itself'], [29.9, 60, 'Pisces', 'Shashtiamsa: the 60th part, counted on from the sign'],
  [30 * 4 + 0.5, 16, 'Leo', 'Shodasamsa: a fixed sign starts from Leo'], [30 * 1 + 0.5, 20, 'Sagittarius', 'Vimsamsa: a fixed sign starts from Sagittarius'],
  [30 * 1 + 0.5, 24, 'Cancer', 'Siddhamsa: an even sign starts from Cancer'], [30 * 1 + 0.5, 27, 'Cancer', 'Bhamsa: an earth sign starts from Cancer']
];
cases.forEach(([lon, n, want, why]) => ok(V.sign(lon, n) === S(want), why + ' (D' + n + ' of ' + lon + '° = ' + C.SIGNS[V.sign(lon, n)] + ')'));

// 3. A chart's vargas
const input = { y: 1988, m: 3, d: 5, hh: 7, mi: 25, lat: 10, lon: 77, tz: 'Asia/Kolkata' };
const ch = C.chart(input), A = V.all(ch);
ok(V.POINTS.every(p => V.LIST.every(v => A[v.key][p] >= 0 && A[v.key][p] < 12)), 'every point has a sign in every varga');
ok(V.POINTS.every(p => A.D1[p] === (p === 'Lagna' ? ch.ascendant.sign : ch.planets.find(x => x.name === p).sign)), 'D1 is the birth chart itself');
const asC = V.asChart(ch, A, 'D9');
ok(asC.ascendant.sign === A.D9.Lagna && asC.planets.every(p => p.house === ((p.sign - A.D9.Lagna + 12) % 12) + 1 && p.deg === null), 'a varga can be drawn as a chart, with houses counted from its own lagna');

// 4. Vimshopaka strength (BPHS 7.17-32)
['shad', 'sapta', 'dasa', 'shodasa'].forEach(k => ok(Math.abs(Object.values(V.WEIGHTS[k]).reduce((a, b) => a + b, 0) - 20) < 1e-9, k + '-varga weights add up to 20'));
const vm = V.vimshopaka(A, 'shodasa');
ok(Object.keys(vm).length === 7 && Object.values(vm).every(x => x.total >= 5 && x.total <= 20), 'Vimshopaka for the seven planets, between 5 and 20');
ok(Object.values(vm).every(x => ['wholly favourable', 'middling', 'some good results', 'weak'].includes(x.band)), 'each graded in the four BPHS 7.30-32 bands');
const own = ch.planets.filter(p => p.signLord === p.name && p.name !== 'Rahu' && p.name !== 'Ketu');
ok(own.every(p => vm[p.name].by.D1 === 20), 'a planet in its own sign scores the full 20 in that varga');
ok(V.compound({ Sun: 0, Jupiter: 1 }, 'Sun', 'Jupiter') === 2 && V.compound({ Sun: 0, Saturn: 6 }, 'Sun', 'Saturn') === -2, 'compound relationships: natural friend in the 2nd is a great friend; natural enemy in the 7th a great enemy');

// 5. Stability across the birth-time window
const shift = (mins) => { const d = new Date(Date.UTC(1988, 2, 5, 7, 25 + mins)); return C.chart(Object.assign({}, input, { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), hh: d.getUTCHours(), mi: d.getUTCMinutes() })); };
const same = V.stability([ch, ch, ch]);
ok(V.LIST.every(v => V.POINTS.every(p => same[v.key][p])), 'with an exact time, every varga is stable');
const wide = V.stability([shift(-120), ch, shift(120)]);
ok(!wide.D60.Lagna && !wide.D9.Lagna && wide.D1.Sun && wide.D9.Saturn, 'two hours either way: the lagna\'s D-9 and D-60 change, the slow planets do not');
ok(V.WINDOW['0'] === 3 && V.WINDOW['120'] === 120 && V.WINDOW.unknown === 720, 'the window follows the visitor\'s stated accuracy');

// 6. The navamsa view of marriage
const charts = [input, { y: 1995, m: 1, d: 26, hh: 11, mi: 5, lat: 19.07, lon: 72.88, tz: 'Asia/Kolkata' }, { y: 1969, m: 8, d: 2, hh: 17, mi: 30, lat: 28.61, lon: 77.21, tz: 'Asia/Kolkata' }];
const all = [];
for (const inp of charts) for (const level of ['reserved', 'candid', 'explicit']) {
  const c = C.chart(inp), VV = V.all(c), nm = V.navamsaMarriage(c, VV, { level });
  all.push({ level, nm });
}
const txt = JSON.stringify(all.map(x => x.nm));
ok(all.every(x => x.nm.facts.length >= 2 && x.nm.items.every(i => i.src && ['+', '-', '0'].includes(i.tone))), 'every chart gets the navamsa facts, and every reading names its source');
ok(!/\b(death|die|widow|affair|fidelity|faithful|unchaste|vice|quarrel|harsh|spouse will not live)\w*/i.test(txt), 'no fidelity, character or spouse\'s-life readings');
ok(all.filter(x => x.level !== 'explicit').every(x => !x.nm.items.some(i => /more than one marriage/.test(i.text))), '"more than one marriage" only at the Explicit level');
ok(all.some(x => x.nm.items.some(i => /Timing: the texts also look/.test(i.text))), 'the navamsa lords\' periods are named for timing (Phaladeepika X.14)');
const unk = V.navamsaMarriage(ch, A, { level: 'candid', lagnaKnown: false });
ok(!unk.L7 && !unk.items.some(i => /7th lord/.test(i.text)) && !unk.facts.some(f => /lagna/i.test(f)), 'without a birth time: nothing that needs the lagna');
const unsure = V.navamsaMarriage(ch, A, { level: 'candid', stable: wide });
ok(unsure.unsure.includes('the navamsa lagna') && !unsure.facts.some(f => /Navamsa lagna/.test(f)), 'where the birth-time window moves a navamsa, the engine says so instead of reading it');
ok(V.pushkara(30 * 0 + 6 * 10 / 3 + 0.1) && !V.pushkara(0.1), 'pushkara navamsa: the 7th navamsa of a fire sign is one, the 1st is not');
console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); process.exit(fails ? 1 : 0);
