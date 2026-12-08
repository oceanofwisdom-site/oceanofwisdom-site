// Life questions tests. Run: node prophecy/tests/lifeq_test.js
const C = require('../js/calc.js'), KP = require('../js/kp.js'), Jm = require('../js/jaimini.js'), Nd = require('../js/nadi.js'), Rd = require('../js/reading.js'), L = require('../js/lifeq.js'), R = require('../data/reading.json');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const YEAR = 365.25 * 864e5, now = Date.UTC(2026, 11, 8);
function run(input, gender, status, level) {
  const ch = C.chart(input), kp = KP.build(ch, input, R), jm = Jm.build(ch), nd = Nd.build(ch, R, gender), ev = Nd.transits(nd, 100);
  const rd = Rd.read(ch, R, { level, now });
  return L.all({ chart: ch, kp, jm, nd, ndApi: Nd, ndEvents: ev, gender, R, rd, level, status, now });
}
const adult = { y: 1988, m: 3, d: 14, hh: 6, mi: 45, lat: 8.4855, lon: 76.9492, tz: 'Asia/Kolkata' };
const A = run(adult, 'female', 'single', 'candid');
ok(A.marriage && A.marriage.votes.length === 4, 'marriage: four traditions vote for a woman with a known birth time');
ok(A.marriage.timing.best.every(w => w.max >= 2 && w.start >= now), 'every marriage window lies ahead and has at least two traditions agreeing');
ok(A.marriage.timing.best.every(w => w.ageFrom >= 16 && w.ageTo <= 50.2), 'marriage windows lie between ages 16 and 50, as in the back-test');
const Mm = run(adult, 'female', 'married', 'candid');
ok(Mm.marriage && Mm.marriage.timing === null, 'married visitors get no marriage timing');
const O = run(adult, 'other', 'single', 'candid');
ok(O.marriage.votes.every(v => v.trad !== 'Nadi') && O.marriage.timing.used.indexOf('Nadi') < 0, 'no Nadi marriage reading or timing for a visitor who does not identify as male or female');
const kid = run({ y: 2015, m: 5, d: 1, hh: 10, mi: 0, lat: 28.61, lon: 77.21, tz: 'Asia/Kolkata' }, 'male', 'unsaid', 'reserved');
ok(kid.marriage === null && kid.children === null, 'an eleven-year-old sees no marriage or children questions');
const Rs = run(adult, 'female', 'single', 'reserved');
ok(!/Struggle|denial/.test(Rs.wealth.label + Rs.marriage.label), 'Reserved: no "struggle" or "denial" labels');
ok(['Great wealth (maha-dhana)', 'Comfortable wealth', 'Moderate wealth', 'Wealth comes with struggle'].includes(A.wealth.label), 'wealth uses the four text grades');
ok(['High learning', 'Good learning', 'Ordinary learning', 'Learning through life'].includes(A.learning.label), 'learning uses the four grades');
const txt = JSON.stringify(A) + JSON.stringify(Rs);
ok(!/\b(son|daughter|death|die|widow|affair|fidelity|caste|religion)\b/i.test(txt), 'no child\'s sex, death, fidelity, caste or religion wording');
ok(A.turning && A.turning.year >= 2026 && A.turning.why.length, 'a turning point year ahead, with its reasons');
console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); process.exit(fails ? 1 : 0);
