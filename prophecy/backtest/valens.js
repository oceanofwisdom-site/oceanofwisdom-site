// Vettius Valens's distribution of time from the Lots (zodiacal releasing), for back-test v6 only (PROTOCOL_V6.md).
// Not used by the site. The paraphrased rules, with book and chapter, are in PROTOCOL_V6.md.
'use strict';
let A; try { A = require('astronomy-engine'); } catch (e) { A = require('../../assets/sky/astronomy.browser.min.js'); }
const C = require('../js/calc.js');
const mod = (a, n) => ((a % n) + n) % n;
const LORD = C.SIGN_LORD, DAY = 864e5;
// IV.6 and the table in IV.10: years of each sign, Aries to Pisces.
const YEARS = [15, 8, 20, 25, 19, 20, 8, 15, 12, 27, 30, 12];
const CIRCLE_MONTHS = YEARS.reduce((s, y) => s + y, 0); // 211 months = 17 years 7 months (IV.4)
const count = (from, to) => mod(to - from, 12) + 1;
const ANGLES = [1, 4, 7, 10], ASPECT = [1, 3, 4, 5, 7, 9, 10, 11];

function natal(utcMs, lat, lon, zodiac) {
  const t = A.MakeTime(new Date(utcMs));
  const shift = zodiac === 'tropical' ? C.trueAyanamsa(t.ut + 2451545.0) : 0;
  const S = C.positionsAt(utcMs), P = {};
  for (const k of Object.keys(S)) P[k] = mod(S[k] + shift, 360);
  const asc = mod(C.ascendant(t, lat, lon) + shift, 360);
  const day = mod(P.Sun - asc, 360) >= 180; // declared: Sun above the horizon
  const fortune = mod(day ? asc + P.Moon - P.Sun : asc + P.Sun - P.Moon, 360); // II.3 by day; night reversal declared
  const daimon = mod(day ? asc + P.Sun - P.Moon : asc + P.Moon - P.Sun, 360);   // declared convention
  const sign = p => Math.floor(P[p] / 30);
  return { utcMs, P, asc, day, sign, fortune: Math.floor(fortune / 30), daimon: Math.floor(daimon / 30) };
}

// First- and second-level signs `years` distribution years (360 days each, IV.9) after birth.
function release(lotSign, years) {
  let s1 = lotSign, e = years;
  while (e >= YEARS[s1]) { e -= YEARS[s1]; s1 = (s1 + 1) % 12; }
  let m = e * 12, s2 = s1, start = s1; // months into the first-level period
  if (m >= CIRCLE_MONTHS) { m -= CIRCLE_MONTHS; start = (s1 + 6) % 12; s2 = start; } // loosing of the bond (IV.4)
  while (m >= YEARS[s2]) { m -= YEARS[s2]; s2 = (s2 + 1) % 12; }
  return { l1: s1, l2: s2 };
}

// Natal planets in, or aspecting, sign s (whole-sign aspects).
const touches = (n, planets, s) => planets.some(p => ASPECT.includes(count(n.sign(p), s)));
const angleFromFortune = (n, s) => ANGLES.includes(count(n.fortune, s));
const LIGHTS_BENEFICS = ['Jupiter', 'Venus', 'Sun', 'Moon'], BENEFICS = ['Jupiter', 'Venus'];

const RULES = {
  career: { // released from Daimon
    K1: (n, r) => angleFromFortune(n, r.l2),
    K2: (n, r) => [1, 10].includes(count(n.fortune, r.l2)),
    K3: (n, r) => angleFromFortune(n, r.l2) && touches(n, LIGHTS_BENEFICS, r.l2),
    K4: (n, r) => angleFromFortune(n, r.l1),
    K5: (n, r) => LIGHTS_BENEFICS.includes(LORD[r.l2]),
  },
  marriage: { // released from Fortune (our reading, see the protocol)
    M1: (n, r) => angleFromFortune(n, r.l2),
    M2: (n, r) => angleFromFortune(n, r.l2) && touches(n, BENEFICS, r.l2),
  },
};
const LOT = { career: 'daimon', marriage: 'fortune' };
const years = (n, ms) => (ms - n.utcMs) / (360 * DAY);

module.exports = { YEARS, CIRCLE_MONTHS, natal, release, RULES, LOT, years, count };
