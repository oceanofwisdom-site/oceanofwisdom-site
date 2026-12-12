// Back-test v4 (PROTOCOL_V4.md): choosing the tradition that matched a person's other events, leave one out.
// Run: node prophecy/backtest/run_v4.js   (writes prophecy/backtest/results_v4.json)
'use strict';
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const C = require('../js/calc.js'), KP = require('../js/kp.js'), Jm = require('../js/jaimini.js'), L = require('../js/lifeq.js'), T = require('../js/tradmatch.js');
const R = require('../data/reading.json');
const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'dataset_v2.json'), 'utf8'));
const EVS = ['marriage', 'child', 'career'], RANGE = { marriage: [16, 50], child: [16, 50], career: [16, 70] };
const PERMUTATIONS = 10000, SHIFT_MIN = 2, NOW = Date.UTC(2026, 11, 12);
function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rand = rng(20261212);
function build(utcMs, lat, lon, gender) {
  const d = new Date(utcMs);
  const chart = C.chart({ y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), hh: d.getUTCHours(), mi: d.getUTCMinutes(), lat, lon, offsetMinutes: 0 });
  return new L.Ctx(chart, KP.build(chart, { lat, lon }, R), Jm.build(chart), gender === 'M' ? 'male' : gender === 'F' ? 'female' : undefined);
}
const Y0 = y => Date.UTC(y, 0, 1);
const cases = [];
let people = 0;
for (const r of data) {
  const b = new Date(r.utc + 'Z'), by = b.getUTCFullYear();
  const evs = EVS.filter(ev => r.events[ev]).map(ev => ({ ev, year: +r.events[ev].date.slice(0, 4) }))
    .filter(e => e.year - by >= RANGE[e.ev][0] && e.year - by <= RANGE[e.ev][1]);
  if (evs.length < 2) continue;
  people++;
  const ctxs = [0, -SHIFT_MIN, SHIFT_MIN].map(s => build(b.getTime() + s * 6e4, r.lat, r.lon, r.gender));
  // each tradition's answer for every year of every event's range (true / false / 'unstable' / null)
  const ans = {};
  for (const ev of EVS) { ans[ev] = {}; for (const t of T.TRADS) { ans[ev][t] = {}; for (let a = RANGE[ev][0]; a <= RANGE[ev][1]; a++) ans[ev][t][by + a] = T.answer(ctxs, t, ev, Y0(by + a), Y0(by + a + 1)); } }
  const rate = {}; for (const ev of EVS) { rate[ev] = {}; for (const t of T.TRADS) rate[ev][t] = T.baseRate(ctxs[0], t, ev, 1, NOW); }
  for (const held of evs) {
    const stated = {}; evs.filter(e => e !== held).forEach(e => { stated[e.ev] = e.year; });
    const s = T.score({ ctxs, stated, now: NOW });
    const able = T.TRADS.filter(t => ans[held.ev][t][held.year] !== null && rate[held.ev][t] !== null);
    const ranked = s.ranked.filter(x => able.includes(x.tradition));
    let relaxed = null;
    if (ranked.length && ranked[0].score > 0 && (!ranked[1] || ranked[0].score > ranked[1].score)) relaxed = ranked[0].tradition;
    cases.push({ id: r.id, by, ev: held.ev, year: held.year, shown: Object.keys(stated), live: s.best, relaxed, able, ans: ans[held.ev], rate: rate[held.ev], ranked: s.ranked.map(x => ({ t: x.tradition, m: x.matches, luck: x.luck, score: x.score })) });
  }
}
const hitAt = (c, t, y) => c.ans[t][y] === true;
const shiftYear = (c, age) => c.by + age;
function shuffledYears(list) { const ages = list.map(c => c.year - c.by); for (let i = ages.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [ages[i], ages[j]] = [ages[j], ages[i]]; } return ages; }
// observed vs luck for a choice function, with the shuffle p within each event type
function evaluate(pick) {
  const chosen = cases.filter(c => pick(c));
  let obs = 0, exp = 0; chosen.forEach(c => { const t = pick(c); obs += hitAt(c, t, c.year) ? 1 : 0; exp += c.rate[t]; });
  let ge = 0; const byEv = EVS.map(ev => chosen.filter(c => c.ev === ev));
  for (let p = 0; p < PERMUTATIONS; p++) {
    let h = 0;
    byEv.forEach(list => { const ages = shuffledYears(list); list.forEach((c, i) => { if (hitAt(c, pick(c), shiftYear(c, ages[i]))) h++; }); });
    if (h >= obs) ge++;
  }
  return { n: chosen.length, observed: obs, expected: +exp.toFixed(2), lift: exp ? +(obs / exp).toFixed(2) : null, p_luck: +((ge + 1) / (PERMUTATIONS + 1)).toFixed(4) };
}
const results = { protocol: 'PROTOCOL_V4.md', commit: execSync('git rev-parse --short HEAD', { cwd: __dirname }).toString().trim(), ran: new Date().toISOString(), people, held_back_events: cases.length };
results.live_rule = { chose: cases.filter(c => c.live).length, of: cases.length };
results.relaxed_rule = evaluate(c => c.relaxed);
// does choosing help? replace each choice with a random tradition that can answer that event and year
{
  const chosen = cases.filter(c => c.relaxed), obs = results.relaxed_rule.observed; let ge = 0, sum = 0;
  for (let p = 0; p < PERMUTATIONS; p++) {
    let h = 0;
    chosen.forEach(c => { const pool = c.able.filter(t => c.ans[t][c.year] !== 'unstable'); const t = pool[Math.floor(rand() * pool.length)]; if (t && hitAt(c, t, c.year)) h++; });
    sum += h; if (h >= obs) ge++;
  }
  results.relaxed_rule.random_choice_mean_hits = +(sum / PERMUTATIONS).toFixed(2);
  results.relaxed_rule.p_choosing_helps = +((ge + 1) / (PERMUTATIONS + 1)).toFixed(4);
  results.relaxed_rule.unstable_choices = chosen.filter(c => c.ans[c.relaxed][c.year] === 'unstable').length;
  results.relaxed_rule.chosen_by_tradition = T.TRADS.reduce((o, t) => (o[t] = chosen.filter(c => c.relaxed === t).length, o), {});
  results.relaxed_rule.by_event = EVS.reduce((o, ev) => { const l = chosen.filter(c => c.ev === ev); o[ev] = { n: l.length, hits: l.filter(c => hitAt(c, c.relaxed, c.year)).length, expected: +l.reduce((s, c) => s + c.rate[c.relaxed], 0).toFixed(2) }; return o; }, {});
}
results.each_tradition_alone = {};
for (const t of T.TRADS) results.each_tradition_alone[t] = evaluate(c => c.able.includes(t) ? t : null);
results.cases = cases.map(c => ({ id: c.id, event: c.ev, year: c.year, shown: c.shown, live: c.live, relaxed: c.relaxed, hit: c.relaxed ? hitAt(c, c.relaxed, c.year) : null, ranked: c.ranked }));
fs.writeFileSync(path.join(__dirname, 'results_v4.json'), JSON.stringify(results, null, 1));
const { cases: _, ...summary } = results; console.log(JSON.stringify(summary, null, 1));
