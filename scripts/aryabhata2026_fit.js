/* Fits the numbers of the "Aryabhata 2026" model (prophecy/js/aryabhata2026.js) to the modern sky.
   Reference: the Astrology Engine's own Lahiri positions (prophecy/js/calc.js), 1600-3026 CE, every 4.3 days.
   Method: Levenberg-Marquardt least squares, one graha at a time. Output: the PARAMS block and an error report.
   Run: node scripts/aryabhata2026_fit.js  (about a minute). */
'use strict';
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..');
const C = require(path.join(ROOT, 'prophecy/js/calc.js'));
const A = require(path.join(ROOT, 'assets/sky/astronomy.browser.min.js'));
const M = require(path.join(ROOT, 'prophecy/js/aryabhata2026.js'));

// ---------- reference sky ----------
const T = [], REF = { Sun: [], Moon: [], Mars: [], Mercury: [], Jupiter: [], Venus: [], Saturn: [], Rahu: [] };
for (let ms = Date.UTC(1600, 0, 1); ms < Date.UTC(3027, 0, 1); ms += 4.3 * 86400000) {
  const p = C.siderealPositions(A.MakeTime(new Date(ms))).lon;
  T.push(ms / 86400000 + 2440587.5 - 2451545.0);
  for (const b in REF) REF[b].push(p[b]);
}
const wrap = x => ((x + 540) % 360) - 180;

// ---------- Levenberg-Marquardt over a list of named parameter paths ----------
function lm(P, keys, residual, idx, iters) {
  const get = k => k.split('.').reduce((o, s) => o[s], P);
  const set = (k, v) => { const s = k.split('.'), last = s.pop(); s.reduce((o, x) => o[x], P)[last] = v; };
  let lambda = 1e-3;
  const cost = () => idx.reduce((a, i) => { const r = residual(i); return a + r * r; }, 0);
  let c0 = cost();
  for (let it = 0; it < iters; it++) {
    const n = keys.length, JTJ = Array.from({ length: n }, () => new Float64Array(n)), JTr = new Float64Array(n);
    const base = idx.map(residual), x0 = keys.map(get);
    const cols = keys.map((k, j) => {
      const h = Math.max(1e-9, Math.abs(x0[j]) * 1e-7); set(k, x0[j] + h);
      const col = idx.map((i, q) => (residual(i) - base[q]) / h); set(k, x0[j]); return col;
    });
    for (let a = 0; a < n; a++) { for (let b = a; b < n; b++) { let s = 0; for (let q = 0; q < idx.length; q++) s += cols[a][q] * cols[b][q]; JTJ[a][b] = JTJ[b][a] = s; } let s = 0; for (let q = 0; q < idx.length; q++) s += cols[a][q] * base[q]; JTr[a] = s; }
    let improved = false;
    for (let tries = 0; tries < 12 && !improved; tries++) {
      const Mx = JTJ.map((row, a) => { const r = Array.from(row); r[a] *= (1 + lambda); return r; });
      const dx = solve(Mx, Array.from(JTr).map(v => -v));
      keys.forEach((k, j) => set(k, x0[j] + dx[j]));
      const c1 = cost();
      if (c1 < c0) { c0 = c1; lambda = Math.max(lambda / 5, 1e-12); improved = true; }
      else { keys.forEach((k, j) => set(k, x0[j])); lambda *= 8; }
    }
    if (!improved) break;
  }
  return Math.sqrt(c0 / idx.length);
}
function solve(Mx, b) {
  const n = b.length;
  for (let i = 0; i < n; i++) {
    let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(Mx[r][i]) > Math.abs(Mx[p][i])) p = r;
    [Mx[i], Mx[p]] = [Mx[p], Mx[i]]; [b[i], b[p]] = [b[p], b[i]];
    for (let r = i + 1; r < n; r++) { const f = Mx[r][i] / Mx[i][i]; for (let c = i; c < n; c++) Mx[r][c] -= f * Mx[i][c]; b[r] -= f * b[i]; }
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let c = i + 1; c < n; c++) s -= Mx[i][c] * x[c]; x[i] = s / Mx[i][i]; }
  return x;
}

// ---------- starting values: J2000 mean elements (Standish), turned sidereal (Lahiri at J2000 = 23.857 deg) ----------
const AY = 23.857092, PREC = 1.396971 / 36525;          // general precession, degrees per day
const el = (L, Ldot, w, e, a, i, node) => ({ L0: L - AY, n: Ldot / 36525 - PREC, w0: w - AY, w1: 0, e, a, i, node: node - AY });
const P = {
  sun: { L0: 280.46646 - AY, n: 0.98564736 - PREC, q: 0, M0: 357.52911, nM: 0.98560028, e0: 0.016708634, e1: -0.000042037, a: 1.000001018 },
  Mercury: el(252.25032350, 149472.67411175, 77.45779628, 0.20563593, 0.38709927, 7.00497902, 48.33076593),
  Venus: el(181.97909950, 58517.81538729, 131.60246718, 0.00677672, 0.72333566, 3.39467605, 76.67984255),
  Mars: el(-4.55343205, 19140.30268499, -23.94362959, 0.09339410, 1.52371034, 1.84969142, 49.55953891),
  Jupiter: el(34.39644051, 3034.74612775, 14.72847983, 0.04838624, 5.20288700, 1.30439695, 100.47390909),
  Saturn: el(49.95424423, 1222.49362201, 92.59887831, 0.05386179, 9.53667594, 2.48599187, 113.66242448),
  gi: { ja: 0.33, jb: 0, jc: 0, jd: 0, sa: -0.81, sb: 0, sc: 0, sd: 0 },
  // further Jupiter-Saturn terms [kJ, kS, sine, cosine], amplitudes fitted (start at zero)
  // Further periodic pulls [kJ, kS, sine, cosine, kU, kE, kMa, kV] (multipliers of the mean longitudes of Jupiter, Saturn,
  // Uranus, the Earth, Mars and Venus); amplitudes start at zero and are fitted.
  pert: {
    Jupiter: [[1, -1, 0, 0], [2, -2, 0, 0], [3, -3, 0, 0], [1, -3, 0, 0], [2, -3, 0, 0], [3, -5, 0, 0], [2, -4, 0, 0], [0, 1, 0, 0], [0, 2, 0, 0], [3, -6, 0, 0], [4, -10, 0, 0], [4, -5, 0, 0],
              [1, 0, 0, 0, -1], [1, 0, 0, 0, -2], [0, 1, 0, 0, -3]],
    Saturn: [[1, -1, 0, 0], [2, -2, 0, 0], [3, -3, 0, 0], [1, -3, 0, 0], [2, -3, 0, 0], [3, -5, 0, 0], [2, -4, 0, 0], [1, 0, 0, 0], [2, 0, 0, 0], [3, -6, 0, 0], [4, -10, 0, 0], [4, -5, 0, 0], [1, -4, 0, 0], [2, -6, 0, 0],
             [0, 1, 0, 0, -3], [0, 2, 0, 0, -6], [0, 1, 0, 0, -2], [0, 1, 0, 0, -1], [0, 2, 0, 0, -3]],
    Mars: [[-1, 0, 0, 0, 0, 0, 1], [-2, 0, 0, 0, 0, 0, 2], [-1, 0, 0, 0, 0, 0, 2], [-2, 0, 0, 0, 0, 0, 3], [0, 0, 0, 0, 0, -1, 1], [0, 0, 0, 0, 0, -2, 2], [0, 0, 0, 0, 0, -1, 2], [0, 0, 0, 0, 0, -2, 3], [0, 0, 0, 0, 0, -3, 4], [0, 0, 0, 0, 0, -2, 4], [1, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, -4, 6]],
    Venus: [[0, 0, 0, 0, 0, -1, 0, 1], [0, 0, 0, 0, 0, -2, 0, 2], [0, 0, 0, 0, 0, -3, 0, 2], [0, 0, 0, 0, 0, -3, 0, 3], [0, 0, 0, 0, 0, -5, 0, 3], [0, 0, 0, 0, 0, -13, 0, 8], [0, 0, 0, 0, 0, -4, 0, 4], [-1, 0, 0, 0, 0, 0, 0, 1], [0, 0, 0, 0, 0, -5, 0, 4]],
    Mercury: [[-1, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 1, 0, -1], [0, 0, 0, 0, 0, 2, 0, -2], [0, 0, 0, 0, 0, 0, 0, 1], [0, 0, 0, 0, 0, 1, 0, 0]]
  },

  moon: { L0: 218.3164477 - AY, n: 13.17639648 - PREC, q: 0, D0: 297.8501921, nD: 12.19074912, Mm0: 134.9633964, nMm: 13.06499295, F0: 93.2720950, nF: 13.22935024,
          amp: [6.288774, 1.274027, 0.658314, 0.213618, -0.185116, -0.114332, 0.058793, 0.057066, 0.053322, 0.045758, -0.040923, -0.034720, -0.030383, 0.015327, -0.012528, 0.010980, 0.010675, 0.010034, 0.008548, -0.007888, -0.006766, -0.005163, 0.004987, 0.004036, 0.003994, 0.003861, 0.003665, -0.002689, -0.002602, 0.002390, -0.002348, 0.002236, -0.002120, -0.002069, 0.002048, -0.001773, -0.001595, 0.001215, -0.001110, -0.000892] },
  node: { L0: 125.0445479 - AY, n: -0.0529537648 - PREC, q: 0 }
};

const ALL = T.map((_, i) => i), FIT = ALL.filter(i => i % 6 === 0);
const report = {};
function fit(name, keys, f, iters) {
  const res = i => wrap(f(i) - REF[name][i]);
  const rms = lm(P, keys, res, FIT, iters || 40);
  let mx = 0, mxModern = 0; for (const i of ALL) { const r = Math.abs(res(i)); if (r > mx) mx = r; const y = 1900 + T[i] / 365.25 + 100; if (y >= 1900 && y <= 2100 && r > mxModern) mxModern = r; }
  report[name] = { rmsDeg: +rms.toFixed(5), maxDeg1600to3026: +mx.toFixed(4), maxDeg1900to2100: +mxModern.toFixed(4) };
  console.log(name.padEnd(8), 'rms', (rms * 60).toFixed(2) + "'", 'max', (mx * 60).toFixed(2) + "'", '(1900-2100 max', (mxModern * 60).toFixed(2) + "')");
}
fit('Sun', ['sun.L0', 'sun.n', 'sun.q', 'sun.M0', 'sun.nM', 'sun.e0', 'sun.e1'], i => M.sun(T[i], P).lon);
fit('Rahu', ['node.L0', 'node.n', 'node.q'], i => M.node(T[i], P));
const pk = g => ['L0', 'n', 'q', 'w0', 'w1', 'e', 'e1', 'a', 'i', 'node', 'node1'].map(k => g + '.' + k);
['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'].forEach(g => Object.assign(P[g], { q: 0, e1: 0, node1: 0 }));
const pt = g => P.pert[g].flatMap((_, k) => ['pert.' + g + '.' + k + '.2', 'pert.' + g + '.' + k + '.3']);
fit('Mercury', pk('Mercury').concat(pt('Mercury')), i => M.planet('Mercury', T[i], P).lon);
fit('Venus', pk('Venus').concat(pt('Venus')), i => M.planet('Venus', T[i], P).lon);
fit('Mars', pk('Mars').concat(pt('Mars')), i => M.planet('Mars', T[i], P).lon);
for (let round = 0; round < 3; round++) {
  fit('Jupiter', pk('Jupiter').concat(['gi.ja', 'gi.jb', 'gi.jc', 'gi.jd'], pt('Jupiter')), i => M.planet('Jupiter', T[i], P).lon);
  fit('Saturn', pk('Saturn').concat(['gi.sa', 'gi.sb', 'gi.sc', 'gi.sd'], pt('Saturn')), i => M.planet('Saturn', T[i], P).lon);
}
const mk = ['moon.L0', 'moon.n', 'moon.q', 'moon.D0', 'moon.nD', 'moon.Mm0', 'moon.nMm', 'moon.F0', 'moon.nF'].concat(P.moon.amp.map((_, k) => 'moon.amp.' + k));
fit('Moon', mk, i => M.moon(T[i], P).lon, 30);

const round = o => JSON.parse(JSON.stringify(o, (k, v) => typeof v === 'number' ? +v.toPrecision(12) : v));
fs.writeFileSync(path.join(ROOT, 'prophecy/data/aryabhata2026_params.json'), JSON.stringify({ fitted: '1600-3026 CE against the engine\'s Lahiri positions', report, params: round(P) }, null, 1));
// The same numbers for the browser (calendar and Astrology Engine), so the page needs no extra download step.
fs.writeFileSync(path.join(ROOT, 'prophecy/js/aryabhata2026-params.js'),
  '/* oceanofwisdom.site · Aryabhata 2026: fitted numbers and error report. Generated by scripts/aryabhata2026_fit.js; do not edit by hand. */\n' +
  '(function (root, v) { if (typeof module === \'object\' && module.exports) module.exports = v; else root.Aryabhata2026Params = v; })(typeof self !== \'undefined\' ? self : this, ' +
  JSON.stringify({ fitted: '1600-3026 CE against the engine\'s Lahiri positions', report, params: round(P) }) + ');\n');
console.log('written prophecy/data/aryabhata2026_params.json and prophecy/js/aryabhata2026-params.js');
