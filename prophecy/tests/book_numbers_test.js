// The engine's fixed numbers against the numbers the texts themselves state.
// Run: node prophecy/tests/book_numbers_test.js
'use strict';
const C = require('../js/calc.js'), V = require('../js/varga.js'), R = require('../data/reading.json');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const sum = o => Object.values(o).reduce((a, b) => a + b, 0);

// Lahiri ayanamsa as defined by the Calendar Reform Committee (Government of India, 1955): 23°15'00" on 21 March 1956,
// 0h ET. The engine's true ayanamsa (mean plus nutation) on that date.
{ const jd = 2435553.5, t = (jd - 2451545) / 36525, r = Math.PI / 180;
  const om = (125.04452 - 1934.136261 * t) * r, l = (280.4665 + 36000.7698 * t) * r, lp = (218.3165 + 481267.8813 * t) * r;
  const nut = (-17.20 * Math.sin(om) - 1.32 * Math.sin(2 * l) - 0.23 * Math.sin(2 * lp) + 0.21 * Math.sin(2 * om)) / 3600;
  const got = (C.lahiri(jd) + nut) * 3600, want = (23 * 60 + 15) * 60;
  ok(Math.abs(got - want) < 2, `Lahiri true ayanamsa 21 Mar 1956: ${(got - want).toFixed(1)}" from 23°15'00"`); }

// BPHS 46: Vimshottari order from Krittika's lord and the years of each lord, 120 in all.
ok(C.DASHA_ORDER.join() === 'Ketu,Venus,Sun,Moon,Mars,Rahu,Jupiter,Saturn,Mercury', 'Vimshottari order (BPHS 46)');
ok(JSON.stringify(C.DASHA_YEARS) === JSON.stringify({ Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17 }) && sum(C.DASHA_YEARS) === 120, 'Vimshottari years, 120 in all (BPHS 46)');

// BPHS 3.49-50: deep exaltation degrees 10, 3, 28, 15, 5, 27, 20 in Aries, Taurus, Capricorn, Virgo, Cancer, Pisces, Libra.
ok(JSON.stringify(C.EXALT) === JSON.stringify({ Sun: [0, 10], Moon: [1, 3], Mars: [9, 28], Mercury: [5, 15], Jupiter: [3, 5], Venus: [11, 27], Saturn: [6, 20] }), 'exaltation signs and degrees (BPHS 3.49-50)');

// BPHS 7: each Vimshopaka scheme shares out 20 points; Shadvarga 6, 2, 4, 5, 2, 1.
ok(JSON.stringify(V.WEIGHTS.shad) === JSON.stringify({ D1: 6, D2: 2, D3: 4, D9: 5, D12: 2, D30: 1 }), 'Shadvarga weights 6, 2, 4, 5, 2, 1 (BPHS 7)');
for (const k of Object.keys(V.WEIGHTS)) ok(sum(V.WEIGHTS[k]) === 20, `Vimshopaka ${k} scheme totals 20 (BPHS 7)`);

// BPHS 66-72: counted from the tables, each planet's Ashtakavarga has a fixed number of points: Sun 48, Moon 49, Mars 39, Mercury 54,
// Jupiter 56, Venus 52, Saturn 39; 337 in all.
const want = { Sun: 48, Moon: 49, Mars: 39, Mercury: 54, Jupiter: 56, Venus: 52, Saturn: 39 };
const got = {}; for (const p of Object.keys(want)) got[p] = Object.values(R.ashtakavarga.places[p]).reduce((a, v) => a + v.length, 0);
ok(JSON.stringify(got) === JSON.stringify(want) && sum(got) === 337, 'Ashtakavarga points per planet, 337 in all (the BPHS 66-72 tables)');

console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); process.exit(fails ? 1 : 0);
