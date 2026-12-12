/* Ocean of Wisdom · Prophecy Engine · the coming two years, in eight windows of three months.
   For each window: the running sub-period and its sub-sub-periods (pratyantar, BPHS 61); the transits of
   Jupiter, Saturn, Rahu and Mars counted from the Moon sign (Phaladeepika XXVI) with obstruction (vedha);
   KP's areas for the sub-period and sub-sub-period lords; Jaimini's chara sub-period; and the Nadi contacts.
   Each tradition gives one lean, as on the period cards. Health only by level; never death. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./calc.js'), require('../../assets/sky/astronomy.browser.min.js'), require('./reading.js'));
  else root.OOWComing = factory(root.OOWCalc, root.Astronomy, root.OOWReading);
})(typeof self !== 'undefined' ? self : this, function (C, A, Rd) {
  'use strict';
  var MONTH = 365.25 * 864e5 / 12, ORDER = C.DASHA_ORDER, YEARS = C.DASHA_YEARS;
  function mod(a, n) { return ((a % n) + n) % n; }
  function has(l, x) { return l.indexOf(x) >= 0; }

  // Pratyantars of a sub-period: same order from the sub-period lord, lengths in proportion to the years (BPHS 61.1)
  function pratyantars(ad) {
    var j = ORDER.indexOf(ad.lord), len = ad.end - ad.start, t = ad.start, out = [];
    for (var k = 0; k < 9; k++) { var l = ORDER[(j + k) % 9], d = len * YEARS[l] / 120; out.push({ lord: l, start: t, end: t + d }); t += d; }
    return out;
  }
  function vimIn(chart, a, b) {
    var out = [];
    chart.dasha.periods.forEach(function (md) {
      md.antar.forEach(function (ad) {
        if (ad.end <= a || ad.start >= b) return;
        pratyantars(ad).forEach(function (pr) { if (pr.end > a && pr.start < b) out.push({ maha: md.lord, antar: ad.lord, praty: pr.lord, start: pr.start, end: pr.end, antarEnd: ad.end }); });
      });
    });
    return out;
  }

  function window(o, k) {
    var R = o.R, level = o.level, start = o.now + k * 3 * MONTH, end = start + 3 * MONTH, mid = (start + end) / 2;
    var moon = o.chart.planets[1].sign, w = { k: k, from: k * 3, to: k * 3 + 3, start: start, end: end, votes: [], periods: [], transits: [], kp: null, jaimini: null, nadi: [], health: [] };
    // Parashara: the pratyantars inside the window
    var pv = 0;
    vimIn(o.chart, start, end).forEach(function (x) {
      var pair = R.pratyantar.pairs[x.antar + '-' + x.praty]; if (!pair) return;
      var item = { antar: x.antar, praty: x.praty, maha: x.maha, start: x.start, end: x.end, pol: pair.pol, text: pair.text };
      if (pair.pol === '-' && level === 'reserved') item.text = 'a time for patience and care';
      if (pair.illness.length && pair.pol === '-') w.health = w.health.concat(pair.illness);
      w.periods.push(item);
      var share = (Math.min(end, x.end) - Math.max(start, x.start)) / (end - start);
      pv += share * (pair.pol === '+' ? 1 : pair.pol === '-' ? -1 : 0);
    });
    // Transits at mid-window (Mars at each sign it visits)
    var lonMid = C.siderealPositions(A.MakeTime(new Date(mid))).lon, tv = 0;
    // Vedha (Phaladeepika XXVI.3-8): places for the seven planets only, none for the nodes (Rahu's would always hold
    // Ketu); the Sun does not obstruct Saturn (XXVI.5) nor Saturn the Sun (XXVI.3), nor Mercury the Moon (XXVI.4).
    function obstructed(pl, hse, lon) {
      var vh = pl !== 'Rahu' && pl !== 'Ketu' && R.gochara.vedha[pl] ? R.gochara.vedha[pl][String(hse)] : null, out = [];
      if (vh) ['Jupiter', 'Saturn', 'Rahu', 'Ketu', 'Mars', 'Sun', 'Venus', 'Mercury'].forEach(function (q) {
        if (q === pl || (pl === 'Saturn' && q === 'Sun') || (pl === 'Sun' && q === 'Saturn') || (pl === 'Moon' && q === 'Mercury')) return;
        if (mod(Math.floor(lon[q] / 30) - moon, 12) + 1 === vh) out.push(q);
      });
      return out;
    }
    // Ketu beside Rahu, with Rahu's texts: 'Rahu and Ketu are treated alike' (Phaladeepika XXVI.2; obedience audit, 2026-12-12)
    ['Jupiter', 'Saturn', 'Rahu', 'Ketu'].forEach(function (pl) {
      var s = Math.floor(lonMid[pl] / 30), hse = mod(s - moon, 12) + 1, fx = (R.gochara_fx.planets[pl === 'Ketu' ? 'Rahu' : pl] || {})[String(hse)];
      var good = has(R.gochara.good[pl], hse), blocked = good ? obstructed(pl, hse, lonMid) : [];
      // Phaladeepika XXVI.30-32 and 41 (obedience audit, 2026-12-12): the same transit judge as the reading
      var gj = Rd ? Rd.gochara(R, pl, hse, lonMid, o.chart, blocked, level) : { outcome: good && !blocked.length ? 'good' : good ? 'nothing' : 'bad', mods: [] };
      var lean = gj.outcome === 'good' ? 1 : gj.outcome === 'nothing' ? 0 : -1;
      tv += pl === 'Rahu' || pl === 'Ketu' ? lean * 0.5 : lean;
      if (fx && fx.illness.length && fx.pol === '-' && gj.outcome !== 'nothing' && gj.outcome !== 'good') w.health = w.health.concat(fx.illness);
      w.transits.push({ planet: pl, sign: s, house: hse, good: gj.outcome === 'good', outcome: gj.outcome, mods: gj.mods, hard: gj.hard || null, blocked: blocked, text: fx ? (fx.pol === '-' && level === 'reserved' ? 'a time to go steadily' : fx.text) : '' });
    });
    var mars = [], last = null;
    for (var t = start; t < end; t += 4 * 864e5) {
      var lonT = C.siderealPositions(A.MakeTime(new Date(t))).lon, ms = Math.floor(lonT.Mars / 30);
      if (ms !== last) { mars.push({ sign: ms, from: t, lon: lonT }); last = ms; }
    }
    mars.forEach(function (m) { var hse = mod(m.sign - moon, 12) + 1, fx = R.gochara_fx.planets.Mars[String(hse)];
      var good = has(R.gochara.good.Mars, hse), blocked = good ? obstructed('Mars', hse, m.lon) : [];
      var gj = Rd ? Rd.gochara(R, 'Mars', hse, m.lon, o.chart, blocked, level) : { outcome: good && !blocked.length ? 'good' : good ? 'nothing' : 'bad', mods: [] };
      w.transits.push({ planet: 'Mars', sign: m.sign, house: hse, from: m.from, good: gj.outcome === 'good', outcome: gj.outcome, mods: gj.mods, hard: gj.hard || null, blocked: blocked, text: fx ? (fx.pol === '-' && level === 'reserved' ? 'a time to go steadily' : fx.text) : '' }); });
    var parVote = pv + tv * 0.5;
    w.votes.push({ trad: 'Parashara', v: parVote > 0.4 ? 1 : parVote < -0.4 ? -1 : 0, text: 'the sub-sub-periods (BPHS 61) and the transits from your Moon (Phaladeepika XXVI)' });
    // KP: the sub-period and sub-sub-period lords at mid-window
    var mx = vimIn(o.chart, mid, mid + 1)[0];
    if (o.kp && mx) {
      var view = o.KP.periodView(o.kp, R, mx.antar, mx.praty, level), kv = o.KP.vote(view);
      w.kp = { antar: mx.antar, praty: mx.praty, on: view.on.map(function (x) { return x.label; }), off: view.off.map(function (x) { return x.label; }), health: view.health };
      w.votes.push({ trad: 'KP', v: kv, text: (view.on.length ? 'brings ' + w.kp.on.join(', ') : 'no life area clearly brought to fruition') + (view.off.length ? '; works against ' + w.kp.off.join(', ') : '') + ' (' + mx.antar + '–' + mx.praty + ', sub-lord ' + view.sub + ')' + (view.health ? '. ' + view.health : '') });
    }
    // Jaimini: the chara sub-period at mid-window
    if (o.jm) {
      var p = o.Jm.periodAt(o.jm, mid);
      if (p && p.antar) { var j = o.Jm.judgeSign(o.jm, p.antar.sign); w.jaimini = { sign: p.antar.sign, maha: p.maha.sign, verdict: j.verdict, why: j.why.map(function (x) { return x.text; }) };
        w.votes.push({ trad: 'Jaimini', v: j.verdict === 'good' ? 1 : j.verdict === 'bad' ? -1 : 0, text: 'chara sub-period of ' + C.SIGNS[p.antar.sign] + ' (in the period of ' + C.SIGNS[p.maha.sign] + '): ' + (j.why.slice(0, 3).map(function (x) { return (x.dir === '·' ? '' : x.dir + ' ') + x.text; }).join('; ') || 'no rule applies') }); }
    }
    // Nadi: contacts that touch the window
    if (o.ndEvents) {
      var ev = o.ndEvents.filter(function (e) { return e.start < end && e.end > start; });
      w.nadi = ev.map(function (e) { return e.by + ' reaches ' + e.planet + ': ' + e.text; });
      var nv = ev.reduce(function (a, e) { return a + e.tone; }, 0);
      w.votes.push({ trad: 'Nadi', v: nv > 0 ? 1 : nv < 0 ? -1 : 0, text: ev.length ? w.nadi.slice(0, 2).join('; ') : 'Jupiter and Saturn reach no natal planet' });
    }
    var plus = w.votes.filter(function (x) { return x.v > 0; }).length, minus = w.votes.filter(function (x) { return x.v < 0; }).length, n = w.votes.length;
    w.tone = plus >= 3 && !minus ? 'good' : minus >= 3 && !plus ? 'bad' : plus > minus ? 'lean-good' : minus > plus ? 'lean-bad' : plus || minus ? 'mixed' : 'quiet';
    w.summary = plus && minus ? 'The traditions differ: ' + plus + ' favourable, ' + minus + ' difficult' : plus ? (plus >= 3 ? 'Favourable: ' : 'Leaning favourable: ') + plus + ' of ' + n + ' traditions' : minus ? (minus >= 3 ? 'Difficult: ' : 'Leaning difficult: ') + minus + ' of ' + n + ' traditions' : 'Quiet: no tradition leans either way';
    // Health by level: Reserved a care note; Candid body areas; Explicit the named tendencies
    var names = w.health.filter(function (x, i, a) { return a.indexOf(x) === i; });
    w.health = !names.length ? null : level === 'reserved' ? { kind: 'care', text: 'Take good care of your health in these months.' }
      : level === 'candid' ? { kind: 'themes', list: names.map(function (n) { var t = R.themes[n]; return t ? (R.areas[t] || [t]) : []; }).reduce(function (a, b) { return a.concat(b); }, []).filter(function (x, i, a) { return a.indexOf(x) === i; }), text: 'Not medical advice.' }
      : { kind: 'names', list: names, text: 'This is what a classical text says, not a medical diagnosis. If you have any health concern, see a doctor.' };
    return w;
  }
  function all(o) { var out = []; for (var k = 0; k < 8; k++) out.push(window(o, k)); return out; }
  return { all: all, pratyantars: pratyantars };
});
