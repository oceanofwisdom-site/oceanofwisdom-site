// Back-test v3 (PROTOCOL_V3.md): the engine's own timing code (prophecy/js/lifeq.js) on the v2 sample.
// Run: node prophecy/backtest/run_v3.js   (writes prophecy/backtest/results_v3.json)
'use strict';
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const C = require('../js/calc.js'), KP = require('../js/kp.js'), Jm = require('../js/jaimini.js'), L = require('../js/lifeq.js');
const R = require('../data/reading.json');
const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'dataset_v2.json'), 'utf8'));
const WINDOW = { marriage: [16, 50], child: [16, 50], career: [16, 70] };
const SYSTEMS = ['kn', 'jcd', 'kpr', 'nj', 'window'];
const PERMUTATIONS = 10000, RANDOM_CHARTS = 20;

// Seeded random numbers (mulberry32), so the run can be repeated exactly.
function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rand = rng(20261209);

function build(utcMs, lat, lon, gender) {
  const d = new Date(utcMs);
  const chart = C.chart({ y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), hh: d.getUTCHours(), mi: d.getUTCMinutes(), lat, lon, offsetMinutes: 0 });
  const kp = KP.build(chart, { lat, lon }, R), J = Jm.build(chart);
  return new L.Ctx(chart, kp, J, gender === 'M' ? 'male' : gender === 'F' ? 'female' : undefined);
}
// The four systems and the engine's window rule (at least two of the available systems), for one month.
function fires(ctx, ms, ev) {
  const f = { kn: !!ctx.kn(ms, ev), jcd: !!ctx.jcd(ms, ev), kpr: !!ctx.kpr(ms, ev), nj: !!ctx.nj(ms, ev) };
  const avail = { kn: ctx.lagnaKnown, jcd: !!ctx.J, kpr: !!ctx.kp, nj: ev !== 'marriage' || ctx.gender === 'male' || ctx.gender === 'female' };
  const used = Object.keys(avail).filter(k => avail[k]), need = Math.min(2, used.length);
  f.window = used.filter(k => f[k]).length >= need;
  return f;
}
const key = (y, m) => y + '-' + String(m).padStart(2, '0');
const mid = k => Date.UTC(+k.slice(0, 4), +k.slice(5, 7) - 1, 15, 12);

const results = { protocol: 'PROTOCOL_V3.md', commit: execSync('git rev-parse --short HEAD', { cwd: __dirname }).toString().trim(), ran: new Date().toISOString() };
for (const ev of ['marriage', 'child', 'career']) {
  const [lo, hi] = WINDOW[ev], cases = [];
  for (const r of data) {
    const e = r.events[ev]; if (!e) continue;
    const b = new Date(r.utc + 'Z'), k = e.date.slice(0, 7);
    const age = (+k.slice(0, 4) - b.getUTCFullYear()) + (+k.slice(5, 7) - (b.getUTCMonth() + 1)) / 12;
    if (age < lo || age > hi) continue;
    cases.push({ r, birth: b, key: k });
  }
  results[ev] = { n_events: cases.length };
  // month-by-month flags for every case (all systems at once)
  const flags = cases.map(c => {
    const ctx = build(c.birth.getTime(), c.r.lat, c.r.lon, c.r.gender), fl = {};
    const y0 = c.birth.getUTCFullYear(), m0 = c.birth.getUTCMonth();
    for (let o = lo * 12; o <= hi * 12; o++) { const y = y0 + Math.floor((m0 + o) / 12), m = (m0 + o) % 12 + 1, k = key(y, m); fl[k] = fires(ctx, mid(k), ev); }
    if (!fl[c.key]) fl[c.key] = fires(ctx, mid(c.key), ev);
    return { c, ctx, fl, off: (+c.key.slice(0, 4) - y0) * 12 + (+c.key.slice(5, 7) - 1 - m0) };
  });
  for (const sys of SYSTEMS) {
    let obs = 0, exp = 0; const people = [];
    for (const F of flags) {
      const vals = Object.values(F.fl), base = vals.filter(v => v[sys]).length / vals.length, hit = !!F.fl[F.c.key][sys];
      exp += base; obs += hit; people.push({ id: F.c.r.id, date: F.c.r.events[ev].date, hit, base: +base.toFixed(3) });
    }
    // shuffled ages
    const offs = flags.map(F => F.off); let ge = 0;
    for (let p = 0; p < PERMUTATIONS; p++) {
      for (let i = offs.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [offs[i], offs[j]] = [offs[j], offs[i]]; }
      let h = 0;
      flags.forEach((F, i) => { const y0 = F.c.birth.getUTCFullYear(), m0 = F.c.birth.getUTCMonth(), o = offs[i]; const v = F.fl[key(y0 + Math.floor((m0 + o) / 12), (m0 + o) % 12 + 1)]; if (v && v[sys]) h++; });
      if (h >= obs) ge++;
    }
    results[ev][sys] = { observed: obs, expected: +exp.toFixed(2), lift: exp ? +(obs / exp).toFixed(2) : null, perm_p: +((ge + 1) / (PERMUTATIONS + 1)).toFixed(4), real_rate: +(obs / cases.length).toFixed(3), people };
  }
  // random charts (all systems at once), event date unchanged
  const rh = {}; let rt = 0; SYSTEMS.forEach(s => rh[s] = 0);
  for (const F of flags) {
    const evMs = mid(F.c.key);
    for (let i = 0; i < RANDOM_CHARTS; i++) {
      let u;
      do { u = F.c.birth.getTime() + (rand() * 2 - 1) * 5 * 365.25 * 864e5; } while ((evMs - u) / (365.25 * 864e5) < lo || (evMs - u) / (365.25 * 864e5) > hi);
      const f = fires(build(u, F.c.r.lat, F.c.r.lon, F.c.r.gender), evMs, ev);
      SYSTEMS.forEach(s => { rh[s] += f[s] ? 1 : 0; }); rt++;
    }
  }
  SYSTEMS.forEach(s => { results[ev][s].random_chart_rate = +(rh[s] / rt).toFixed(3); });
  console.log(ev, cases.length, SYSTEMS.map(s => s + ' ' + results[ev][s].observed + '/' + results[ev][s].expected + ' lift ' + results[ev][s].lift + ' p ' + results[ev][s].perm_p + ' rnd ' + results[ev][s].random_chart_rate).join(' | '));
}
fs.writeFileSync(path.join(__dirname, 'results_v3.json'), JSON.stringify(results, null, 1));
console.log('written results_v3.json');
