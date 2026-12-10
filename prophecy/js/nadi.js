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
  function has(l, x) { return l.indexOf(x) >= 0; }

  function build(chart, R, gender) {
    var N = R.nadi, sign = {}, retro = {}, dig = {};
    chart.planets.forEach(function (p) { sign[p.name] = p.sign; retro[p.name] = p.retrograde; dig[p.name] = p.dignity; });
    // Rule 18: a direct planet in exchange of signs with a retrograde one is read as retrograde too.
    var SEVEN = ['Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Sun', 'Moon'], swapped = {};
    SEVEN.forEach(function (a) { SEVEN.forEach(function (b) {
      if (a !== b && C.SIGN_LORD[sign[a]] === b && C.SIGN_LORD[sign[b]] === a && retro[b] && !retro[a]) swapped[a] = b;
    }); });
    Object.keys(swapped).forEach(function (a) { retro[a] = true; });
    return { chart: chart, N: N, sign: sign, retro: retro, dig: dig, gender: gender, exchangeRetro: swapped };
  }
  function rel(D, a, b) { var f = D.N.friendship[a]; if (!f) return 0; return has(f.friends, b) ? 1 : has(f.enemies, b) ? -1 : 0; }
  function at(D, s) { return C.GRAHAS.filter(function (n) { return D.sign[n] === s; }); }

  /* Read a karaka from the planets around it (rules 1-9, 18-20 as numbered by Jagadeesan and Jothimani, IJCRME 7(2) 2022,
     from R.G. Rao). Not implemented: rule 10 (the node axis), 11-17 (exchanges cancelling debility or combustion), 14
     (a retrograde karaka also acts from the previous sign) - the report says so rather than guess. */
  function karaka(D, k) {
    var s = D.sign[k], around = [], score = 0, why = [];
    function look(off, label, weight) {
      at(D, mod(s + off, 12)).forEach(function (n) {
        if (n === k) return;
        var r = rel(D, k, n);
        if (off === 1 && !D.retro[n] && r < 0) { why.push(n + ' in the 2nd has already passed ' + k + ' and does no harm'); return; }       // rule 20
        if (off === 11 && D.retro[n] && r < 0) { why.push(n + ', retrograde in the 12th, moves away and does no harm'); return; }          // rule 19
        if (off === 1 && D.retro[n]) r = -1;                                                                                                // rule 6
        around.push({ planet: n, place: label, rel: r });
        score += r * weight;
        why.push(n + ' ' + label + ' is ' + (r > 0 ? 'a friend' : r < 0 ? 'an enemy' : 'neutral') + ' of ' + k);
      });
    }
    look(0, 'with it', 3); look(6, 'in the 7th from it', 3); look(1, 'in the 2nd from it', 2); look(11, 'in the 12th from it', 1);
    look(4, 'in the 5th from it (same direction)', 2); look(8, 'in the 9th from it (same direction)', 2);
    // Tone thresholds and the weights above (7th and conjunction 3, 2nd 2, 12th 1, trines 2) are an engine choice
    // following rule 7's order (the 7th most, then the 2nd and 12th); the rules give no numbers.
    var exalt = D.dig[k] === 'exalted', tone = score > 1 ? 'good' : score < -1 ? 'bad' : 'mixed';
    var present = [0, 1, 4, 6, 8, 11].some(function (o) { return at(D, mod(s + o, 12)).some(function (n) { return n !== k; }); });
    var foe = function (o) { return at(D, mod(s + o, 12)).some(function (n) { return n !== k && rel(D, k, n) < 0; }); };
    if (exalt && !present) { tone = 'mixed'; why.push(k + ' is exalted but has no planets around it: it stays neutral (rule 8)'); }
    else if (exalt && foe(1) && foe(11)) { tone = 'mixed'; why.push(k + ' is exalted but hemmed in by enemies in the 2nd and 12th: neither its full good nor harm (rule 5)'); }
    return { karaka: k, sign: s, around: around, score: score, tone: tone, why: why };
  }

  /* Work: Saturn for every chart (Rao's career method) */
  function work(D) {
    var K = karaka(D, 'Saturn'), N = D.N, fields = [N.saturn_in_sign[C.SIGNS[D.sign.Saturn]]];
    K.around.filter(function (x) { return x.place === 'with it' || x.place === 'in the 7th from it' || /same direction/.test(x.place); })
      .forEach(function (x) { if (N.planet_fields[x.planet]) fields.push(x.planet + ': ' + N.planet_fields[x.planet]); });
    return { reading: K, fields: fields, signField: N.sign_fields[C.SIGNS[D.sign.Saturn]], source: 'Bhrigu Nandi Nadi (R.G. Rao): Saturn, the karaka of work' };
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
      var met = C.GRAHAS.filter(function (n) { return D.sign[n] === st.sign; });
      if (st.by === 'Saturn') met = met.filter(function (n) { return has(['Jupiter', 'Venus', 'Sun', 'Rahu', 'Saturn'], n); });
      met.forEach(function (n) { out.push(describe(D, { by: st.by, planet: n, sign: st.sign, start: st.start, end: st.end, age: (st.start - birth) / YEAR, endAge: (st.end - birth) / YEAR })); });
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

  return { build: build, karaka: karaka, work: work, partner: partner, learning: learning, transits: transits, vote: vote };
});
