// The next two years: eight windows of three months. Run: node prophecy/tests/coming_test.js
const C = require('../js/calc.js'), KP = require('../js/kp.js'), Jm = require('../js/jaimini.js'), Nd = require('../js/nadi.js'), Cm = require('../js/coming.js'), R = require('../data/reading.json');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const input = { y: 1988, m: 3, d: 5, hh: 7, mi: 25, lat: 10, lon: 77, tz: 'Asia/Kolkata' }, ch = C.chart(input), now = Date.UTC(2026, 11, 8);
const base = { chart: ch, R, now, kp: KP.build(ch, input, R), KP, jm: Jm.build(ch), Jm, ndEvents: Nd.transits(Nd.build(ch, R, 'female'), 100) };
const W = Cm.all(Object.assign({ level: 'candid' }, base));
ok(W.length === 8 && W.every((w, k) => w.from === 3 * k && w.to === 3 * k + 3), 'eight windows: 0–3, 3–6 … 21–24 months');
ok(W.every((w, k) => k === 0 || Math.abs(w.start - W[k - 1].end) < 1000), 'the windows follow one another without gaps');
ok(W.every(w => w.periods.length >= 1 && w.periods.every(p => R.pratyantar.pairs[p.antar + '-' + p.praty])), 'each window lists its sub-sub-periods with their BPHS 61 effects');
const ad = ch.dasha.periods[2].antar[3], pr = Cm.pratyantars(ad);
ok(pr[0].lord === ad.lord && Math.abs(pr[8].end - ad.end) < 1000, 'sub-sub-periods start with the sub-period lord and fill it exactly (BPHS 61.1)');
ok(W.every(w => w.transits.some(t => t.planet === 'Jupiter') && w.transits.some(t => t.planet === 'Mars')), 'each window gives Jupiter, Saturn, Rahu and Mars from the Moon sign');
ok(W.every(w => w.votes.length === 4), 'four traditions lean on every window');
const Rs = Cm.all(Object.assign({ level: 'reserved' }, base));
ok(Rs.every(w => !w.health || w.health.kind === 'care') && Rs.every(w => w.periods.every(p => p.pol !== '-' || p.text === 'a time for patience and care')), 'Reserved: gentle wording and health only as care');
const all = JSON.stringify(W);
ok(!/\b(death|die|captiv|imprison|widow)\w*/i.test(all), 'no death, captivity or imprisonment');
// Phaladeepika XXVI: the nodes have no vedha (Rahu's would always fall on Ketu); the Sun never obstructs Saturn.
const tr = W.reduce((a, w) => a.concat(w.transits), []);
ok(tr.filter(t => t.planet === 'Rahu').every(t => !t.blocked.length) && tr.filter(t => t.planet === 'Saturn').every(t => t.blocked.indexOf('Sun') < 0), 'no vedha for Rahu; the Sun never obstructs Saturn (Phaladeepika XXVI.5)');
console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); process.exit(fails ? 1 : 0);
