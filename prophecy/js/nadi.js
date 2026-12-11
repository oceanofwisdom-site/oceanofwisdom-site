/* Ocean of Wisdom · Prophecy Engine · the Nadi layer (Bhrigu Nandi Nadi, as R.G. Rao applies it).
   The Lagna is not primary: each area of life is read from its karaka (Saturn for work, Mercury for learning,
   Venus or Mars for the partner), from the planets with it, in its 2nd and 12th, its 7th and its trines, judged
   friendly or not by the Nadi friendship table. Events are timed by the real dates when Jupiter (and, for work,
   Saturn) reach the sign of a natal planet.
   Rules from our Nadi rule library (compiled into reading.json). Gender-dependent tables are used only for
   visitors who identify as male or female. Marriage-match risk factors are never shown here. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./calc.js'), require('../../assets/sky/astronomy.browser.min.js'));
  else root.OOWNadi = factory(root.OOWCalc, root.Astronomy);
})(typeof self !== 'undefined' ? self : this, function (C, A) {
  'use strict';
  var YEAR = 365.25 * 864e5;
  function mod(a, n) { return ((a % n) + n) % n; }
  function cfg(k) { var K = typeof module === 'object' && module.exports ? require('./config.js') : (typeof self !== 'undefined' ? self.OOWConfig : null); return K ? K.get(k) : undefined; }
  function has(l, x) { return l.indexOf(x) >= 0; }

  /* Strict textual mode (owner, 2026-12-10; decisions.json): only rules stated in Rao's own books run. Rules found only
     in the 2022 IJCRME summary are experimental (EXP below) and run when R.nadi.strict_textual_mode is false. */
  var R0 = null;   // the Nadi rules, kept for relation() (tests)
  function build(chart, R, gender, opts) {
    var N = R.nadi, sign = {}, retro = {}, dig = {}; R0 = N;
    var strict = opts && opts.strict != null ? !!opts.strict : N.strict_textual_mode !== false;
    chart.planets.forEach(function (p) { sign[p.name] = p.sign; retro[p.name] = p.retrograde; dig[p.name] = p.dignity; });
    // Exchange of signs (parivartana) between two of the seven planets:
    //  rules 11, 12, 15, 16 - each goes to its own sign and a debilitated one loses its debility; rule 17 - so an
    //  exalted planet there meets whoever arrives (Rao's example: Saturn exchanging into Capricorn joins exalted Mars);
    //  rule 13 - combustion is removed (the Nadi layer does not use combustion); rule 18 - a direct planet exchanging
    //  with a retrograde one is read as retrograde. This is the natal reading only: transit timing stays on the birth
    //  signs (natalSign), as in Rao's Chart 4, where Jupiter (exchanged with Saturn) meets them by transiting Pisces.
    var SEVEN = ['Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Sun', 'Moon'], swapped = {}, exchange = {}, natalSign = {};
    Object.keys(sign).forEach(function (n) { natalSign[n] = sign[n]; });
    SEVEN.forEach(function (a) { SEVEN.forEach(function (b) {
      if (a < b && C.SIGN_LORD[natalSign[a]] === b && C.SIGN_LORD[natalSign[b]] === a) { exchange[a] = b; exchange[b] = a; }
    }); });
    Object.keys(exchange).forEach(function (a) {
      var b = exchange[a];
      if (!strict && retro[b] && !chart.planets.filter(function (p) { return p.name === a; })[0].retrograde) swapped[a] = b;   // EXP rule 18
      sign[a] = natalSign[b];                                   // into its own sign (Rao: Core of Nadi pp. 23-24; Bhrigu Nandi Nadi)
      if (!strict && dig[a] === 'debilitated') dig[a] = 'own sign';   // EXP rules 11, 12, 15, 16 (Rao: debility 'cannot be considered wholly')
    });
    Object.keys(swapped).forEach(function (a) { retro[a] = true; });
    return { chart: chart, N: N, strict: strict, sign: sign, natalSign: natalSign, exchange: exchange, retro: retro, dig: dig, gender: gender, exchangeRetro: swapped };
  }
  // Owner's decision (2026-12-10), an engine design over two of Rao's tables: an enemy in his short table (Essence of
  // Nadi Astrology) is a bitter enemy, -1; an enemy only in the longer table (IJCRME, as Core of Nadi) is mild, -0.5.
  // switch nadi_enmity: 'tiers' (default), 'ijcrme' (the longer table only, -1), 'rao_short' (Rao's short table only, -1)
  function rel(D, a, b) {
    var f = D.N.friendship[a], hard = (D.N.enmity_rao || {})[a] || [], mode = cfg('nadi_enmity') || 'tiers';
    if (mode === 'rao_short') return has(hard, b) ? -1 : f && has(f.friends, b) ? 1 : 0;
    if (mode === 'ijcrme') return !f ? 0 : has(f.enemies, b) ? -1 : has(f.friends, b) ? 1 : 0;
    if (has(hard, b)) return -1;
    if (!f) return 0;
    return has(f.enemies, b) ? -0.5 : has(f.friends, b) ? 1 : 0;
  }
  function relWord(r) { return r > 0 ? 'a friend' : r <= -1 ? 'an enemy' : r < 0 ? 'mild friction (an enemy only in the longer table)' : 'neutral'; }
  function at(D, s) { return C.GRAHAS.filter(function (n) { return D.sign[n] === s; }); }

  /* Read a karaka from the planets around it (rule numbers as Jagadeesan and Jothimani, IJCRME 7(2) 2022; in strict mode
     only those found in Rao's own books run: 1, 3, 4, 6, 7, 14, 19, 20 (retrograde half) and the exchange of signs).
     Exchanges are in build(), rule 14 here, rule 10 in work(); EXP marks the experimental ones. */
  function karaka(D, k) {
    var s = D.sign[k], around = [], score = 0, why = [];
    function look(off, label, weight) {
      at(D, mod(s + off, 12)).forEach(function (n) {
        if (n === k) return;
        var r = rel(D, k, n);
        if (!D.strict && off === 1 && !D.retro[n] && r < 0) { why.push(n + ' in the 2nd has already passed ' + k + ' and does no harm (rule 20, experimental)'); return; }   // EXP rule 20a
        if (off === 11 && D.retro[n] && r < 0 && !(D.retro[k] && k !== 'Rahu' && k !== 'Ketu')) { why.push(n + ', retrograde in the 12th, moves away and does no harm'); return; }   // rule 19
        if (off === 1 && D.retro[n]) r = -1;                                                                                                // rule 6
        around.push({ planet: n, place: label, rel: r });
        score += r * weight;
        why.push(n + ' ' + label + ' is ' + relWord(r) + ' of ' + k);
      });
    }
    // Rule 14: a retrograde karaka moves back towards its 12th, so the planets there join it (Rao's example: retrograde
    // Jupiter 'gets a half-sighted view' of the Moon and Rahu in the sign behind it). Weight 2, under a conjunction's 3,
    // for the 'half' - an engine choice.
    if (D.retro[k] && k !== 'Rahu' && k !== 'Ketu') look(11, 'in the sign behind it, which it moves back to (rule 14)', 2);
    else look(11, 'in the 12th from it', 1);
    look(0, 'with it', 3); look(6, 'in the 7th from it', 3); look(1, 'in the 2nd from it', 2);
    look(4, 'in the 5th from it (same direction)', 2); look(8, 'in the 9th from it (same direction)', 2);
    // Tone thresholds and the weights above (7th and conjunction 3, 2nd 2, 12th 1, trines 2) are an engine choice
    // following rule 7's order (the 7th most, then the 2nd and 12th); the rules give no numbers.
    var exalt = D.dig[k] === 'exalted', tone = score > 1 ? 'good' : score < -1 ? 'bad' : 'mixed';
    var present = [0, 1, 4, 6, 8, 11].some(function (o) { return at(D, mod(s + o, 12)).some(function (n) { return n !== k; }); });
    var foe = function (o) { return at(D, mod(s + o, 12)).some(function (n) { return n !== k && rel(D, k, n) < 0; }); };
    if (!D.strict && exalt && !present) { tone = 'mixed'; why.push(k + ' is exalted but has no planets around it: it stays neutral (rule 8, experimental)'); }   // EXP rule 8
    else if (!D.strict && exalt && foe(1) && foe(11)) { tone = 'mixed'; why.push(k + ' is exalted but hemmed in by enemies in the 2nd and 12th: neither its full good nor harm (rule 5, experimental)'); }   // EXP rule 5
    if (D.exchange && D.exchange[k]) why.unshift(k + ' exchanges signs with ' + D.exchange[k] + ', so it is read in its own sign, ' + C.SIGNS[s] + ' (rules 11-17)');
    return { karaka: k, sign: s, natalSign: D.natalSign ? D.natalSign[k] : s, exchangedWith: D.exchange ? D.exchange[k] || null : null, around: around, score: score, tone: tone, why: why };
  }

  /* Work: Saturn for every chart (Rao's career method) */
  function work(D) {
    var K = karaka(D, 'Saturn'), N = D.N, fields = [N.saturn_in_sign[C.SIGNS[D.sign.Saturn]]];
    K.around.filter(function (x) { return x.place === 'with it' || x.place === 'in the 7th from it' || /same direction/.test(x.place); })
      .forEach(function (x) { if (N.planet_fields[x.planet]) fields.push(x.planet + ': ' + N.planet_fields[x.planet]); });
    return { reading: K, fields: fields, signField: N.sign_fields[C.SIGNS[D.sign.Saturn]], outside: D.strict ? null : nodeAxis(D), source: 'Bhrigu Nandi Nadi (R.G. Rao): Saturn, the karaka of work; the fields by sign and by planet are from A. Jagadeesan and K. Jothimani\'s summary of Rao (IJCRME, 2022), not from Rao\'s own pages' };
  }
  /* Rule 10: Rahu and Ketu divide the chart in two; with Jupiter on one side and Saturn on the other, 'the
     profession is set outside' (the IJCRME summary; Rao's own example differs: Jupiter alone on one side, all the
     others on the other). EXP. Not read when either sits on the axis. */
  function nodeAxis(D) {
    var r = D.sign.Rahu, side = function (p) { var d = mod(D.sign[p] - r, 12); return d === 0 || d === 6 ? 0 : d < 6 ? 1 : 2; };
    var j = side('Jupiter'), sa = side('Saturn');
    if (!j || !sa) return null;
    return j !== sa ? { text: 'Jupiter and Saturn lie on opposite sides of the Rahu-Ketu axis: work is set outside, away from home (rule 10)', away: true }
      : { text: 'Jupiter and Saturn lie on the same side of the Rahu-Ketu axis (rule 10 does not apply)', away: false };
  }
  /* The partner: Venus in a man's chart, Mars in a woman's (skipped otherwise) */
  function partner(D) {
    if (D.gender !== 'male' && D.gender !== 'female') return null;
    var k = D.gender === 'male' ? 'Venus' : 'Mars', table = D.gender === 'male' ? D.N.wife : D.N.husband, s = D.sign[k];
    // the planets that come with the karaka (joined, in its 5th, 9th or 7th), in zodiacal order after it
    var withIt = C.GRAHAS.filter(function (n) { return n !== k && has([0, 4, 8, 6], mod(D.sign[n] - s, 12)); })
      .sort(function (a, b) { return mod(D.sign[a] - s, 12) - mod(D.sign[b] - s, 12) || a.localeCompare(b); });
    var key = withIt.length > 1 && table[withIt[0] + '+' + withIt[1]] ? withIt[0] + '+' + withIt[1] : withIt[0];
    return { karaka: k, with: withIt, key: key || null, text: key ? table[key] : null, reading: karaka(D, k), source: D.N.partner_source };
  }
  /* Learning: Mercury */
  function learning(D) { return { reading: karaka(D, 'Mercury'), source: 'Bhrigu Nandi Nadi (R.G. Rao): Mercury, the karaka of education' }; }

  /* ---------- Timing: when Jupiter and Saturn reach the sign of a natal planet ---------- */
  // Each sign Jupiter or Saturn occupies is one stay; a retrograde dip back into the previous sign and the
  // re-entry are merged, so a stay runs from the first entry to the final exit.
  function stays(D, years) {
    var birth = D.chart.utcMs, step = 6 * 864e5, end = birth + (years || 90) * YEAR, raw = { Jupiter: [], Saturn: [] };
    for (var t = birth; t <= end; t += step) {
      var lon = C.siderealPositions(A.MakeTime(new Date(t))).lon;
      ['Jupiter', 'Saturn'].forEach(function (tp) {
        var s = Math.floor(lon[tp] / 30), L = raw[tp], last = L[L.length - 1];
        if (!last || last.sign !== s) L.push({ by: tp, sign: s, start: t, end: t + step }); else last.end = t + step;
      });
    }
    var out = [];
    ['Jupiter', 'Saturn'].forEach(function (tp) {
      var gap = tp === 'Jupiter' ? 1.2 * YEAR : 3 * YEAR, merged = [];
      raw[tp].forEach(function (st) {
        var same = merged.filter(function (m) { return m.sign === st.sign && st.start - m.end < gap; })[0];
        if (same) same.end = Math.max(same.end, st.end); else merged.push({ by: tp, sign: st.sign, start: st.start, end: st.end });
      });
      out = out.concat(merged);
    });
    return out;
  }
  function transits(D, years) {
    var birth = D.chart.utcMs, out = [];
    stays(D, years).forEach(function (st) {
      if (st.start === birth) return;                       // the stay running at birth is not an event
      var met = C.GRAHAS.filter(function (n) { return D.natalSign[n] === st.sign; });
      if (st.by === 'Saturn') met = met.filter(function (n) { return has(['Jupiter', 'Venus', 'Sun', 'Rahu', 'Saturn'], n); });
      met.forEach(function (n) { out.push(describe(D, { by: st.by, planet: n, sign: st.sign, start: st.start, end: st.end, age: (st.start - birth) / YEAR, endAge: (st.end - birth) / YEAR })); });
      // Saturn's aspect (the rule: 'its transit over or aspect from natal Jupiter, Venus or the Sun'): a planet is
      // aspected by those in the 3rd, 7th and 11th signs from it, the nodes excepted (Rao, Essence of Nadi Astrology).
      if (st.by === 'Saturn' && !D.strict) ['Jupiter', 'Venus', 'Sun'].forEach(function (n) {   // EXP: the aspect as a timing trigger
        var h = mod(st.sign - D.natalSign[n], 12) + 1;
        if (h === 3 || h === 7 || h === 11) out.push(describe(D, { by: 'Saturn', planet: n, aspect: h, sign: st.sign, start: st.start, end: st.end, age: (st.start - birth) / YEAR, endAge: (st.end - birth) / YEAR }));
      });
    });
    return out.sort(function (x, y) { return x.start - y.start; });
  }
  function describe(D, e) {
    var C2 = D.N.contacts, text, tone = 0;
    if (e.by === 'Jupiter') {
      if (e.planet === 'Jupiter') { text = C2.natal_Jupiter; tone = 1; }
      else if (e.planet === 'Venus') { text = D.gender === 'male' ? C2.Venus : 'comforts'; tone = 1; if (D.gender === 'male') e.marriage = true; }
      else if (e.planet === 'Mars') { text = C2.Mars + (D.gender === 'female' ? '; and, as Mars is the husband\'s karaka in a woman\'s chart, matters of marriage' : ''); tone = 0; if (D.gender === 'female') e.marriage = true; }
      else { text = C2[e.planet]; tone = e.planet === 'Rahu' ? -1 : 1; }
      if (e.planet === 'Mercury') e.learning = true;
      if (e.planet === 'Sun') e.growth = true;
    } else {
      if (e.planet === 'Saturn') { text = 'Saturn returns to its own sign: a turn in work'; tone = 0; e.turn = true; }
      else if (e.planet === 'Rahu') { text = 'Saturn over Rahu: setbacks at work'; tone = -1; }
      else if (e.aspect) { text = 'Saturn aspects ' + e.planet + ' from the ' + e.aspect + (e.aspect === 3 ? 'rd' : 'th') + ': promotion or recognition at work'; tone = 1; e.growth = true; }
      else { text = 'Saturn over ' + e.planet + ': promotion or recognition at work'; tone = 1; e.growth = true; }
      e.work = true;
    }
    // The sex of children is never predicted (rules: 'reported only as children')
    e.text = text.replace(/\s*\(Rao's examples\)/, '').replace(/\ba son\b/g, 'a child').replace(/,? ?a daughter\b/g, '').replace(/^comforts$/, 'comforts and ease at home');
    e.tone = tone; return e;
  }
  // Engine design: Nadi's vote for a period, from the contacts falling inside it.
  function vote(events, startMs, endMs) {
    var inside = events.filter(function (e) { return e.start < endMs && e.end > startMs; });
    var v = inside.reduce(function (a, e) { return a + e.tone; }, 0);
    return { vote: v > 0 ? 1 : v < 0 ? -1 : 0, events: inside };
  }

  return { relation: function (a, b) { return rel({ N: R0 }, a, b); }, setRules: function (R) { R0 = R.nadi; }, build: build, karaka: karaka, work: work, partner: partner, learning: learning, transits: transits, vote: vote };
});
