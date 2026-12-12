// Questions about what has already happened (owner, 2026-12-12; audits/PAST_EVENTS_QUESTIONS_PLAN.md).
// The answers may only leave out a "when" the visitor has lived, or add a note: every verdict, vote and source stays the same.
// Run: node prophecy/tests/past_test.js
const fs = require('fs'), path = require('path');
const C = require('../js/calc.js'), KP = require('../js/kp.js'), Jm = require('../js/jaimini.js'), Nd = require('../js/nadi.js'), Rd = require('../js/reading.js'), L1 = require('../js/lifeq.js'), L2 = require('../js/lifeq2.js'), A = require('../js/askq.js'), R = require('../data/reading.json');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const now = Date.UTC(2026, 11, 12);
const input = { y: 1982, m: 2, d: 5, hh: 3, mi: 40, lat: 13, lon: 77.5, tz: 'Asia/Kolkata' };
const ch = C.chart(input), kp = KP.build(ch, input, R), jm = Jm.build(ch), nd = Nd.build(ch, R, 'male'), rd = Rd.read(ch, R, { level: 'candid', now }), ev = Nd.transits(nd, 100);
function run(past) {
  const life = L1.all({ chart: ch, kp, jm, nd, ndApi: Nd, ndEvents: ev, gender: 'male', R, rd, level: 'candid', status: 'single', past, now });
  life.second = L2.all({ chart: ch, kp, jm, nd, ndApi: Nd, R, rd, level: 'candid', gender: 'male', past, now });
  return life;
}
const none = { kids: 'unsaid', ownhome: 'unsaid', workfield: 'unsaid', livabroad: 'unsaid' };
const all = { kids: 'yes', ownhome: 'yes', workfield: 'Business, trade and finance', livabroad: 'yes' };
const a = run(none), b = run(all), z = run(undefined);
ok(a.children && a.children.best && !a.haveChildren, 'no answer: the years the texts favour for children are shown');
ok(b.children === null && b.haveChildren === true, '"I have children": the years for children are left out');
ok(a.second.home.timing && !a.second.home.owned, 'no answer: the windows for buying a home are shown');
ok(b.second.home.timing === null && b.second.home.owned === true, '"I own my home": the windows for buying one are left out');
ok(JSON.stringify(z.children) === JSON.stringify(a.children) && JSON.stringify(z.second.home.timing) === JSON.stringify(a.second.home.timing), 'a reading with no answers at all is the same as one with "Prefer not to say"');
const strip = s => { const o = JSON.parse(JSON.stringify(s)); delete o.home.timing; delete o.home.owned; return o; };
ok(JSON.stringify(strip(a.second)) === JSON.stringify(strip(b.second)), 'every verdict, vote and source of the second set is the same whatever is answered');
['marriage', 'wealth', 'learning', 'growth', 'turning'].forEach(k => ok(JSON.stringify(a[k]) === JSON.stringify(b[k]), k + ': unchanged by the answers'));
// The Ask box follows the same answers
function ask(q, past, life) { return A.answer(A.interpret(q), { chart: ch, kp, jm, nd, ndApi: Nd, R, rd, level: 'candid', gender: 'male', life, past, now }); }
const c0 = ask('When will we have a baby?', none, a), c1 = ask('When will we have a baby?', all, b);
ok(c0.timing && c1.timing === null && c1.notes.some(n => /have children/.test(n)), 'Ask box: "when will we have a baby" gives no years after "I have children", and says why');
ok(c0.verdict === c1.verdict && JSON.stringify(c0.votes) === JSON.stringify(c1.votes), 'Ask box: the children verdict is the same either way');
const h0 = ask('When will I buy a house?', none, a), h1 = ask('When will I buy a house?', all, b);
ok(h0.timing && h1.timing === null && h1.notes.some(n => /own your home/.test(n)) && h0.verdict === h1.verdict, 'Ask box: no window for buying a home after "I own my home"; verdict unchanged');
const ab0 = ask('Will I settle in Canada?', none, a), ab1 = ask('Will I settle in Canada?', all, b);
ok(ab0.verdict === ab1.verdict && ab1.notes.some(n => /live abroad/.test(n)), 'Ask box: living abroad keeps its verdict and adds the visitor\'s answer as a note');
// The form: four optional questions, "Prefer not to say" first chosen, asked of adults only, kept on the device
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8'), app = fs.readFileSync(path.join(__dirname, '../js/app.js'), 'utf8');
['kids', 'ownhome', 'livabroad'].forEach(n => ok(new RegExp('name="' + n + '" value="unsaid" checked').test(html), 'form: ' + n + ' starts at "Prefer not to say"'));
ok(/<select id="f-workfield"><option value="unsaid">Prefer not to say<\/option>/.test(html), 'form: the work field starts at "Prefer not to say"');
ok(/if \(minor\(v\.date\)\) return \{ kids: 'unsaid', ownhome: 'unsaid', workfield: 'unsaid', livabroad: 'unsaid' \}/.test(app) && /b\.hidden = minor\(/.test(app), 'form: a birth date under 18 is asked none of the four, and any answer is ignored');
ok(/'kids', 'ownhome', 'workfield', 'livabroad'\]/.test(app) && !/fetch\([^)]*(kids|ownhome|livabroad)/.test(app), 'the answers are saved only with the form on this device');
ok(!/sex|gender/i.test((html.match(/<div id="pe-past"[\s\S]*?<\/div>\n<\/div>/) || [''])[0]), 'form: the children question never asks a child\'s sex');
console.log(fails ? fails + ' failure(s)' : 'all passed'); process.exit(fails ? 1 : 0);
