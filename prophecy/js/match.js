/* oceanofwisdom.site · Astrology Engine · the Match report: two charts, for marriage or for business.
   Marriage: the eight kutas of Muhurta Chintamani VI.21-36 (36 points), the South Indian poruthams of Raman and
   KP Reader IV (with rajju and vedha), Kuja dosha with KP's cancellations, each chart's own marriage promise, and
   Raman's cross-chart harmony. Business: KP Reader III and VI partnership rules, the Moon-sign lords' friendship
   and Raman's cross-chart factors.
   Rules: no partner's death is ever shown (the texts' gravest mismatches are named as such); character and
   affair items appear only in the marriage match, only at Candid level and above, and only as risk factors the
   texts name, never as verdicts about a person. The second person's consent is asked on the page. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./calc.js'));
  else root.OOWMatch = factory(root.OOWCalc);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  function mod(a, n) { return ((a % n) + n) % n; }
  function has(l, x) { return l.indexOf(x) >= 0; }
  function groupOf(groups, x) { for (var k in groups) if (has(groups[k], x)) return k; return null; }
  function ord(n) { return n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'); }
  function rel(a, b) { if (a === b) return 'same'; return has(C.FRIENDS[a] || [], b) ? 'friend' : has(C.ENEMIES[a] || [], b) ? 'enemy' : 'neutral'; }
  function cnt(from, to) { return mod(to - from, 27) + 1; }       // inclusive star count

  // Who is "groom" and "bride" in the one-directional factors; for any other pair both ways are scored and averaged
  function roles(a, b) {
    if (a.gender === 'male' && b.gender === 'female') return { g: a, b: b, both: false };
    if (a.gender === 'female' && b.gender === 'male') return { g: b, b: a, both: false };
    return { g: a, b: b, both: true };
  }
  function avg(f, r) { return r.both ? (f(r.g, r.b) + f(r.b, r.g)) / 2 : f(r.g, r.b); }

  /* ---------- The eight kutas (Muhurta Chintamani VI.21-36) ---------- */
  function ashtakoota(A, B, M) {
    var r = roles(A, B), rows = [];
    var star = function (x) { return x.moon.nakshatra.name; }, sign = function (x) { return x.moon.sign; };
    var sameSignOther = sign(A) === sign(B) && star(A) !== star(B), sameStarOther = star(A) === star(B) && sign(A) !== sign(B);
    // varna: the groom's grade the same as or higher than the bride's (group 1 highest); caste names never shown
    var vg = function (x) { return +groupOf(M.varna, C.SIGNS[sign(x)]); };
    rows.push({ id: 'varna', name: 'Varna (temperament grade)', max: 1, pts: avg(function (g, b) { return vg(g) <= vg(b) ? 1 : 0; }, r), src: 'MC VI.22' });
    // vashya: Raman's South Indian list (MC prints no full table)
    var vs = function (x, y) { return has(M.vashya_raman[C.SIGNS[sign(x)]] || [], C.SIGNS[sign(y)]); };
    rows.push({ id: 'vashya', name: 'Vashya (mutual attraction)', max: 2, pts: vs(A, B) || vs(B, A) ? 2 : 0, src: 'Raman p.88 (MC prints no full vashya table)' });
    // tara: count both ways; remainder 3, 5 or 7 (of 9) is bad
    var tgood = function (f, t) { return !has([3, 5, 7], cnt(f, t) % 9 || 9); };
    var t1 = tgood(B.moon.nakshatra.index, A.moon.nakshatra.index), t2 = tgood(A.moon.nakshatra.index, B.moon.nakshatra.index);
    rows.push({ id: 'tara', name: 'Tara (birth-star luck)', max: 3, pts: sameStarOther ? 3 : t1 && t2 ? 3 : t1 || t2 ? 1.5 : 0, src: 'MC VI.24' });
    // yoni: same animal 4, great enemies 0; other pairs are not classed in MC, so they are not judged
    var ya = groupOf(M.yoni, star(A)), yb = groupOf(M.yoni, star(B)), enemy = M.yoni_enemies.some(function (p) { return (p[0] === ya && p[1] === yb) || (p[0] === yb && p[1] === ya); });
    rows.push({ id: 'yoni', name: 'Yoni (nature: ' + ya + ' and ' + yb + ')', max: 4, pts: ya === yb ? 4 : enemy ? 0 : null, src: 'MC VI.25–26', note: ya !== yb && !enemy ? 'not judged: MC classes only the same yoni and the seven great-enemy pairs' : '' });
    // graha maitri: the Moon-sign lords' natural friendship (BPHS)
    var la = C.SIGN_LORD[sign(A)], lb = C.SIGN_LORD[sign(B)], r1 = rel(la, lb), r2 = rel(lb, la);
    var gm = la === lb ? 5 : (r1 === 'friend' && r2 === 'friend') ? 5 : ((r1 === 'friend' && r2 === 'neutral') || (r2 === 'friend' && r1 === 'neutral')) ? 4 : (r1 === 'neutral' && r2 === 'neutral') ? 3 : ((r1 === 'friend' && r2 === 'enemy') || (r2 === 'friend' && r1 === 'enemy')) ? 1 : ((r1 === 'neutral' && r2 === 'enemy') || (r2 === 'neutral' && r1 === 'enemy')) ? 0.5 : 0;
    rows.push({ id: 'maitri', name: 'Graha maitri (' + la + ' and ' + lb + ', the Moon-sign lords)', max: 5, pts: gm, src: 'MC VI.27–28' });
    // gana
    var ga = groupOf(M.gana, star(A)), gb = groupOf(M.gana, star(B)), gpts = function (g, b) {
      var G = groupOf(M.gana, star(g)), Bg = groupOf(M.gana, star(b));
      if (G === Bg) return 6; if (G === 'deva' && Bg === 'manushya') return 5; if (G === 'manushya' && Bg === 'deva') return 4;
      if (G === 'rakshasa' && Bg === 'deva') return 2; if (G === 'rakshasa' && Bg === 'manushya') return 1; return 0; };
    rows.push({ id: 'gana', name: 'Gana (temperament: ' + ga + ' and ' + gb + ')', max: 6, pts: sameSignOther || sameStarOther ? 6 : avg(gpts, r), src: 'MC VI.29–30', note: ga !== gb ? 'the mixed values are read from a partly garbled commentary and marked "to confirm" in the library' : '' });
    // bhakoot: the Moon signs' distance; 6/8, 5/9, 2/12 bad (with exceptions)
    var d = mod(sign(B) - sign(A), 12) + 1, bad = has([6, 8, 5, 9, 2, 12], d);
    var nadiSame = groupOf(M.nadi, star(A)) === groupOf(M.nadi, star(B)) && !(sameSignOther || sameStarOther);
    var cancel = bad && !nadiSame && (la === lb || (r1 === 'friend' && r2 === 'friend'));
    var kind = has([6, 8], d) ? '6/8: the texts\' gravest mismatch for this factor' : has([5, 9], d) ? '5/9: the texts link it to worries over children' : has([2, 12], d) ? '2/12: the texts link it to money troubles' : 'a harmonious distance';
    rows.push({ id: 'bhakoot', name: 'Bhakoot (Moon signs ' + d + '/' + (14 - d > 12 ? 14 - d - 12 : 14 - d) + ')', max: 7, pts: !bad || cancel ? 7 : 0, src: 'MC VI.31–32', note: bad ? kind + (cancel ? '; cancelled because the sign lords are the same or friends and the nadi is clean' : '') : '' });
    // nadi
    var na = groupOf(M.nadi, star(A)), nb = groupOf(M.nadi, star(B));
    rows.push({ id: 'nadi', name: 'Nadi (' + na + ' and ' + nb + ')', max: 8, pts: na !== nb || sameSignOther || sameStarOther ? 8 : 0, src: 'MC VI.34, 36',
      note: na === nb && !(sameSignOther || sameStarOther) ? 'the same nadi: the commentary says it outweighs all the other kutas' + (/madhya/.test(na) ? '; both in the middle nadi is the gravest' : '') : (na === nb ? 'same nadi, but the same sign with different stars (or the reverse) removes the fault (MC VI.36)' : '') });
    var judged = rows.filter(function (x) { return x.pts !== null; });
    return { rows: rows, total: judged.reduce(function (a, x) { return a + x.pts; }, 0), max: judged.reduce(function (a, x) { return a + x.max; }, 0),
      grave: rows.filter(function (x) { return (x.id === 'nadi' || x.id === 'bhakoot') && x.pts === 0; }).map(function (x) { return x.id; }), source: M.sources.kuta };
  }

  /* ---------- South Indian poruthams (Raman; KP Reader IV) ---------- */
  function poruthams(A, B, M) {
    var r = roles(A, B), bi = r.b.moon.nakshatra.index, gi = r.g.moon.nakshatra.index, n = cnt(bi, gi), out = [];
    var star = function (x) { return x.moon.nakshatra.name; };
    var dina = has(M.dina.best, n) ? 'good' : has(M.dina.moderate, n) ? 'moderate' : has(M.dina.bad, n) ? 'bad' : 'partial';
    // KP Reader IV's special rule for the 27th star ('sapta vimsadhipam tyajyam'): it agrees only when both Moons are in
    // one sign, not when the groom's Moon sign is the 12th from the bride's (Phase 3).
    var d27 = n === 27 && r.b.moon.sign !== r.g.moon.sign; if (d27) dina = 'bad';
    // Owner's decision, 2026-12-12 (audits/DINA_22ND_RESEARCH.md): KP Reader IV's table stays, with two additions.
    // (1) The 2nd (sampat, 'fortune') is good: every text calls it good, KP's own words included ('Sampath the second ...
    // auspicious'); only KP's table grades it moderate. (2) The 22nd counted from either partner is avoided
    // (vadha-vainasika, Kalaprakasika XIII after Kasyapa; KP Reader IV pp. 24-25): it is the vadha (7th) star counted
    // from the other side, which Muhurta Chintamani's two-way Tara count already marks down.
    if (n === 2) dina = 'good';
    var rn = cnt(gi, bi), d22 = n === 22 || rn === 22; if (d22) dina = 'bad';
    out.push({ name: 'Dina (daily well-being)', ok: dina !== 'bad', text: 'the ' + n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th') + ' star from ' + (r.both ? 'the first person\'s' : 'the bride\'s') + ': ' + dina + (d22 ? ' (the 22nd from ' + (n === 22 ? (r.both ? 'the first person' : 'the bride') : (r.both ? 'the second person' : 'the groom')) + ': vadha-vainasika, avoided; Kalaprakasika XIII and KP Reader IV, after Kasyapa)' : '') + (n === 27 ? (d27 ? ' (the 27th agrees only with both Moons in one sign; KP Reader IV)' : ' (both Moons in one sign; KP Reader IV)') : '') });
    out.push({ name: 'Mahendra (family growth)', ok: has(M.mahendra, n), text: has(M.mahendra, n) ? 'present' : 'absent' });
    out.push({ name: 'Stree-deergha (prosperity after marriage)', ok: n >= 13, text: n >= 13 ? 'present' : 'absent (the count is below 13)' });
    var ra = groupOf(M.rajju, star(A)), rb = groupOf(M.rajju, star(B));
    out.push({ name: 'Rajju', ok: ra !== rb, grave: ra === rb && /kantha|siro/.test(ra), text: ra !== rb ? ra + ' and ' + rb + ': different, so it agrees' :
      'both in ' + ra + ': ' + ({ 'pada (foot)': 'the texts link it to much wandering', 'kati (waist)': 'the texts link it to money troubles', 'nabhi (navel)': 'the texts link it to worries over children' }[ra] || 'the texts\' gravest mismatch for this factor') });
    var vd = M.vedha.some(function (p) { return (p[0] === star(A) && p[1] === star(B)) || (p[1] === star(A) && p[0] === star(B)); });
    out.push({ name: 'Vedha (mutual affliction of stars)', ok: !vd, grave: vd, text: vd ? star(A) + ' and ' + star(B) + ' afflict each other; the texts advise against it' : 'no vedha between the stars' });
    // Rasi porutham, South Indian and directional: the groom's Moon sign counted from the bride's (Raman, Muhurtha IX,
    // pp. 84-85; the owner's choice, 2026-12-12). Raman's exception: no fault when the two signs share a lord or their
    // lords are friends (as Brihaspati in Prasna Marga XXI). The North Indian Bhakoot above does not count direction, so
    // for the 8th, 9th and 12th the two systems differ; the text says so.
    var sd = mod(r.g.moon.sign - r.b.moon.sign, 12) + 1, sl = [C.SIGN_LORD[r.b.moon.sign], C.SIGN_LORD[r.g.moon.sign]];
    var RAS = { 1: [true, 'the same sign (Raman does not grade it; Prasna Marga XXI: fine when the stars differ)'], 2: [false, 'very unfavourable'], 3: [false, 'misery and sorrow'], 4: [false, 'great poverty'],
      5: [false, 'unhappiness'], 6: [false, 'worries over children'], 7: [true, 'mutually 7th: health, agreement and happiness'], 8: [true, 'the children prosper'],
      9: [true, 'enjoyment and prosperity'], 10: [true, 'wealth'], 11: [true, 'happiness'], 12: [true, 'a lasting married life'] }[sd];
    if (sd === 1) RAS = [true, 'the same sign; Raman does not grade it, and Prasna Marga XXI calls it fine when the stars differ' + (r.b.moon.nakshatra.index === r.g.moon.nakshatra.index ? ' (here the stars are the same too: see Dina)' : ' (here they do)')];
    var rasOk = RAS[0], rasEx = !rasOk && (sl[0] === sl[1] || (rel(sl[0], sl[1]) === 'friend' && rel(sl[1], sl[0]) === 'friend'));
    var who = r.both ? ['the first person', 'the second person'] : ['the bride', 'the groom'];
    out.push({ name: 'Rasi (the Moon signs, counted from ' + who[0] + ')', ok: rasOk || rasEx,
      text: (sd === 1 ? 'both Moons are in one sign: ' : 'the Moon sign of ' + who[1] + ' is the ' + ord(sd) + ' from ' + who[0] + '\'s: ') + RAS[1] + (rasEx ? '; cancelled, because ' + (sl[0] === sl[1] ? 'both signs have the same lord' : 'the sign lords ' + sl[0] + ' and ' + sl[1] + ' are friends') : '') +
        (has([8, 9, 12], sd) ? '. The North Indian Bhakoot above does not count direction and judges this distance differently' : '') + ' (Raman, Muhurtha IX)' });
    var la = C.SIGN_LORD[A.moon.sign], lb = C.SIGN_LORD[B.moon.sign], rr = la === lb ? 'the same lord: very good' : rel(la, lb) === 'friend' && rel(lb, la) === 'friend' ? 'friends: good' : rel(la, lb) === 'enemy' || rel(lb, la) === 'enemy' ? 'not friendly: not desirable' : 'neutral: moderate';
    out.push({ name: 'Rasyadhipati (the Moon-sign lords)', ok: !/not desirable/.test(rr), text: la + ' and ' + lb + ', ' + rr });
    return { items: out, agree: out.filter(function (x) { return x.ok; }).length, of: out.length, grave: out.filter(function (x) { return x.grave; }).map(function (x) { return x.name; }), source: M.sources.porutham };
  }

  /* ---------- Kuja dosha (KP Reader IV, with its cancellations; Raman's weight) ---------- */
  function kuja(X) {
    var mars = X.p.Mars, refs = [['the Lagna', X.lagnaKnown ? X.lagna : null], ['the Moon', X.p.Moon.sign], ['Venus', X.p.Venus.sign]], hits = [];
    refs.forEach(function (rf) { if (rf[1] === null) return; var h = mod(mars.sign - rf[1], 12) + 1; if (has([1, 2, 4, 7, 8, 12], h)) hits.push({ from: rf[0], house: h }); });
    if (!hits.length) return { present: false, cancelled: false, text: 'No Kuja dosha: Mars is not in the 1st, 2nd, 4th, 7th, 8th or 12th from the Lagna, the Moon or Venus.' };
    var s = mars.sign, why = [];
    var near = function (n) { return X.p[n].sign === s; };
    if (has([0, 3, 6, 9], s)) why.push('Mars is in a movable sign');
    if (has([4, 3], s) || has(['own sign', 'exalted', 'moolatrikona', "friend's sign"], mars.dignity)) why.push('Mars is in ' + (has([4, 3], s) ? 'a sign of the luminaries' : 'its own, exaltation or a friend\'s sign'));
    if (near('Jupiter') || near('Mercury') || near('Moon')) why.push('Mars is joined by ' + ['Jupiter', 'Mercury', 'Moon'].filter(near).join(' and '));
    if (near('Saturn') || near('Rahu') || near('Ketu')) why.push('Mars is joined by ' + ['Saturn', 'Rahu', 'Ketu'].filter(near).join(' and ') + ' (some sages)');
    if (!near('Saturn') && has([3, 7, 10], mod(s - X.p.Saturn.sign, 12) + 1)) why.push('Mars is aspected by Saturn (some sages)');
    var aspJ = has([5, 7, 9], mod(s - X.p.Jupiter.sign, 12) + 1) || mod(s - X.p.Mercury.sign, 12) === 6;
    if (aspJ) why.push('Mars is aspected by Jupiter or Mercury');
    // Raman (Muhurtha IX, p. 100): 'In Aquarius and Leo, Mars produces no dosha whatsoever' (Leo is already above).
    if (s === 10) why.push('Mars is in Aquarius (Raman)');
    // KP Reader IV's sign exceptions for each house (Raman gives the same pairs for the 2nd, 4th, 7th, 8th and 12th): when
    // every house Mars holds is excepted for its sign, there is no dosha. The 1st has no such list. Added in Phase 3.
    var EXC = { 2: [0, 7, 2, 5], 4: [6, 1, 0, 7], 7: [0, 3, 7, 9], 8: [8, 11, 3, 9], 12: [5, 2, 1, 6] };
    if (!why.length && hits.every(function (h) { return has(EXC[h.house] || [], s); })) why.push('Mars\'s sign is excepted for ' + (hits.length > 1 ? 'each of these houses' : 'the ' + hits[0].house + (hits[0].house === 2 ? 'nd' : 'th') + ' house') + ' (KP Reader IV)');
    return { present: true, cancelled: why.length > 0, hits: hits, why: why,
      text: 'Mars is in the ' + hits.map(function (h) { return h.house + (h.house === 1 ? 'st' : h.house === 2 ? 'nd' : 'th') + ' from ' + h.from; }).join(', ') + (why.length ? '; cancelled because ' + why.join('; ') : '; no cancellation applies') + '.' };
  }

  /* ---------- Cross-chart harmony (Raman, How to Judge a Horoscope II, XI) ---------- */
  function harmony(A, B, level) {
    var out = [], pA = A.p, pB = B.p, d = function (x, y) { return mod(y - x, 12) + 1; };
    var sm = [d(pA.Sun.sign, pB.Sun.sign), d(pA.Moon.sign, pB.Moon.sign)];
    if (sm.every(function (x) { return x !== 2 && x !== 12; })) out.push({ tone: '+', text: 'The two Suns and the two Moons are in harmonious positions (none 2/12): strong attachment.' });
    ['Venus', 'Mars', 'Jupiter'].forEach(function (n) { var x = d(pA[n].sign, pB[n].sign); if (has([1, 5, 9, 3, 11], x)) out.push({ tone: '+', text: 'The two ' + n + 's are ' + (x === 1 ? 'in the same sign' : 'in trine or 3/11') + ': favourable.' }); });
    if ((A.lagnaKnown && pB.Moon.sign === A.lagna) || (B.lagnaKnown && pA.Moon.sign === B.lagna)) out.push({ tone: '+', text: 'One partner\'s Moon sign is the other\'s Lagna: a stable, affectionate marriage.' });
    if (level !== 'reserved') {
      if (d(pB.Venus.sign, pA.Mars.sign) === 12 || d(pA.Venus.sign, pB.Mars.sign) === 12) out.push({ tone: '·', text: 'One partner\'s Mars is 12th from the other\'s Venus: attachment, with less ease in private life.' });
      if (pA.Venus.sign === pB.Saturn.sign || pB.Venus.sign === pA.Saturn.sign) out.push({ tone: '·', text: 'One partner\'s Venus falls in the sign of the other\'s Saturn: a serious, industrious partner.' });
      var vm = has([1, 7], d(pA.Venus.sign, pB.Mars.sign)) || has([1, 7], d(pB.Venus.sign, pA.Mars.sign));
      if (vm) out.push({ tone: '·', text: 'Venus and Mars across the two charts are joined or opposite: strong attraction, which the texts say needs Jupiter\'s steadying influence for lasting harmony.' });
    }
    return { items: out, source: 'Raman, How to Judge a Horoscope II, ch. XI' };
  }

  /* ---------- Risk factors each chart carries (marriage match only, Candid and above) ---------- */
  function risks(X, level) {
    if (level === 'reserved' || !X.lagnaKnown) return [];
    var out = [], p = X.p, h = function (n) { return mod(p[n].sign - X.lagna, 12) + 1; };
    var benAsp = function (n) { return ['Jupiter', 'Venus'].some(function (b) { var x = mod(p[n].sign - p[b].sign, 12) + 1; return x === 1 || x === 7 || (b === 'Jupiter' && (x === 5 || x === 9)); }); };
    if (h('Mars') === 7 && !benAsp('Mars')) out.push('Mars in the 7th without a benefic\'s aspect: the texts name frequent disagreements as a risk.');
    if (h('Saturn') === 8 && has([4, 7, 8, 10, 1], mod(p.Saturn.sign - p.Mars.sign, 12) + 1)) out.push('Saturn in the 8th with Mars in a square: the texts name coolness between the partners as a risk.');
    if (h('Saturn') === 7) out.push('Saturn in the 7th: the texts name a steady but cool marriage as a risk.');
    var l1 = C.SIGN_LORD[X.lagna], l7 = C.SIGN_LORD[mod(X.lagna + 6, 12)];
    if (rel(l1, l7) === 'enemy' || rel(l7, l1) === 'enemy') out.push('The 1st and 7th lords (' + l1 + ' and ' + l7 + ') are natural enemies: the texts name less natural affection as a risk.');
    return out;
  }

  /* ---------- Business: KP partnership rules and the lords' friendship ---------- */
  function business(A, B, kpA, kpB) {
    function one(X, kp) {
      if (!kp) return { name: X.name, text: 'Needs a birth time that fixes the house cusps.' };
      var s7 = kp.sig[kp.cusps[6].sub], biz = [2, 7, 10].filter(function (h) { return has(kp.sig[kp.cusps[9].sub], h); });
      var cont = has(s7, 5) && has(s7, 11), brk6 = has(s7, 6), brk12 = has(s7, 12);
      var t = 'The 10th cusp sub-lord signifies the business houses ' + (biz.join(', ') || 'none') + ' of 2, 7, 10. The 7th cusp sub-lord ' + kp.cusps[6].sub + (cont ? ' signifies 5 and 11: the partnership holds even through strain' : brk6 ? ' signifies 6: the texts say the partner may end it' : brk12 ? ' signifies 12: the texts say one may leave oneself' : ' gives no clear sign on continuing');
      return { name: X.name, text: t + ' (KP Reader III, VI).' };
    }
    var a = one(A, kpA), b = one(B, kpB);
    var la = C.SIGN_LORD[A.moon.sign], lb = C.SIGN_LORD[B.moon.sign], r1 = rel(la, lb), r2 = rel(lb, la);
    var lords = la === lb ? 'the same lord: easy understanding' : r1 === 'friend' && r2 === 'friend' ? 'friends: good understanding' : r1 === 'enemy' || r2 === 'enemy' ? 'not friendly: agree on terms in writing' : 'neutral: workable';
    // HOW: the engine no longer adds these readings into points; each text's own reading is shown.
    return { each: [a, b], lords: la + ' and ' + lb + ', the Moon-sign lords, are ' + lords + '.' };
  }

  function person(chart, name, gender, lagnaKnown) {
    var p = {}; chart.planets.forEach(function (x) { p[x.name] = x; });
    return { chart: chart, name: name, gender: gender, p: p, moon: p.Moon, lagna: chart.ascendant.sign, lagnaKnown: lagnaKnown };
  }
  function marriage(A, B, M, level) {
    var ak = ashtakoota(A, B, M), po = poruthams(A, B, M), kA = kuja(A), kB = kuja(B);
    var dA = kA.present && !kA.cancelled, dB = kB.present && !kB.cancelled;
    var kujaMatch = dA === dB ? (dA ? 'Both have an uncancelled Kuja dosha: by KP\'s rule they pair with each other.' : 'Neither has an uncancelled Kuja dosha: they match on this point.') : 'Only one has an uncancelled Kuja dosha: KP advises pairing like with like (Raman: only one factor among many).';
    var NAMES = { nadi: 'Nadi', bhakoot: 'Bhakoot, the distance between the Moon signs' };
    var grave = ak.grave.map(function (g) { return NAMES[g] || g; }).concat(po.grave);
    // HOW (owner, 2026-12-12): no text gives a pass mark for the kutas (Muhurta Chintamani states none), so the page names
    // only the grave faults the texts themselves name; it no longer grades the match good, fair or weak.
    var head = grave.length ? (level === 'reserved' ? 'An important factor does not agree (' + grave.join(', ') + '); the texts advise care' : 'A grave fault the texts advise against: ' + grave.join(', ')) : 'No grave fault the texts name';
    return { kind: 'marriage', head: head, kuta: ak, poruthams: po, kuja: [kA, kB], kujaMatch: kujaMatch, kujaWeight: M.kuja_weight, harmony: harmony(A, B, level), risks: [risks(A, level), risks(B, level)] };
  }
  return { person: person, marriage: marriage, business: business, ashtakoota: ashtakoota, poruthams: poruthams, kuja: kuja, harmony: harmony };
});
