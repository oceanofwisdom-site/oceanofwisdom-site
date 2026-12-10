// Nadi layer tests. Run: node prophecy/tests/nadi_test.js
const C = require('../js/calc.js'), Nd = require('../js/nadi.js'), R = require('../data/reading.json');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const ch = C.chart({ y: 1988, m: 3, d: 5, hh: 7, mi: 25, lat: 10, lon: 77, tz: 'Asia/Kolkata' });
const F = Nd.build(ch, R, 'female'), M = Nd.build(ch, R, 'male'), O = Nd.build(ch, R, 'other');
ok(Nd.partner(O) === null, 'no partner table for a visitor who does not identify as male or female');
ok(Nd.partner(M).karaka === 'Venus' && Nd.partner(F).karaka === 'Mars', 'Venus describes the partner in a man\'s chart, Mars in a woman\'s');
ok(!/⚠|fidelity|indulgence|affair/i.test(JSON.stringify(R.nadi)), 'no marriage-match risk factors in the Nadi data');
const ev = Nd.transits(F, 80);
const jr = ev.filter(e => e.by === 'Jupiter' && e.planet === 'Jupiter').map(e => Math.round(e.age));
ok(jr.slice(0, 5).every((a, i) => Math.abs(a - 12 * (i + 1)) <= 1), 'Jupiter returns to its natal sign at about 12, 24, 36, 48, 60 (' + jr.slice(0, 5).join(', ') + ')');
const dup = ev.some((e, i) => ev.some((f, j) => j > i && f.by === e.by && f.planet === e.planet && Math.abs(f.start - e.start) < 365 * 864e5));
ok(!dup, 'retrograde loops are merged: no contact is counted twice within a year');
ok(ev.every(e => e.end > e.start && (e.endAge - e.age) < (e.by === 'Jupiter' ? 2.2 : 3.6)), 'each stay is about a year (Jupiter) or two and a half years (Saturn)');
ok(!/\b(son|daughter|death|die)\b/i.test(JSON.stringify(ev.map(e => e.text))), 'no prediction of a child\'s sex, and no death');
const sat = ev.filter(e => e.by === 'Saturn' && e.planet === 'Saturn').map(e => Math.round(e.age));
ok(sat.length >= 2 && Math.abs(sat[0] - 29.5) <= 1.5, 'Saturn returns to its natal sign at about 29–30 (' + sat.join(', ') + ')');
const w = Nd.work(F); ok(w.fields.length >= 1 && ['good', 'bad', 'mixed'].includes(w.reading.tone), 'work is read from Saturn with its fields');
const v = Nd.vote(ev, Date.UTC(2023, 0, 1), Date.UTC(2025, 0, 1)); ok([-1, 0, 1].includes(v.vote), 'a period gives a Nadi vote of +1, 0 or −1');
// Hand-built charts for the numbered rules (signs 0 = Aries ...). EXP = experimental mode (rules found only in the
// IJCRME summary); the default is strict textual mode (decisions.json).
const EXP = { strict: false };
function fake(pl) { return { utcMs: 0, planets: Object.keys(pl).map(n => ({ name: n, sign: pl[n][0], retrograde: !!pl[n][1], dignity: pl[n][2] || '' })) }; }
// Rule 18: Mars in Pisces (Jupiter's) and Jupiter retrograde in Aries (Mars's): Mars is read as retrograde too.
const X = Nd.build(fake({ Sun: [4], Moon: [3], Mars: [11], Mercury: [5], Jupiter: [0, 1], Venus: [6], Saturn: [9], Rahu: [2, 1], Ketu: [8, 1] }), R, 'other', EXP);
ok(X.retro.Mars === true && X.exchangeRetro.Mars === 'Jupiter', 'rule 18: a direct planet exchanging signs with a retrograde one is read as retrograde');
// Rule 5: the Moon exalted in Taurus with enemies on both sides (Rahu in Gemini, Saturn in Aries): neither full good nor harm.
const Y = Nd.build(fake({ Sun: [6], Moon: [1, 0, 'exalted'], Mars: [4], Mercury: [7], Jupiter: [10], Venus: [8], Saturn: [0], Rahu: [2, 1], Ketu: [8, 1] }), R, 'other', EXP);
const yk = Nd.karaka(Y, 'Moon'); ok(yk.tone === 'mixed' && yk.why.some(w => /rule 5/.test(w)), 'rule 5: an exalted karaka hemmed in by enemies stays in the middle');
// Rule 8: exalted with no planets around it is neutral.
const Z = Nd.build(fake({ Sun: [0, 0, 'exalted'], Moon: [3], Mars: [3], Mercury: [3], Jupiter: [3], Venus: [3], Saturn: [3], Rahu: [3, 1], Ketu: [9, 1] }), R, 'other', EXP);
ok(Nd.karaka(Z, 'Sun').why.some(w => /rule 8/.test(w)), 'rule 8: an exalted karaka with no planets around it is neutral');
// Saturn's aspect by Rao's definition (3rd, 7th, 11th from the natal planet), only to Jupiter, Venus and the Sun.
const FX = Nd.build(ch, R, 'female', EXP), asp = Nd.transits(FX, 80).filter(e => e.by === 'Saturn' && e.aspect);
ok(asp.length > 0 && asp.every(e => ['Jupiter', 'Venus', 'Sun'].includes(e.planet) && [3, 7, 11].includes(((e.sign - FX.natalSign[e.planet] + 12) % 12) + 1)), 'Saturn aspects natal Jupiter, Venus or the Sun from the 3rd, 7th or 11th (' + asp.length + ' in 80 years)');
// Exchange (rules 11-17): both planets are read in their own signs; debility removed; transits stay on birth signs.
const XC = Nd.build(fake({ Sun: [4], Moon: [7, 0, 'debilitated'], Mars: [3, 0, 'debilitated'], Mercury: [5], Jupiter: [8], Venus: [6], Saturn: [9], Rahu: [2, 1], Ketu: [8, 1] }), R, 'other', EXP);
ok(XC.sign.Moon === 3 && XC.sign.Mars === 7 && XC.dig.Moon === 'own sign' && XC.dig.Mars === 'own sign' && XC.natalSign.Moon === 7, 'rule 15: the Moon in Scorpio and Mars in Cancer exchange: both read in their own signs, debility removed');
// Rule 14: a retrograde karaka takes the planets in the sign behind it as company.
const RT = Nd.build(fake({ Sun: [0], Moon: [7], Mars: [2], Mercury: [1], Jupiter: [8, 1], Venus: [5], Saturn: [4], Rahu: [7, 1], Ketu: [1, 1] }), R, 'other', EXP);
ok(Nd.karaka(RT, 'Jupiter').around.some(x => x.planet === 'Moon' && /rule 14/.test(x.place)), 'rule 14: retrograde Jupiter in Sagittarius meets the Moon and Rahu in Scorpio');
// Rule 10: Jupiter and Saturn on opposite sides of the node axis.
ok(Nd.work(RT).outside && Nd.work(RT).outside.away === true, 'rule 10: Jupiter and Saturn on opposite sides of Rahu-Ketu - work set outside');
// Strict textual mode (the default): the secondary-only rules do not run.
ok(R.nadi.strict_textual_mode === true && F.strict === true, 'strict textual mode is the default (decisions.json)');
ok(!ev.some(e => e.aspect), 'strict: no Saturn-aspect timing (the trigger is stated by the summary, not by Rao)');
{ const S = Nd.build(fake({ Sun: [0, 0, 'exalted'], Moon: [3], Mars: [3], Mercury: [3], Jupiter: [3], Venus: [3], Saturn: [3], Rahu: [3, 1], Ketu: [9, 1] }), R, 'other');
  ok(!Nd.karaka(S, 'Sun').why.some(w => /rule 8/.test(w)), 'strict: rule 8 does not run (Rao: exalted Mars all alone gives great fame)'); }
{ const S = Nd.build(fake({ Sun: [4], Moon: [7, 0, 'debilitated'], Mars: [3, 0, 'debilitated'], Mercury: [5], Jupiter: [8], Venus: [6], Saturn: [9], Rahu: [2, 1], Ketu: [8, 1] }), R, 'other');
  ok(S.sign.Moon === 3 && S.sign.Mars === 7 && S.dig.Moon === 'debilitated', 'strict: an exchange reads both planets in their own signs (Rao), but debility is not removed (Rao: not wholly)'); }
{ const S = Nd.build(fake({ Sun: [0], Moon: [7], Mars: [2], Mercury: [1], Jupiter: [8, 1], Venus: [5], Saturn: [4], Rahu: [7, 1], Ketu: [1, 1] }), R, 'other');
  ok(Nd.work(S).outside === null && Nd.karaka(S, 'Jupiter').around.some(x => /rule 14/.test(x.place)), 'strict: rule 10 off; rule 14 on (Rao: a retrograde planet aspects the rear sign)'); }
console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); process.exit(fails ? 1 : 0);
