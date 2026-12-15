/* oceanofwisdom.site · Astrology Engine · the KP layer (Krishnamurti Paddhati).
   Placidus cusps with Krishnamurti's own ayanamsa (fitted to the table in his book), the star lord and sub-lord
   of every cusp and planet, the significators of each house (KP Reader III), what the cusp sub-lords promise
   (Readers III and IV), and which life areas each coming period activates (Reader V: the conjoined period of
   significators). Safety as in reading.js: no death, no fidelity remarks, health only as care by level. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./calc.js'), require('../../assets/sky/astronomy.browser.min.js'));
  else root.OOWKP = factory(root.OOWCalc, root.Astronomy);
})(typeof self !== 'undefined' ? self : this, function (C, A) {
  'use strict';
  var NAK = 360 / 27, ORDER = C.DASHA_ORDER, YEARS = C.DASHA_YEARS;
  function mod(a, n) { return ((a % n) + n) % n; }
  function has(l, x) { return l.indexOf(x) >= 0; }
  function rad(d) { return d * Math.PI / 180; }
  function deg(r) { return r * 180 / Math.PI; }

  /* Krishnamurti's ayanamsa: arc-minutes = intercept + per_year × year (kp/core.json, fitted to his table) */
  function ayanamsa(jd, coef) {
    var year = 2000 + (jd - 2451545.0) / 365.25;
    return ((coef ? coef.intercept : -246.814) + (coef ? coef.per_year : 0.8362) * year) / 60;
  }

  /* Placidus cusps (tropical), as in Raphael's tables; houses 4-9 are opposite 10-3 */
  function placidus(utcMs, lat, lon) {
    var t = A.MakeTime(new Date(utcMs)), jd = t.ut + 2451545.0;
    var ramc = mod(A.SiderealTime(t) * 15 + lon, 360);
    var eps = rad(C.trueObliquity(t)), phi = rad(lat);   // true obliquity, as the ascendant (calc.js)
    function lamFromRa(ra) { var r = rad(ra); return mod(deg(Math.atan2(Math.sin(r), Math.cos(r) * Math.cos(eps))), 360); }
    function cusp(frac, nocturnal) {
      var lam = mod(ramc + (nocturnal ? 180 : 90), 360);
      for (var i = 0; i < 60; i++) {
        var dec = Math.asin(Math.sin(eps) * Math.sin(rad(lam)));
        var x = Math.max(-1, Math.min(1, Math.tan(phi) * Math.tan(dec)));
        var dsa = 90 + deg(Math.asin(x)), nsa = 180 - dsa;
        var ra = nocturnal ? ramc + 180 - frac * nsa : ramc + frac * dsa;
        var nw = lamFromRa(mod(ra, 360));
        if (Math.abs(mod(nw - lam + 180, 360) - 180) < 1e-7) { lam = nw; break; }
        lam = nw;
      }
      return lam;
    }
    var c = new Array(12);
    c[0] = mod(C.ascendant(t, lat, lon) + C.trueAyanamsa(jd), 360);   // back to the tropical ascendant
    c[9] = lamFromRa(ramc);
    c[10] = cusp(1 / 3, false); c[11] = cusp(2 / 3, false);
    c[1] = cusp(2 / 3, true); c[2] = cusp(1 / 3, true);
    [0, 1, 2, 9, 10, 11].forEach(function (i) { c[(i + 6) % 12] = mod(c[i] + 180, 360); });
    return { tropical: c, jd: jd };
  }

  /* Star lord and sub-lord: each nakshatra divided in proportion to the Vimshottari years, from its own lord */
  function lords(lon) {
    var k = Math.floor(mod(lon, 360) / NAK), into = mod(lon, 360) - k * NAK, star = ORDER[k % 9];
    var j = ORDER.indexOf(star), acc = 0, sub = star;
    for (var i = 0; i < 9; i++) {
      var l = ORDER[(j + i) % 9], len = NAK * YEARS[l] / 120;
      if (into < acc + len || i === 8) { sub = l; break; }
      acc += len;
    }
    return { sign: Math.floor(mod(lon, 360) / 30), star: star, sub: sub, nak: k };
  }

  function bhavaOf(lon, cusps) {
    for (var h = 0; h < 12; h++) { var a = cusps[h], b = cusps[(h + 1) % 12]; if (mod(lon - a, 360) < mod(b - a, 360)) return h + 1; }
    return 12;
  }

  /* ---------- The KP chart ---------- */
  function build(chart, input, R) {
    var K = R.kp, pl = placidus(chart.utcMs, input.lat, input.lon), ay = ayanamsa(pl.jd, K.ayanamsa);
    var cusps = pl.tropical.map(function (x) { return mod(x - ay, 360); });
    var planets = {};
    chart.planets.forEach(function (p) {
      var lon = mod(p.lon + chart.ayanamsa - ay, 360), L = lords(lon);
      planets[p.name] = { name: p.name, lon: lon, sign: L.sign, star: L.star, sub: L.sub, bhava: bhavaOf(lon, cusps), retro: p.retrograde };
    });
    var cuspInfo = cusps.map(function (c, i) { var L = lords(c); return { house: i + 1, lon: c, sign: L.sign, star: L.star, sub: L.sub, lord: C.SIGN_LORD[L.sign] }; });
    var owns = {}; C.GRAHAS.forEach(function (n) { owns[n] = []; });
    cuspInfo.forEach(function (c) { owns[c.lord].push(c.house); });
    // Houses a planet signifies (KP Reader III): those it occupies and owns, and those of its star lord.
    // Rahu and Ketu are agents (KP Reader II): of the planet conjoined with them; if none, of the planet aspecting
    // them; only if neither, of the lord of their sign.
    function basic(n) { return [planets[n].bhava].concat(owns[n]); }
    var SEVEN = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'], SPECIAL = { Mars: [4, 8], Jupiter: [5, 9], Saturn: [3, 10] };
    function agentsOf(node) {
      var ns = planets[node].sign;
      var conj = SEVEN.filter(function (p) { return planets[p].sign === ns; });
      if (conj.length) return conj;
      var asp = SEVEN.filter(function (p) { var h = mod(ns - planets[p].sign, 12) + 1; return h === 7 || has(SPECIAL[p] || [], h); });
      return asp.length ? asp : [C.SIGN_LORD[ns]];
    }
    var agents = {};
    var sig = {};
    C.GRAHAS.forEach(function (n) {
      var s = basic(n).concat(basic(planets[n].star));
      if (n === 'Rahu' || n === 'Ketu') { agents[n] = agentsOf(n); agents[n].forEach(function (a) { s = s.concat(basic(a)); }); }
      sig[n] = s.filter(function (x, i) { return s.indexOf(x) === i; }).sort(function (a, b) { return a - b; });
    });
    // Significators of each house in the four levels, strongest first
    var levels = cuspInfo.map(function (c) {
      var occ = C.GRAHAS.filter(function (n) { return planets[n].bhava === c.house; });
      var lord = c.lord;
      return { house: c.house,
        a: C.GRAHAS.filter(function (n) { return has(occ, planets[n].star); }),
        b: occ,
        c: C.GRAHAS.filter(function (n) { return planets[n].star === lord; }),
        d: [lord] };
    });
    return { cusps: cuspInfo, planets: planets, sig: sig, owns: owns, agents: agents, levels: levels, ayanamsa: ay, highLatitude: Math.abs(input.lat) > 66 };
  }

  /* ---------- What the cusp sub-lords promise (Readers III and IV) ---------- */
  var PROMISES = [
    { id: 'marriage', cusp: 7, title: 'Marriage and partnership', area: 'relationships' },
    { id: 'job_or_service', cusp: 10, title: 'Work and career', area: 'career' },
    { id: 'children', cusp: 5, title: 'Children and family blessings', area: 'family_and_children' }
  ];
  function promises(kp, R, level) {
    if (kp.highLatitude) return [];
    return PROMISES.map(function (p) {
      var g = R.kp.groups[p.id], c = kp.cusps[p.cusp - 1], s = kp.sig[c.sub];
      var fav = g.favour.filter(function (h) { return has(s, h); }), neg = (g.negate || []).filter(function (h) { return has(s, h); });
      var verdict = fav.length && !neg.length ? 'good' : fav.length && neg.length ? 'mixed' : neg.length ? 'bad' : 'neutral';
      var text = {
        good: 'The sub-lord connects with the houses that give it (' + fav.join(', ') + ') and with none that deny it: the KP texts read this as promised.',
        mixed: 'The sub-lord connects with houses that give it (' + fav.join(', ') + ') and with houses that oppose it (' + neg.join(', ') + '): a mixed promise, with obstacles to work through.',
        bad: level === 'reserved' ? 'The sub-lord leans towards the opposing houses (' + neg.join(', ') + '): the texts see obstacles here, so patience helps.'
          : 'The sub-lord connects only with the opposing houses (' + neg.join(', ') + '): Krishnamurti reads this as denial or long delay.',
        neutral: 'The sub-lord connects with neither group of houses: KP gives no clear promise either way.'
      }[verdict];
      if (p.id === 'children') text += ' (Shown only as a family-blessings theme, never as a prediction about pregnancy.)';
      return { id: p.id, title: p.title, area: p.area, cusp: p.cusp, sub: c.sub, star: c.star, signifies: s, favour: g.favour, negate: g.negate || [], verdict: verdict, text: text, source: g.source };
    });
  }

  /* Ascendant and 2nd cusp sub-lord readings: every combination of houses the sub-lord signifies (Reader III) */
  function cuspReadings(kp, R, level) {
    if (kp.highLatitude) return { asc: [], second: [] };
    // The cusp's own house is implied ('read the houses the sub-lord signifies together with the 1st'); the
    // other houses of a combination must all be signified. Health combinations of the 2nd cusp depend on
    // particular planets the table names, so they are left out.
    function pick(list, cuspNo) {
      var s = kp.sig[kp.cusps[cuspNo - 1].sub];
      return list.filter(function (r) {
        var others = r.houses.filter(function (h) { return h !== cuspNo; });
        if (!others.length) return false;
        if (r.illness.length && (level === 'reserved' || cuspNo === 2)) return false;
        return others.every(function (h) { return has(s, h); });
      })
        .map(function (r) { return { houses: r.houses, text: r.text, health: r.illness.length > 0 }; });
    }
    return { asc: pick(R.kp.asc, 1), ascSub: kp.cusps[0].sub, second: pick(R.kp.second, 2), secondSub: kp.cusps[1].sub };
  }

  /* ---------- Periods: which life areas a period's lords activate together (Reader V) ---------- */
  var AREAS = [
    { id: 'career', label: 'career', group: 'job_or_service' },
    { id: 'money', label: 'money', group: 'wealth' },
    { id: 'relationships', label: 'marriage and partnership', group: 'marriage' },
    { id: 'family', label: 'family blessings', group: 'children' },
    { id: 'home', label: 'home and property', houses: [4, 11, 12], group: 'property_or_vehicle' },
    { id: 'learning', label: 'learning', group: 'education_success' },
    { id: 'travel', label: 'travel abroad', group: 'foreign_travel' },
    { id: 'disputes', label: 'success over rivals', group: 'winning_a_dispute' }
  ];
  // An area is active when both lords signify its houses (the conjoined period of significators, Reader V);
  // the sub-lord of the sub-period lord then decides whether it is fulfilled (Reader III: 'the sub is the
  // deciding factor'). Negating houses are the 12th from each favourable house (Reader IV), unless the
  // texts list them.
  function negOf(g, fav) {
    if (g.negate) return g.negate;
    return fav.map(function (h) { return h === 1 ? 12 : h - 1; }).filter(function (h) { return !has(fav, h); });
  }
  function periodView(kp, R, maha, antar, level) {
    var a = kp.sig[maha], b = kp.sig[antar], subLord = kp.planets[antar].sub, sub = kp.sig[subLord], on = [], off = [];
    AREAS.forEach(function (x) {
      var g = R.kp.groups[x.group], fav = x.houses || g.favour, neg = negOf(g, fav);
      var active = fav.some(function (h) { return has(a, h); }) && fav.some(function (h) { return has(b, h); });
      if (!active) return;
      var sf = fav.filter(function (h) { return has(sub, h); }), sn = neg.filter(function (h) { return has(sub, h); });
      var item = { id: x.id, label: x.label, houses: fav, sub: subLord, subFav: sf, subNeg: sn, source: g.source };
      if (sf.length && !sn.length) on.push(item);
      else if (sn.length && !sf.length) off.push(item);
    });
    var ill = [6, 8, 12].filter(function (h) { return has(sub, h); });
    var health = ill.length >= 2 && [6, 8, 12].some(function (h) { return has(b, h); });
    return { on: on, off: off, sub: subLord,
      health: !health ? null : level === 'reserved' ? 'A period to take good care of your health.' : 'The sub-lord of this period, ' + subLord + ', signifies ' + ill.join(', ') + ': a period to look after your health (KP Reader III).',
      lords: { maha: a, antar: b } };
  }
  // KP's vote for a period (areas brought minus areas worked against) was the engine adding KP's own findings into
  // one sign; no KP text does that, so it is removed (owner, 2026-12-12: HOW). The areas are listed one by one instead.
  function vote() { return null; }

  /* ---------- Ruling planets at the moment of judgement (Reader VI) ---------- */
  function rulingPlanets(ms, lat, lon, tz, R) {
    var t = A.MakeTime(new Date(ms)), jd = t.ut + 2451545.0, ay = ayanamsa(jd, R.kp.ayanamsa);
    var lah = C.trueAyanamsa(jd);
    var asc = mod(C.ascendant(t, lat, lon) + lah - ay, 360), moon = mod(C.siderealPositions(t).lon.Moon + lah - ay, 360);
    var wd = C.panchanga(ms, lat, lon, tz).weekday;
    var DAY = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
    var La = lords(asc), Lm = lords(moon);
    return [
      { role: 'Lord of the rising sign', planet: C.SIGN_LORD[La.sign] },
      { role: 'Lord of the rising star', planet: La.star },
      { role: 'Lord of the Moon\'s star', planet: Lm.star },
      { role: 'Lord of the Moon\'s sign', planet: C.SIGN_LORD[Lm.sign] },
      { role: 'Lord of the day', planet: DAY[wd] }
    ];
  }

  return { ayanamsa: ayanamsa, placidus: placidus, lords: lords, bhavaOf: bhavaOf, build: build, promises: promises, cuspReadings: cuspReadings,
    periodView: periodView, vote: vote, rulingPlanets: rulingPlanets, AREAS: AREAS };
});
