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
ok(V.WINDOW['0'] === 2 && V.WINDOW['120'] === 120 && V.WINDOW.unknown === 720, 'the window follows the visitor\'s stated accuracy');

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
// 7. Each area of life in its own chart (step 5)
const AREAS = V.areas(A, { stable: same, level: 'candid' });
ok(AREAS.length === 9 && AREAS.map(a => a.key).join() === 'D10,D7,D4,D24,D12,D12,D3,D16,D20', 'nine areas, each in the varga BPHS and Rath give it: career D10, children D7, home D4, learning D24, father and mother D12, siblings D3, vehicles D16, spiritual life D20');
ok(AREAS.every(a => a.status === 'read' && ['strong', 'mixed', 'weak', 'asks for care'].includes(a.label) && a.j.plus.concat(a.j.minus).every(x => typeof x === 'string')), 'with an exact time every area is read, with its reasons');
let allPeople = true;
for (const inp of charts) for (const level of ['reserved', 'candid', 'explicit']) {
  const c = C.chart(inp), VV = V.all(c);
  V.areas(VV, { stable: V.stability([c, c, c]), level }).forEach(a => {
    if (a.people && !['strong', 'mixed', 'asks for care'].includes(a.label)) allPeople = false;
    if (!a.people && level === 'reserved' && a.label === 'weak') allPeople = false;
  });
}
ok(allPeople, 'children, parents and siblings are never read as "weak", only "asks for care"; at Reserved nothing is called weak');
const wideAreas = V.areas(A, { stable: wide, level: 'candid' });
ok(wideAreas.every(a => a.status === 'unstable' ? !a.j : true) && wideAreas.some(a => a.status === 'unstable'), 'a varga whose lagna could change within the window is not read');
ok(V.areas(A, { unknown: true }).every(a => a.status === 'no-time'), 'without a birth time no varga house is read');
const car = AREAS.find(a => a.id === 'career');
ok(car.dasamsa && car.dasamsa.fields.length <= 4 && [null, 'service', 'business'].includes(car.dasamsa.lean) && [null, 'own', 'service'].includes(car.dasamsa.boss), 'the career chart adds Rath\'s dasamsa rules (work fields, service or business, one\'s own boss)');
const jh = V.judgeHouse({ D4: { Lagna: 0, Sun: 0, Moon: 3, Mars: 0, Mercury: 5, Jupiter: 3, Venus: 7, Saturn: 6, Rahu: 9, Ketu: 3 } }, 'D4', 4);
ok(jh.sign === 3 && jh.lord === 'Moon' && jh.grade === 'strong' && jh.plus.some(x => /benefics in it/.test(x)) && jh.plus.some(x => /own lord/.test(x)) && jh.plus.some(x => /own sign/.test(x)), 'Phaladeepika XV: a 4th house holding its own lord and Jupiter is strong');
const jw = V.judgeHouse({ D4: { Lagna: 0, Mars: 5, Saturn: 0, Sun: 3, Moon: 3, Mercury: 4, Jupiter: 4, Venus: 4, Rahu: 9, Ketu: 3 } }, 'D4', 1);
ok(jw.grade === 'weak' && jw.minus.some(x => /enemy/.test(x)) && jw.minus.some(x => /6th from it/.test(x)) && jw.minus.some(x => /malefics in it/.test(x)), 'a house whose lord is in an enemy\'s sign 6th from it, with only a malefic in it, is weak');
const jm = V.judgeHouse({ D4: { Lagna: 0, Sun: 3, Moon: 7, Mars: 3, Mercury: 1, Jupiter: 1, Venus: 1, Saturn: 3, Rahu: 9, Ketu: 3 } }, 'D4', 4);
ok(jm.grade === 'mixed' && jm.plus.some(x => /5th from it/.test(x)), 'a debilitated lord in a trine from the house, with malefics in it, is mixed (XV.2 counts the trine for it)');
const hr = V.hora(A);
ok(hr.sun.length + hr.moon.length === 7, 'the hora: every planet in the Sun\'s or the Moon\'s half');
// BPHS ch. 6 (Santhanam) restated verse by verse, independently of varga.js (2026-12-09 audit)
{ const mod=(a,n)=>((a%n)+n)%n;
function bphs(lon,n){const s=Math.floor(lon/30),d=lon-30*s,odd=s%2===0,mov=s%3===0,fix=s%3===1,dual=s%3===2,part=k=>Math.floor(d/(30/k));
 switch(n){
 case 1:return s;
 case 2:return odd?(d<15?4:3):(d<15?3:4);                       // 6.5-6: Sun's hora Leo, Moon's Cancer
 case 3:return mod(s+[0,4,8][part(3)],12);                        // 6.7-8: 1st, 5th, 9th
 case 4:return mod(s+[0,3,6,9][part(4)],12);                      // 6.9: angles
 case 7:return mod((odd?s:s+6)+part(7),12);                       // 6.10-11
 case 9:return mod((mov?s:fix?s+8:s+4)+part(9),12);               // 6.12
 case 10:return mod((odd?s:s+8)+part(10),12);                     // 6.13-14
 case 12:return mod(s+part(12),12);                               // 6.15
 case 16:return mod((mov?0:fix?4:8)+part(16),12);                 // 6.16 Aries/Leo/Sagittarius
 case 20:return mod((mov?0:fix?8:4)+part(20),12);                 // 6.17-21 Aries/Sagittarius/Leo
 case 24:return mod((odd?4:3)+part(24),12);                       // 6.22-23 Leo/Cancer
 case 27:return mod([0,3,6,9][s%4]+part(27),12);                  // 6.24-26 from the movable sign of the element
 case 30:{const L=odd?[[5,0],[10,10],[18,8],[25,2],[30,6]]:[[5,1],[12,5],[20,11],[25,9],[30,7]];for(const [lim,sg] of L) if(d<lim) return sg;}
 case 40:return mod((odd?0:6)+part(40),12);                       // 6.29-30 Aries/Libra
 case 45:return mod((mov?0:fix?4:8)+part(45),12);                 // 6.31-32
 case 60:return mod(s+Math.floor(d*2)%12,12);                     // 6.33 and the translator's example
 }}
  const ns = [1, 2, 3, 4, 7, 9, 10, 12, 16, 20, 24, 27, 30, 40, 45, 60]; let miss = 0;
  for (let i = 0; i < 2000; i++) { const lon = (i * 0.1799 + 0.013) % 360; for (const n of ns) if (V.sign(lon, n) !== bphs(lon, n)) miss++; }
  ok(miss === 0, 'all 16 vargas agree with BPHS 6.5-41 restated verse by verse (2000 longitudes; D60 counted from the sign, per the translator\'s example)'); }
// BPHS 6.33-41, 6.52 and 7.1-8
{ const Cc = require('../js/calc.js'), Jm = require('../js/jaimini.js');
  // translator's worked example: Venus at 13 deg 25' Capricorn -> the D60 count lands in Pisces
  ok(Cc.SIGNS[V.sign(270 + 13 + 25 / 60, 60)] === 'Pisces', "shashtiamsa sign: Venus 13 deg 25' Capricorn counts 3 signs to Pisces (translator's example)");
  ok(V.shashtiamsa(0.2).name === 'Ghora' && !V.shashtiamsa(0.2).benefic && V.shashtiamsa(29.8).name === 'Chandrarekha' && V.shashtiamsa(29.8).benefic && V.shashtiamsa(30.2).name === 'Chandrarekha',
    'shashtiamsa names: odd signs run Ghora ... Chandrarekha, even signs in reverse; benefic/malefic as the translator marks them');
  ok(V.goodDivision('Sun', 0, null, false) && V.goodDivision('Sun', 4, null, false) && !V.goodDivision('Sun', 6, null, false) && !V.goodDivision('Sun', 0, null, true),
    'good division (6.52): exaltation or own sign; never for a combust planet');
  ok(V.goodDivision('Sun', 6, 0, false), 'good division (6.52): a sign owned by the lord of an angle from the Arudha Lagna (Libra is Venus\'s; Venus rules the 7th from an Aries AL)');
  const ch = Cc.chart({ y: 1988, m: 3, d: 5, hh: 7, mi: 25, lat: 10, lon: 77, tz: 'Asia/Kolkata' }), Vv = V.all(ch), r = V.bphs7(ch, Vv, { al: Jm.build(ch).al, lagnaKnown: true, level: 'candid' });
  ok(r.divisions.map(d => d.key).join() === 'D2,D27,D30,D40,D45,D60' && r.bhavas.length === 12 && r.shashtiamsa.length === 9, 'BPHS 7.1-8: hora, bhamsa, trimsamsa, khavedamsa, akshavedamsa and shashtiamsa read; 7.8 for all twelve houses');
  const rr = V.bphs7(ch, Vv, { al: null, lagnaKnown: false, level: 'reserved' });
  ok(!rr.divisions.some(d => d.key === 'D30' || d.key === 'D2') && !rr.bhavas.length, 'Reserved level: no trimsamsa (misfortunes); without a fixed Lagna: no hora house reading and no 7.8');
  r.bhavas.forEach(b => { const sh = V.shashtiamsa(ch.planets.find(p => p.name === b.lord).lon); if (b.diminish !== !sh.benefic) fails++; }); }
console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); process.exit(fails ? 1 : 0);
