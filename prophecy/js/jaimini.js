/* oceanofwisdom.site · Astrology Engine · the Jaimini layer.
   Chara karakas (7, Jaimini scheme), rashi drishti, arudhas (BPHS 29), the upapada (arudha of the 12th),
   the karakamsa (BPHS 33) and chara dasha (BPHS 46.155-167, as Murthy and K.N. Rao teach it), ported from
   the back-test harness and checked against it.
   Readings come from our rule library (compiled into reading.json): BPHS 50 for the dasha signs, the Jaimini Sutras
   (1.3.22-34) for wealth, BPHS 30 and Raman for marriage, BPHS 33 for learning.
   Safety: the sutras' death, longevity, shoola-dasha, imprisonment and adultery items are never used. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./calc.js'));
  else root.OOWJaimini = factory(root.OOWCalc);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  // Seven chara karakas, Sun to Saturn (owner's decision A, 2026-12-11): BPHS 32.1-2's first statement, Jaimini Sutra 1.1.11
  // 'saptanam ashtanam va' (seven or eight), Raman and K.N. Rao (seven). The 'Rahu fills a tie' variant is not used.
  var SEVEN = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
  var KARAKA = ['AK', 'AmK', 'BK', 'MK', 'PK', 'GK', 'DK'];
  var KARAKA_NAME = { AK: 'Atmakaraka', AmK: 'Amatyakaraka', BK: 'Bhratrikaraka', MK: 'Matrikaraka', PK: 'Putrakaraka', GK: 'Gnatikaraka', DK: 'Darakaraka' };
  var OJA = [0, 1, 2, 6, 7, 8];                      // counted forward (BPHS 46)
  var CO_LORD = { 7: 'Ketu', 10: 'Rahu' };           // Scorpio, Aquarius
  var BEN_SIGNS = [1, 6, 8, 11, 2, 5];               // Taurus, Libra, Sagittarius, Pisces, Gemini, Virgo (BPHS 50, Murthy)
  var YEAR = 360 * 864e5, CIVIL_YEAR = 365.25 * 864e5;   // dasha years are Savana years of 360 days (calc.js YEAR_DAYS)
  function mod(a, n) { return ((a % n) + n) % n; }
  function cfg(k) { var K = typeof module === 'object' && module.exports ? require('./config.js') : (typeof self !== 'undefined' ? self.OOWConfig : null); return K ? K.get(k) : undefined; }
  function has(l, x) { return l.indexOf(x) >= 0; }
  function signOf(lon) { return Math.floor(mod(lon, 360) / 30); }

  function karakas(pos) {
    var ranked = SEVEN.slice().sort(function (a, b) { return mod(pos[b], 30) - mod(pos[a], 30); });
    var k = {}; KARAKA.forEach(function (id, i) { k[id] = ranked[i]; }); return k;
  }
  function modality(s) { return s % 3; }             // 0 movable, 1 fixed, 2 dual
  function rashiDrishti(s) {
    var m = modality(s), out = [];
    for (var x = 0; x < 12; x++) {
      if (m === 0 && modality(x) === 1 && x !== mod(s + 1, 12)) out.push(x);
      else if (m === 1 && modality(x) === 0 && x !== mod(s - 1, 12)) out.push(x);
      else if (m === 2 && modality(x) === 2 && x !== s) out.push(x);
    }
    return out;
  }
  function count(frm, to, forward) { return (forward ? mod(to - frm, 12) : mod(frm - to, 12)) + 1; }
  // plain: K.N. Rao's way ('I neither add one extra year for exalted planet nor deduct one extra for debilitated'), used
  // only where his own parameters are applied (lifeq.js); otherwise BPHS 46.166's +1 / -1 (owner's decision C, 2026-12-11).
  function yearsTo(sign, lord, pos, plain) {
    var ls = signOf(pos[lord]);
    if (ls === sign) return 12;
    var y = count(sign, ls, has(OJA, sign)) - 1;
    if (!plain && C.EXALT[lord]) { if (ls === C.EXALT[lord][0]) y += 1; else if (ls === mod(C.EXALT[lord][0] + 6, 12)) y -= 1; }
    return Math.max(1, Math.min(12, y));
  }
  function signStrength(s) { return [1, 2, 3][modality(s)]; }   // dual > fixed > movable
  function dashaYears(sign, pos, ak, plain) {
    var lord = C.SIGN_LORD[sign];
    if (!CO_LORD[sign] || cfg('jaimini_co_lords') === false) return yearsTo(sign, lord, pos, plain);   // switch jaimini_co_lords
    var co = CO_LORD[sign], inOwn = [lord, co].filter(function (p) { return signOf(pos[p]) === sign; });
    if (inOwn.length === 2) return 12;
    if (inOwn.length === 1) return yearsTo(sign, inOwn[0] === lord ? co : lord, pos, plain);
    if (lord === ak) return yearsTo(sign, lord, pos, plain);
    var w = {}; [lord, co].forEach(function (p) { w[p] = Object.keys(pos).filter(function (q) { return q !== p && signOf(pos[q]) === signOf(pos[p]); }).length; });
    if (w[lord] !== w[co]) return yearsTo(sign, w[lord] > w[co] ? lord : co, pos, plain);
    var st = {}; [lord, co].forEach(function (p) { st[p] = signStrength(signOf(pos[p])); });
    if (st[lord] !== st[co]) return yearsTo(sign, st[lord] > st[co] ? lord : co, pos, plain);
    return Math.max(yearsTo(sign, lord, pos, plain), yearsTo(sign, co, pos, plain));
  }
  function charaDasha(birthMs, lagna, pos, untilYears, plain) {
    var ak = karakas(pos).AK, forward = has(OJA, mod(lagna + 8, 12)), rows = [], t = birthMs, k = 0;
    while (t - birthMs < (untilYears || 100) * CIVIL_YEAR) {
      var s = mod(lagna + (forward ? k : -k), 12), yrs = dashaYears(s, pos, ak, plain), subFwd = has(OJA, mod(s + 8, 12)), sub = yrs * YEAR / 12, antar = [];
      for (var j = 0; j < 12; j++) antar.push({ sign: mod(s + (subFwd ? 1 + j : -(1 + j)), 12), start: t + j * sub, end: t + (j + 1) * sub });
      rows.push({ sign: s, years: yrs, start: t, end: t + yrs * YEAR, antar: antar });
      t += yrs * YEAR; k++;
    }
    return rows;
  }
  function arudha(houseSign, pos) {
    var ls = signOf(pos[C.SIGN_LORD[houseSign]]), n = mod(ls - houseSign, 12), pada = mod(ls + n, 12);
    if (pada === houseSign) pada = mod(houseSign + 9, 12);
    else if (pada === mod(houseSign + 6, 12)) pada = mod(houseSign + 3, 12);
    return pada;
  }

  /* ---------- The Jaimini chart ---------- */
  function build(chart) {
    var pos = {}, sign = {}; chart.planets.forEach(function (p) { pos[p.name] = p.lon; sign[p.name] = p.sign; });
    var lag = chart.ascendant.sign, k = karakas(pos), waxing = chart.panchanga.paksha === 'Shukla';
    var benefic = function (n) { return n === 'Jupiter' || n === 'Venus' || n === 'Mercury' || (n === 'Moon' && waxing); };
    var navOf = function (n) { return Math.floor(mod(pos[n], 360) / (30 / 9)) % 12; };
    var kk = navOf(k.AK), al = arudha(lag, pos), ul = arudha(mod(lag + 11, 12), pos);
    var inSign = function (s) { return C.GRAHAS.filter(function (n) { return sign[n] === s; }); };
    var dig = {}; chart.planets.forEach(function (p) { dig[p.name] = p.dignity; });
    return { pos: pos, sign: sign, lagna: lag, karakas: k, karakamsa: kk, al: al, ul: ul, benefic: benefic, inSign: inSign, dig: dig,
      chara: charaDasha(chart.utcMs, lag, pos, 100),
      // K.N. Rao's chara dasha (no exaltation year), for his parameters only
      charaRao: charaDasha(chart.utcMs, lag, pos, 100, true) };
  }

  /* ---------- A chara dasha sign's results (BPHS 50 as summarised by Murthy) ---------- */
  // Each matching rule is listed with its own direction, as the text gives it. The period is called favourable only
  // when every rule that applies is favourable, difficult only when every one is difficult, and mixed otherwise:
  // no points and no threshold (the old two-point rule was the engine's own; HOW, 2026-12-12).
  function judgeSign(J, s) {
    var why = [], score = 0, at = function (n) { return J.inSign(mod(s + n - 1, 12)); };
    var occ = J.inSign(s), ben = occ.filter(J.benefic), mal = occ.filter(function (n) { return !J.benefic(n); });
    var auspicious = has(BEN_SIGNS, s) || J.benefic(C.SIGN_LORD[s]);
    function add(pts, text) { score += pts; why.push({ dir: pts > 0 ? '+' : '−', text: text }); }
    if (auspicious && !mal.length) add(1, C.SIGNS[s] + ' is a benefic sign' + (ben.length ? ' holding ' + ben.join(', ') : '') + ': auspicious');
    else if (!auspicious && mal.length && !ben.length) add(-1, C.SIGNS[s] + ' is not a benefic sign and holds ' + mal.join(', ') + ': difficult throughout');
    else if (auspicious && mal.length) why.push({ dir: '·', text: C.SIGNS[s] + ' is benefic but holds ' + mal.join(', ') + ': ' + (ben.length ? 'difficult first, then good' : 'good first, then difficult') });
    else if (!auspicious && ben.length) why.push({ dir: '·', text: C.SIGNS[s] + ' holds ' + ben.join(', ') + ': difficult first, then good' });
    var b25 = at(2).concat(at(5)).filter(J.benefic), m25 = at(2).concat(at(5)).filter(function (n) { return !J.benefic(n); });
    if (b25.length) add(1, b25.join(', ') + ' in the 2nd or 5th from it: success and favour from authority');
    if (m25.length) add(-1, m25.join(', ') + ' in the 2nd or 5th from it: unfavourable');
    var m36 = at(3).concat(at(6)).filter(function (n) { return !J.benefic(n); }), b36 = at(3).concat(at(6)).filter(J.benefic);
    if (m36.length) add(1, m36.join(', ') + ' in the 3rd or 6th: success and victory');
    if (b36.length) add(-1, b36.join(', ') + ' in the 3rd or 6th: troubles and failure');
    var e11 = at(11);
    if (e11.filter(J.benefic).length) add(1, e11.filter(J.benefic).join(', ') + ' in the 11th: all-round success and gains');
    else if (e11.length) why.push({ dir: '·', text: e11.join(', ') + ' in the 11th: gains with obstacles' });
    var m4 = at(4).filter(function (n) { return !J.benefic(n); }), m10 = at(10).filter(function (n) { return !J.benefic(n); });
    if (m4.length) add(-1, m4.join(', ') + ' in the 4th: a change or loss of home');
    if (m10.length) add(-1, m10.join(', ') + ' in the 10th: a setback in status');
    var bk = [1, 4, 7, 10].reduce(function (a, n) { return a.concat(at(n).filter(J.benefic)); }, []);
    if (bk.length >= 2) add(1, bk.join(', ') + ' in the angles from it: success and wealth');
    var dign = occ.filter(function (n) { return J.dig[n] === 'exalted' || J.dig[n] === 'own sign' || J.dig[n] === 'moolatrikona'; });
    if (dign.length) add(1, dign.join(', ') + ' in it in own or exaltation dignity: favourable');
    if (!occ.length) add(-1, 'the sign is empty: less favourable');
    if (has(at(2), 'Venus')) add(1, 'Venus in the 2nd: unusual wealth' + (has(at(2), 'Moon') ? '; with the Moon, land and vehicles' : ''));
    // No points and no threshold (HOW, 2026-12-12): 'good' only when every rule that applies points to good, 'bad' only
    // when every one points to difficulty, and 'mixed' when they point both ways or none applies. The rules are listed.
    var np = why.filter(function (x) { return x.dir === '+'; }).length, nm = why.filter(function (x) { return x.dir === '−'; }).length;
    return { sign: s, score: score, verdict: np && !nm ? 'good' : nm && !np ? 'bad' : 'mixed', why: why };
  }
  function periodAt(J, ms) {
    for (var i = 0; i < J.chara.length; i++) {
      var d = J.chara[i];
      if (ms >= d.start && ms < d.end) { var a = d.antar.filter(function (x) { return ms >= x.start && ms < x.end; })[0]; return { maha: d, antar: a }; }
    }
    return null;
  }
  function vote(J, startMs, endMs) {
    var p = periodAt(J, (startMs + endMs) / 2); if (!p) return null;
    var m = judgeSign(J, p.maha.sign), a = judgeSign(J, p.antar.sign);
    // No vote: adding the period's and sub-period's points against a threshold was the engine's own rule (HOW, 2026-12-12).
    return { maha: m, antar: a, vote: null, mahaSign: p.maha.sign, antarSign: p.antar.sign };
  }

  /* ---------- Wealth: argalas on the arudha lagna and its 7th (Jaimini Sutras 1.3.22-23) ---------- */
  // BPHS 31.2-9: argala from the 2nd, 4th, 11th and 5th, obstructed from the 12th, 10th, 3rd and 9th; the argala
  // prevails 'if the numbers of Argala are more than the obstructing planets' (strength, the verse's other test, is not
  // computed here, so a tie does not prevail). Three or more malefics in the 3rd give vipreet argala, 'very favourable'.
  function argala(J, s) {
    var pairs = [[2, 12], [4, 10], [11, 3], [5, 9]], ben = [], mal = [];
    pairs.forEach(function (pr) {
      var on = J.inSign(mod(s + pr[0] - 1, 12)), ob = J.inSign(mod(s + pr[1] - 1, 12));
      if (on.length && on.length > ob.length) on.forEach(function (n) { (J.benefic(n) ? ben : mal).push(n); });
    });
    var third = J.inSign(mod(s + 2, 12)).filter(function (n) { return !J.benefic(n); });
    if (third.length >= 3) third.forEach(function (n) { if (ben.indexOf(n) < 0) ben.push(n); });   // vipreet argala
    return { ben: ben, mal: mal, vipreet: third.length >= 3 };
  }
  function wealth(J, level) {
    var a1 = argala(J, J.al), a7 = argala(J, mod(J.al + 6, 12)), ben = a1.ben.concat(a7.ben), mal = a1.mal.concat(a7.mal);
    var grade = ben.length && !mal.length ? 'plenty' : mal.length && !ben.length ? 'ordinary' : ben.length && mal.length ? 'mixed' : 'none';
    var text = { plenty: 'Benefic argalas on the arudha lagna and its 7th: the sutra promises plenty of money.',
      ordinary: level === 'reserved' ? 'The argalas on the arudha lagna are from malefics: the sutra speaks of steady, ordinary means.' : 'Malefic argalas on the arudha lagna and its 7th: the sutra gives ordinary means.',
      mixed: 'Both benefic and malefic argalas on the arudha lagna: the sutra reads ups and downs in money.',
      none: 'No unobstructed argala on the arudha lagna or its 7th: the sutra gives no indication either way.' }[grade];
    return { grade: grade, text: text, al: J.al, benefics: ben, malefics: mal, source: 'Jaimini Sutras 1.3.22–23 (tr. B. Suryanarain Rao, 1955)' };
  }

  /* ---------- Marriage: the upapada (BPHS 30), the 7th from the karakamsa (BPHS 33; Raman) ---------- */
  function marriage(J, level) {
    var ul = J.ul, occ = J.inSign(ul), asp = C.GRAHAS.filter(function (n) { return has(rashiDrishti(J.sign[n]), ul); });
    var benOn = occ.concat(asp).filter(J.benefic), malOn = occ.filter(function (n) { return !J.benefic(n) && !(n === 'Sun' && /exalted|friend/.test(J.dig.Sun || '')); });
    var malSign = !J.benefic(C.SIGN_LORD[ul]);
    var out = { ul: ul, items: [], source: 'BPHS 30.1–15; BPHS 33.47–48; B.V. Raman, Studies in Jaimini Astrology VII–VIII' };
    if (benOn.length) out.items.push({ tone: '+', text: 'A benefic (' + benOn.join(', ') + ') joins or aspects the upapada in ' + C.SIGNS[ul] + ': happiness from the partner and children (BPHS 30.1–6).' });
    else if ((malSign || malOn.length) && level !== 'reserved') out.items.push({ tone: '−', text: 'The upapada in ' + C.SIGNS[ul] + (malOn.length ? ' holds ' + malOn.join(', ') : ' is a malefic\'s sign') + ' with no benefic influence: BPHS 30 reads a renunciate leaning, or marriage that takes long to come.' });
    var u2 = mod(ul + 1, 12), on2 = J.inSign(u2);
    if (on2.filter(J.benefic).length || J.benefic(C.SIGN_LORD[u2])) out.items.push({ tone: '+', text: 'A benefic influence on the 2nd from the upapada: a fortunate, virtuous partner (BPHS 30.7–15).' });
    var s7 = mod(J.karakamsa + 6, 12), on7 = J.inSign(s7);
    var desc = { Moon: 'someone from another country or far away (Raman)', Saturn: 'an older partner (Raman; BPHS 33.47–48 adds pious)', Mercury: 'a partner skilled in the arts (BPHS 33.47–48)', Sun: 'a home-loving partner, protected by family (BPHS 33.47–48)', Jupiter: 'a well-favoured, loving partner (BPHS 33.47–48)', Rahu: 'a partner who may have been married before (Raman)' };
    on7.forEach(function (n) { if (desc[n] && (n !== 'Rahu' || level !== 'reserved')) out.items.push({ tone: '·', text: n + ' in the 7th from the karakamsa: ' + desc[n] + '.' }); });
    if (has(on7, 'Moon') && has(on7, 'Jupiter')) out.items.push({ tone: '+', text: 'The Moon and Jupiter in the 7th from the karakamsa: a very beautiful, loving partner (BPHS 33.47–48).' });
    out.dk = J.karakas.DK; out.far = has(on7, 'Moon');
    return out;
  }

  /* ---------- Learning: the 5th from the karakamsa (BPHS 33.85-92) ---------- */
  function learning(J) {
    var s5 = mod(J.karakamsa + 4, 12), on = J.inSign(s5).concat(J.inSign(J.karakamsa));
    var T = { Jupiter: 'deep learning: one who knows the scriptures and philosophy', Venus: 'a poet and a speaker', Mercury: 'learning in Mimamsa (reasoned interpretation)', Mars: 'logic or the law', Sun: 'Vedanta and music', Moon: 'Sankhya philosophy, rhetoric and singing', Ketu: 'mathematics and astrology', Rahu: 'mathematics and astrology', Saturn: 'learning that does not shine in public assemblies' };
    var items = uniq(on).filter(function (n) { return T[n]; }).map(function (n) { return n + ': ' + T[n]; });
    var both = has(on, 'Moon') && has(on, 'Jupiter');
    var grade = both || has(on, 'Jupiter') ? 'high' : on.some(function (n) { return has(['Mercury', 'Venus', 'Moon', 'Sun', 'Mars', 'Ketu', 'Rahu'], n); }) ? 'good' : on.length ? 'ordinary' : 'none';
    if (both) items.unshift('The Moon and Jupiter: an author versed in all learning');
    return { grade: grade, items: items, sign: s5, source: 'BPHS 33.85–92 (the 5th from the karakamsa, and the karakamsa itself)' };
  }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }

  return { argala: argala, karakas: karakas, rashiDrishti: rashiDrishti, arudha: arudha, charaDasha: charaDasha, dashaYears: dashaYears, build: build,
    judgeSign: judgeSign, periodAt: periodAt, vote: vote, wealth: wealth, marriage: marriage, learning: learning, KARAKA_NAME: KARAKA_NAME };
});
