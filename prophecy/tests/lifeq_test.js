// Life questions tests. Run: node prophecy/tests/lifeq_test.js
const C = require('../js/calc.js'), KP = require('../js/kp.js'), Jm = require('../js/jaimini.js'), Nd = require('../js/nadi.js'), Rd = require('../js/reading.js'), L = require('../js/lifeq.js'), R = require('../data/reading.json');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const YEAR = 365.25 * 864e5, now = Date.UTC(2026, 11, 8);
function run(input, gender, status, level) {
  const ch = C.chart(input), kp = KP.build(ch, input, R), jm = Jm.build(ch), nd = Nd.build(ch, R, gender), ev = Nd.transits(nd, 100);
  const rd = Rd.read(ch, R, { level, now });
  return L.all({ chart: ch, kp, jm, nd, ndApi: Nd, ndEvents: ev, gender, R, rd, level, status, now });
}
const adult = { y: 1988, m: 3, d: 5, hh: 7, mi: 25, lat: 10, lon: 77, tz: 'Asia/Kolkata' };
const A = run(adult, 'female', 'single', 'candid');
ok(A.marriage && A.marriage.votes.length === 4, 'marriage: four traditions vote for a woman with a known birth time');
ok(A.marriage.timing.best.every(w => w.start >= now && w.systems.length === 1) && A.marriage.timing.best.length <= A.marriage.timing.used.length && A.marriage.timing.need === undefined, 'marriage windows: each tradition\'s own next window ahead, at most one each, with no "two agree" rule (HOW, 2026-12-12)');
ok(A.marriage.verdict === undefined && A.marriage.label === undefined && A.marriage.count === undefined, 'marriage: no verdict, label or count of the engine\'s own making');
ok(A.marriage.timing.best.every(w => w.ageFrom >= 16 && w.ageTo <= 50.2), 'marriage windows lie between ages 16 and 50, as in the back-test');
const Mm = run(adult, 'female', 'married', 'candid');
ok(Mm.marriage && Mm.marriage.timing === null, 'married visitors get no marriage timing');
const O = run(adult, 'other', 'single', 'candid');
ok(O.marriage.votes.every(v => v.trad !== 'Nadi') && O.marriage.timing.used.indexOf('Nadi') < 0, 'no Nadi marriage reading or timing for a visitor who does not identify as male or female');
const kid = run({ y: 2015, m: 5, d: 1, hh: 10, mi: 0, lat: 28.61, lon: 77.21, tz: 'Asia/Kolkata' }, 'male', 'unsaid', 'reserved');
ok(kid.marriage === null && kid.children === null, 'an eleven-year-old sees no marriage or children questions');
const Rs = run(adult, 'female', 'single', 'reserved');
ok(!/Struggle|denial/.test(JSON.stringify(Rs.wealth) + JSON.stringify(Rs.marriage)), 'Reserved: no "struggle" or "denial" labels');
ok(A.wealth.grade === undefined && A.wealth.votes.length >= 2 && A.wealth.votes.every(v => v.v === undefined && /\(/.test(v.text)), 'wealth: each tradition\'s own reading with its source, no grade or score (HOW, 2026-12-12)');
ok(A.learning.grade === undefined && A.learning.score === undefined && A.learning.votes.every(v => v.v === undefined && /\(/.test(v.text)), 'learning: each tradition\'s own reading with its source, no grade or score');
ok(![A, Rs].some(x => /graduate|doctorate|degree|school|classroom|average|below|above/i.test(JSON.stringify(x.learning))), 'learning never names a degree level or ranks a person against others');
const txt = JSON.stringify(A) + JSON.stringify(Rs);
ok(!/\b(son|daughter|death|die|widow|affair|fidelity|caste|religion)\b/i.test(txt), 'no child\'s sex, death, fidelity, caste or religion wording');
ok(A.turning === undefined, 'no turning point: it was the engine\'s own pick, with no text behind it (HOW, 2026-12-12)');
// K.N. Rao parameter 1 in the navamsa: used only when the birth time fixes the D9 lagna; adds months, never removes one
{ const Jm = require('../js/jaimini.js'); let only9 = 0, removed = 0, without = 0;
  for (let k = 0; k < 12; k++) {
    const ch = C.chart({ y: 1950 + k, m: 1 + k, d: 3 + k, hh: (k * 5) % 24, mi: (k * 13) % 60, lat: 12 + k, lon: 72 + k, tz: 'Asia/Kolkata' }), J = Jm.build(ch);
    const a = new L.Ctx(ch, null, J, 'male'), b = new L.Ctx(ch, null, J, 'male'); b.d9Stable = true;
    for (let ms = ch.utcMs + 20 * 365.25 * 864e5; ms < ch.utcMs + 40 * 365.25 * 864e5; ms += 30 * 864e5) {
      const ra = a.kn(ms, 'marriage'), rb = b.kn(ms, 'marriage');
      if (!ra && rb) only9++; if (ra && !rb) removed++; if (ra && /navamsa/.test(ra)) without++;
    } }
  ok(only9 > 0 && removed === 0 && without === 0, `K.N. Rao parameter 1 in the navamsa adds ${only9} months over 12 charts, removes none, and is never used without a fixed D9 lagna`); }
console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); process.exit(fails ? 1 : 0);
