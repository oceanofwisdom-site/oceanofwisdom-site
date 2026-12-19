// "Where the books disagree" (disagree.js): every switch is described for every one of its values, the comparison
// puts each switch back, and the effects it reports for fixed, made-up births (no real people) are the right ones.
'use strict';
const C = require('../js/calc.js'), Jm = require('../js/jaimini.js'), Nd = require('../js/nadi.js'), K = require('../js/config.js'), D = require('../js/disagree.js');
const R = require('../data/reading.json'), DEC = require('../rules/decisions.json');
const NOW = Date.UTC(2026, 11, 10);
let fails = 0, n = 0;
function ok(c, m) { n++; if (!c) { fails++; console.log('FAIL ' + m); } }
function run(input, gender) {
  const ch = C.chart(input);
  return D.compare({ chart: ch, input, R, jm: Jm.build(ch), nd: Nd.build(ch, R, gender), gender, lagnaStable: true, level: 'candid', now: NOW });
}
const text = e => e.other.map(i => i.effect.map(l => typeof l === 'string' ? l : l.text + ' ' + l.items.join(' ')).join(' ')).join(' ');

// 1. The module knows every value decisions.json allows, and describes each one.
Object.keys(D.VALUES).forEach(k => {
  const sw = DEC.switches[k];
  ok(sw, k + ' is a switch in decisions.json');
  if (!sw) return;
  const opts = Object.keys(sw.options).map(String).sort(), vals = D.VALUES[k].map(String).sort();
  ok(JSON.stringify(opts) === JSON.stringify(vals), k + ': values ' + vals + ' match decisions.json ' + opts);
  vals.forEach(v => ok(D.VIEWS[k] && D.VIEWS[k].views[v], k + '=' + v + ' has a description'));
  ok(D.VALUES[k].map(String).indexOf(String(sw.value)) >= 0, k + ': the chosen value is one of its values');
});

// 2. Switches are put back afterwards.
const before = JSON.stringify(K.all);
const chennai = run({ y: 1985, m: 6, d: 15, hh: 6, mi: 10, lat: 13.08, lon: 80.27, tz: 'Asia/Kolkata' }, 'female');
ok(JSON.stringify(K.all) === before, 'every switch is back to its value after the comparison');

// 3. Effects for a fixed chart (Chennai 1985, Gemini Lagna).
const by = k => chennai.find(e => e.key === k);
ok(by('raja_yoga_forms').differs && /Mercury \(lord of the 1st and 4th\) and Saturn .* mutual trines/.test(text(by('raja_yoga_forms'))), 'raja yoga: the mutual-trine link is found only by Phaladeepika');
ok(/Rahu would also aspect your 3rd, 7th and 10th houses/.test(text(by('node_aspects'))), 'node aspects: Rahu in the 11th would also aspect the 3rd, 7th and 10th');
const dbText = text(by('dasha_balance')); console.log('  (' + (dbText.match(/move \d+ days? (later|earlier)/) || [''])[0] + ')');
ok(/move 15 days later/.test(dbText), 'dasha balance: by arc moves the dates 15 days later (8 with modern positions: a Moon about 1′ different moves arc-based dates by about a week)');
ok(!by('ist_start') && !by('bombay_time'), 'clock rules are left out for a 1985 birth');
ok(!by('gajakesari_jp_second_form').differs, 'Gaja Kesari second form makes no difference here');
ok(chennai.findIndex(e => !e.differs) > chennai.filter(e => e.differs).length - 1, 'differing choices come first');

// 4. A Bombay birth of 1930: the clock choice is shown, with the Lagna either way.
const bombay = run({ y: 1930, m: 4, d: 2, hh: 4, mi: 20, lat: 18.96, lon: 72.84, tz: 'Asia/Kolkata', region: 'bombay' }, 'male');
const bt = bombay.find(e => e.key === 'bombay_time');
ok(bt && bt.differs && /39 minutes earlier/.test(text(bt)) && /Aquarius 5\.7° instead of Aquarius 17\.7°/.test(text(bt)), 'Bombay 1930: Indian Standard Time would put the birth 39 minutes earlier (Bombay time ran 39 minutes behind IST)');
ok(/Aquarius 10 years here, 2 under the other view/.test(text(bombay.find(e => e.key === 'jaimini_co_lords'))), 'Jaimini co-lords change Aquarius from 10 to 2 years');

// 5. A London birth: no Indian clock rules; nothing throws.
const london = run({ y: 1990, m: 12, d: 1, hh: 22, mi: 45, lat: 51.51, lon: -0.13, tz: 'Europe/London' }, 'male');
ok(london.length >= 8 && !london.find(e => e.key === 'ist_start'), 'London 1990: eight or more choices, no Indian clock rule');

console.log(fails ? fails + ' of ' + n + ' checks failed' : 'PASS ' + n + ' checks: where the books disagree\nALL PASSED');
process.exit(fails ? 1 : 0);
