// Golden master: the whole reading for five fixed, made-up births (no real people), frozen in golden_reference.json.
// Any change to a calculation or a rule that alters a report fails here until it is reviewed; then refresh with
//   node prophecy/tests/golden_test.js --update      (and say in the commit what changed and why)
'use strict';
const fs = require('fs'), path = require('path');
const C = require('../js/calc.js'), KP = require('../js/kp.js'), Jm = require('../js/jaimini.js'), Nd = require('../js/nadi.js'), Rd = require('../js/reading.js');
const Cm = require('../js/coming.js'), L1 = require('../js/lifeq.js'), L2 = require('../js/lifeq2.js'), Lv = require('../js/love.js'), V = require('../js/varga.js'), Mt = require('../js/match.js');
const R = require('../data/reading.json');
const FILE = path.join(__dirname, 'golden_reference.json'), NOW = Date.UTC(2026, 11, 10);
const BIRTHS = [
  { id: 'chennai-1985', input: { y: 1985, m: 6, d: 15, hh: 6, mi: 10, lat: 13.08, lon: 80.27, tz: 'Asia/Kolkata' }, gender: 'female', status: 'single' },
  { id: 'london-1990', input: { y: 1990, m: 12, d: 1, hh: 22, mi: 45, lat: 51.51, lon: -0.13, tz: 'Europe/London' }, gender: 'male', status: 'married' },
  { id: 'palakkad-1952', input: { y: 1952, m: 9, d: 9, hh: 15, mi: 30, lat: 10.77, lon: 76.65, tz: 'Asia/Kolkata' }, gender: 'other', status: 'unsaid' },
  { id: 'mumbai-1930-bombay-time', input: { y: 1930, m: 4, d: 2, hh: 4, mi: 20, lat: 18.96, lon: 72.84, tz: 'Asia/Kolkata', region: 'bombay' }, gender: 'male', status: 'unsaid' },
  { id: 'sydney-2004-leap-day', input: { y: 2004, m: 2, d: 29, hh: 23, mi: 59, lat: -33.87, lon: 151.21, tz: 'Australia/Sydney' }, gender: 'female', status: 'single' },
];
const r2 = x => Math.round(x * 100) / 100, day = ms => new Date(ms).toISOString().slice(0, 10);
function snapshot(b) {
  const ch = C.chart(b.input), kp = KP.build(ch, b.input, R), jm = Jm.build(ch), nd = Nd.build(ch, R, b.gender), ev = Nd.transits(nd, 100);
  const rd = Rd.read(ch, R, { level: 'explicit', remedies: true, lagnaStable: true, now: NOW });
  const life = L1.all({ chart: ch, kp, jm, nd, ndApi: Nd, ndEvents: ev, gender: b.gender, R, rd, level: 'candid', status: b.status, now: NOW });
  const life2 = L2.all({ chart: ch, kp, jm, nd, ndApi: Nd, R, rd, level: 'candid', gender: b.gender, remedies: true, now: NOW });
  const coming = Cm.all({ chart: ch, R, level: 'candid', now: NOW, kp, KP, jm, Jm, ndEvents: ev });
  const love = Lv.timeline({ chart: ch, kp, gender: b.gender, now: NOW });
  const vg = V.all(ch);
  return {
    chart: { utc: new Date(ch.utcMs).toISOString(), offset: r2(ch.offsetMinutes), asc: r2(ch.ascendant.lon), ayanamsa: r2(ch.ayanamsa),
      planets: ch.planets.map(p => [p.name, r2(p.lon), p.nakshatra.name + ' ' + p.nakshatra.pada, p.dignity || '', p.retrograde ? 'R' : '', p.combust ? 'c' : '']),
      panchanga: [ch.panchanga.tithi, ch.panchanga.paksha, ch.panchanga.yoga, ch.panchanga.karana, ch.panchanga.lunarMonth, ch.panchanga.adhika, ch.panchanga.weekday],
      dasha: [ch.dasha.firstLord, r2(ch.dasha.balanceYears)].concat(ch.dasha.periods.slice(0, 4).map(p => p.lord + ' ' + day(p.start))) },
    vargas: Object.keys(vg).sort().map(k => k + ':' + Object.keys(vg[k]).sort().map(p => vg[k][p]).join('')),
    reading: { yogas: rd.yogas.map(y => y.id).sort(), periods: rd.periods.slice(0, 12).map(p => [p.maha, p.antar, p.verdict]), wellness: rd.wellness.themes.map(t => t.area || t.name || '').sort() },
    kp: kp.cusps.map(c => c.sub), jaimini: { karakas: jm.karakas, al: jm.al },
    nadi: { work: Nd.work(nd).reading.tone, learning: Nd.learning(nd).reading.tone, events: ev.slice(0, 12).map(e => e.by + '>' + e.planet + ' ' + day(e.start)) },
    coming: coming.map(w => w.tone), love: love.periods ? love.periods.map(p => p.kind + ' ' + day(p.start)) : 'needs time',
    life: { marriage: life.marriage ? [life.marriage.verdict].concat(((life.marriage.timing || {}).all || []).slice(0, 3).map(w => day(w.start) + ' ' + w.systems.join('+'))) : null,
      wealth: life.wealth && (life.wealth.grade != null ? life.wealth.grade : life.wealth.label), learning: life.learning && (life.learning.grade != null ? life.learning.grade : life.learning.label),
      home: life2.home.verdict, work: life2.work.kind, fame: life2.fame.grade, spiritual: life2.spiritual.grade, karma: life2.karma.intensity.label }
  };
}
const now = {}; BIRTHS.forEach(b => { now[b.id] = snapshot(b); });
const pair = Mt.marriage(Mt.person(C.chart(BIRTHS[0].input), 'A', 'female', true), Mt.person(C.chart(BIRTHS[1].input), 'B', 'male', true), R.match, 'candid');
now.match = { head: pair.head, kuta: pair.kuta.total, poruthams: pair.poruthams.agree };
if (process.argv.includes('--update') || !fs.existsSync(FILE)) { fs.writeFileSync(FILE, JSON.stringify(now, null, 1) + '\n'); console.log('golden reference written'); process.exit(0); }
const ref = JSON.parse(fs.readFileSync(FILE, 'utf8'));
let fails = 0;
function cmp(a, b, p) {
  if (JSON.stringify(a) === JSON.stringify(b)) return;
  if (a && b && typeof a === 'object' && typeof b === 'object') { new Set(Object.keys(a).concat(Object.keys(b))).forEach(k => cmp(a[k], b[k], p + '.' + k)); return; }
  fails++; if (fails <= 20) console.log('FAIL ' + p + ': was ' + JSON.stringify(b) + ', now ' + JSON.stringify(a));
}
cmp(now, ref, 'golden');
console.log(fails ? fails + ' differences from the golden reference (review; refresh with --update if intended)' : 'PASS the full reading of five fixed births matches the golden reference\nALL PASSED');
process.exit(fails ? 1 : 0);
