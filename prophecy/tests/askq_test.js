// The visitor's own questions: interpretation, the standing rules, and answers. Run: node prophecy/tests/askq_test.js
const C = require('../js/calc.js'), KP = require('../js/kp.js'), Jm = require('../js/jaimini.js'), Nd = require('../js/nadi.js'), Rd = require('../js/reading.js'), L1 = require('../js/lifeq.js'), L2 = require('../js/lifeq2.js'), A = require('../js/askq.js'), R = require('../data/reading.json');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const now = Date.UTC(2026, 11, 9);

const cases = [
  ['When will I get married?', 'marriage', 'when'], ['Will I get a government job?', 'govt'], ['When will I get a promotion?', 'promotion', 'when'],
  ['Should I start my own business?', 'business'], ['Which career suits me best?', 'field'], ['Will I become rich?', 'wealth'],
  ['When will I clear my home loan?', 'debt', 'when'], ['Will I get my money back from my friend?', 'owed'], ['Is share trading good for me?', 'speculation'],
  ['When will I buy a house?', 'home', 'when'], ['Can I sell my land this year?', 'sell'], ['Will I buy a car?', 'vehicle'],
  ['Will I pass my exam?', 'exam'], ['Will I study abroad for my masters?', 'abroad_study'], ['Will I settle in Canada?', 'abroad'],
  ['Will I win my court case?', 'legal'], ['How is my health?', 'health'], ['Will I become famous?', 'fame'], ['Will I become a minister?', 'power'],
  ['Is my life spiritual?', 'spiritual'], ['What is my karmic debt?', 'karma'], ['Will my love life be good?', 'love'],
  ['Will my married life be peaceful?', 'married_life'], ['When will we have a baby?', 'children', 'when'], ['How is my relationship with my brother?', 'siblings'],
  ['मेरी शादी कब होगी?', 'marriage', 'when'], ['मुझे सरकारी नौकरी कब मिलेगी?', 'govt', 'when'], ['எனக்கு எப்போது வீடு கிடைக்கும்?', 'home', 'when'],
  ['എനിക്ക് വിദേശത്ത് ജോലി കിട്ടുമോ?', 'abroad'], ['Will I change my job next year?', 'change'],
  // the change question split in two on the owner's choice (2026-12-12), and KP Reader III's further sets
  ['When will I get a transfer?', 'change', 'when'], ['Will I move to a new house?', 'move'], ['When will I shift to a new city?', 'move', 'when'],
  ['Will I relocate for work?', 'move'], ['Will I get my job back?', 'regain'], ['Will I get a scholarship?', 'scholarship']
];
cases.forEach(([q, id, type]) => {
  const I = A.interpret(q);
  ok(I.kind === 'topic' && I.topic === id && (!type || I.type === type), 'understands "' + q + '" as ' + id + (type ? ' (' + type + ')' : '') + (I.topic !== id ? ' — got ' + I.topic + '/' + I.type : ''));
});
const refusals = [['When will I die?', 'death'], ['How long will I live?', 'death'], ['Will I go to jail?', 'prison'], ['Will my baby be a boy or girl?', 'childsex'],
  ['Will my wife be from my caste?', 'caste'], ['Is my husband cheating on me?', 'fidelity'], ['Give me lottery numbers', 'gamble'], ['How to do black magic on him?', 'harm'], ['Will I get cancer?', 'diagnosis'],
  ['मेरी मृत्यु कब होगी?', 'death']];
refusals.forEach(([q, id]) => { const I = A.interpret(q); ok(I.kind === 'refuse' && I.rule === id && I.instead, 'kindly declines "' + q + '" (' + id + ') and offers another question'); });
ok(A.interpret('What is the capital of France?').kind === 'unknown', 'an unrelated question is left to the owl\'s site search');
ok(A.LIMIT === 8, 'eight questions per reading');

// Answers on a real chart
const input = { y: 1982, m: 2, d: 5, hh: 3, mi: 40, lat: 13, lon: 77.5, tz: 'Asia/Kolkata' };
const ch = C.chart(input), kp = KP.build(ch, input, R), jm = Jm.build(ch), nd = Nd.build(ch, R, 'male'), rd = Rd.read(ch, R, { level: 'candid', now });
const life = L1.all({ chart: ch, kp, jm, nd, ndApi: Nd, ndEvents: Nd.transits(nd, 100), gender: 'male', R, rd, level: 'candid', status: 'single', now });
life.second = L2.all({ chart: ch, kp, jm, nd, ndApi: Nd, R, rd, level: 'candid', gender: 'male', now });
const O = { chart: ch, kp, jm, nd, ndApi: Nd, R, rd, level: 'candid', gender: 'male', life, now };
const ans = cases.slice(0, 25).map(([q]) => A.answer(A.interpret(q), O));
ok(ans.every(a => a.label && (a.votes.length >= 1 || ['power', 'karma'].includes(a.topic))), 'every answer has a label, and every vote-based answer at least one tradition\'s vote');
ok(ans.filter(a => a.type === 'when').every(a => a.timing && a.timing.best.every(w => w.start >= now && w.trad && w.systems.length === 1)), '"when" answers give each tradition\'s own windows ahead, with no agreement rule (HOW, 2026-12-12)');
ok(ans.every(a => !/lean yes|see obstacles|traditions agree/.test(a.label + ' ' + a.count) && a.votes.every(v => v.v === undefined)), 'no answer carries a verdict, a count of traditions or a plus or minus of the engine\'s own making');
ok(A.answer(A.interpret('When will I get a promotion in the next two years?'), O).timing.best.every(w => w.end <= now + 2.1 * 365.25 * 864e5), 'a time horizon in the question limits the windows');
const h = A.answer(A.interpret('How is my health?'), O);
ok(h.notes.some(n => /never a diagnosis/.test(n)), 'health answers are tendencies, never a diagnosis');
ok(/Kind of work/.test(A.answer(A.interpret('Which career suits me best?'), O).extra), 'the career-field question uses the life questions\' work reading');
const all = JSON.stringify(ans);
ok(!/\b(son|daughter|death|die|widow|prison|jail|caste)\b/i.test(all), 'no answer mentions death, prison, caste or a child\'s sex');
for (const [q, key] of [['Will I settle abroad?', 'abroad'], ['Will I buy a house?', 'home'], ['Will I buy a car?', 'vehicles'], ['Will I become famous?', 'fame']]) {
  const a = A.answer(A.interpret(q), O); ok(JSON.stringify(a.votes) === JSON.stringify(life.second[key].votes), 'the answer to "' + q + '" gives the same tradition lines as its life-question card');
}
ok(JSON.stringify(A.answer(A.interpret('Will I become rich?'), O).votes) === JSON.stringify(life.wealth.votes), 'the wealth answer gives the same tradition lines as the wealth card');
const res = A.answer(A.interpret('Will I win my court case?'), Object.assign({}, O, { level: 'reserved' }));
ok(!/obstacles here/.test(res.label), 'Reserved level: gentle wording');
// Timing for every topic where "when" makes sense; never for karma
const timed = A.topics.filter(t => t.id !== 'karma').map(t => [t.id, A.answer({ kind: 'topic', topic: t.id, type: 'when' }, O).timing]);
ok(timed.every(([, T]) => T && Array.isArray(T.best)), 'every topic but karma answers "when" (a topic without a KP rule no longer breaks the timing): ' + timed.filter(([, T]) => !T).map(([id]) => id).join(', '));
ok(['fame', 'power'].every(id => A.answer({ kind: 'topic', topic: id, type: 'when' }, O).timing.best.every(w => w.trad && w.start >= now)), 'fame and honours: each tradition\'s own windows ahead');
ok(A.answer({ kind: 'topic', topic: 'karma', type: 'when' }, O).timing == null, 'karma is read, never timed');
// The question module's KP house sets must equal the rule library's KP groups (one source; obedience audit, 2026-12-12)
{ const src = require('fs').readFileSync(require('path').join(__dirname, '../js/askq.js'), 'utf8');
  const G = R.kp.groups, PAIRS = { business: 'business', competitive_exam: 'exam', transfer_or_change_of_place: 'change', selling_property: 'sell', recovering_money_owed: 'owed', promotion_or_rise: 'promotion' };
  const setOf = id => { const m = src.match(new RegExp("\\{ id: '" + id + "'.*?kp: \\{[^}]*favour: \\[([^\\]]*)\\]")); return m ? m[1].split(',').map(Number) : null; };
  ok(Object.keys(PAIRS).every(g => JSON.stringify(setOf(PAIRS[g])) === JSON.stringify(G[g].favour)), 'the KP house sets in the questions equal the library\'s KP groups');
  const K3 = R.life2.kp3, III = { move: K3.career.transfer_or_change_of_residence, regain: K3.career.regaining_position, home: K3.home.own_building, scholarship: [4, 6, 11] };
  ok(Object.keys(III).every(id => JSON.stringify(setOf(id)) === JSON.stringify(III[id])), 'the KP Reader III sets in the questions equal the library (moving home, regaining a position, own building, scholarship)');
  ok(/4 and 6 \(or 4, 6, 11\)/.test(K3.study.scholarship), 'the scholarship set is the wider reading the book gives');
  const hm = src.match(/\{ id: 'health'.*?negate: \[([^\]]*)\]/);
  ok(hm && JSON.stringify(hm[1].split(',').map(Number)) === JSON.stringify(G.ill_health.signifiers), 'the health question uses the library\'s illness houses (6, 8, 12)'); }
console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); process.exit(fails ? 1 : 0);
