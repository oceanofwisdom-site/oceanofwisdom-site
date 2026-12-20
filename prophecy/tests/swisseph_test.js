// The engine against an independent ephemeris: Swiss Ephemeris (Moshier), sidereal Lahiri, on 302 charts
// 1800-2049, including midnight births, leap days, polar and southern latitudes and the date line.
// Reference: prophecy/tests/swisseph_reference.json, built by scripts/build_swisseph_reference.py.
// Run: node prophecy/tests/swisseph_test.js
'use strict';
const path = require('path');
const A = require(path.join(__dirname, '../../assets/sky/astronomy.browser.min.js'));
const C = require(path.join(__dirname, '../js/calc.js'));
const K = require(path.join(__dirname, '../js/kp.js'));
const ref = require('./swisseph_reference.json').charts;
// This test checks the modern-astronomy reference that Aryabhata 2026 was fitted to, so it runs with positions_by 'modern';
// Aryabhata 2026 itself is checked against the same charts at the end, within its own fitted accuracy.
const CFG = require(path.join(__dirname, '../js/config.js')); CFG.set('positions_by', 'modern');
let fails = 0;
const ok = (cond, msg) => { console.log((cond ? 'PASS ' : 'FAIL ') + msg); if (!cond) fails++; };
const diff = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
const NAK = 360 / 27;
const worst = {}, at = {};
let signMiss = 0, nakMiss = 0, retroMiss = [], ascSignMiss = 0, cuspN = 0, cuspWorst = 0, ayWorst = 0;
const note = (k, v, who) => { if (!(k in worst) || v > worst[k]) { worst[k] = v; at[k] = who; } };
for (const r of ref) {
  const ms = Date.parse(r.utc + 'Z'), t = A.MakeTime(new Date(ms));
  const sp = C.siderealPositions(t);
  ayWorst = Math.max(ayWorst, diff(sp.ayanamsa, r.ayanamsa) * 60);
  const ch = C.chart({ y: 1970, m: 1, d: 1, hh: 0, mi: 0, offsetMinutes: 0, lat: r.lat, lon: r.lon, shiftMs: ms - Date.UTC(1970, 0, 1) });
  for (const n of Object.keys(r.P)) {
    const e = sp.lon[n], s = r.P[n], d = diff(e, s) * 60;
    note(n, d, r.name);
    // A sign or nakshatra disagreement only counts when the point is further from the edge than the two programs differ.
    if (Math.floor(e / 30) !== Math.floor(s / 30) && Math.min(s % 30, 30 - s % 30) * 60 > d) signMiss++;
    if (Math.floor(e / NAK) !== Math.floor(s / NAK) && Math.min(s % NAK, NAK - s % NAK) * 60 > d) nakMiss++;
    const p = ch.planets.find(x => x.name === n);
    if (!['Sun', 'Moon', 'Rahu'].includes(n) && Math.abs(r.speed[n]) > 1e-4 && p.retrograde !== (r.speed[n] < 0)) retroMiss.push(r.name + ' ' + n);
  }
  const asc = C.ascendant(t, r.lat, r.lon), da = diff(asc, r.asc) * 60;
  note('ascendant', da, r.name);
  if (Math.floor(asc / 30) !== Math.floor(r.asc / 30) && Math.min(r.asc % 30, 30 - r.asc % 30) * 60 > da) ascSignMiss++;
  if (r.placidus) {
    const pl = K.placidus(ms, r.lat, r.lon).tropical;
    r.placidus.forEach((c, i) => { cuspN++; cuspWorst = Math.max(cuspWorst, diff(pl[i], c) * 60); });
  }
}
const lim = { Sun: 0.2, Moon: 0.3, Mars: 0.3, Mercury: 0.3, Jupiter: 0.3, Venus: 0.4, Saturn: 0.3, Rahu: 0.05, ascendant: 0.35 };
for (const k of Object.keys(lim)) ok(worst[k] < lim[k], `${k} within ${lim[k]}' of Swiss Ephemeris on ${ref.length} charts (worst ${worst[k].toFixed(3)}', ${at[k]})`);
ok(ayWorst < 0.05, `Lahiri true ayanamsa within 0.05' (worst ${ayWorst.toFixed(3)}')`);
ok(cuspWorst < 0.35, `Placidus cusps within 0.35' on ${cuspN} cusps below the polar circles (worst ${cuspWorst.toFixed(3)}')`);
ok(signMiss === 0 && nakMiss === 0 && ascSignMiss === 0, `no sign, nakshatra or ascendant-sign disagreement (${signMiss}, ${nakMiss}, ${ascSignMiss})`);
ok(retroMiss.length === 0, `retrograde flags agree with Swiss Ephemeris's instantaneous speed (${retroMiss.length} disagree${retroMiss.length ? ': ' + retroMiss.slice(0, 5).join(', ') : ''})`);
// Aryabhata 2026, the engine's own calculation (owner's choice, 2026-12-19), on the same 302 charts.
CFG.set('positions_by', 'aryabhata2026');
const aw = {}, aat = {};
for (const r of ref) {
  const sp = C.siderealPositions(A.MakeTime(new Date(Date.parse(r.utc + 'Z'))));
  if (sp.by !== 'aryabhata2026') { ok(false, 'Aryabhata 2026 did not load'); break; }
  for (const n of Object.keys(r.P)) { const d = diff(sp.lon[n], r.P[n]) * 60; if (!(n in aw) || d > aw[n]) { aw[n] = d; aat[n] = r.name; } }
}
for (const k of Object.keys(aw)) ok(aw[k] < 5, `Aryabhata 2026: ${k} within 5' of Swiss Ephemeris on ${ref.length} charts (worst ${aw[k].toFixed(2)}', ${aat[k]})`);
console.log(fails ? `\n${fails} FAILED` : '\nAll passed');
process.exit(fails ? 1 : 0);
