// Back-test v7 (PROTOCOL_V7.md): Bhrigu Sutras ages against dated events.
// Run: node prophecy/backtest/run_v7.js   (writes prophecy/backtest/results_v7.json)
'use strict';
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const B = require('./bhrigu.js');
const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'dataset_v2.json'), 'utf8'));
const EVS = ['marriage', 'career'], RANGE = { marriage: [16, 50], career: [16, 70] };
const PERMUTATIONS = 10000, SHIFT_MIN = 2, SOLAR = 365.2422 * 864e5;
function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const rand = rng(20261212);
const cases = []; let people = 0; const placements = {};
for (const r of data) {
  const b = Date.parse(r.utc + 'Z');
  const evs = EVS.filter(ev => r.events[ev]).map(ev => ({ ev, ms: Date.parse(r.events[ev].date + 'T12:00:00Z') }));
  if (!evs.length) continue;
  const natals = [0, -SHIFT_MIN, SHIFT_MIN].map(s => B.natal(b + s * 6e4, r.lat, r.lon));
  const half = (+r.id.replace(/\D/g, '')) % 2 === 1 ? 'discover' : 'confirm';
  let used = false;
  for (const e of evs) {
    const age = Math.floor((e.ms - b) / SOLAR);
    const [lo, hi] = RANGE[e.ev]; if (age < lo || age > hi) continue;
    const rules = B.RULES[e.ev], marks = {}, hasRule = {};
    for (const name of Object.keys(rules)) {
      const v = natals.map(n => B.has(n, rules[name]));
      hasRule[name] = v.every(y => y === v[0]) ? v[0] : null; // null: the three charts disagree
      if (hasRule[name]) placements[e.ev + ' ' + name + ' ' + half] = (placements[e.ev + ' ' + name + ' ' + half] || 0) + 1;
    }
    for (const name of Object.keys(rules).concat(['ANY'])) {
      marks[name] = {};
      for (let a = lo; a <= hi; a++) {
        if (name === 'ANY') {
          const vals = Object.keys(rules).map(k => hasRule[k] === null ? null : hasRule[k] && B.inWindow(rules[k], a));
          marks[name][a] = vals.some(v => v === true) ? true : vals.some(v => v === null) ? null : false;
        } else marks[name][a] = hasRule[name] === null ? null : hasRule[name] && B.inWindow(rules[name], a);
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
  return { n: use.length, with_placement: use.filter(c => rate(c, name) > 0).length, hits, expected: +exp.toFixed(2), lift: exp ? +(hits / exp).toFixed(2) : null, p: +((ge + 1) / (PERMUTATIONS + 1)).toFixed(4) };
}
const out = { protocol: 'PROTOCOL_V7.md', commit: execSync('git rev-parse --short HEAD', { cwd: __dirname }).toString().trim(), ran: new Date().toISOString(),
  people, events: cases.length, discover: {}, confirm: {} };
const carried = [];
for (const ev of EVS) for (const name of Object.keys(B.RULES[ev]).concat(['ANY'])) {
  const key = ev + ' ' + name, d = evaluate(cases.filter(c => c.half === 'discover' && c.ev === ev), name);
  out.discover[key] = d; if (d.lift > 1 && d.p < 0.10) carried.push(key);
}
out.carried = carried;
out.confirm_threshold = carried.length ? +(0.05 / carried.length).toFixed(4) : null;
for (const ev of EVS) for (const name of Object.keys(B.RULES[ev]).concat(['ANY'])) {
  const key = ev + ' ' + name, c = evaluate(cases.filter(x => x.half === 'confirm' && x.ev === ev), name);
  c.carried = carried.includes(key); c.passes = c.carried && c.lift > 1 && c.p < out.confirm_threshold;
  out.confirm[key] = c;
}
out.supported = Object.keys(out.confirm).filter(k => out.confirm[k].passes);
out.events_by_half = ['discover', 'confirm'].reduce((o, h) => (o[h] = EVS.reduce((q, ev) => (q[ev] = cases.filter(c => c.half === h && c.ev === ev).length, q), {}), o), {});
fs.writeFileSync(path.join(__dirname, 'results_v7.json'), JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 1));
