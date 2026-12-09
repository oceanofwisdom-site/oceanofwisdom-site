// Tests for the reading: the compiled rules, the safety rules at every level, and known results.
// Run: node prophecy/tests/reading_test.js
const C = require('../js/calc.js'), Rd = require('../js/reading.js'), R = require('../data/reading.json');
const fs = require('fs'), path = require('path');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };

// 1. The compiled library
const unparsed = fs.readFileSync(path.join(__dirname, '../data/reading_unparsed.txt'), 'utf8').split('\n').filter(l => /^(maha|antar) /.test(l));
ok(unparsed.length <= 1, 'at most one condition phrase left unread (' + unparsed.join(' | ') + ')');
const all = JSON.stringify(R);
ok(!/\b(death|die|dies|died|dying|longevity|life ?span|widow\w*|orphan\w*)\b/i.test(all), 'no death or life-span wording anywhere in the reading data');
ok(!/\b(loss|grief) (of|for) (the )?(father|mother|spouse|wife|husband|child|children|son|daughter|brother|sister)\b/i.test(all), 'no veiled loss of a family member');
ok(!/captiv|imprison/i.test(JSON.stringify([R.pratyantar, R.gochara_fx])), 'no imprisonment or captivity in the coming-months texts');
ok(!/\b(miserly|crafty|jealous|spendthrift|bad habits|deceitful|dishonest|cruel|wicked|sinful|immoral|lustful)\b/i.test(JSON.stringify([R.lords, R.inHouse, R.lagna, R.moon])), 'no verdicts on character in the descriptions');
ok(Object.values(R.themes).every(t => R.areas[t]), 'every health theme belongs to a body area');

// 2. Levels and opt-ins
const ch = C.chart({ y: 1988, m: 3, d: 5, hh: 7, mi: 25, lat: 10, lon: 77, tz: 'Asia/Kolkata' });
const now = Date.UTC(2026, 11, 8);
const res = lv => Rd.read(ch, R, { level: lv, now });
const rsv = res('reserved'), cnd = res('candid'), exp = Rd.read(ch, R, { level: 'explicit', now, remedies: true });
ok(rsv.low.length && rsv.low.every(p => !p.bad.length && p.gentle), 'Reserved: difficult periods in gentle words only');
ok(rsv.wellness.themes.length === 0 && rsv.periods.every(p => !p.health || p.health.kind === 'care'), 'Reserved: health only as take-care periods');
ok(rsv.periods.every(p => !p.maraka), 'Reserved: no maraka periods');
ok(cnd.low.some(p => p.bad.length) && cnd.periods.every(p => !p.health || p.health.kind === 'themes'), 'Candid: difficulties named; health as body areas');
ok(cnd.wellness.themes.every(t => t.names.length === 0 && t.from.length >= 2) && cnd.wellness.themes.length <= 4, 'Candid: at most four body areas, each with two or more separate indications, no illness names');
ok(exp.periods.every(p => !p.health || (p.health.kind === 'names' && /see a doctor/.test(p.health.text))), 'Explicit: illness tendencies always carry the see-a-doctor note');
ok(cnd.remedies.length === 0 && rsv.remedies.length === 0 && cnd.periods.every(p => !p.remedies.length), 'remedies never appear unless asked for');
ok(exp.remedies.length > 0, 'remedies appear when asked for');
ok(exp.periods.filter(p => p.maraka).every(p => /medical check-up/.test(p.maraka) && !/death/i.test(p.maraka)), 'maraka is worded as a health caution, never as death');

// 3. Known results for this chart (Pisces Lagna; Jupiter and Venus in Aries, Mars and Saturn in Sagittarius, Sun in Aquarius, waning Moon with Ketu in Virgo)
const jm = cnd.periods.find(p => p.maha === 'Jupiter' && p.antar === 'Mercury'), jk = cnd.periods.find(p => p.maha === 'Jupiter' && p.antar === 'Ketu');
ok(jk && jk.verdict === 'bad' && jk.why.some(w => /6th, 8th or 12th from Jupiter/.test(w.text)) && jk.why.some(w => /with malefics/.test(w.text)), 'Jupiter–Ketu is difficult: Ketu is 6th from Jupiter and joined by the waning Moon (BPHS 56)');
ok(jm && /7th/.test(jm.maraka), 'Jupiter–Mercury is a caution period because Mercury rules the 7th for a Pisces Lagna');
ok(cnd.yogas.some(y => y.id === 'raja' && /exchanged/.test(y.why)), 'Raja yoga: Jupiter and Mars exchange signs (lords of the 1st/10th and 2nd/9th)');
ok(cnd.yogas.some(y => y.id === 'harsha'), 'Harsha yoga: the 6th lord (Sun) is in the 12th');
ok(cnd.areas.length === 12 && cnd.areas[0].items.some(i => /Jupiter is in the 2nd/.test(i.text)), 'twelve life areas; the Lagna lord Jupiter is read in the 2nd');

// 4. Unknown birth time: nothing that needs the Lagna
const moonOnly = Object.assign({}, ch, { ascendant: Object.assign({}, ch.ascendant, { sign: ch.planets[1].sign, chandra: true }) });
const unk = Rd.read(moonOnly, R, { level: 'candid', now });
ok(!unk.lagnaKnown && unk.areas.length === 0 && !unk.nature.some(n => /Lagna/.test(n.title)), 'unknown time: no Lagna, houses or house lords are read');
ok(unk.periods.every(p => !p.maraka && !p.dhana), 'unknown time: no maraka or house-lord period rules');

// 5. Transits
const A = require('../../assets/sky/astronomy.browser.min.js');
const tr = Rd.transits(R, 9 /* a Capricorn Moon */, now, ms => C.siderealPositions(A.MakeTime(new Date(ms))).lon);
ok(tr.some(t => t.planet === 'Jupiter' && C.SIGNS[t.sign] === 'Cancer' && t.house === 7 && !t.good && t.blocked.indexOf('Saturn') >= 0), 'Jupiter in Cancer (7th from a Capricorn Moon) is obstructed by Saturn in the 3rd (vedha, Phaladeepika XXVI)');

console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); process.exit(fails ? 1 : 0);
