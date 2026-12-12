// Tests for prophecy/js/tradmatch.js (which tradition matches the visitor's past). Run from the repo root.
'use strict';
const fs = require('fs');
const C = require('../js/calc.js'), KP = require('../js/kp.js'), Jm = require('../js/jaimini.js'), L = require('../js/lifeq.js'), T = require('../js/tradmatch.js');
const R = require('../data/reading.json');
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } };
function build(utcMs, lat, lon, gender) {
  const d = new Date(utcMs);
  const chart = C.chart({ y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), hh: d.getUTCHours(), mi: d.getUTCMinutes(), lat, lon, offsetMinutes: 0 });
  return new L.Ctx(chart, KP.build(chart, { lat, lon }, R), Jm.build(chart), gender);
}
const NOW = Date.UTC(2026, 11, 12), b = Date.UTC(1980, 4, 10, 6, 30);
const ctxs = [0, -2, 2].map(s => build(b + s * 6e4, 12.97, 77.59, 'female'));

// questions: only the four events, past only, at most six, none for a year already given
const qs = T.questions({ ctxs, now: NOW });
ok(qs.length > 0 && qs.length <= T.LIMITS.maxQuestions, 'between 1 and 6 crux questions: ' + qs.length);
const banned = /death|die|ill|sick|accident|abuse|divorce|caste|religion|son|daughter|boy|girl|sex/i;
qs.forEach(q => { ok(!banned.test(q.text), 'never-asked topic in: ' + q.text); ok(T.EVENTS[q.ev], 'unknown event ' + q.ev); ok(Date.UTC(q.to + 1, 0, 1) <= NOW, 'question about the future: ' + q.text); });
const qs2 = T.questions({ ctxs, now: NOW, stated: { marriage: 2006, child: 'none' } });
ok(!qs2.some(q => q.ev === 'marriage' || q.ev === 'child'), 'asks again about an event already answered');
// under 18: no questions at all
const kid = [build(Date.UTC(2012, 0, 1, 6), 12.97, 77.59, 'male')];
ok(T.questions({ ctxs: kid, now: NOW }).length === 0, 'questions shown to someone under 18');
// a split question really splits the traditions
qs.forEach(q => { const v = Object.values(q.said); ok(v.includes(true) && v.includes(false), 'question without a split: ' + q.text); });

// scoring: nothing chosen with no answers, or fewer than four
ok(T.score({ ctxs, now: NOW }).best === null, 'chose with no answers');
const two = T.score({ ctxs, now: NOW, stated: { marriage: 2006, career: 2003 } });
ok(two.best === null && /fewer than 4/.test(two.why), 'chose with two answers');
// 'Not sure' and 'Prefer not to say' are not counted
const answers = {}; qs.forEach(q => { answers[q.id] = 'unsure'; });
ok(T.score({ ctxs, now: NOW, questions: qs, answers }).items === 0, 'unsure answers counted');
// a choice needs a lead of two over the next, and more than luck
const all = {}; qs.forEach(q => { all[q.id] = q.said.KP === true ? 'yes' : 'no'; });
const s = T.score({ ctxs, now: NOW, questions: qs, answers: all, stated: { marriage: 2006 } });
if (s.best) { const r = s.ranked; ok(r[0].score > 0 && (!r[1] || r[0].score - r[1].score >= T.LIMITS.minLead), 'choice without a lead'); }
else ok(!!s.why, 'no choice and no reason');
ok(/own method, not a rule from any book/.test(s.method), 'method not labelled as the engine\'s own');
// Parashara only for marriage
ok(T.fires(ctxs[0], 'Parashara', NOW, 'career') === null, 'Parashara used outside marriage');
ok(T.fires(ctxs[0], 'Nadi', NOW, 'home') === null, 'Nadi used for home');
// the chosen tradition's own months ahead come back as runs with ages
const ah = T.ahead(ctxs[0], 'KP', 'career', NOW, 5);
ok(Array.isArray(ah) && ah.every(w => w.end > w.start && w.ageTo > w.ageFrom), 'ahead windows malformed');
// answers stay on the device: the module sends and stores nothing
const src = fs.readFileSync('prophecy/js/tradmatch.js', 'utf8');
ok(!/fetch\(|XMLHttpRequest|localStorage|sessionStorage|indexedDB|navigator\.sendBeacon|document\.cookie/.test(src), 'tradmatch.js stores or sends data');
console.log(fails ? fails + ' FAILED' : 'tradmatch: all passed');
process.exit(fails ? 1 : 0);
