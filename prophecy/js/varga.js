/* Ocean of Wisdom · Prophecy Engine · the sixteen divisional charts (vargas), their stability, and Vimshopaka strength.
   Rules: BPHS (Santhanam) chapter 6, slokas 5-41, as stored in prophecy/rules/parashara/definitions.json
   (divisional_charts); uses from chapter 7, slokas 1-8; Vimshopaka strength from chapter 7, slokas 17-32 (strength).
   Cross-checked against an independent implementation, prophecy/backtest/varga.py (prophecy/tests/varga_test.js).
   BPHS uses most vargas mainly to weigh a planet's strength; reading a varga as a chart of its own for one area of
   life is later practice (K. N. Rao, Sanjay Rath), and the report says so. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./calc.js'));
  else root.OOWVarga = factory(root.OOWCalc);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  function mod(a, n) { return ((a % n) + n) % n; }
  var ARIES = 0, CANCER = 3, LEO = 4, LIBRA = 6, SAGITTARIUS = 8, CAPRICORN = 9;
  var LIST = [
    { n: 1, key: 'D1', name: 'Rashi', use: 'the body and life in general' },
    { n: 2, key: 'D2', name: 'Hora', use: 'wealth' },
    { n: 3, key: 'D3', name: 'Drekkana', use: 'siblings' },
    { n: 4, key: 'D4', name: 'Chaturthamsa', use: 'fortunes and property' },
    { n: 7, key: 'D7', name: 'Saptamsa', use: 'children' },
    { n: 9, key: 'D9', name: 'Navamsa', use: 'the spouse, and the strength of planets' },
    { n: 10, key: 'D10', name: 'Dasamsa', use: 'power, position and career' },
    { n: 12, key: 'D12', name: 'Dvadasamsa', use: 'parents' },
    { n: 16, key: 'D16', name: 'Shodasamsa', use: 'vehicles and comforts' },
    { n: 20, key: 'D20', name: 'Vimsamsa', use: 'worship and spiritual progress' },
    { n: 24, key: 'D24', name: 'Siddhamsa', use: 'learning' },
    { n: 27, key: 'D27', name: 'Bhamsa', use: 'strength and weakness' },
    { n: 30, key: 'D30', name: 'Trimsamsa', use: 'misfortunes' },
    { n: 40, key: 'D40', name: 'Khavedamsa', use: 'auspicious and inauspicious effects' },
    { n: 45, key: 'D45', name: 'Akshavedamsa', use: 'general indications' },
    { n: 60, key: 'D60', name: 'Shashtiamsa', use: 'general indications' }
  ];
  var odd = function (s) { return s % 2 === 0; };                  // Aries (0) is an odd sign
  var movable = function (s) { return s % 3 === 0; }, fixed = function (s) { return s % 3 === 1; };

  // The sign a longitude falls in, in the divisional chart D-n (BPHS 6).
  function sign(lon, n) {
    lon = mod(lon, 360);
    var s = Math.floor(lon / 30), d = lon - s * 30, part = function (k) { return Math.min(k - 1, Math.floor(d / (30 / k))); };
    switch (n) {
      case 1: return s;
      case 2: return (d < 15) === odd(s) ? LEO : CANCER;                               // odd: Sun's hora then Moon's; even reversed
      case 3: return mod(s + [0, 4, 8][part(3)], 12);                                  // the sign, its 5th, its 9th
      case 4: return mod(s + [0, 3, 6, 9][part(4)], 12);                               // the sign, its 4th, 7th, 10th
      case 7: return mod((odd(s) ? s : s + 6) + part(7), 12);                          // odd from itself, even from its 7th
      case 9: return mod((movable(s) ? s : fixed(s) ? s + 8 : s + 4) + part(9), 12);   // movable itself, fixed 9th, dual 5th
      case 10: return mod((odd(s) ? s : s + 8) + part(10), 12);                        // odd from itself, even from its 9th
      case 12: return mod(s + part(12), 12);
      case 16: return mod((movable(s) ? ARIES : fixed(s) ? LEO : SAGITTARIUS) + part(16), 12);
      case 20: return mod((movable(s) ? ARIES : fixed(s) ? SAGITTARIUS : LEO) + part(20), 12);
      case 24: return mod((odd(s) ? LEO : CANCER) + part(24), 12);
      case 27: return mod([ARIES, CANCER, LIBRA, CAPRICORN][s % 4] + part(27), 12);   // fire, earth, air, water
      case 30:
        if (odd(s)) return d < 5 ? 0 : d < 10 ? 10 : d < 18 ? 8 : d < 25 ? 2 : 6;      // Mars, Saturn, Jupiter, Mercury, Venus
        return d < 5 ? 1 : d < 12 ? 5 : d < 20 ? 11 : d < 25 ? 9 : 7;                // Venus, Mercury, Jupiter, Saturn, Mars
      case 40: return mod((odd(s) ? ARIES : LIBRA) + part(40), 12);
      case 45: return mod((movable(s) ? ARIES : fixed(s) ? LEO : SAGITTARIUS) + part(45), 12);
      case 60: return mod(s + Math.floor(d * 2), 12);                                  // degrees x 2, remainder of /12, from the sign
    }
    throw new Error('No such divisional chart: D' + n);
  }

  var POINTS = ['Lagna', 'Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
  function lonOf(chart, p) { if (p === 'Lagna') return chart.ascendant.lon; var x = chart.planets.filter(function (q) { return q.name === p; })[0]; return x ? x.lon : null; }
  // Every point's sign in every varga: { D9: { Lagna: s, Sun: s, ... }, ... }
  function all(chart) {
    var out = {};
    LIST.forEach(function (v) { var o = out[v.key] = {}; POINTS.forEach(function (p) { var l = lonOf(chart, p); if (l != null) o[p] = sign(l, v.n); }); });
    return out;
  }
  // Same sign in the rashi and the navamsa
  function vargottama(V) { return POINTS.filter(function (p) { return V.D1[p] != null && V.D1[p] === V.D9[p]; }); }

  /* ---------- Stability: does each varga stay the same across the birth-time window? ----------
     charts: the chart at the earliest, stated and latest possible birth times. A point is stable in a varga only if
     its sign is the same in all three. The higher vargas change within minutes, so most need an exact birth time. */
  function stability(charts) {
    var Vs = charts.map(all), out = {};
    LIST.forEach(function (v) {
      var row = out[v.key] = {};
      POINTS.forEach(function (p) { row[p] = Vs.every(function (V) { return V[v.key][p] === Vs[0][v.key][p]; }); });
    });
    return out;
  }
  // The birth-time window for the engine's accuracy choices, in minutes either side
  var WINDOW = { '0': 3, '15': 15, '60': 60, '120': 120, unknown: 720 };

  /* ---------- Vimshopaka strength (BPHS 7.17-32) ----------
     In each varga a planet scores by its compound relationship with the lord of the sign it occupies there:
     own 20, great friend 18, friend 15, neutral 10, enemy 7, great enemy 5; multiplied by the varga's weight / 20.
     Compound relationship (BPHS 3.55-56): natural (friend +1, neutral 0, enemy -1) plus temporal, from the rashi
     chart (the other planet in the 2nd, 3rd, 4th, 10th, 11th or 12th from it: +1, otherwise -1). */
  var SCORE = { own: 20, 2: 18, 1: 15, 0: 10, '-1': 7, '-2': 5 };
  var WEIGHTS = {
    shad: { D1: 6, D2: 2, D3: 4, D9: 5, D12: 2, D30: 1 },
    sapta: { D1: 5, D2: 2, D3: 3, D7: 2.5, D9: 4.5, D12: 2, D30: 1 },
    dasa: { D1: 3, D2: 1.5, D3: 1.5, D7: 1.5, D9: 1.5, D10: 1.5, D12: 1.5, D16: 1.5, D30: 1.5, D60: 5 },
    shodasa: { D1: 3.5, D2: 1, D3: 1, D4: 0.5, D7: 0.5, D9: 3, D10: 0.5, D12: 0.5, D16: 2, D20: 0.5, D24: 0.5, D27: 0.5, D30: 1, D40: 0.5, D45: 0.5, D60: 4 }
  };
  var SEVEN = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
  function natural(p, q) { return C.FRIENDS[p].indexOf(q) >= 0 ? 1 : C.ENEMIES[p].indexOf(q) >= 0 ? -1 : 0; }
  function temporal(D1, p, q) { var h = mod(D1[q] - D1[p], 12) + 1; return [2, 3, 4, 10, 11, 12].indexOf(h) >= 0 ? 1 : -1; }
  function compound(D1, p, q) { return natural(p, q) + temporal(D1, p, q); }
  function band(x) { return x > 15 ? 'wholly favourable' : x >= 10 ? 'middling' : x >= 5 ? 'some good results' : 'weak'; }
  function vimshopaka(V, scheme) {
    var W = WEIGHTS[scheme || 'shodasa'], out = {};
    SEVEN.forEach(function (p) {
      var total = 0, by = {};
      Object.keys(W).forEach(function (k) {
        var lord = C.SIGN_LORD[V[k][p]], pts = lord === p ? SCORE.own : SCORE[String(compound(V.D1, p, lord))];
        by[k] = pts; total += pts * W[k] / 20;
      });
      out[p] = { total: Math.round(total * 100) / 100, band: band(total), by: by };
    });
    return out;
  }

  // A chart-shaped object for drawing a varga with the same chart view (signs only; no degrees).
  function asChart(chart, V, key) {
    var lag = V[key].Lagna;
    return { label: key, ascendant: { sign: lag }, planets: chart.planets.map(function (p) {
      var s = V[key][p.name];
      return { name: p.name, sign: s, deg: null, house: mod(s - lag, 12) + 1, retrograde: p.retrograde };
    }) };
  }

  /* ---------- The navamsa (D-9) view of marriage ----------
     Only verses already in the rule library, read where they name the navamsa; fidelity and character readings
     (marriage-match risk factors) and anything about a spouse's life are never used here.
     o: { lagnaKnown, level, stable (stability map or null) } */
  var BENEFIC_SIGNS = [1, 2, 3, 5, 6, 8, 11];          // signs of Venus, Mercury, the Moon and Jupiter
  var ORD = ['', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th'];
  function pushkara(lon) { var s = Math.floor(mod(lon, 360) / 30), k = Math.floor((mod(lon, 360) % 30) / (30 / 9)) + 1; return [[7, 9], [3, 5], [6, 8], [1, 3]][s % 4].indexOf(k) >= 0; }
  function navamsaMarriage(chart, V, o) {
    o = o || {}; var level = o.level || 'reserved', S = C.SIGNS, items = [], facts = [], unsure = [];
    var lag = chart.ascendant.sign, known = o.lagnaKnown !== false;
    var L7 = known ? C.SIGN_LORD[mod(lag + 6, 12)] : null, L1 = known ? C.SIGN_LORD[lag] : null;
    var ok = function (p) { return !o.stable || !o.stable.D9 || o.stable.D9[p] !== false; };
    var nav = function (p) { return V.D9[p]; }, navLord = function (p) { return C.SIGN_LORD[V.D9[p]]; };
    var debil = function (p) { return C.EXALT[p] && nav(p) === mod(C.EXALT[p][0] + 6, 12); };
    var enemyNav = function (p) { return C.ENEMIES[p] && C.ENEMIES[p].indexOf(navLord(p)) >= 0; };
    var benefic = function (p) { return BENEFIC_SIGNS.indexOf(V.D1[p]) >= 0 || BENEFIC_SIGNS.indexOf(nav(p)) >= 0; };
    var lonOfP = function (p) { return lonOf(chart, p); };
    // Facts
    if (known && ok('Lagna')) {
      var n7 = mod(V.D9.Lagna + 6, 12), occ = SEVEN.concat(['Rahu', 'Ketu']).filter(function (p) { return V.D9[p] === n7; });
      facts.push('Navamsa lagna: ' + S[V.D9.Lagna] + '. Its 7th: ' + S[n7] + ', ruled by ' + C.SIGN_LORD[n7] + (occ.length ? ', holding ' + occ.join(' and ') : ', empty') + '.');
    } else if (known) unsure.push('the navamsa lagna');
    if (known) { if (ok(L7)) facts.push('Your 7th lord, ' + L7 + ', is in ' + S[nav(L7)] + ' in the navamsa (ruled by ' + navLord(L7) + ').'); else unsure.push('the 7th lord\'s navamsa'); }
    if (ok('Venus')) facts.push('Venus, the karaka of marriage, is in ' + S[nav('Venus')] + ' in the navamsa' + (debil('Venus') ? ', its sign of debilitation' : nav('Venus') === C.EXALT.Venus[0] ? ', its sign of exaltation' : C.OWN.Venus.indexOf(nav('Venus')) >= 0 ? ', its own sign' : '') + '.');
    else unsure.push('Venus\'s navamsa');
    var vg = vargottama(V).filter(function (p) { return p !== 'Lagna' || known; }).filter(ok);
    if (vg.length) facts.push('Vargottama (the same sign in the rashi and the navamsa): ' + vg.join(', ') + '.');
    // Readings
    if (known && ok(L7) && benefic(L7)) items.push({ tone: '+', text: 'Your 7th lord is in a benefic sign or navamsa: the texts read a devoted partner of good qualities.', src: 'Jataka Parijata XII.22; Prasna Marga XX st. 27' });
    var L10 = known ? C.SIGN_LORD[mod(lag + 9, 12)] : null;
    var strong10 = L10 && (/exalted|moolatrikona|own sign/.test(C.dignity(L10, lonOfP(L10)) || '') || nav(L10) === C.EXALT[L10][0] || C.OWN[L10].indexOf(nav(L10)) >= 0);
    if (known && ok('Venus') && benefic('Venus') && strong10) items.push({ tone: '+', text: 'Venus is in a benefic sign or navamsa and your 10th lord, ' + L10 + ', is strong: the texts read a partner of good qualities.', src: 'Prasna Marga XX st. 27' });
    ['Venus'].concat(known ? [L7] : []).filter(function (p, i, a) { return a.indexOf(p) === i; }).forEach(function (p) {
      if (!ok(p)) return;
      if (vg.indexOf(p) >= 0) items.push({ tone: '+', text: p + (p === L7 ? ' (your 7th lord)' : '') + ' is vargottama, which strengthens it.', src: 'Vargottama: Brihat Jataka as quoted in secondary sources (school choice)' });
      else if (pushkara(lonOfP(p))) items.push({ tone: '+', text: p + (p === L7 ? ' (your 7th lord)' : '') + ' is in a pushkara navamsa, read as strengthening it like a vargottama planet.', src: 'Pushkara navamsa: secondary sources (school choice)' });
    });
    if (known && ok('Lagna') && vg.indexOf('Lagna') >= 0) items.push({ tone: '+', text: 'Your lagna is vargottama, which the texts read as strengthening the whole chart.', src: 'Brihat Jataka, as quoted in secondary sources (school choice)' });
    if (known) {
      var weak = [L7, L1, 'Venus'].filter(function (p, i, a) { return a.indexOf(p) === i && ok(p) && (debil(p) || enemyNav(p)); });
      if (weak.length >= 2) items.push({ tone: '-', text: level === 'reserved' ? 'Marriage is an area that asks for patience: ' + weak.join(' and ') + ' are in difficult navamsas.' : weak.join(' and ') + ' are debilitated or in an enemy\'s sign in the navamsa: the texts see delay or effort around marriage.', src: 'Prasna Marga XX st. 6 and 64 (the navamsa part of the rule)' });
      if (level === 'explicit' && ok(L7) && ok('Venus') && [L7, 'Venus'].every(function (p) { return V.D1[p] % 3 === 2 || nav(p) % 3 === 2; }))
        items.push({ tone: '0', text: 'Your 7th lord and Venus are each in a dual sign or navamsa: the texts indicate the possibility of more than one marriage.', src: 'Phaladeepika X.5-6' });
      if (ok(L7) && ok('Venus')) items.push({ tone: '0', text: 'Timing: the texts also look for marriage in the periods of the navamsa lords of your 7th lord (' + navLord(L7) + ') and of Venus (' + navLord('Venus') + ').', src: 'Phaladeepika X.14; Jataka Desa Marga 13.27-30' });
    }
    var plus = items.filter(function (x) { return x.tone === '+'; }).length, minus = items.filter(function (x) { return x.tone === '-'; }).length;
    var lean = !items.length ? 'quiet' : plus && !minus ? 'supports' : minus && !plus ? 'cautions' : plus > minus ? 'mostly supports' : minus > plus ? 'mostly cautions' : 'mixed';
    return { facts: facts, items: items, lean: lean, unsure: unsure, L7: L7 };
  }

  return { LIST: LIST, POINTS: POINTS, sign: sign, all: all, vargottama: vargottama, stability: stability, WINDOW: WINDOW,
    vimshopaka: vimshopaka, compound: compound, WEIGHTS: WEIGHTS, asChart: asChart, navamsaMarriage: navamsaMarriage, pushkara: pushkara };
});
