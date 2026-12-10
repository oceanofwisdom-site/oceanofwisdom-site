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
  var WINDOW = { '0': 2, '15': 15, '60': 60, '120': 120, unknown: 720 };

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
      if (vg.indexOf(p) >= 0) items.push({ tone: '+', text: p + (p === L7 ? ' (your 7th lord)' : '') + ' is vargottama, which strengthens it.', src: 'Vargottama: the navamsa of the same sign (Phaladeepika III); the dasa of a planet in it gives good results (Phaladeepika XX.22)' });
      else if (pushkara(lonOfP(p))) items.push({ tone: '+', text: p + (p === L7 ? ' (your 7th lord)' : '') + ' is in a pushkara navamsa, read as strengthening it like a vargottama planet.', src: 'Pushkara navamsa: secondary sources (school choice)' });
    });
    if (known && ok('Lagna') && vg.indexOf('Lagna') >= 0) items.push({ tone: '+', text: 'Your lagna is vargottama: Phaladeepika makes a vargottama rising navamsa part of a raja yoga when four planets aspect the lagna.', src: 'Phaladeepika VII.5' });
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

  /* ---------- Each area of life in its own divisional chart (step 5) ----------
     Which varga serves which area: BPHS 6-7 and Rath, Timing of Events II.7. How the matching house is judged:
     Phaladeepika XV.1-5 (text-verified), applied inside the varga. Reading a varga as a chart of its own is later
     practice (school choice); the report says so. The career chart also uses Rath's dasamsa rules (TOE XIII, II.7).
     A house that stands for people (children, parents, siblings) is never read as loss: only "asks for care". */
  var AREAS = [
    { id: 'career', name: 'Career', key: 'D10', house: 10, karaka: 'Sun', card: 'lq-work' },
    { id: 'children', name: 'Children', key: 'D7', house: 5, karaka: 'Jupiter', people: true, card: 'lq-children' },
    { id: 'home', name: 'Home and property', key: 'D4', house: 4, karaka: 'Mars', card: 'lq-home' },
    { id: 'learning', name: 'Learning', key: 'D24', house: 4, karaka: 'Mercury', card: 'lq-learning' },
    { id: 'father', name: 'Father', key: 'D12', house: 9, karaka: 'Sun', people: true },
    { id: 'mother', name: 'Mother', key: 'D12', house: 4, karaka: 'Moon', people: true },
    { id: 'siblings', name: 'Siblings', key: 'D3', house: 3, karaka: 'Mars', people: true },
    { id: 'vehicles', name: 'Vehicles and comforts', key: 'D16', house: 4, karaka: 'Venus', card: 'lq-vehicles' },
    { id: 'spiritual', name: 'Spiritual life', key: 'D20', house: 9, karaka: 'Jupiter', card: 'lq-spirit' }
  ];
  var NAT_BENEFIC = ['Jupiter', 'Venus', 'Mercury', 'Moon'], NAT_MALEFIC = ['Sun', 'Mars', 'Saturn', 'Rahu', 'Ketu'];
  var CAREER_FIELD = { Sun: 'politics or public service', Mars: 'police, intelligence or the armed forces', Jupiter: 'law, judging, teaching of dharma or astrology',
    Mercury: 'business, writing, publishing or trade', Venus: 'entertainment, the arts or beauty', Saturn: 'heavy or practical, hands-on work', Rahu: 'imports and foreign trade', Ketu: 'exports' };
  function dignityIn(p, sg) {
    if (!C.EXALT[p]) return 'none';
    if (sg === C.EXALT[p][0]) return 'exalted';
    if (sg === mod(C.EXALT[p][0] + 6, 12)) return 'debilitated';
    if (C.OWN[p].indexOf(sg) >= 0) return 'own';
    var l = C.SIGN_LORD[sg]; return C.FRIENDS[p].indexOf(l) >= 0 ? 'friend' : C.ENEMIES[p].indexOf(l) >= 0 ? 'enemy' : 'neutral';
  }
  function judgeHouse(V, key, house) {
    var D = V[key], hs = mod(D.Lagna + house - 1, 12), lord = C.SIGN_LORD[hs], ls = D[lord], from = mod(ls - hs, 12) + 1;
    var occ = SEVEN.concat(['Rahu', 'Ketu']).filter(function (p) { return D[p] === hs; });
    var plus = [], minus = [], dg = dignityIn(lord, ls);
    var ben = occ.filter(function (p) { return NAT_BENEFIC.indexOf(p) >= 0; }), mal = occ.filter(function (p) { return NAT_MALEFIC.indexOf(p) >= 0 && p !== lord; });
    if (ben.length) plus.push('natural benefics in it (' + ben.join(', ') + ')');
    if (occ.indexOf(lord) >= 0) plus.push('its own lord, ' + lord + ', in it');
    if (dg === 'exalted' || dg === 'own') plus.push('its lord ' + lord + ' ' + (dg === 'own' ? 'in its own sign' : 'exalted'));
    if ([2, 4, 5, 7, 9, 10].indexOf(from) >= 0) plus.push('its lord in the ' + ORD[from] + ' from it');
    if (dg === 'debilitated') minus.push('its lord ' + lord + ' debilitated');
    if (dg === 'enemy') minus.push('its lord ' + lord + ' in an enemy\'s sign');
    if ([6, 8, 12].indexOf(from) >= 0) minus.push('its lord in the ' + ORD[from] + ' from it');
    if (mal.length && !ben.length) minus.push('malefics in it (' + mal.join(', ') + ') with no benefic');
    var score = plus.length - minus.length;
    return { sign: hs, lord: lord, lordSign: ls, lordFrom: from, lordDignity: dg, occupants: occ, plus: plus, minus: minus, grade: score >= 2 ? 'strong' : score <= -2 ? 'weak' : 'mixed', points: [lord].concat(occ) };
  }
  // The career chart's own rules (Rath, Timing of Events XIII and II.7)
  function dasamsaCareer(V) {
    var D = V.D10, at = function (h) { var hs = mod(D.Lagna + h - 1, 12); return SEVEN.concat(['Rahu', 'Ketu']).filter(function (p) { return D[p] === hs; }); };
    var fields = []; [10, 2, 6, 7].forEach(function (h) { at(h).forEach(function (p) { if (CAREER_FIELD[p] && fields.indexOf(CAREER_FIELD[p]) < 0) fields.push(CAREER_FIELD[p]); }); });
    var n6 = at(6).length, n7 = at(7).length, ll = C.SIGN_LORD[D.Lagna], llFrom = mod(D[ll] - D.Lagna, 12) + 1;
    return { fields: fields.slice(0, 4), lean: n6 > n7 ? 'service' : n7 > n6 ? 'business' : null, boss: llFrom === 9 ? 'own' : llFrom === 5 ? 'service' : null, lagnaLord: ll };
  }
  // o: { stable, unknown, level }
  function areas(V, o) {
    o = o || {};
    return AREAS.map(function (a) {
      var out = { id: a.id, name: a.name, key: a.key, house: a.house, people: !!a.people, card: a.card || null, use: LIST.filter(function (x) { return x.key === a.key; })[0].use };
      var st = o.stable && o.stable[a.key];
      if (o.unknown) { out.status = 'no-time'; return out; }
      if (st && st.Lagna === false) { out.status = 'unstable'; return out; }
      var j = judgeHouse(V, a.key, a.house);
      var shaky = st ? j.points.filter(function (p) { return st[p] === false; }) : [];
      out.status = 'read'; out.j = j; out.shaky = shaky;
      out.karaka = { planet: a.karaka, sign: V[a.key][a.karaka], dignity: dignityIn(a.karaka, V[a.key][a.karaka]) };
      var lv = o.level || 'reserved';
      out.label = j.grade === 'strong' ? 'strong' : j.grade === 'mixed' ? 'mixed' : a.people ? 'asks for care' : lv === 'reserved' ? 'asks for effort' : 'weak';
      if (a.id === 'career') out.dasamsa = dasamsaCareer(V);
      return out;
    });
  }
  // The hora (D-2) has only the Sun's and the Moon's halves: no house reading, only who falls where
  function hora(V) { return { sun: SEVEN.filter(function (p) { return V.D2[p] === 4; }), moon: SEVEN.filter(function (p) { return V.D2[p] === 3; }) }; }

  /* ---------- BPHS 6.33-41, 6.52 and 7.1-8: good divisions, the shashtiamsas, and what each division shows ----------
     Good division (6.52): the planet's exaltation, moolatrikona or own sign, or a sign owned by the lord of an angle
     from the Arudha Lagna; a combust planet's divisions are not counted as good. What each division shows (7.1-8):
     the hora wealth, the bhamsa strength and weakness, the trimsamsa evils, the khavedamsa auspicious and inauspicious
     effects, the akshavedamsa and shashtiamsa all indications. The houses are judged as the translator shows for
     learning: the lords of the houses of the matter in a good division. 7.8: 'The Bhava whose lord is in a malefic
     Shashtiamsa will diminish ... whose lord is in a benefic Shodashamsa (Kalamsa) flourish'; a benefic shodashamsa is
     one in a sign of a benefic (translator's note). Benefic or malefic shashtiamsas: the translator's marks. */
  var SHASH = ['Ghora', 'Rakshasa', 'Deva', 'Kubera', 'Yaksha', 'Kinnara', 'Bhrashta', 'Kulaghna', 'Garala', 'Vahni', 'Maya', 'Purishaka',
    'Apampathi', 'Marutwan', 'Kala', 'Sarpa', 'Amrita', 'Indu', 'Mridu', 'Komala', 'Heramba', 'Brahma', 'Vishnu', 'Maheswara', 'Deva',
    'Ardra', 'Kalinasa', 'Kshiteesa', 'Kamalakara', 'Gulika', 'Mrityu', 'Kaala', 'Davagni', 'Ghora', 'Yama', 'Kantaka', 'Sudha', 'Amrita',
    'Poornachandra', 'Vishadagdha', 'Kulanasa', 'Vamsakshaya', 'Utpata', 'Kaala', 'Saumya', 'Komala', 'Seetala', 'Karala Damshtra',
    'Chandramukhi', 'Praveena', 'Kalapavaka', 'Dandayudha', 'Nirmala', 'Saumya', 'Kroora', 'Atiseetala', 'Amrita', 'Payodhi', 'Bhramana', 'Chandrarekha'];
  var SHASH_MALEFIC = [1, 2, 7, 8, 9, 10, 11, 12, 15, 16, 30, 31, 32, 33, 34, 35, 36, 40, 41, 42, 43, 44, 48, 51, 52, 55, 59];
  function shashtiamsa(lon) {
    var s = Math.floor(mod(lon, 360) / 30), k = Math.min(59, Math.floor((mod(lon, 360) - s * 30) * 2)), idx = odd(s) ? k : 59 - k;
    return { n: idx + 1, name: SHASH[idx], benefic: SHASH_MALEFIC.indexOf(idx + 1) < 0 };
  }
  function goodDivision(p, sg, al, combust) {
    if (combust) return false;
    if (C.NODE_DIGNITY[p]) { var nd = C.dignity(p, sg * 30 + 15); if (nd === 'exalted' || nd === 'moolatrikona' || nd === 'own sign') return true; }
    else if (C.EXALT[p][0] === sg || C.MOOLA[p][0] === sg || C.OWN[p].indexOf(sg) >= 0) return true;
    if (al == null) return false;
    return [0, 3, 6, 9].some(function (k) { return C.SIGN_LORD[mod(al + k, 12)] === C.SIGN_LORD[sg]; });
  }
  var BENEFIC_LORDS = ['Jupiter', 'Venus', 'Mercury', 'Moon'];
  // o: { al (Arudha Lagna sign, or null), lagnaKnown, stable (stability map or null), level }
  function bphs7(chart, V, o) {
    o = o || {};
    var P = {}, all9 = SEVEN.concat(['Rahu', 'Ketu']); chart.planets.forEach(function (q) { P[q.name] = q; });
    var ok = function (key, p) { return !o.stable || !o.stable[key] || o.stable[key][p] !== false; };
    var good = function (key, p) { return goodDivision(p, V[key][p], o.al, P[p].combust); };
    var lag = chart.ascendant.sign, lord = function (h) { return C.SIGN_LORD[mod(lag + h - 1, 12)]; };
    var out = { divisions: [], bhavas: [], source: 'BPHS 6.33-41, 6.52 and 7.1-8 (R. Santhanam); benefic and malefic shashtiamsas as the translator marks them' };
    function division(key, title, shows, planets) {
      var list = planets.filter(function (p) { return ok(key, p); }), g = list.filter(function (p) { return good(key, p); });
      out.divisions.push({ key: key, title: title, shows: shows, checked: list, good: g, unsure: planets.filter(function (p) { return !ok(key, p); }) });
    }
    if (o.lagnaKnown) division('D2', 'Hora', 'wealth (the lord of the 2nd, the house of wealth)', [lord(2)]);
    division('D27', 'Bhamsa', 'strength and weakness', all9);
    if (o.level && o.level !== 'reserved') division('D30', 'Trimsamsa', 'misfortunes: a planet in a good trimsamsa is not read as a source of them', all9);
    division('D40', 'Khavedamsa', 'auspicious and inauspicious effects', all9);
    division('D45', 'Akshavedamsa', 'all indications', all9);
    division('D60', 'Shashtiamsa', 'all indications', all9);
    out.shashtiamsa = all9.filter(function (p) { return ok('D60', p); }).map(function (p) { var x = shashtiamsa(P[p].lon); return { planet: p, n: x.n, name: x.name, benefic: x.benefic }; });
    if (o.lagnaKnown) {
      for (var h = 1; h <= 12; h++) {
        var L = lord(h); if (!ok('D60', L) || !ok('D16', L)) { out.bhavas.push({ house: h, lord: L, unsure: true }); continue; }
        var sh = shashtiamsa(P[L].lon), kal = BENEFIC_LORDS.indexOf(C.SIGN_LORD[V.D16[L]]) >= 0;
        out.bhavas.push({ house: h, lord: L, diminish: !sh.benefic, flourish: kal, shash: sh.name, kalamsa: C.SIGNS[V.D16[L]] });
      }
    }
    return out;
  }

  return { LIST: LIST, POINTS: POINTS, sign: sign, all: all, shashtiamsa: shashtiamsa, goodDivision: goodDivision, bphs7: bphs7, vargottama: vargottama, stability: stability, WINDOW: WINDOW,
    vimshopaka: vimshopaka, compound: compound, WEIGHTS: WEIGHTS, asChart: asChart, navamsaMarriage: navamsaMarriage, pushkara: pushkara, areas: areas, judgeHouse: judgeHouse, dasamsaCareer: dasamsaCareer, hora: hora, AREAS: AREAS };
});
