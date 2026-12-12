// Tajika Nilakanthi annual chart (varshaphala), for back-test v5 only (PROTOCOL_V5.md). Not used by the site.
// Paraphrased rules with chapter and verse are in PROTOCOL_V5.md; the simplifications declared there are marked here.
'use strict';
let A; try { A = require('astronomy-engine'); } catch (e) { A = require('../../assets/sky/astronomy.browser.min.js'); }
const C = require('../js/calc.js');
const mod = (a, n) => ((a % n) + n) % n;
const LORD = C.SIGN_LORD, PL = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
const DAY = 864e5, YEAR = 365.2564 * DAY;

// Samjna tantra 1.61: tri-rashi lords [day, night].
const TRIRASHI = [['Sun', 'Jupiter'], ['Venus', 'Moon'], ['Saturn', 'Mercury'], ['Venus', 'Mars'],
  ['Jupiter', 'Sun'], ['Moon', 'Venus'], ['Mercury', 'Saturn'], ['Mars', 'Venus'],
  ['Saturn', 'Saturn'], ['Mars', 'Mars'], ['Jupiter', 'Jupiter'], ['Moon', 'Moon']];
// Samjna tantra 2.9-10: Tajika aspects by sign count from the planet (1 = same sign).
const ASPECT = [1, 3, 4, 5, 7, 9, 10, 11], FRIENDLY = [3, 5, 9, 11];
const count = (from, to) => mod(to - from, 12) + 1;
const aspects = (planetSign, targetSign, set) => (set || ASPECT).includes(count(planetSign, targetSign));
function rank(p, lon) { // declared proxy for strength: exalted 3, own 2, other 1, debilitated 0
  const s = Math.floor(lon / 30), ex = C.EXALT[p][0];
  return s === ex ? 3 : C.OWN[p].includes(s) ? 2 : s === (ex + 6) % 12 ? 0 : 1;
}
const strongSign = (p, s) => s === C.EXALT[p][0] || C.OWN[p].includes(s);

// The moment in the given window when the sidereal Sun reaches the natal Sun's longitude (Varsha tantra 1.1-4).
function sunSid(ms) { const t = A.MakeTime(new Date(ms)); return mod(A.SunPosition(t).elon - C.trueAyanamsa(t.ut + 2451545.0), 360); }
function solarReturn(natalSun, approxMs) {
  const f = ms => mod(sunSid(ms) - natalSun + 180, 360) - 180;
  let lo = approxMs - 3 * DAY, hi = approxMs + 3 * DAY;
  if (f(lo) > 0 || f(hi) < 0) throw new Error('solar return not bracketed');
  for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (f(m) < 0) lo = m; else hi = m; }
  return (lo + hi) / 2;
}

function natal(utcMs, lat, lon) {
  const P = C.positionsAt(utcMs), asc = C.ascendant(A.MakeTime(new Date(utcMs)), lat, lon);
  return { utcMs, lat, lon, P, sun: sunSid(utcMs), lagna: Math.floor(asc / 30), sign: p => Math.floor(P[p] / 30) };
}

// Annual chart for completed age `age` (0 = birth year).
function annual(n, age) {
  const t = age === 0 ? n.utcMs : solarReturn(n.sun, n.utcMs + age * YEAR);
  const P = C.positionsAt(t), ascLon = C.ascendant(A.MakeTime(new Date(t)), n.lat, n.lon), L = Math.floor(ascLon / 30);
  const sign = p => Math.floor(P[p] / 30), house = p => count(L, sign(p));
  const day = mod(P.Sun - ascLon, 360) >= 180; // declared: Sun 180-360 degrees ahead of the ascendant = above horizon
  const muntha = mod(n.lagna + age, 12);
  // Office-bearers (Samjna tantra 1.62); the Moon is not made varshesha.
  const offices = [LORD[n.lagna], LORD[L], LORD[muntha], TRIRASHI[L][day ? 0 : 1], LORD[day ? sign('Sun') : sign('Moon')]];
  const held = {}; offices.forEach(p => { held[p] = (held[p] || 0) + 1; });
  const cand = Object.keys(held).filter(p => p !== 'Moon');
  const closeness = p => { const d = mod(ascLon - P[p], 360); return Math.min(...[0, 60, 90, 120, 180, 240, 270, 300].map(a => Math.abs(mod(d - a + 180, 360) - 180))); };
  const order = list => list.slice().sort((a, b) => rank(b, P[b]) - rank(a, P[a]) || held[b] - held[a] || closeness(a) - closeness(b));
  const asp = cand.filter(p => aspects(sign(p), L));
  const varshesha = order(asp.length ? asp : cand)[0] || null;
  // Vivaha saham (Samjna tantra 3.17): Venus - Saturn + lagna, plus a sign when the lagna is not between them (3.3-4).
  let viv = mod(P.Venus - P.Saturn + ascLon, 360);
  const sSat = sign('Saturn'), between = mod(L - sSat, 12) <= mod(sign('Venus') - sSat, 12);
  if (!between) viv = mod(viv + 30, 360);
  return { t, P, L, day, muntha, varshesha, vivaha: Math.floor(viv / 30), sign, house };
}

// The rules of PROTOCOL_V5.md, each a yes/no for one annual chart.
const RULES = {
  marriage: {
    M1: (n, a) => a.varshesha === 'Venus',
    M2: (n, a) => count(a.L, n.sign(LORD[n.lagna])) === 7,
    M3: (n, a) => [1, 4, 5, 7, 9, 10].includes(count(a.L, n.sign('Venus'))),
    M4: (n, a) => aspects(a.sign('Jupiter'), a.muntha, [1].concat(FRIENDLY)),
    M5: (n, a) => aspects(a.sign('Venus'), a.vivaha) && aspects(a.sign('Mars'), a.vivaha)
  },
  child: {
    C1: (n, a) => a.varshesha && a.varshesha !== 'Saturn' && [5, 11].includes(a.house(a.varshesha)),
    C2: (n, a) => mod(a.L + 4, 12) === n.sign('Jupiter'),
    C3: (n, a) => ['Jupiter', 'Mercury', 'Venus'].some(p => n.sign(p) === a.L),
    C4: (n, a) => ['Moon', 'Venus'].some(p => a.house(p) === 5 && strongSign(p, a.sign(p)))
  },
  career: {
    K1: (n, a) => a.varshesha && a.house(a.varshesha) === 10,
    K2: (n, a) => a.muntha === n.sign('Sun') && [1, 10].includes(count(a.L, a.muntha)),
    K3: (n, a) => count(a.L, a.muntha) === 10,
    K4: (n, a) => a.sign('Moon') === n.sign('Mars')
  }
};

module.exports = { sunSid, natal, annual, solarReturn, RULES, TRIRASHI, aspects, count, YEAR };
