// The obedience test (2026-12-12): for each of many births, which rules of the library apply, and is each one's own text
// in the reading every time? Lagna, Moon sign and birth star; every planet's house and every house lord's placement;
// the main periods and sub-periods; the Lagna's functional roles; the coming months' sub-sub-periods and slow transits;
// the faster planets' transits. Run: node prophecy/tests/obedience_test.js [number of births, default 90]
const P = require('path').join(__dirname, '..') + '/';
const C = require(P + 'js/calc.js'), KP = require(P + 'js/kp.js'), Jm = require(P + 'js/jaimini.js'), Nd = require(P + 'js/nadi.js'),
  Rd = require(P + 'js/reading.js'), Cm = require(P + 'js/coming.js'), R = require(P + 'data/reading.json');
const now = Date.UTC(2026, 11, 12), N = +process.argv[2] || 90, AST = require(P + '../assets/sky/astronomy.browser.min.js');
const stat = {}; const bump = (id, ok, why) => { const s = stat[id] = stat[id] || { held: 0, shown: 0, miss: [] }; s.held++; if (ok) s.shown++; else if (s.miss.length < 2) s.miss.push(why); };
const ORD = n => n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th');
const places = [[13, 77.5, 'Asia/Kolkata'], [28.6, 77.2, 'Asia/Kolkata'], [19, 73, 'Asia/Kolkata'], [51.5, -0.1, 'Europe/London'], [40.7, -74, 'America/New_York'], [-33.9, 151.2, 'Australia/Sydney']];
const nakText = t => t.replace(/\s*\((a verdict|verdicts) omitted\)/, '').replace(/^\(verdicts only[^)]*\)$/, '').trim();
for (let i = 0; i < N; i++) {
  const p = places[i % 6], input = { y: 1930 + (i * 7) % 78, m: 1 + (i * 5) % 12, d: 1 + (i * 11) % 28, hh: (i * 7 + (i >> 4)) % 24, mi: (i * 13) % 60, lat: p[0], lon: p[1], tz: p[2] };
  const ch = C.chart(input), level = ['reserved', 'candid', 'explicit'][i % 3];
  const rd = Rd.read(ch, R, { level, now, lagnaStable: true }), nat = JSON.stringify(rd.nature), areas = rd.areas;
  const Pl = {}; ch.planets.forEach(q => Pl[q.name] = q); const lag = ch.ascendant.sign, hOf = n => (Pl[n].sign - lag + 12) % 12 + 1;
  // Lagna, Moon sign, birth star
  const ls = C.SIGNS[lag]; bump('lagna/' + ls, nat.includes(JSON.stringify(R.lagna.signs[ls]).slice(1, -1)), 'lagna text missing');
  const ms = C.SIGNS[Pl.Moon.sign]; bump('moon/' + ms, nat.includes(JSON.stringify(R.moon.signs[ms]).slice(1, -1)), 'moon sign text missing');
  const nk = Pl.Moon.nakshatra.name, key = Object.keys(R.moon.nakshatras).find(k => k === nk) || { Mula: 'Moola', Dhanishta: 'Dhanishtha' }[nk];
  const tx = nakText(R.moon.nakshatras[key] || '');
  if (tx) bump('moon_nak/' + key, nat.includes(JSON.stringify(tx).slice(1, -1)), 'star ' + nk + ' not shown');
  // planets in houses and house lords, in the life-areas section
  const byH = {}; areas.forEach(a => byH[a.house] = JSON.stringify(a.items));
  ch.planets.forEach(q => { const k = q.name + '-' + hOf(q.name), ip = R.inHouse.placements[k]; if (ip) bump('inHouse/' + k, (byH[hOf(q.name)] || '').includes(JSON.stringify(ip.text).slice(1, -1)), 'not in house ' + hOf(q.name)); });
  for (let h = 1; h <= 12; h++) { const L = C.SIGN_LORD[(lag + h - 1) % 12], lh = hOf(L), lp = R.lords.placements[h + '-' + lh]; if (lp) bump('lords/' + h + '-' + lh, (byH[h] || '').includes(JSON.stringify(lp.text).slice(1, -1)), 'house ' + h); }
  // sub-periods within the ten-year horizon
  const hz = now + 10 * 365.25 * 864e5;
  ch.dasha.periods.forEach(md => md.antar.forEach(ad => { if (ad.end < now || ad.start > hz) return; const rule = (R.antar[md.lord] || {})[ad.lord]; if (!rule) return;
    const per = rd.periods.find(x => x.maha === md.lord && x.antar === ad.lord && Math.abs(x.start - ad.start) < 864e5);
    let ok = !!per; if (per && (per.verdict === 'good' || per.verdict === 'mixed')) ok = ok && JSON.stringify(per.good) === JSON.stringify(rule.good);
    if (per && (per.verdict === 'bad' || per.verdict === 'mixed') && level !== 'reserved') ok = ok && JSON.stringify(per.bad) === JSON.stringify(rule.bad);
    bump('antar/' + md.lord + '-' + ad.lord, ok, per ? 'lists differ (' + per.verdict + ')' : 'period missing'); }));
  // main periods (BPHS 47)
  ch.dasha.periods.forEach(md => { if (md.end < now || md.start > hz) return; const rule = R.maha[md.lord]; const mp = (rd.mahas || []).find(x => x.lord === md.lord && Math.abs(x.start - md.start) < 864e5);
    let ok = !!mp; if (mp && (mp.verdict === 'good' || mp.verdict === 'mixed')) ok = ok && JSON.stringify(mp.good) === JSON.stringify(rule.good);
    if (mp && (mp.verdict === 'bad' || mp.verdict === 'mixed') && level !== 'reserved') ok = ok && JSON.stringify(mp.bad) === JSON.stringify(rule.bad);
    if (mp) ok = ok && /BPHS 47\.3/.test(mp.strength) && /BPHS 47\.3–4/.test(mp.timing);
    bump('maha/' + md.lord, ok, mp ? 'lists or notes differ' : 'maha missing'); });
  // functional roles for the Lagna (BPHS 34)
  { const F = R.functional[C.SIGNS[lag]]; bump('functional/' + C.SIGNS[lag], nat.includes('Functional benefics: ' + F.benefic.join(', ')) && rd.periods.every(x => (F.benefic.includes(x.antar) || F.malefic.includes(x.antar)) ? /BPHS 34/.test(x.functional || '') : true), 'roles not shown'); }
  // the faster planets (Phaladeepika XXVI)
  const at = ms => C.siderealPositions(AST.MakeTime(new Date(ms))).lon, F2 = Rd.fastTransits(R, Pl.Moon.sign, now, at, level, ch);
  F2.forEach(t => { const fx = R.gochara_fx.planets[t.planet][String(t.house)]; const good = R.gochara.good[t.planet].includes(t.house);
    bump('gochara_fx/' + t.planet + '-' + t.house, t.text === (fx.pol === '-' && level === 'reserved' ? 'a time to go steadily' : fx.text) && t.houseGood === good && (t.outcome === 'good' || t.outcome === 'bad' ? true : t.mods.length > 0 || t.blocked.length > 0), 'fast transit differs'); });
  // Phaladeepika XXIII.11's eight steps beside each transit, from the planet's own points (added 2026-12-12). The points
  // are counted here from the library's favourable places, not taken from the engine.
  const ownPts = pl => { const pts = Array(12).fill(0), at2 = { Lagna: lag }; ch.planets.forEach(q => at2[q.name] = q.sign); Object.keys(R.ashtakavarga.places[pl] || {}).forEach(c => R.ashtakavarga.places[pl][c].forEach(n => pts[(at2[c] + n - 1) % 12]++)); return pts; };
  F2.concat(Rd.transits(R, Pl.Moon.sign, now, at, ch, level)).forEach(t => { if (!R.ashtakavarga.places[t.planet]) return; const n = ownPts(t.planet)[t.sign]; if (n < 1) return;
    const st = R.ashtakavarga.scale[String(n)], want = st.pol === '-' && level === 'reserved' ? 'a time to go steadily' : st.text;
    bump('av_scale/' + n, t.points === n && t.mods.some(m => m.endsWith('reads ' + n + (n === 1 ? ' point' : ' points') + ' as ' + want)), 'grade for ' + n + ' points missing'); });
  // Phaladeepika XXVI.33-34 (owner's choice, 2026-12-12), read independently from the verses: shown at Candid and Explicit
  // beside every transit they name, only at Explicit, and never with the danger to life
  const H33 = ['Saturn', 'Sun', 'Mars', 'Jupiter'], H34 = { Moon: 8, Mars: 7, Rahu: 9, Venus: 6, Jupiter: 3, Sun: 5, Saturn: 1, Mercury: 4 };
  F2.concat(Rd.transits(R, Pl.Moon.sign, now, at, ch, level)).forEach(t => { const p = t.planet === 'Ketu' ? 'Rahu' : t.planet;
    const v = H33.includes(p) && [12, 8, 1].includes(t.house) ? 'XXVI.33: a fall from position and loss of money' : H34[p] === t.house ? 'XXVI.34: loss of honour and money' : null;
    const shown = t.mods.filter(m => / names this among the hard transits/.test(m));
    if (shown.some(m => /death|life|die|danger/i.test(m))) bump('hard_never_life', false, 'danger to life stated');
    if (!v) { if (shown.length) bump('hard_none/' + p + '-' + t.house, false, 'hard transit shown where no verse names one'); return; }
    if (level !== 'explicit') { bump('hard_not_explicit', !shown.length, 'shown below Explicit'); return; }
    bump('hard/' + v.slice(0, 7) + '/' + p + '-' + t.house, shown.length === 1 && shown[0].replace(' names this among the hard transits:', ':').startsWith('Phaladeepika ' + v) && (v.startsWith('XXVI.33') === /grave time/.test(shown[0])), 'hard transit missing or worded wrongly'); });
  // Phaladeepika XXVI.35-40 (owner's choice, 2026-12-12), read independently: the star at the start of each stay, counted
  // from the birth star, falls in the first row shown; only at Explicit; danger-to-life rows never stated
  const LB = { Sun: [1, 5, 9, 13, 19, 23, 25, 27], Moon: [2, 6, 8, 10, 15, 18, 24, 27], Mars: [2, 8, 11, 15, 17, 21, 25, 27], Mercury: [3, 6, 12, 17, 19, 27], Saturn: [1, 5, 8, 11, 15, 20, 23, 25, 27] };
  LB.Jupiter = LB.Venus = LB.Mercury; LB.Rahu = LB.Ketu = LB.Saturn;
  const NEVER = { Sun: [7], Mars: [0], Saturn: [8] }; NEVER.Rahu = NEVER.Ketu = NEVER.Saturn;
  F2.concat(Rd.transits(R, Pl.Moon.sign, now, at, ch, level)).forEach(t => {
    if (level !== 'explicit') { bump('limbs_not_explicit', !t.stars, 'star path shown below Explicit'); return; }
    const star = Math.floor((at(t.start)[t.planet] % 360 + 360) % 360 / (360 / 27)), count = ((star - Pl.Moon.nakshatra.index) % 27 + 27) % 27 + 1;
    const row = LB[t.planet].findIndex(b => count <= b), never = (NEVER[t.planet] || []).includes(row), x = t.stars && t.stars[0];
    if (t.stars && t.stars.some(y => /danger|death|die\b/i.test(y.text))) bump('limbs_never_life', false, 'danger to life stated');
    bump('limbs/' + t.planet + '-' + row, !!x && x.counts[0] === count && (never ? /grave time/.test(x.text) : x.text === R.gochara_fx.limbs[t.planet][row].text), 'star ' + count + ' read wrongly: ' + JSON.stringify(x)); });
  // XXVI.42-47 (owner's choice, 2026-12-12), read independently: at the start of each stay, if the planet's latta is the
  // birth star, a latta from that moment is shown, with the verse's reading; only at Explicit; Jupiter's as a grave time
  const LC = { Sun: [12, 1, 'ruin of business'], Mars: [3, 1, ''], Jupiter: [6, 1, 'grave time'], Saturn: [8, 1, ''], Venus: [5, -1, 'quarrels'], Mercury: [7, -1, 'loss of position'], Rahu: [9, -1, 'misery'], Ketu: [9, -1, 'misery'], Moon: [22, -1, 'a great loss'] };
  F2.concat(Rd.transits(R, Pl.Moon.sign, now, at, ch, level)).forEach(t => { const c = LC[t.planet]; if (!c) return;
    if (level !== 'explicit') { bump('latta_not_explicit', !t.latta, 'latta shown below Explicit'); return; }
    const star = Math.floor((at(t.start)[t.planet] % 360 + 360) % 360 / (360 / 27)), lat = ((star + c[1] * (c[0] - 1)) % 27 + 27) % 27;
    if (lat !== Pl.Moon.nakshatra.index) return;
    const x = t.latta && t.latta[0];
    bump('latta/' + t.planet, !!x && x.from === t.start && x.text.startsWith('illness and anguish') && x.text.includes(c[2]) && !/death|die\b/i.test(x.text), 'latta missing or worded wrongly: ' + JSON.stringify(x)); });
  // Saravali 54 (owner's choice, 2026-12-12), read independently: each planet's own points in its birth sign, only at Explicit
  if (level !== 'explicit') bump('natal54_not_explicit', !rd.natalPoints || !rd.natalPoints.length, 'natal points shown below Explicit');
  else ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'].forEach(pl => { const n = ownPts(pl)[Pl[pl].sign], x = (rd.natalPoints || []).find(y => y.planet === pl);
    const want = (pl === 'Sun' || pl === 'Mercury') && n === 0 ? /grave time/ : null, txt = R.ashtakavarga.natal54.per_planet[pl][String(n)];
    bump('natal54/' + pl + '-' + n, !!x && x.points === n && (want ? want.test(x.text) : x.text === txt), 'natal points wrong: ' + JSON.stringify(x)); });
  // coming months: sub-sub-periods and slow transits
  if (i % 3 === 0) {
    const kp = KP.build(ch, input, R), jm = Jm.build(ch), W = Cm.all({ chart: ch, R, now, kp, KP, jm, Jm, ndEvents: Nd.transits(Nd.build(ch, R, 'male'), 100), level });
    W.forEach(w => { (w.periods || []).forEach(x => { const pr = R.pratyantar.pairs[x.antar + '-' + x.praty]; if (pr) bump('pratyantar/' + x.antar + '-' + x.praty, x.text === pr.text || (level === 'reserved' && pr.pol === '-'), 'text differs'); });
      (w.transits || []).forEach(t => { const fx = (R.gochara_fx.planets[t.planet] || {})[String(t.house)]; if (fx) bump('gochara_fx/' + t.planet + '-' + t.house, t.text === fx.text || (fx.pol === '-' && level === 'reserved'), 'text differs'); }); });
  }
}
if (process.env.SHOW_IDS) console.log(Object.keys(stat).filter(k => k.startsWith(process.env.SHOW_IDS)).map(k => k + " " + stat[k].held).join(", "));
const ids = Object.keys(stat), bad = ids.filter(k => stat[k].shown < stat[k].held);
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
bad.forEach(k => ok(false, k + ' shown ' + stat[k].shown + ' of ' + stat[k].held + ' times its condition held: ' + stat[k].miss.join('; ')));
ok(!bad.length, N + ' births: every one of the ' + ids.length + ' rules that applied was shown, every time');
['lagna/', 'moon/', 'moon_nak/', 'inHouse/', 'lords/', 'antar/', 'maha/', 'functional/', 'pratyantar/', 'gochara_fx/', 'av_scale/', 'hard/XXVI.33', 'hard/XXVI.34', 'limbs/', 'latta/', 'natal54/'].forEach(f => ok(ids.some(k => k.startsWith(f)), 'the check reached the ' + f.slice(0, -1) + ' rules'));
console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); process.exit(fails ? 1 : 0);
