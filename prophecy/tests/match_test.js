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
// 5b. Dina, KP Reader IV's 27th-star rule: the 27th agrees only with both Moons in one sign (Phase 3)
{ const dn = (bn, bs, gn, gs) => Mt.poruthams(moonOnly(gn, gs, 'male'), moonOnly(bn, bs, 'female'), M).items.find(x => /^Dina/.test(x.name));
  // bride Bharani (1, Aries); the 27th from her is Ashwini (0, Aries): same sign, agrees
  ok(dn(1, 0, 0, 0).ok, 'Dina: the 27th star in the same Moon sign agrees (KP IV)');
  // bride Magha (9, Leo); the 27th from her is Ashlesha (8, Cancer): the groom's sign is the 12th, so it does not agree
  ok(!dn(9, 4, 8, 3).ok && /only with both Moons in one sign/.test(dn(9, 4, 8, 3).text), "Dina: the 27th star with the groom's Moon 12th from the bride's does not agree (KP IV, the book's own Magha-Ashlesha example)"); }
// 5b2. Owner's decision 2026-12-12: the 2nd is good; the 22nd from either partner is avoided (vadha-vainasika)
{ const dn = (bn, bs, gn, gs) => Mt.poruthams(moonOnly(gn, gs, 'male'), moonOnly(bn, bs, 'female'), M).items.find(x => /^Dina/.test(x.name));
  ok(dn(0, 0, 1, 0).ok && /2nd star from the bride's: good/.test(dn(0, 0, 1, 0).text), 'Dina: the 2nd star (sampat) is shown as good');
  // bride Ashwini (0, Aries), groom Shravana (21, Capricorn): the groom is the 22nd from her
  const d = dn(0, 0, 21, 9);
  ok(!d.ok && /22nd star from the bride's: bad/.test(d.text) && /vadha-vainasika/.test(d.text), 'Dina: the groom 22nd from the bride is avoided (vadha-vainasika)');
  // the reverse: bride Ashwini, groom Ardra (6), the 7th from her; she is then the 22nd from him
  const e = dn(0, 0, 6, 2);
  ok(!e.ok && /22nd from the groom/.test(e.text), 'Dina: the bride 22nd from the groom (the groom 7th from her) is named as vadha-vainasika');
  // the same couple's Tara row (MC VI.24, counted both ways) also marks the 22nd pair down: the two rows now agree
  const t = Mt.ashtakoota(moonOnly(21, 9, 'male'), moonOnly(0, 0, 'female'), M).rows.find(r => r.id === 'tara');
  ok(t.pts < 3, 'the Tara row marks the same 22nd pair down, so Dina and Tara agree'); }
// 5b3. South Indian Rasi porutham, Raman's version (owner's choice 2026-12-12): directional, with his exception
{ const rs = (bs, gs) => Mt.poruthams(moonOnly(Math.min(26, Math.floor(gs * 2.25) + 1), gs, 'male'), moonOnly(Math.floor(bs * 2.25), bs, 'female'), M).items.find(x => /^Rasi/.test(x.name));
  ok(rs(0, 1) && !rs(0, 1).ok && /2nd from the bride's: very unfavourable/.test(rs(0, 1).text), "Rasi: the groom's Moon 2nd from the bride's (Aries to Taurus) disagrees (Raman)");
  ok(rs(1, 0).ok && /12th from the bride's/.test(rs(1, 0).text) && /Bhakoot above does not count direction/.test(rs(1, 0).text), "Rasi: the converse (groom 12th from the bride) agrees, and the report notes the Bhakoot differs");
  ok(rs(0, 4).ok && /cancelled, because the sign lords Mars and Sun are friends/.test(rs(0, 4).text), 'Rasi: the 5th (Aries to Leo) is cancelled, the lords Mars and Sun being friends (Raman\'s exception)');
  ok(!rs(1, 4).ok, "Rasi: the 4th (Taurus to Leo), lords Venus and Sun not friends, disagrees (great poverty)");
  ok(rs(0, 6).ok && /mutually 7th/.test(rs(0, 6).text), 'Rasi: mutually 7th agrees'); }
// 5c. Kuja dosha: KP Reader IV's house-by-sign exceptions and Raman's Aquarius (Phase 3)
{ const mk = (marsSign, lag, moon, venus, extra) => { const p = { Mars: { sign: marsSign, dignity: 'neutral' }, Moon: { sign: moon }, Venus: { sign: venus }, Jupiter: { sign: (marsSign + 1) % 12 }, Mercury: { sign: (marsSign + 1) % 12 }, Saturn: { sign: (marsSign + 1) % 12 }, Rahu: { sign: (marsSign + 3) % 12 }, Ketu: { sign: (marsSign + 9) % 12 } }; return Object.assign({ p, lagna: lag, lagnaKnown: true }, extra || {}); };
  // Mars in Gemini (2) as the 2nd from Taurus (1); the Moon and Venus also in Taurus
  let k = Mt.kuja(mk(2, 1, 1, 1));
  ok(k.present && k.cancelled && /excepted/.test(k.text), 'Kuja: Mars in Gemini as the 2nd is excepted (KP IV: no dosha in the 2nd in Gemini)');
  // Mars in Gemini as the 1st from Gemini: the 1st has no exception list
  k = Mt.kuja(mk(2, 2, 0, 0)); // the Moon and Venus in Aries, so Mars is only in the 1st from the Lagna
  ok(k.present && !k.cancelled, 'Kuja: Mars in Gemini in the 1st is not excepted (the 1st has no sign list)');
  k = Mt.kuja(mk(10, 9, 9, 9));
  ok(k.cancelled && /Aquarius \(Raman\)/.test(k.text), 'Kuja: Mars in Aquarius gives no dosha (Raman)'); }
// 6. Real charts
const a = { y: 1988, m: 3, d: 5, hh: 7, mi: 25, lat: 10, lon: 77, tz: 'Asia/Kolkata' }, b = { y: 1987, m: 7, d: 9, hh: 14, mi: 30, lat: 11, lon: 76, tz: 'Asia/Kolkata' };
const ca = C.chart(a), cb = C.chart(b), A = Mt.person(ca, 'Person A', 'female', true), B = Mt.person(cb, 'Person B', 'male', true);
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
