// The switches for the disputed choices (js/config.js, generated from rules/decisions.json): each one, flipped, changes
// the engine the way its source says, and the defaults are the engine's documented choices.
// Run: node prophecy/tests/switches_test.js
'use strict';
const path = require('path'), fs = require('fs');
const K = require('../js/config.js'), C = require('../js/calc.js'), Rd = require('../js/reading.js'), Nd = require('../js/nadi.js');
const R = require('../data/reading.json'), D = JSON.parse(fs.readFileSync(path.join(__dirname, '../rules/decisions.json'), 'utf8'));
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const flip = (k, v, f) => { const old = K.get(k); K.set(k, v); try { return f(); } finally { K.set(k, old); } };

ok(Object.keys(D.switches).filter(k => D.switches[k] && D.switches[k].value !== undefined).every(k => K.get(k) === D.switches[k].value) && K.get('strict_textual_mode') === D.strict_textual_mode.value,
  'config.js matches decisions.json (rebuild with scripts/build_reading_rules.py after editing it)');

// ist_start: Chennai, 15 March 1906, noon - IST (Raman, 1 January) or still local mean time (Pillai, 1 July)
const chennai = { y: 1906, m: 3, d: 15, hh: 12, mi: 0, lat: 13.08, lon: 80.27, tz: 'Asia/Kolkata', region: 'india' };
ok(C.chart(chennai).offsetMinutes === 330 && Math.abs(flip('ist_start', '1906-07-01', () => C.chart(chennai).offsetMinutes) - 80.27 * 4) < 0.01, 'ist_start: Chennai, March 1906 is IST from 1 January, local mean time if IST began on 1 July');
// bombay_time: Mumbai 1930
const mumbai = { y: 1930, m: 5, d: 1, hh: 10, mi: 0, lat: 18.96, lon: 72.84, tz: 'Asia/Kolkata', region: 'bombay' };
ok(C.chart(mumbai).offsetMinutes === 291 && flip('bombay_time', false, () => C.chart(mumbai).offsetMinutes) === 330, 'bombay_time: Mumbai 1930 in Bombay time (4 h 51 m) by default, IST when switched off');
// node_type (owner's decision A): Lahiri's Indian Ephemeris prints the mean node - 4 Oct 1968, 0h UT: Rahu 345.9
{ const d = (x, y) => Math.abs(((x - y + 540) % 360) - 180), inp = { y: 1968, m: 10, d: 4, hh: 0, mi: 0, lat: 0, lon: 0, tz: 'UTC' };
  const mean = C.chart(inp).planets.find(p => p.name === 'Rahu').lon, tru = flip('node_type', 'true', () => C.chart(inp).planets.find(p => p.name === 'Rahu').lon);
  ok(d(mean, 345.9) <= 0.05 && d(tru, 345.9) > 0.2, "node_type: Lahiri's printed Rahu (345.9, 4 Oct 1968) is the mean node (" + mean.toFixed(3) + "), not the true node (" + tru.toFixed(3) + ")"); }
// node_type: the true node differs from the mean node by up to about 1.7 degrees
const ch = C.chart({ y: 1988, m: 3, d: 5, hh: 7, mi: 25, lat: 10, lon: 77, tz: 'Asia/Kolkata' });
const rahu = c => c.planets.find(p => p.name === 'Rahu').lon;
const tr = flip('node_type', 'true', () => rahu(C.chart({ y: 1988, m: 3, d: 5, hh: 7, mi: 25, lat: 10, lon: 77, tz: 'Asia/Kolkata' })));
const dn = Math.abs(((tr - rahu(ch) + 540) % 360) - 180);
ok(dn > 0 && dn < 2, `node_type: the true node differs from the mean node (${dn.toFixed(2)} deg)`);
// node_own_signs and the nodes' moolatrikona (BPHS 47.34-39)
ok(C.dignity('Rahu', 2 * 30 + 5) === 'moolatrikona' && C.dignity('Ketu', 8 * 30 + 5) === 'moolatrikona' && C.dignity('Rahu', 10 * 30 + 5) === 'own sign'
  && flip('node_own_signs', 'virgo_pisces', () => C.dignity('Rahu', 5 * 30 + 5) === 'own sign' && C.dignity('Rahu', 10 * 30 + 5) === null), 'node_own_signs: Aquarius/Scorpio or Virgo/Pisces; moolatrikona Gemini/Sagittarius (BPHS 47.34-39)');
// dasha_balance
const arc = flip('dasha_balance', 'arc', () => C.chart({ y: 1988, m: 3, d: 5, hh: 7, mi: 25, lat: 10, lon: 77, tz: 'Asia/Kolkata' }).dasha);
ok(ch.dasha.method === 'time' && arc.method === 'arc' && arc.balanceYears !== ch.dasha.balanceYears, 'dasha_balance: by time (default) or by arc');
// node_aspects: Rahu's 5th, 9th and 12th
const cx = new Rd.Ctx(ch, {}); const rs = ch.planets.find(p => p.name === 'Rahu').sign;
const tgt = C.GRAHAS.find(n => ((ch.planets.find(p => p.name === n).sign - rs + 12) % 12) + 1 === 5 || ((ch.planets.find(p => p.name === n).sign - rs + 12) % 12) + 1 === 9);
ok(!tgt || (!cx.aspects('Rahu', tgt) && flip('node_aspects', '5_7_9_12', () => cx.aspects('Rahu', tgt))), 'node_aspects: the nodes aspect the 7th only by default; the 5th, 9th and 12th too when switched (P.S. Sastri)');
// raja_yoga_forms: the class-notes reading never finds fewer raja yoga links than Santhanam's
const n = () => { const y = Rd.read(ch, R, { level: 'candid', now: Date.UTC(2026, 11, 8) }).yogas.find(x => x.id === 'raja'); return y ? y.why.split('. ').length : 0; };
ok(K.get('raja_yoga_forms') === 'phaladeepika' && flip('raja_yoga_forms', 'santhanam', n) <= n(), 'raja_yoga_forms: Phaladeepika XV.30 (default) finds at least as many links as Santhanam\'s narrower reading');
// nadi_enmity: Mercury and Jupiter (an enemy only in the longer table), Mercury and Mars (in both)
Nd.setRules(R);
const rr = mode => flip('nadi_enmity', mode, () => [Nd.relation('Mercury', 'Jupiter'), Nd.relation('Mercury', 'Mars')].join(','));
ok(rr('tiers') === '-0.5,-1' && rr('ijcrme') === '-1,-1' && rr('rao_short') === '0,-1', `nadi_enmity: tiers ${rr('tiers')}, longer table ${rr('ijcrme')}, Rao's short table ${rr('rao_short')}`);
console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); process.exit(fails ? 1 : 0);
