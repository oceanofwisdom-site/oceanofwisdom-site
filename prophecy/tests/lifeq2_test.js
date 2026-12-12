// Life questions, second set: home, work, fields, fame, honours and power, vehicles, abroad, spiritual life.
// Run: node prophecy/tests/lifeq2_test.js
const C = require('../js/calc.js'), KP = require('../js/kp.js'), Jm = require('../js/jaimini.js'), Nd = require('../js/nadi.js'), Rd = require('../js/reading.js'), L2 = require('../js/lifeq2.js'), R = require('../data/reading.json');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const now = Date.UTC(2026, 11, 9);
function moonChart(ch) {
  const ms = ch.planets[1].sign;
  const c = Object.assign({}, ch, { ascendant: Object.assign({}, ch.ascendant, { sign: ms, signName: C.SIGNS[ms], chandra: true }) });
  c.planets = ch.planets.map(p => Object.assign({}, p, { house: ((p.sign - ms + 12) % 12) + 1 }));
  return c;
}
function run(input, gender, level, timeKnown = true) {
  let ch = C.chart(input);
  const kp = timeKnown ? KP.build(ch, input, R) : null, jm = timeKnown ? Jm.build(ch) : null;
  if (!timeKnown) ch = moonChart(ch);
  const nd = Nd.build(ch, R, gender), rd = Rd.read(ch, R, { level, now });
  return L2.all({ chart: ch, kp, jm, nd, ndApi: Nd, R, rd, level, gender, now });
}
const charts = [
  { y: 1982, m: 2, d: 5, hh: 3, mi: 40, lat: 13, lon: 77.5, tz: 'Asia/Kolkata' },
  { y: 1988, m: 3, d: 5, hh: 7, mi: 25, lat: 10, lon: 77, tz: 'Asia/Kolkata' },
  { y: 1969, m: 8, d: 2, hh: 17, mi: 30, lat: 28.61, lon: 77.21, tz: 'Asia/Kolkata' },
  { y: 1995, m: 1, d: 26, hh: 11, mi: 5, lat: 19.07, lon: 72.88, tz: 'Asia/Kolkata' },
  { y: 2001, m: 11, d: 3, hh: 23, mi: 50, lat: 13.08, lon: 80.27, tz: 'Asia/Kolkata' },
  { y: 1975, m: 4, d: 9, hh: 8, mi: 20, lat: 51.51, lon: -0.13, tz: 'Europe/London' }
];
const FIELDS = new Set(L2.FIELDS);
const out = charts.map((c, i) => run(c, i % 2 ? 'female' : 'male', ['reserved', 'candid', 'explicit'][i % 3]));

ok(out.every(o => o.home.votes.length === 4), 'home: four traditions vote when the birth time is known');
ok(out.every(o => o.home.buyBuild === undefined), 'home: no buy-or-build reading (no source; removed 2026-12-12)');
ok(out.every(o => ['native', 'away', 'either', null].includes(o.home.where)), 'home: native place or away is one of the three answers, or no sign');
ok(out.every(o => o.home.timing && o.home.timing.best.every(w => w.start >= now && w.trad && w.ageFrom >= 21)), 'home windows lie ahead, from age 21, each tradition on its own');
ok(out.every(o => o.home.verdict !== 'promised' || o.home.votes.filter(v => v.v > 0).length >= 2), 'home is called "promised" only when at least half the traditions agree');
ok(out.every(o => ['government', 'private', 'business', 'mixed'].includes(o.work.kind)), 'work: government, private, business or mixed');
ok(out.every(o => o.work.votes.length >= 2 && o.work.votes.every(v => /^(Government service|A salaried job|Your own business|More than one kind)/.test(v.text)) && (o.work.kind === 'mixed' || o.work.votes.every(v => v.kind === o.work.kind))), 'work: each tradition names one kind of work and why; a kind is named for the chart only when every tradition read names it');
ok(out.every(o => o.fields.list.length >= 1 && o.fields.list.every(f => FIELDS.has(f.field) && f.why.length)), 'fields: one to four named fields, each with its sources');
ok(out.every(o => o.fields.classical && o.fields.modern), 'fields: the classical line from Phaladeepika V and its modern equivalent are given');
ok(out.every(o => o.fame.grade === null && o.fame.votes.length === 4 && o.fame.votes.every(v => v.v === undefined)), 'fame: four traditions\' readings, no grade (HOW, 2026-12-12)');
ok(out.every(o => o.power.length === 3 && o.power.every(p => p.grade === null && p.points === undefined)), 'power: honours, office and politics, with no points or grades');
ok(out.every(o => o.power.every(p => (p.why.length >= 1) === (p.label === 'What the texts say'))), 'power: each item lists its indications, or says no verse applies');
ok(out.every(o => o.vehicles.votes.length === 3 && o.abroad.votes.length === 4 && o.spiritual.votes.length === 3), 'vehicles and the spiritual life have three tradition lines; abroad has four (KP\'s 9th and 12th cusps both shown)');
ok(out.every(o => ['home', 'vehicles', 'abroad'].every(k => !o[k].count && ['listed', 'unknown'].includes(o[k].verdict))), 'home, vehicles and abroad: no count of traditions and no verdict');

const reserved = run(charts[0], 'male', 'reserved');
ok(!/obstacles to owning|few vehicles|A private life rather/.test(JSON.stringify(reserved)), 'Reserved: gentle wording, no "obstacles" or "few vehicles"');
const all = JSON.stringify(out) + JSON.stringify(reserved);
ok(!/\b(son|daughter|death|die|dies|widow|prison|jail|imprison|captiv|caste|religion of)\b/i.test(all.replace(/religion, temples/g, '')), 'no death, prison, caste or a child\'s sex anywhere');

const noTime = run(charts[1], 'female', 'candid', false);
ok(noTime.home.votes.length === 1 && noTime.home.votes[0].trad === 'Nadi', 'unknown birth time: only the Nadi karaka votes on the home (no Lagna, no KP, no Jaimini)');
ok(noTime.fields.list.length >= 1 && noTime.work.votes.length >= 1, 'unknown birth time: work and fields still read from the Moon and Sun');
ok(noTime.power.every(p => Array.isArray(p.why) && p.label), 'unknown birth time: power items still listed');

// Karma and this life
ok(out.every(o => o.karma && /every birth follows karma/.test(o.karma.birth)), 'karma: never says a birth is "not karmic"');
ok(out.every(o => o.karma.intensity === undefined && o.karma.ak.lesson === undefined && o.karma.ketu === undefined), 'karma: no intensity grade, Atmakaraka lesson or node reading (no source; removed 2026-12-12)');
ok(out.every(o => ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'].includes(o.karma.ak.planet) && /BPHS/.test(o.karma.ak.source)), 'karma: the Atmakaraka, with BPHS 32 as its source');
ok(out.every(o => o.karma.debts.length === 4 && o.karma.debts.every(d => d.repay === null)), 'karma: the same four debts for everyone; how to discharge them is hidden unless remedies were asked for');
const withRem = (() => { const c = charts[2]; let ch = C.chart(c); const kp = KP.build(ch, c, R), jm = Jm.build(ch), nd = Nd.build(ch, R, 'male'), rd = Rd.read(ch, R, { level: 'candid', now }); return L2.all({ chart: ch, kp, jm, nd, ndApi: Nd, R, rd, level: 'candid', gender: 'male', remedies: true, now }); })();
ok(withRem.karma.debts.length === 4 && withRem.karma.debts.every(d => /I\.7\.2\.[2-5]/.test(d.repay)), 'karma: with remedies on, each debt shows how Shatapatha Brahmana I.7.2 says it is discharged');
ok(!/\b(curse|cursed|sins?|punish\w*)\b/i.test(JSON.stringify(out.map(o => o.karma)) + JSON.stringify(withRem.karma)), 'karma: no curse, sin or punishment wording');
let sexHits = 0; (function walk(o) { if (typeof o === 'string') { if (/\b(sons?|daughters?)\b/i.test(o)) sexHits++; } else if (o && typeof o === 'object') for (const k in o) walk(o[k]); })(R);
ok(sexHits === 0, 'the compiled rules never name a child\'s sex (no son or daughter anywhere in reading.json)');
// Planetary war (BPHS 79.9), C.G. Rajan's example in Santhanam's notes: Mars and Saturn at the same longitude,
// 15 Dec 1925, 03:47 IST; Saturn, further north, wins.
{ const w = C.planetaryWars(C.chart({ y: 1925, m: 12, d: 15, hh: 3, mi: 47, lat: 13, lon: 80, tz: 'Asia/Kolkata', offsetMinutes: 330 }).planets);
  ok(w.some(x => x.winner === 'Saturn' && x.loser === 'Mars'), 'planetary war, Rajan\'s 1925 example: Saturn (northern) defeats Mars'); }
// Strength required (BPHS 79.2-3, Brihat Jataka XV.1, Yavanajataka 22; owner, 2026-12-11): four weak planets in one sign
// form no renunciation yoga and add nothing to the score; Phaladeepika XXVII.2's view is still stated.
{ const P = (name, lon, extra) => Object.assign({ name, lon, sign: Math.floor(lon / 30), retrograde: false, combust: false, latitude: 0, dignity: "enemy's sign" }, extra || {});
  const mk = strong => ({ utcMs: Date.UTC(2000, 0, 1), ascendant: { lon: 315, sign: 10 }, panchanga: { weekday: 2, sunrise: Date.UTC(2000, 0, 1) - 15 * 36e5 },
    planets: [P('Sun', 75), P('Moon', 100), P('Mars', 222, strong ? { dignity: 'own sign' } : {}), P('Mercury', 225), P('Jupiter', 228), P('Venus', 230), P('Saturn', 40), P('Rahu', 5), P('Ketu', 185)] });
  const weak = L2.spiritual({ chart: mk(false), rd: { areas: Array(12).fill({ tone: '' }) }, level: 'candid' }).votes[0];
  const B = L2.bjStrength({ chart: mk(false) });
  ok(/does not say whether the yoga forms/.test(weak.text) && /Phaladeepika XXVII\.2 counts four planets/.test(weak.text) && !/yoga forms \(/.test(weak.text), 'four planets in one sign: every book\'s view stated, and no engine decision on whether the yoga forms (owner, 2026-12-12)');
  const withYoga = L2.spiritual({ chart: mk(true), rd: { areas: Array(12).fill({ tone: '' }) }, level: 'candid' }).votes[0];
  ok(/Mars positional/.test(withYoga.text) && withYoga.v === weak.v, 'a strong planet is listed with its kinds of strength, and the engine adds no score for it'); }
// Brihat Jataka XV.1-2 with Varahamihira's strengths: Mars, Mercury, Jupiter and Venus in Scorpio for an Aquarius
// Lagna at night in the dark half. Mars (own sign, 10th, night) is the strongest, but Jupiter, 0.3 deg away and
// further north, defeats him, and Saturn aspects him from Taurus: a wish for the renunciate life not fulfilled.
{ const P = (name, lon, extra) => Object.assign({ name, lon, sign: Math.floor(lon / 30), retrograde: false, combust: false, latitude: 0, dignity: "neutral's sign" }, extra || {});
  const fk = { utcMs: Date.UTC(2000, 0, 1), ascendant: { lon: 315, sign: 10 }, panchanga: { weekday: 2, sunrise: Date.UTC(2000, 0, 1) - 15 * 36e5 },
    planets: [P('Sun', 75), P('Moon', 280), P('Mars', 220.5, { dignity: 'own sign', latitude: -1 }), P('Mercury', 225), P('Jupiter', 220.2, { dignity: "friend's sign", latitude: 1 }),
      P('Venus', 230), P('Saturn', 40), P('Rahu', 5), P('Ketu', 185)] };
  const B = L2.bjStrength({ chart: fk });
  ok(B.Mars.kinds.join() === 'positional,directional,temporal' && B.Jupiter.kinds.includes('motional') && B.Mars.powerful === undefined, 'Brihat Jataka II.19-21: Mars positional, directional and temporal; Jupiter gains motional strength by winning the war; no engine threshold');
  const sp = L2.spiritual({ chart: fk, rd: { areas: Array(12).fill({ tone: '' }) }, level: 'candid' });
  const t = sp.votes[0].text;
  ok(/Mars positional, directional, temporal/.test(t) && !/Buddhist|Jain|Sakya|Ajivika|Nirgrantha/i.test(t), 'each planet\'s kinds of strength listed; no religious order named'); }
// Brihat Jataka II.19 in the Sanskrit (Sitaram Jha, with Bhattotpala): a TEMPORAL friend's sign counts, own drekkana
// does not. Mars at 22 Leo (own drekkana, natural friend's sign) with the Sun 8th from Leo: no positional strength;
// with the Sun in Libra (3rd from Leo, a temporal friend) it has it.
{ const P = (name, lon, extra) => Object.assign({ name, lon, sign: Math.floor(lon / 30), retrograde: false, combust: false, latitude: 0, dignity: "neutral's sign" }, extra || {});
  const base = sun => ({ utcMs: Date.UTC(2000, 0, 1), ascendant: { lon: 15, sign: 0 }, panchanga: { weekday: 0, sunrise: Date.UTC(2000, 0, 1) - 3 * 36e5 },
    planets: [P('Sun', sun), P('Moon', 100), P('Mars', 142, { dignity: "friend's sign" }), P('Mercury', 300), P('Jupiter', 60), P('Venus', 330), P('Saturn', 200), P('Rahu', 5), P('Ketu', 185)] });
  const off = L2.bjStrength({ chart: base(345) }).Mars.kinds, on = L2.bjStrength({ chart: base(195) }).Mars.kinds;
  ok(!off.includes('positional') && on.includes('positional'), 'Brihat Jataka II.19 (Sanskrit, Bhattotpala): a temporal friend\'s sign gives positional strength; own drekkana does not'); }
// The work rule, owner's decision C (2026-12-12): all three 10th lords count, the strongest leads, equal ones blend;
// planets in the 10th are sources of income (Brihat Jataka X.1); each comes forward in its own dasha (Garga).
{ const runs = charts.map(c => run(c, 'male', 'candid'));
  const extra = [];
  for (let i = 0; i < 40; i++) extra.push(run({ y: 1950 + i, m: 1 + (i % 12), d: 3 + (i % 25), hh: i % 24, mi: 7, lat: 12, lon: 77, tz: 'Asia/Kolkata' }, 'male', 'candid'));
  const all = runs.concat(extra);
  ok(all.every(S => S.work.lords.length === 3 && new Set(S.work.lords.map(l => l.from)).size === 3), 'work: the three 10th lords (Lagna, Moon, Sun) are all read');
  ok(all.some(S => S.fields.list.some(f => f.why.some(w => /Brihat Jataka X\.1 with Bhattotpala/.test(w)))), 'fields: the other 10th lords count too, credited to Brihat Jataka X.1 with Bhattotpala');
  const bl = all.filter(S => S.work.blend);
  ok(bl.length > 0 && bl.every(S => /equal strength, so their influences blend/.test(S.work.votes[0].text)), 'work: 10th lords of equal strength give a blend (Raman) - ' + bl.length + ' of ' + all.length);
  const SRC = { Sun: 'the father', Moon: 'the mother', Mars: 'an opponent or rival', Mercury: 'a friend', Jupiter: 'a sibling', Venus: 'the spouse', Saturn: 'people who work for you' };
  ok(all.some(S => S.work.sources.length) && all.every(S => S.work.sources.every(x => SRC[x.planet] === x.through)), 'work: planets in the 10th give the sources of income, by Brihat Jataka X.1');
  ok(all.every(S => S.work.timing.every(t => t.dasha.from <= t.dasha.to)) && all.some(S => S.work.timing.length), 'work: each source has its dasha years (Garga)');
  ok(all.every(S => !/\b(brother|wife|servant|enemy)\b/i.test(JSON.stringify(S.work.sources))), 'work: the sources are worded for everyone (sibling, spouse, people who work for you)'); }
// BPHS 20.29 (obedience audit, 2026-12-12): the Lagna and 9th lords exchanged with Jupiter in the 7th - wealth and vehicles
{ const S = run({ y: 1972, m: 1, d: 5, hh: 16, mi: 0, lat: 13, lon: 77.5, tz: 'Asia/Kolkata' }, 'male', 'candid');
  ok(JSON.stringify(S.vehicles.votes).includes('BPHS 20.29'), 'vehicles: the Lagna and 9th lords exchanged with Jupiter in the 7th give wealth and vehicles (BPHS 20.29)'); }
console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); process.exit(fails ? 1 : 0);
