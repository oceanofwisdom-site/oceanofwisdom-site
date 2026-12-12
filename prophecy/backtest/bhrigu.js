// Bhrigu Sutras age rules (Kapoor edition), for back-test v7 only (PROTOCOL_V7.md). Not used by the site.
// Facts only (planet, house, year of life), paraphrased; sutra numbers are in the protocol.
'use strict';
let A; try { A = require('astronomy-engine'); } catch (e) { A = require('../../assets/sky/astronomy.browser.min.js'); }
const C = require('../js/calc.js');
const mod = (a, n) => ((a % n) + n) % n;

function natal(utcMs, lat, lon) {
  const t = A.MakeTime(new Date(utcMs));
  const P = C.positionsAt(utcMs), asc = C.ascendant(t, lat, lon);
  const ascSign = Math.floor(mod(asc, 360) / 30);
  const sign = p => Math.floor(mod(P[p], 360) / 30);
  const house = p => mod(sign(p) - ascSign, 12) + 1;
  return { sign, house };
}

const CANCER = 3, SAG = 8, PISCES = 11;
// [planet, house, Nth year, extra condition]
const RULES = {
  marriage: {
    M1: ['Moon', 7, 32], M2: ['Mars', 6, 27], M3: ['Venus', 2, 32],
  },
  career: {
    K1: ['Sun', 4, 32], K2: ['Moon', 2, 18], K3: ['Mars', 10, 18], K4: ['Mercury', 6, 30], K5: ['Mercury', 8, 25],
    K6: ['Jupiter', 1, 16, n => [CANCER, SAG, PISCES].includes(n.sign('Jupiter'))],
    K7: ['Jupiter', 5, 18],
    K8: ['Jupiter', 7, 34, n => [CANCER, SAG, PISCES].includes(n.sign('Jupiter')) ||
      ['Venus', 'Mercury', 'Moon'].some(b => n.sign(b) === n.sign('Jupiter'))],
  },
};
const has = (n, r) => n.house(r[0]) === r[1] && (!r[3] || r[3](n));
// "Nth year" = completed age N-1; window N-2 .. N (declared).
const inWindow = (r, age) => age >= r[2] - 2 && age <= r[2];
module.exports = { natal, RULES, has, inWindow };
