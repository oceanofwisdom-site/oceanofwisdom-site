/* Ocean of Wisdom · Prophecy Engine · love life over time.

   Each Vimshottari sub-period (antardasha) from age 15 to five years ahead is read for relationships:
     KP      - KP Reader IV: marriage and commitment from houses 2, 7, 11; separation from 1, 6, 10, 12 when a
               significator of 2, 7 or 11 also signifies them, short and followed by reunion when it still signifies
               2, 7 or 11 strongly; love marriage when the 5th (or 9th) joins (partner-locality rule)
     Parashara - the period lords rule or occupy the 5th or 7th, or join Venus (an engine reading in the form of K.N.
                 Rao's connection rule, which his team states for marriage only: listed as unsourced)
     Nadi    - Jupiter passes the partner's karaka: Venus in a man's chart, Mars in a woman's (skipped otherwise)
   A period is marked karmic when its lord is Rahu, Ketu or Saturn and is tied to the 5th, the 7th or Venus: a
   popular modern reading, labelled as such on the page.
   The visitor may say whether a relationship began or mattered in some past periods. Those answers stay on the
   device; the engine counts which tradition matched them and shows that tradition's future periods first.
   The engine never judges a partner's faithfulness or intentions (owner's rule); for two people who both agree,
   the Match report compares both charts. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./calc.js'), require('../../assets/sky/astronomy.browser.min.js'));
  else root.OOWLove = factory(root.OOWCalc, root.Astronomy);
})(typeof self !== 'undefined' ? self : this, function (C, A) {
  'use strict';
  var YEAR = 365.25 * 864e5, MONTH = YEAR / 12;
  function has(l, x) { return l.indexOf(x) >= 0; }
  function mod(a, n) { return ((a % n) + n) % n; }
  function inter(a, b) { return a.filter(function (x) { return has(b, x); }); }
  var KARMIC = ['Rahu', 'Ketu', 'Saturn'];

  function timeline(o) {
    var ch = o.chart, kp = o.kp, now = o.now || Date.now(), birth = ch.utcMs, known = !ch.ascendant.chandra;
    if (!kp) return { needsTime: true };
    var sign = {}; ch.planets.forEach(function (p) { sign[p.name] = p.sign; });
    var lagna = ch.ascendant.sign, hs = function (h) { return mod(lagna + h - 1, 12); }, lordOf = function (h) { return C.SIGN_LORD[hs(h)]; };
    var nk = o.gender === 'male' ? 'Venus' : o.gender === 'female' ? 'Mars' : null, trCache = {};
    function jupSign(ms) { var k = Math.floor(ms / MONTH); if (trCache[k] === undefined) trCache[k] = Math.floor(C.siderealPositions(A.MakeTime(new Date((k + 0.5) * MONTH))).lon.Jupiter / 30); return trCache[k]; }
    function pLink(p) {               // Parashara: rules or occupies the 5th or 7th, or joins Venus
      if (!known) return null;
      var why = [];
      if (p === lordOf(5) || p === lordOf(7)) why.push(p + ' rules the ' + (p === lordOf(7) ? '7th' : '5th'));
      var hp = mod(sign[p] - lagna, 12) + 1; if (hp === 5 || hp === 7) why.push(p + ' sits in the ' + hp + 'th');
      if (p !== 'Venus' && sign[p] === sign.Venus) why.push(p + ' joins Venus');
      return why;
    }
    var start = birth + 15 * YEAR, end = now + 5 * YEAR, out = [];
    ch.dasha.periods.forEach(function (P) {
      P.antar.forEach(function (a) {
        if (a.end <= start || a.start >= end) return;
        var M = P.lord, S = a.lord, sg = kp.sig[S] || [], sm = kp.sig[M] || [];
        // Reader IV: the period, sub-period (and sub-sub-period) lords must all signify the marriage houses, with the 7th itself
        var commit = inter([2, 7, 11], sg), apart = inter([1, 6, 10, 12], sg);
        var isCommit = has(sg, 7) && commit.length >= 2 && inter([2, 7, 11], sm).length >= 1;
        var isStrain = (has(sg, 7) || has(sm, 7)) && (has(sg, 6) || has(sg, 12)) && apart.length >= 2 && (has(sm, 6) || has(sm, 10) || has(sm, 12));
        var isLove = has(sg, 5) && (has(sg, 7) || has(sg, 11)) && (has(sm, 5) || has(sm, 7) || has(sm, 11));
        var kind = isCommit && isStrain ? 'reunion' : isCommit ? 'commitment' : isStrain ? 'strain' : isLove ? 'romance' : null;
        var why = { KP: null, Parashara: null, Nadi: null };
        if (kind) why.KP = S + ' (the sub-period lord) signifies ' + sg.filter(function (h) { return has([1, 2, 5, 6, 7, 10, 11, 12], h); }).join(', ') + (inter([2, 5, 7, 11], sm).length ? '; ' + M + ' (the period lord) signifies ' + inter([2, 5, 7, 11], sm).join(', ') : '');
        var pl = known ? pLink(S).concat(pLink(M)) : null;   // pLink is null without a known Lagna
        if (pl && pl.length) why.Parashara = pl.join('; ');
        if (nk) { for (var t = Math.max(a.start, birth); t < a.end; t += MONTH) if (jupSign(t) === sign[nk]) { why.Nadi = 'Jupiter passes natal ' + nk + ' (' + C.SIGNS[sign[nk]] + '), the partner\'s karaka'; break; } }
        var on = Object.keys(why).filter(function (k) { return why[k]; }), avail = 1 + (known ? 1 : 0) + (nk ? 1 : 0);
        if (!kind || on.length < Math.min(2, avail)) return;           // listed only when two traditions agree
        var karmic = [M, S].filter(function (p) {
          if (!has(KARMIC, p)) return false;
          var spp = kp.sig[p] || [], hp = mod(sign[p] - lagna, 12) + 1;
          return has(spp, 5) || has(spp, 7) || (known && (hp === 5 || hp === 7)) || sign[p] === sign.Venus;
        });
        out.push({ start: a.start, end: a.end, maha: M, antar: S, kind: kind, why: why, on: on, karmic: karmic,
          when: a.end <= now ? 'past' : a.start > now ? 'future' : 'now', ageFrom: (Math.max(a.start, birth) - birth) / YEAR, ageTo: (a.end - birth) / YEAR });
      });
    });
    return { periods: out, karaka: nk, known: known };
  }

  // Which tradition matched the visitor's own past (answers: { [start]: 'yes' | 'no' })
  function calibrate(T, answers) {
    var res = {}, keys = Object.keys(answers || {}).filter(function (k) { return answers[k] === 'yes' || answers[k] === 'no'; });
    if (!keys.length || !T.periods) return null;
    ['KP', 'Parashara', 'Nadi'].forEach(function (tr) {
      var hit = 0, miss = 0, fa = 0, cr = 0;
      keys.forEach(function (k) {
        var p = T.periods.filter(function (x) { return String(x.start) === String(k); })[0]; if (!p) return;
        var fired = !!p.why[tr];
        if (answers[k] === 'yes') fired ? hit++ : miss++; else fired ? fa++ : cr++;
      });
      if (hit + miss + fa + cr) res[tr] = { hit: hit, miss: miss, falseAlarm: fa, correctNo: cr, score: hit + cr - miss - fa };
    });
    var best = Object.keys(res).sort(function (a, b) { return res[b].score - res[a].score; })[0];
    var tie = best && Object.keys(res).filter(function (k) { return res[k].score === res[best].score; }).length > 1;
    return { by: res, best: best && res[best].score > 0 && !tie ? best : null, answered: keys.length };
  }

  // The period a relationship began in, read from the visitor's own chart
  function beginning(T, ms, level) {
    if (!T.periods) return null;
    var p = T.periods.filter(function (x) { return ms >= x.start && ms < x.end; })[0];
    var text = !p ? 'It began in a period the texts do not single out for relationships: they neither stress commitment nor strain then.'
      : { commitment: 'It began in a period of commitment (KP Reader IV: houses 2, 7 and 11): the texts read such beginnings as made to last.',
          reunion: 'It began in a period that holds both commitment and distance: the texts read a bond that is tested, then renewed.',
          romance: 'It began in a period of romance (the 5th with the 7th or 11th): the texts read affection first; commitment comes in a period of 2, 7 and 11.',
          strain: level === 'reserved' ? 'It began in a testing period: the texts ask for patience and care while it finds its footing.' : 'It began in a period of strain (KP Reader IV: 1, 6, 10, 12 with the marriage houses): the texts read a bond that will be tested.' }[p.kind];
    if (p && p.karmic.length) text += ' The period is ruled by ' + p.karmic.join(' and ') + ', tied to love: a popular reading calls such a connection karmic, one that teaches something.';
    return { period: p, text: text };
  }

  // A relationship that ended. The texts read the period it ended in, and the chart's own signs of a love marriage
  // (KP Reader IV: the 5th or 9th with the marriage houses; Jaimini; Nadi), which a past ending does not change.
  // No classical text says that a past heartbreak itself makes a love marriage more likely; the engine says so plainly.
  function ending(T, ms, kinds, level, now) {
    if (!T.periods) return null;
    var out = [], reserved = level === 'reserved';
    if (ms) {
      var p = T.periods.filter(function (x) { return ms >= x.start && ms < x.end; })[0];
      out.push(!p ? 'It ended in a period the texts do not single out for relationships.'
        : { strain: reserved ? 'It ended in a testing period, when the texts expect relationships to ask for patience.' : 'It ended in a period of strain (KP Reader IV: 1, 6, 10, 12 with the marriage houses), when the texts expect separations.',
            reunion: 'It ended in a period that holds both distance and renewal: KP Reader IV reads a separation that can be followed by reunion while the marriage houses remain.',
            commitment: 'It ended in a period the texts read as one of commitment; endings then are often a step toward a lasting bond.',
            romance: 'It ended in a period of romance: the texts read affection then, not yet commitment.' }[p.kind]);
      if (p && p.karmic.length) out.push('That period is ruled by ' + p.karmic.join(' and ') + ', tied to love: a popular reading calls such a connection karmic, one that teaches something.');
    }
    var love = (kinds || []).filter(function (k) { return /love marriage|meet yourself|far away|another country|abroad|different or unconventional/i.test(k.text); });
    out.push(love.length ? 'Your chart\'s own signs of a love marriage still stand: ' + love.map(function (k) { return k.text.split(' (')[0].replace(/\.$/, ''); }).join('; ') + '. The texts read these from the chart itself, and a past ending does not cancel them.'
      : 'The texts do not single out a love marriage in your chart; they read a partner who comes through family or introductions. A past ending does not change that reading either way.');
    var next = T.periods.filter(function (x) { return x.end > (now || Date.now()) && (x.kind === 'commitment' || x.kind === 'reunion'); })[0];
    if (next) out.push('The next period of commitment: ' + new Date(next.start).toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' }) + ' – ' + new Date(next.end).toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' }) + '.');
    out.push('No classical text says that a past heartbreak itself makes a love marriage more likely: the engine reads only what your chart shows.');
    return { period: ms ? T.periods.filter(function (x) { return ms >= x.start && ms < x.end; })[0] || null : null, loveSigns: love.length, next: next || null, text: out.join(' ') };
  }

  return { timeline: timeline, calibrate: calibrate, beginning: beginning, ending: ending };
});
