// The sky ahead: sidereal sign changes of the slow grahas and eclipses, checked against widely published dates.
// Run: node prophecy/tests/sky_ahead_test.js
const S = require('../js/sky-ahead.js');
let fails = 0;
const ok = (cond, msg) => { console.log((cond ? 'PASS ' : 'FAIL ') + msg); if (!cond) fails++; };
const day = ms => new Date(ms).toISOString().slice(0, 10);
const near = (ms, iso, days) => Math.abs(ms - Date.parse(iso)) <= days * 86400000;

const from = Date.UTC(2025, 0, 1), to = Date.UTC(2026, 11, 31);

// Saturn into Pisces, 29 March 2025 (Lahiri; the Shani peyarchi of 2025).
const sat = S.ingresses('Saturn', from, to);
const satPis = sat.find(x => x.toName === 'Pisces' && !x.backward);
ok(satPis && near(satPis.at, '2025-03-29T00:00Z', 1), 'Saturn enters Pisces on ' + (satPis && day(satPis.at)) + ' (published: 2025-03-29)');

// Jupiter into Gemini, 14 May 2025.
const jup = S.ingresses('Jupiter', from, to);
const jupGem = jup.find(x => x.toName === 'Gemini' && !x.backward);
ok(jupGem && near(jupGem.at, '2025-05-14T00:00Z', 1), 'Jupiter enters Gemini on ' + (jupGem && day(jupGem.at)) + ' (published: 2025-05-14)');
ok(jup.some(x => x.toName === 'Cancer'), 'Jupiter reaches Cancer, its exaltation sign, later in 2025');

// Rahu (mean node) into Aquarius, 18 May 2025; Ketu into Leo with it.
const rahu = S.ingresses('Rahu', from, to);
const rAq = rahu.find(x => x.toName === 'Aquarius');
ok(rAq && near(rAq.at, '2025-05-18T00:00Z', 2), 'Rahu enters Aquarius on ' + (rAq && day(rAq.at)) + ' (published: 2025-05-18)');
ok(rahu.every(x => !x.backward), 'Rahu is never marked as moving backwards: its normal motion is backwards');

// Eclipses: total lunar 7 Sep 2025, seen from India; partial solar 21 Sep 2025, not seen from India;
// total lunar 3 Mar 2026 (moonrise in India).
const ecl = S.eclipses(from, to);
const l1 = ecl.find(x => x.kind === 'lunar' && day(x.at) === '2025-09-07');
ok(l1 && l1.type === 'total' && l1.india, 'Lunar eclipse of 7 Sep 2025: total, seen from India');
const s1 = ecl.find(x => x.kind === 'solar' && Math.abs(x.at - Date.parse('2025-09-21T19:40Z')) < 86400000);
ok(s1 && s1.type === 'partial' && !s1.india, 'Solar eclipse of 21 Sep 2025: partial, not seen from India');
const l2 = ecl.find(x => x.kind === 'lunar' && day(x.at) === '2026-03-03');
ok(l2 && l2.type === 'total' && l2.india, 'Lunar eclipse of 3 Mar 2026: total, seen from India at least in part');

const s27 = S.eclipses(Date.UTC(2027, 6, 1), Date.UTC(2027, 8, 1)).find(x => x.kind === 'solar');
ok(s27 && s27.type === 'total' && s27.india && s27.indiaType === 'partial', 'Solar eclipse of 2 Aug 2027: total on its path, partial from India');

const all = S.ahead(from, 24);
ok(all.length > 8 && all.every((x, i) => !i || all[i - 1].at <= x.at), 'ahead() lists ' + all.length + ' events in date order');

console.log(fails ? fails + ' failed' : 'all passed');
process.exit(fails ? 1 : 0);
