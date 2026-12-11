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
ok(!/captiv|imprison|\bjail/i.test(all), 'no imprisonment or captivity anywhere in the reading data');
ok(!/\b(sons?|daughters?)\b/i.test(all), "never a child's sex anywhere in the reading data");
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
ok(cnd.yogas.some(y => y.id === 'raja' && /Mars/.test(y.why) && /exchanged/.test(y.why)), 'BPHS 34.15 with 34.2-7: the Jupiter-Mars exchange is a Raja yoga - Mars also rules the 2nd, but only the 3rd, 6th and 11th are evil houses (the 2nd depends on association)');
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

// 5. Audit fixes (rule fidelity)
{ const ch = C.chart({ y: 1988, m: 3, d: 5, hh: 7, mi: 25, lat: 10, lon: 77, tz: 'Asia/Kolkata' }), cx = new Rd.Ctx(ch, {});
  const signOf = n => cx.sign(n), h = (a, b) => ((signOf(b) - signOf(a) + 12) % 12) + 1;
  const names = C.GRAHAS.filter(n => n !== 'Rahu');
  ok(names.every(n => cx.aspects('Rahu', n) === (h('Rahu', n) === 7)) && C.GRAHAS.filter(n => n !== 'Ketu').every(n => cx.aspects('Ketu', n) === (h('Ketu', n) === 7)),
    'Rahu and Ketu aspect the 7th only (BPHS 26.2-5 gives them no other aspect)');
  // BPHS 47.5-6: the general rule reads the lord's place at the start of the period
  const md = ch.dasha.periods[2], ad = md.antar[3], st = cx.atStart(ad.lord, ad.start), lonThen = C.positionsAt(ad.start)[ad.lord];
  ok(Math.abs(st.lon - lonThen) < 1e-9 && st.dignity === C.dignity(ad.lord, lonThen), 'the general dasha rule (BPHS 47.5-6) uses the lord\'s position when the period begins');
  const j = cx.judge({ goodWhen: [], badWhen: [] }, ad.lord, md.lord, ad.start);
  ok(j.general && j.why.every(w => /when the period begins/.test(w.text)), 'the reason given says it is the position when the period begins'); }
// Phaladeepika XXVI gives no vedha for Rahu: a good Rahu transit is no longer always blocked by Ketu
{ const fixed = { Sun: 0, Moon: 0, Mars: 0, Mercury: 0, Jupiter: 100, Venus: 0, Saturn: 200, Rahu: 65, Ketu: 245 };
  const tr2 = Rd.transits(R, 0 /* Aries Moon */, now, () => fixed), rh = tr2.find(t => t.planet === 'Rahu');
  ok(rh && rh.house === 3 && rh.good && !rh.blocked.length, 'Rahu in the 3rd from the Moon is good and not obstructed by Ketu in the 9th'); }

// Jataka Parijata VII.116, second form: the Moon aspected by Venus, Jupiter and Mercury (Jupiter by its 9th aspect,
// not in an angle from the Moon), none debilitated or combust.
{ const signs = { Sun: 7, Moon: 0, Mars: 10, Mercury: 6, Jupiter: 4, Venus: 6, Saturn: 2, Rahu: 3, Ketu: 9 };
  const fk = Object.assign({}, ch, { planets: ch.planets.map(p => Object.assign({}, p, { sign: signs[p.name], lon: signs[p.name] * 30 + 10, house: ((signs[p.name] - ch.ascendant.sign + 12) % 12) + 1, combust: false, dignity: "neutral's sign" })) });
  const y = Rd.read(fk, R, { level: 'candid', now }).yogas.find(x => x.id === 'gajakesari_basic');
  ok(y && /aspected by Venus, Jupiter and Mercury/.test(y.why), 'Gaja Kesari, Jataka Parijata VII.116 second form: the Moon aspected by Venus, Jupiter and Mercury'); }
// 'and' versus 'or' as the verses have them (full audit, Phase 1): a trailing qualifier binds the whole list.
{ const A = R.antar, top = (r, side, i) => Object.keys(r[side][i || 0].if)[0];
  ok(top(R.maha.Rahu, 'goodWhen', 1) === 'and' && top(A.Jupiter.Venus, 'goodWhen') === 'and' && top(A.Jupiter.Mars, 'goodWhen', 1) === 'and'
    && top(A.Mars.Mars, 'goodWhen', 2) === 'and' && top(A.Rahu.Mars, 'badWhen') === 'and' && top(A.Sun.Saturn, 'goodWhen', 1) === 'and',
    'BPHS 47.40-43, 56.39-43, 56.67-68, 54.3-4, 55.80-82, 52.40-42: the qualifier applies to the whole list ("and")'); }
// BPHS 34.17: a node in an angle joined with a trine lord is a yoga karaka. Aries Lagna; Rahu in Cancer (4th) with the
// Sun (5th lord).
{ const signs = { Sun: 3, Moon: 6, Mars: 10, Mercury: 1, Jupiter: 2, Venus: 7, Saturn: 11, Rahu: 3, Ketu: 9 };
  const fk = Object.assign({}, ch, { ascendant: Object.assign({}, ch.ascendant, { sign: 0, lon: 10 }), planets: ch.planets.map(p => Object.assign({}, p, { sign: signs[p.name], lon: signs[p.name] * 30 + 10, house: signs[p.name] + 1, combust: false, dignity: "neutral's sign" })) });
  const y = Rd.read(fk, R, { level: 'candid', now }).yogas.find(x => x.id === 'raja');
  ok(y && /Rahu, in the 4th house, is joined by Sun/.test(y.why) && /34\.17/.test(y.why), 'BPHS 34.17: Rahu in an angle joined by a trine lord is a yoga karaka'); }
// Kemadruma (BPHS 37.11-13 with Garga's 'vina candram'): the Moon alone in an angle does not cancel it; another planet in
// an angle does. Aries Lagna, Moon in Cancer (4th), Mars-Saturn in the 6th, 8th, 9th, 11th and 12th.
{ const mk = extra => { const signs = Object.assign({ Sun: 0, Moon: 3, Mars: 5, Mercury: 7, Jupiter: 8, Venus: 10, Saturn: 11, Rahu: 1, Ketu: 7 }, extra);
    const fk = Object.assign({}, ch, { ascendant: Object.assign({}, ch.ascendant, { sign: 0, lon: 10 }), planets: ch.planets.map(p => Object.assign({}, p, { sign: signs[p.name], lon: signs[p.name] * 30 + 10, house: signs[p.name] + 1, combust: false, dignity: "neutral's sign" })) });
    return Rd.read(fk, R, { level: 'candid', now }).yogas.some(x => x.id === 'kemadruma'); };
  ok(mk({}) && !mk({ Saturn: 9 }), 'Kemadruma: the Moon alone in an angle does not cancel it (Garga, BPHS 37.11-13); Saturn in the 10th does'); }
// Uttara Kalamrita VI (p. 154): a Rahu or Ketu sub-period takes the strength of the node's sign lord (owner, 2026-12-11).
{ const NOW = Date.UTC(2026, 11, 10);
  const pal = Rd.read(C.chart({ y: 1952, m: 9, d: 9, hh: 15, mi: 30, lat: 10.77, lon: 76.65, tz: 'Asia/Kolkata' }), R, { level: 'explicit', lagnaStable: true, now: NOW });
  const mk = pal.periods.find(p => p.maha === 'Mercury' && p.antar === 'Ketu');
  ok(mk && mk.verdict === 'good' && mk.why.some(w => w.dir === '+' && /sign of Moon, which is strong/.test(w.text) && /Uttara Kalamrita VI/.test(w.src)), 'Uttara Kalamrita VI: Ketu in the Moon\'s sign, the Moon strong - the Mercury-Ketu period leans good');
  const syd = Rd.read(C.chart({ y: 2004, m: 2, d: 29, hh: 23, mi: 59, lat: -33.87, lon: 151.21, tz: 'Australia/Sydney' }), R, { level: 'explicit', lagnaStable: true, now: NOW });
  const jk = syd.periods.find(p => p.maha === 'Jupiter' && p.antar === 'Ketu');
  ok(jk && jk.verdict === 'mixed' && jk.why.some(w => w.dir === '−' && /sign of Venus, which is weak/.test(w.text)), 'Uttara Kalamrita VI: Ketu in a weak Venus\'s sign turns a good Jupiter-Ketu period mixed');
  ok(pal.periods.concat(syd.periods).every(p => (p.antar === 'Rahu' || p.antar === 'Ketu') || !p.why.some(w => /Uttara Kalamrita VI/.test(w.src || ''))), 'the sign-lord rule touches only Rahu and Ketu periods'); }
// The verses for each ascendant decide over the general raja-yoga rule (BPHS 34.19-42 with Laghu Parashari, Row 1900;
// audits/LAGHU_PARASHARI_COMPARISON.md). A made-up chart puts the pair together in the 2nd house.
{ const K = require('../js/config.js');
  const base = C.chart({ y: 1985, m: 6, d: 15, hh: 6, mi: 10, lat: 13.08, lon: 80.27, tz: 'Asia/Kolkata' });
  const chartFor = (lag, a, b) => { const others = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'].filter(n => n !== a && n !== b);
    const s = (lag + 1) % 12, place = { [a]: s, [b]: s }; let k = 5; others.forEach(n => { place[n] = (lag + k) % 12; k = (k + 1) % 12; if (k === 1) k = 2; });
    return Object.assign({}, base, { ascendant: Object.assign({}, base.ascendant, { sign: lag, lon: lag * 30 + 10 }),
      planets: base.planets.map(p => Object.assign({}, p, { sign: place[p.name], lon: place[p.name] * 30 + 12, house: ((place[p.name] - lag + 12) % 12) + 1, combust: false, retrograde: false, dignity: C.dignity(p.name, place[p.name] * 30 + 12) })) }); };
  const raja = (lag, a, b) => new RegExp(a + ' \\(lord[^)]*\\) and ' + b + '|' + b + ' \\(lord[^)]*\\) and ' + a).test(Rd.read(chartFor(lag, a, b), R, { level: 'candid', lagnaStable: true, now }).yogas.filter(y => y.id === 'raja').map(y => y.why).join(' '));
  ok(!raja(2, 'Jupiter', 'Saturn'), 'Gemini: Jupiter with Saturn gives no raja yoga, as for Aries (BPHS 34.25-26; Laghu Parashari 46)');
  ok(raja(3, 'Mars', 'Jupiter'), 'Cancer: Jupiter with Mars gives raja yoga although Jupiter owns the 6th (BPHS 34.27-28; Laghu Parashari 50)');
  ok(!raja(10, 'Mars', 'Venus'), "Aquarius: Venus with Mars gives no raja yoga by BPHS 34.41-42 (owner's decision A)");
  const old = K.get('aquarius_venus_mars'); K.set('aquarius_venus_mars', 'laghu_parashari');
  ok(raja(10, 'Mars', 'Venus'), 'Aquarius, switched to Laghu Parashari 68: Venus with Mars gives raja yoga'); K.set('aquarius_venus_mars', old);
  ok(raja(4, 'Mars', 'Jupiter') && !raja(0, 'Jupiter', 'Saturn') && raja(11, 'Jupiter', 'Mars'), 'Leo, Aries and Pisces stay as the general rule gives them (agreeing with Laghu Parashari)'); }
console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); process.exit(fails ? 1 : 0);
