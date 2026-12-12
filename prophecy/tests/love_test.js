// Love life over time: periods, the visitor's own past answers, and a relationship's beginning.
// Run: node prophecy/tests/love_test.js
const C = require('../js/calc.js'), KP = require('../js/kp.js'), Lv = require('../js/love.js'), R = require('../data/reading.json');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const now = Date.UTC(2026, 11, 9), YEAR = 365.25 * 864e5;
const charts = [
  { y: 1982, m: 2, d: 5, hh: 3, mi: 40, lat: 13, lon: 77.5, tz: 'Asia/Kolkata' },
  { y: 1995, m: 1, d: 26, hh: 11, mi: 5, lat: 19.07, lon: 72.88, tz: 'Asia/Kolkata' },
  { y: 1969, m: 8, d: 2, hh: 17, mi: 30, lat: 28.61, lon: 77.21, tz: 'Asia/Kolkata' },
  { y: 1988, m: 3, d: 5, hh: 7, mi: 25, lat: 10, lon: 77, tz: 'Asia/Kolkata' }
];
const runs = [];
charts.forEach((inp, i) => ['male', 'female', 'other'].forEach(g => {
  const ch = C.chart(inp), kp = KP.build(ch, inp, R);
  runs.push({ g, ch, T: Lv.timeline({ chart: ch, kp, gender: g, now }) });
}));
ok(runs.every(r => r.T.periods.every(p => p.end > r.ch.utcMs + 15 * YEAR && p.start < now + 5 * YEAR)), 'every period lies between age 15 and five years ahead');
ok(runs.every(r => r.T.periods.every(p => ['commitment', 'reunion', 'romance', 'strain'].includes(p.kind))), 'every period is commitment, reunion, romance or strain');
ok(runs.every(r => r.T.periods.every(p => p.on[0] === 'KP')), 'a period is listed on the KP reading; Nadi stands beside it');
ok(runs.every(r => r.T.periods.every(p => p.karmic === undefined && p.why.Parashara === undefined)), 'no karmic marks and no Parashara link (removed: no source)');
ok(runs.every(r => r.T.periods.every(p => p.why.KP)), 'every listed period is read by KP Reader IV');
ok(runs.filter(r => r.g === 'other').every(r => r.T.periods.every(p => !p.why.Nadi)), 'no Nadi partner-karaka reading for a visitor who does not identify as male or female');
ok(runs.every(r => r.T.periods.length <= 14), 'the timeline is selective (at most 14 periods across the years read)');
ok(Lv.timeline({ chart: runs[0].ch, kp: null, gender: 'male', now }).needsTime, 'without a birth time (no KP cusps) the timeline asks for one');

// Calibration: answers that match KP exactly make KP the best
const T = runs[0].T, past = T.periods.filter(p => p.when === 'past');
const ans = {}; past.slice(0, 3).forEach(p => { ans[p.start] = 'yes'; });
const cal = Lv.calibrate(T, ans);
ok(cal && cal.answered === 3 && cal.by.KP.hit === 3, 'three "yes" answers on KP-marked periods count as three KP matches');
ok(Lv.calibrate(T, {}) === null, 'no answers, no calibration');
const c2 = Lv.calibrate({ periods: [{ start: 1, why: { KP: 'x', Nadi: 'y' } }] }, { 1: 'yes' });
ok(c2.best === null, 'when two traditions match equally, none is named best');
const skip = {}; past.slice(0, 2).forEach(p => { skip[p.start] = 'skip'; });
ok(Lv.calibrate(T, skip) === null, '"Prefer not to say" answers are not counted');

// A relationship's beginning
const p0 = T.periods[0], b = Lv.beginning(T, p0.start + 864e5, 'candid');
ok(b.period === p0 && b.text.length > 40, 'a beginning inside a listed period is read from that period');
const quiet = Lv.beginning(T, runs[0].ch.utcMs + 1 * YEAR, 'candid');
ok(!quiet.period && /do not single out/.test(quiet.text), 'a beginning outside every listed period is called quiet, not good or bad');
const all = JSON.stringify(runs.map(r => r.T)) + JSON.stringify(b);
ok(!/\b(violent|cheat\w*|affair|unfaithful|fidelity|death|die|divorce)\b/i.test(all), 'no violence, cheating, affair, fidelity, death or divorce wording');
// A relationship that ended
const strainP = T.periods.find(p => p.kind === 'strain'), loveKinds = [{ text: 'KP: a love marriage, with someone you meet yourself (Venus, the deciding sub-lord, rules house 5).' }];
const e0 = Lv.ending(T, null, [], 'candid', now);
ok(e0 && /do not single out a love marriage/.test(e0.text) && /No classical text says that a past heartbreak itself makes a love marriage more likely/.test(e0.text), 'without a date: the chart\'s own love-marriage reading, and the honest note that a past heartbreak changes nothing in the texts');
const e1 = Lv.ending(T, null, loveKinds, 'candid', now);
ok(e1.loveSigns === 1 && /still stand/.test(e1.text), 'love-marriage signs in the chart are named and said to still stand');
if (strainP) {
  const e2 = Lv.ending(T, strainP.start + 864e5, [], 'candid', now), e3 = Lv.ending(T, strainP.start + 864e5, [], 'reserved', now);
  ok(e2.period === strainP && /period of strain/.test(e2.text), 'an ending inside a strain period is read from that period');
  ok(!/strain/.test(e3.text) && /testing period/.test(e3.text), 'Reserved: gentle wording, no "strain"');
}
ok(Lv.ending(T, runs[0].ch.utcMs + 1 * YEAR, [], 'candid', now).period === null, 'an ending outside every listed period is not read as good or bad');
ok([e0, e1].every(e => !/\b(death|die|cheat|unfaithful|fault|blame)\b/i.test(e.text)), 'no blame, fidelity or death words');
console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); process.exit(fails ? 1 : 0);
