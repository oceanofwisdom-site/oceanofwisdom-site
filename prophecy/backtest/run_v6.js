// Back-test v6 (PROTOCOL_V6.md): Valens's distribution of time from the Lots against dated events.
// Run: node prophecy/backtest/run_v6.js   (writes prophecy/backtest/results_v6.json)
'use strict';
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const V = require('./valens.js');
const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'dataset_v2.json'), 'utf8'));
const EVS = ['marriage', 'career'], RANGE = { marriage: [16, 50], career: [16, 70] };
const PERMUTATIONS = 10000, SHIFT_MIN = 2, SOLAR = 365.2422 * 864e5;
function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function run(zodiac) {
  const rand = rng(20261212);
  const cases = []; let people = 0;
  for (const r of data) {
    const b = Date.parse(r.utc + 'Z');
    const evs = EVS.filter(ev => r.events[ev]).map(ev => ({ ev, ms: Date.parse(r.events[ev].date + 'T12:00:00Z') }));
    if (!evs.length) continue;
    const natals = [0, -SHIFT_MIN, SHIFT_MIN].map(s => V.natal(b + s * 6e4, r.lat, r.lon, zodiac));
    const half = (+r.id.replace(/\D/g, '')) % 2 === 1 ? 'discover' : 'confirm';
    let used = false;
    for (const e of evs) {
      const x = (e.ms - b) / SOLAR, age = Math.floor(x), f = x - age;
      const [lo, hi] = RANGE[e.ev]; if (age < lo || age > hi) continue;
      const rules = V.RULES[e.ev], marks = {};
      for (const name of Object.keys(rules).concat(['ANY'])) {
        marks[name] = {};
        for (let a = lo; a <= hi; a++) {
          const v = natals.map(n => {
            const rel = V.release(n[V.LOT[e.ev]], V.years(n, b + (a + f) * SOLAR));
            return name === 'ANY' ? Object.values(rules).some(fn => !!fn(n, rel)) : !!rules[name](n, rel);
          });
          marks[name][a] = v.every(y => y === v[0]) ? v[0] : null; // null: the three charts disagree, age left out
        }
      }
      cases.push({ id: r.id, half, ev: e.ev, age, marks });
      used = true;
    }
    if (used) people++;
  }
  function rate(c, name) { const v = Object.values(c.marks[name]).filter(y => y !== null); return v.length ? v.filter(Boolean).length / v.length : null; }
  function evaluate(list, name) {
    const use = list.filter(c => c.marks[name][c.age] !== null && rate(c, name) !== null);
    const hits = use.filter(c => c.marks[name][c.age]).length, exp = use.reduce((s, c) => s + rate(c, name), 0);
    let ge = 0; const ages = use.map(c => c.age);
    for (let p = 0; p < PERMUTATIONS; p++) {
      const sh = ages.slice(); for (let i = sh.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [sh[i], sh[j]] = [sh[j], sh[i]]; }
      let h = 0; use.forEach((c, i) => { if (c.marks[name][sh[i]] === true) h++; });
      if (h >= hits) ge++;
    }
    return { n: use.length, hits, expected: +exp.toFixed(2), lift: exp ? +(hits / exp).toFixed(2) : null, share_of_ages_marked: use.length ? +(exp / use.length).toFixed(2) : null, p: +((ge + 1) / (PERMUTATIONS + 1)).toFixed(4) };
  }
  const out = { zodiac, people, events: cases.length, discover: {}, confirm: {} };
  const carried = [];
  for (const ev of EVS) for (const name of Object.keys(V.RULES[ev]).concat(['ANY'])) {
    const key = ev + ' ' + name, d = evaluate(cases.filter(c => c.half === 'discover' && c.ev === ev), name);
    out.discover[key] = d; if (d.lift > 1 && d.p < 0.10) carried.push(key);
  }
  out.carried = carried;
  out.confirm_threshold = carried.length ? +(0.05 / carried.length).toFixed(4) : null;
  for (const ev of EVS) for (const name of Object.keys(V.RULES[ev]).concat(['ANY'])) {
    const key = ev + ' ' + name, c = evaluate(cases.filter(x => x.half === 'confirm' && x.ev === ev), name);
    c.carried = carried.includes(key); c.passes = c.carried && c.lift > 1 && c.p < out.confirm_threshold;
    out.confirm[key] = c;
  }
  out.supported = Object.keys(out.confirm).filter(k => out.confirm[k].passes);
  out.events_by_half = ['discover', 'confirm'].reduce((o, h) => (o[h] = EVS.reduce((q, ev) => (q[ev] = cases.filter(c => c.half === h && c.ev === ev).length, q), {}), o), {});
  return out;
}

const results = { protocol: 'PROTOCOL_V6.md', commit: execSync('git rev-parse --short HEAD', { cwd: __dirname }).toString().trim(), ran: new Date().toISOString(),
  main: run('sidereal'), side_check_tropical_not_counted: run('tropical') };
fs.writeFileSync(path.join(__dirname, 'results_v6.json'), JSON.stringify(results, null, 1));
console.log(JSON.stringify(results, null, 1));
