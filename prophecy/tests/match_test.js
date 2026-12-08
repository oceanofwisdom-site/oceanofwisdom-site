// Match report tests. Run: node prophecy/tests/match_test.js
const C = require('../js/calc.js'), Mt = require('../js/match.js'), KP = require('../js/kp.js'), R = require('../data/reading.json'), M = R.match;
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const NAK = C.NAKS;
function moonOnly(nak, sign, gender) { return { gender, moon: { sign, nakshatra: { index: nak, name: NAK[nak] } } }; }
// 1. Same star, same sign (Ashwini, Aries): nadi 0, the rest as MC gives
let ak = Mt.ashtakoota(moonOnly(0, 0, 'male'), moonOnly(0, 0, 'female'), M);
const pts = Object.fromEntries(ak.rows.map(r => [r.id, r.pts]));
ok(pts.nadi === 0 && pts.gana === 6 && pts.tara === 3 && pts.yoni === 4 && pts.maitri === 5 && pts.bhakoot === 7 && pts.varna === 1, 'same star and sign: nadi 0 (same nadi), gana 6, tara 3, yoni 4, maitri 5, bhakoot 7, varna 1');
ok(ak.grave.includes('nadi'), 'the same nadi is flagged as the grave fault (MC VI.34)');
// 2. Ashwini and Bharani (both Aries): different nadis
ak = Mt.ashtakoota(moonOnly(0, 0, 'male'), moonOnly(1, 0, 'female'), M);
ok(ak.rows.find(r => r.id === 'nadi').pts === 8, 'Ashwini and Bharani: adi and madhya nadis, 8 points');
// 3. Bhakoot 6/8 (Aries and Virgo, Narada's worst pair) with the lords Mars and Mercury not friends: 0
ak = Mt.ashtakoota(moonOnly(0, 0, 'male'), moonOnly(12, 5, 'female'), M);
const bk = ak.rows.find(r => r.id === 'bhakoot');
ok(bk.pts === 0 && /gravest mismatch/.test(bk.note), 'Aries and Virgo Moons (6/8): bhakoot 0, named as the texts\' gravest mismatch');
// 4. Same sign, different stars: no nadi or gana fault (MC VI.36)
ak = Mt.ashtakoota(moonOnly(0, 0, 'male'), moonOnly(2, 0, 'female'), M);
ok(ak.rows.find(r => r.id === 'nadi').pts === 8, 'same Moon sign, different stars (Ashwini, Krittika): the nadi fault is removed (MC VI.36)');
// 5. Yoni: pairs MC does not class are not judged, and the total is out of the judged maximum
ak = Mt.ashtakoota(moonOnly(0, 0, 'male'), moonOnly(3, 1, 'female'), M);
const yo = ak.rows.find(r => r.id === 'yoni');
ok(yo.pts === null && ak.max === 32, 'horse and serpent: yoni not judged (MC classes only same and great-enemy pairs); total out of 32');
// 6. Real charts
const a = { y: 1988, m: 3, d: 14, hh: 6, mi: 45, lat: 8.4855, lon: 76.9492, tz: 'Asia/Kolkata' }, b = { y: 1985, m: 11, d: 2, hh: 14, mi: 30, lat: 9.93, lon: 76.26, tz: 'Asia/Kolkata' };
const ca = C.chart(a), cb = C.chart(b), A = Mt.person(ca, 'Asha', 'female', true), B = Mt.person(cb, 'Arun', 'male', true);
for (const lv of ['reserved', 'candid', 'explicit']) {
  const m = Mt.marriage(A, B, M, lv), s = JSON.stringify(m);
  ok(!/\b(death|die|dies|widow|longevity|caste|brahmin|kshatriya|vaishya|shudra)\b/i.test(s), lv + ': no death, widowhood or caste words');
  if (lv === 'reserved') ok(m.risks.every(r => r.length === 0), 'Reserved: no risk factors shown');
}
const bz = Mt.business(A, B, KP.build(ca, a, R), KP.build(cb, b, R));
ok(bz.each.length === 2 && /Moon-sign lords/.test(bz.lords), 'business: KP partnership reading for each, and the Moon-sign lords\' friendship');
ok(!/\b(affair|fidelity|unfaithful|character)\b/i.test(JSON.stringify(bz)), 'business match: no affair or character items');
const both = Mt.ashtakoota(Object.assign(moonOnly(5, 1), { gender: 'other' }), Object.assign(moonOnly(20, 9), { gender: 'other' }), M);
ok(both.rows.every(r => r.pts === null || r.pts <= r.max), 'a pair that is not one man and one woman: one-way factors scored both ways and averaged');
console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); process.exit(fails ? 1 : 0);
