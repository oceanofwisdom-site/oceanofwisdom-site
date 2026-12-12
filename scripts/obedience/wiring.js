// Obedience audit tool 1 (2026-12-12): runs the whole engine over many births with the rule library wrapped, and lists
// every library path the engine reads. Usage: OUT=dir node scripts/obedience/wiring.js [births]
// Records every path of the compiled rule library (reading.json) that the engine reads, over many charts and options.
const P = require('path').join(__dirname, '../../prophecy') + '/';
const RAW = JSON.parse(require('fs').readFileSync(P + 'data/reading.json', 'utf8'));
const seen = new Set();
function wrap(o, path) {
  if (o === null || typeof o !== 'object') return o;
  return new Proxy(o, {
    get(t, k) { const v = t[k]; if (typeof k === 'symbol' || (Array.isArray(t) && (k === 'length' || typeof Array.prototype[k] === 'function'))) return v;
      if (!Object.prototype.hasOwnProperty.call(t, k)) return v;
      const p = path ? path + '.' + k : String(k); seen.add(p); return wrap(v, p); },
    has(t, k) { if (typeof k !== 'symbol') seen.add((path ? path + '.' : '') + k + '?'); return k in t; }
  });
}
const R = wrap(RAW, '');
const Mod = n => require(P + 'js/' + n + '.js');
const C = Mod('calc'), KP = Mod('kp'), Jm = Mod('jaimini'), Nd = Mod('nadi'), Rd = Mod('reading'), L1 = Mod('lifeq'), L2 = Mod('lifeq2'),
  Cm = Mod('coming'), Mt = Mod('match'), Ds = Mod('disagree'), Lv = Mod('love'), A = Mod('askq');
const now = Date.UTC(2026, 11, 12), AST = require(P + '../assets/sky/astronomy.browser.min.js');
const charts = [];
const places = [[13, 77.5, 'Asia/Kolkata'], [28.6, 77.2, 'Asia/Kolkata'], [19, 73, 'Asia/Kolkata'], [51.5, -0.1, 'Europe/London'], [40.7, -74, 'America/New_York'], [-33.9, 151.2, 'Australia/Sydney']];
for (let i = 0; i < (+process.argv[2] || 72); i++) { const p = places[i % places.length]; charts.push({ y: 1930 + (i * 7) % 78, m: 1 + (i * 5) % 12, d: 1 + (i * 11) % 28, hh: (i * 7 + (i >> 4)) % 24, mi: (i * 13) % 60, lat: p[0], lon: p[1], tz: p[2] }); }
function moonChart(ch) { const ms = ch.planets[1].sign; const c = Object.assign({}, ch, { ascendant: Object.assign({}, ch.ascendant, { sign: ms, signName: C.SIGNS[ms], chandra: true }) });
  c.planets = ch.planets.map(p => Object.assign({}, p, { house: ((p.sign - ms + 12) % 12) + 1 })); return c; }
const levels = ['reserved', 'candid', 'explicit'], genders = ['male', 'female', 'other'], statuses = ['single', 'married', 'committed'];
let errors = 0;
charts.forEach((input, i) => {
  try {
    const timeKnown = i % 9 !== 8; let ch = C.chart(input);
    const kp = timeKnown ? KP.build(ch, input, R) : null, jm = timeKnown ? Jm.build(ch) : null;
    if (!timeKnown) ch = moonChart(ch);
    const level = levels[i % 3], gender = genders[i % 3], status = statuses[(i >> 1) % 3], remedies = i % 2 === 0;
    const nd = Nd.build(ch, R, gender), ev = Nd.transits(nd, 100), rd = Rd.read(ch, R, { level, now, remedies, lagnaStable: timeKnown });
    Rd.fastTransits(R, ch.planets[1].sign, now, ms => C.siderealPositions(AST.MakeTime(new Date(ms))).lon, level); Rd.transits(R, ch.planets[1].sign, now, ms => C.siderealPositions(AST.MakeTime(new Date(ms))).lon);
    const life = L1.all({ chart: ch, kp, jm, nd, ndApi: Nd, ndEvents: ev, gender, R, rd, level, status, now });
    life.second = L2.all({ chart: ch, kp, jm, nd, ndApi: Nd, R, rd, level, gender, now, remedies });
    Cm.all({ chart: ch, R, now, kp, KP, jm, Jm, ndEvents: ev, level });
    if (timeKnown) Ds.compare({ chart: ch, input, R, jm, nd, gender, lagnaStable: true, level, now });
    if (kp) Lv.timeline({ chart: ch, kp, gender, now });
    const O = { chart: ch, kp, jm, nd, ndApi: Nd, R, rd, level, gender, life, now };
    ['abroad','abroad_study','business','change','children','debt','exam','fame','father','field','friends','govt','health','home','job','karma','legal','love','marriage','married_life','mother','owed','pilgrimage','power','promotion','sell','siblings','speculation','spiritual','study','vehicle','wealth']
      .forEach(t => { try { A.answer({ kind: 'topic', topic: t, also: [], type: null, horizon: null }, O); } catch (e) { errors++; if (errors < 6) console.error('topic', t, e.message); } });
    if (i % 2 === 0) { const j = charts[(i + 5) % charts.length], cb = C.chart(j);
      const pa = Mt.person(ch, 'A', gender === 'other' ? 'male' : gender, timeKnown), pb = Mt.person(cb, 'B', gender === 'female' ? 'male' : 'female', true);
      Mt.marriage(pa, pb, R.match, level); if (kp) Mt.business(pa, pb, kp, KP.build(cb, j, R)); }
  } catch (e) { errors++; if (errors < 4) console.error('chart', i, e.message); }
});
// every leaf path in the library
const leaves = [];
(function walk(o, p) { if (o === null || typeof o !== 'object') { leaves.push(p); return; } const ks = Object.keys(o); if (!ks.length) leaves.push(p); ks.forEach(k => walk(o[k], p ? p + '.' + k : k)); })(RAW, '');
const used = p => { const parts = p.split('.'); for (let n = parts.length; n > 0; n--) if (seen.has(parts.slice(0, n).join('.'))) return n === parts.length ? 'leaf' : 'parent'; return null; };
const unusedLeaves = leaves.filter(p => used(p) !== 'leaf');
require('fs').writeFileSync((process.env.OUT || '.') + '/seen.json', JSON.stringify([...seen]));
require('fs').writeFileSync((process.env.OUT || '.') + '/unused.json', JSON.stringify(unusedLeaves, null, 1));
console.log('charts', charts.length, 'errors', errors, 'leaves', leaves.length, 'read', leaves.length - unusedLeaves.length, 'unread', unusedLeaves.length);
