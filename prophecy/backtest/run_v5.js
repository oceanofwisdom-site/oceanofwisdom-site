// Back-test v5 (PROTOCOL_V5.md): Tajika Nilakanthi's annual-chart rules against dated events.
// Run: node prophecy/backtest/run_v5.js   (writes prophecy/backtest/results_v5.json)
'use strict';
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const T = require('./tajika.js');
const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'dataset_v2.json'), 'utf8'));
const EVS = ['marriage', 'child', 'career'], RANGE = { marriage: [16, 50], child: [16, 50], career: [16, 70] };
const PERMUTATIONS = 10000, SHIFT_MIN = 2;
function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rand = rng(20261212);

const cases = []; // { id, half, ev, age, marks: { rule: { age: true|false|null } } }
let people = 0;
for (const r of data) {
  const b = Date.parse(r.utc + 'Z');
  const evs = EVS.filter(ev => r.events[ev]).map(ev => ({ ev, ms: Date.parse(r.events[ev].date + 'T12:00:00Z') }));
  if (!evs.length) continue;
  const natals = [0, -SHIFT_MIN, SHIFT_MIN].map(s => T.natal(b + s * 6e4, r.lat, r.lon));
  const charts = natals.map(n => { const out = []; for (let a = 0; a <= 71; a++) out.push(T.annual(n, a)); return out; });
  const half = (+r.id.replace(/\D/g, '')) % 2 === 1 ? 'discover' : 'confirm';
  let used = false;
  for (const e of evs) {
    // year of life: from one solar return (recorded time) to the next
    let age = -1; for (let a = 0; a < 71; a++) if (charts[0][a].t <= e.ms && e.ms < charts[0][a + 1].t) { age = a; break; }
    const [lo, hi] = RANGE[e.ev]; if (age < lo || age > hi) continue;
    const marks = {};
    const rules = T.RULES[e.ev];
    for (const name of Object.keys(rules).concat(['ANY'])) {
      marks[name] = {};
      for (let a = lo; a <= hi; a++) {
        const v = natals.map((n, i) => name === 'ANY' ? Object.values(rules).some(f => !!f(n, charts[i][a])) : !!rules[name](n, charts[i][a]));
        marks[name][a] = v.every(x => x === v[0]) ? v[0] : null; // null: the three charts disagree, year left out
      }
    }
    cases.push({ id: r.id, half, ev: e.ev, age, marks });
    used = true;
  }
  if (used) people++;
}

function rate(c, name) { const v = Object.values(c.marks[name]).filter(x => x !== null); return v.length ? v.filter(Boolean).length / v.length : null; }
function evaluate(list, name) {
  const use = list.filter(c => c.marks[name][c.age] !== null && rate(c, name) !== null);
  const hits = use.filter(c => c.marks[name][c.age]).length, exp = use.reduce((s, c) => s + rate(c, name), 0);
  let ge = 0; const ages = use.map(c => c.age);
  for (let p = 0; p < PERMUTATIONS; p++) {
    const sh = ages.slice(); for (let i = sh.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [sh[i], sh[j]] = [sh[j], sh[i]]; }
    let h = 0; use.forEach((c, i) => { if (c.marks[name][sh[i]] === true) h++; });
    if (h >= hits) ge++;
  }
  return { n: use.length, hits, expected: +exp.toFixed(2), lift: exp ? +(hits / exp).toFixed(2) : null, share_of_years_marked: use.length ? +(exp / use.length).toFixed(2) : null, p: +((ge + 1) / (PERMUTATIONS + 1)).toFixed(4) };
}

const results = { protocol: 'PROTOCOL_V5.md', commit: execSync('git rev-parse --short HEAD', { cwd: __dirname }).toString().trim(), ran: new Date().toISOString(), people, events: cases.length, discover: {}, confirm: {} };
const carried = [];
for (const ev of EVS) {
  for (const name of Object.keys(T.RULES[ev]).concat(['ANY'])) {
    const key = ev + ' ' + name;
    // ages are shuffled only among events of the same type within the half, as the protocol says
    const d = evaluate(cases.filter(c => c.half === 'discover' && c.ev === ev), name);
    results.discover[key] = d;
    if (d.lift > 1 && d.p < 0.10) carried.push(key);
  }
}
results.carried = carried;
results.confirm_threshold = carried.length ? +(0.05 / carried.length).toFixed(4) : null;
for (const ev of EVS) for (const name of Object.keys(T.RULES[ev]).concat(['ANY'])) {
  const key = ev + ' ' + name, c = evaluate(cases.filter(x => x.half === 'confirm' && x.ev === ev), name);
  c.carried = carried.includes(key);
  c.passes = c.carried && c.lift > 1 && c.p < results.confirm_threshold;
  results.confirm[key] = c;
}
results.supported = Object.keys(results.confirm).filter(k => results.confirm[k].passes);
results.events_by_half = ['discover', 'confirm'].reduce((o, h) => (o[h] = EVS.reduce((q, ev) => (q[ev] = cases.filter(c => c.half === h && c.ev === ev).length, q), {}), o), {});
fs.writeFileSync(path.join(__dirname, 'results_v5.json'), JSON.stringify(results, null, 1));
console.log(JSON.stringify(results, null, 1));
