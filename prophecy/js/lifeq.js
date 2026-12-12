/* Ocean of Wisdom · Prophecy Engine · life questions: marriage, wealth, learning, children, growth and the
   turning point. Each answer gathers what the four traditions say; nothing is averaged away.

   Timing uses exactly the rules of the back-test (the v2 back-test protocol), so the
   page and the evidence report speak of the same thing:
     K.N. Rao  - the Vimshottari lords connect with the Lagna, the event's house or their lords, and Jupiter and
                 Saturn both influence one of them (double transit) - parameters 1 and 4 of his team's book;
     Jaimini   - the chara period or sub-period sign holds the karaka, is the house sign (or the upapada for
                 marriage), or receives the karaka's sign aspect;
     KP        - the sub-period lord signifies two of the event's houses and the period lord one;
     Nadi      - Jupiter in the sign of Venus (a man's chart) or Mars (a woman's) for marriage, of natal
                 Jupiter for children; Saturn on Jupiter, the Sun or Venus for career.
   K.N. Rao's parameters are used for marriage only, as his team state them. Home: the Matrikaraka (MK,
   Jaimini's karaka of mother and home) and KP's houses for owning a building (4, 11, 12: Reader III).
   A window is a run of months in which at least two traditions fire together. In our back-test none of these
   rules timed events better than chance; the page says so beside every window. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./calc.js'), require('../../assets/sky/astronomy.browser.min.js'), require('./jaimini.js'));
  else root.OOWLife = factory(root.OOWCalc, root.Astronomy, root.OOWJaimini);
})(typeof self !== 'undefined' ? self : this, function (C, A, Jm) {
  'use strict';
  var YEAR = 365.25 * 864e5, MONTH = YEAR / 12;
  var HOUSE = { marriage: 7, child: 5, career: 10, home: 4 }, KARAKA = { marriage: 'Venus', child: 'Jupiter', career: 'Saturn', home: 'Mars' };
  var JKAR = { marriage: 'DK', child: 'PK', career: 'AmK', home: 'MK' }, KPSET = { marriage: [2, 7, 11], child: [2, 5, 11], career: [2, 6, 10, 11], home: [4, 11, 12] };
  var RANGE = { marriage: [16, 50], child: [16, 50], career: [16, 70], home: [21, 75] };
  var ASPECTS = { Mars: [4, 7, 8], Jupiter: [5, 7, 9], Saturn: [3, 7, 10] };
  // switch node_aspects (config.js): BPHS 26 gives the nodes the 7th only; P.S. Sastri's note adds the 5th, 9th and 12th
  function cfgNodes() { var K = typeof module === 'object' && module.exports ? require('./config.js') : (typeof self !== 'undefined' ? self.OOWConfig : null); return K && K.get('node_aspects') === '5_7_9_12'; }
  function aspList(p) { return ASPECTS[p] || ((p === 'Rahu' || p === 'Ketu') && cfgNodes() ? [5, 7, 9, 12] : [7]); }
  function mod(a, n) { return ((a % n) + n) % n; }
  function has(l, x) { return l.indexOf(x) >= 0; }
  function aspected(planet, s) { return aspList(planet).map(function (h) { return mod(s + h - 1, 12); }); }
  function infl(planet, s) { return [s].concat(aspected(planet, s)); }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  // An event is a name from the tables above, or (for the visitor's own questions) a spec object:
  // { ev, house, karaka, jkar, kpset, range, nadi } where nadi is the natal planet Jupiter must reach.
  function S(ev) { return typeof ev === 'string' ? { ev: ev, house: HOUSE[ev], karaka: KARAKA[ev], jkar: JKAR[ev], kpset: KPSET[ev], range: RANGE[ev] } : ev; }

  function Ctx(chart, kp, J, gender) {
    var self = this;
    this.chart = chart; this.kp = kp; this.J = J; this.gender = gender;
    this.birth = chart.utcMs; this.lagna = chart.ascendant.sign; this.sign = {};
    chart.planets.forEach(function (p) { self.sign[p.name] = p.sign; });
    this.moon = this.sign.Moon; this.lagnaKnown = !chart.ascendant.chandra;
    // navamsa signs (BPHS 6.12; the continuous count is the same rule); used only when d9Stable is set by the caller
    var nav = function (lon) { return Math.floor(mod(lon, 360) / (30 / 9)) % 12; };
    this.nav = {}; chart.planets.forEach(function (p) { self.nav[p.name] = nav(p.lon); }); this.nav.Lagna = nav(chart.ascendant.lon);
    this.d9Stable = false;
    this.tr = {};
  }
  Ctx.prototype.hs = function (h, ref) { return mod((ref === undefined ? this.lagna : ref) + h - 1, 12); };
  Ctx.prototype.transit = function (ms) {               // Jupiter and Saturn signs, cached by month
    var k = Math.floor((ms - this.birth) / MONTH);
    if (!this.tr[k]) { var l = C.siderealPositions(A.MakeTime(new Date(this.birth + (k + 0.5) * MONTH))).lon; this.tr[k] = { Jupiter: Math.floor(l.Jupiter / 30), Saturn: Math.floor(l.Saturn / 30) }; }
    return this.tr[k];
  };
  Ctx.prototype.vimAt = function (ms) {
    var P = this.chart.dasha.periods;
    for (var i = 0; i < P.length; i++) if (ms >= P[i].start && ms < P[i].end) {
      for (var j = 0; j < P[i].antar.length; j++) if (ms >= P[i].antar[j].start && ms < P[i].antar[j].end) return [P[i].lord, P[i].antar[j].lord];
    }
    return [null, null];
  };

  /* ---------- The four systems, as in the back-test ---------- */
  // K.N. Rao's team, Astrology and Timing of Marriage, parameters 1 and 4 (marriage): the Vimshottari period or
  // sub-period lord is connected by position, aspect or conjunction with the Lagna, the Lagna lord, the 7th house or
  // the 7th lord (or a planet associated with them); and transiting Saturn and Jupiter both activate the Lagna, the
  // 7th house, the Lagna lord or the 7th lord. For children, career and home the event's house replaces the 7th (an
  // engine extension: the book is about marriage). The navamsa half of parameters 1 and 2 is used for marriage when
  // the birth time fixes the navamsa lagna (d9Stable).
  Ctx.prototype.kn = function (ms, ev) {
    if (!this.lagnaKnown) return null;
    // K.N. Rao's team state these parameters for marriage only; using them for other events was the engine's own
    // extension and was removed (owner, 2026-12-12: no reading without a source).
    if (S(ev).ev !== 'marriage') return null;
    var sp = S(ev), self = this, h = sp.house, va = this.vimAt(ms), hsign = this.hs(h), lord = C.SIGN_LORD[hsign], ll = C.SIGN_LORD[this.lagna];
    var pointSigns = uniq([this.lagna, hsign, this.sign[ll], this.sign[lord]]);
    var ds = uniq([ll, lord]);
    C.GRAHAS.forEach(function (p) { var s = self.sign[p]; if (has(pointSigns, s) || aspected(p, s).some(function (x) { return x === self.lagna || x === hsign; })) ds.push(p); });
    var d = has(ds, va[0]) || has(ds, va[1]), in9 = false;
    if (!d && sp.ev === 'marriage' && this.d9Stable) {
      // parameter 1 in the navamsa: the same connection with the D9 Lagna, its lord, the D9 7th and its lord
      var N = this.nav, l9 = N.Lagna, h9 = mod(l9 + 6, 12), ll9 = C.SIGN_LORD[l9], sl9 = C.SIGN_LORD[h9], pts9 = uniq([l9, h9, N[ll9], N[sl9]]), ds9 = uniq([ll9, sl9]);
      C.GRAHAS.forEach(function (p) { var s9 = N[p]; if (has(pts9, s9) || aspected(p, s9).some(function (x) { return x === l9 || x === h9; })) ds9.push(p); });
      in9 = has(ds9, va[0]) || has(ds9, va[1]); d = in9;
    }
    var t = this.transit(ms);
    var tt = infl('Jupiter', t.Jupiter).some(function (s) { return has(pointSigns, s); }) && infl('Saturn', t.Saturn).some(function (s) { return has(pointSigns, s); });
    return d && tt ? 'the ' + va[0] + '–' + va[1] + ' period connects with the Lagna, the ' + h + 'th house or their lords' + (in9 ? ' in the navamsa' : '') + ', and Jupiter and Saturn both touch them in transit' : false;
  };
  Ctx.prototype.jcd = function (ms, ev) {
    if (!this.J) return null;
    // K.N. Rao's parameters run on his own chara dasha: no exaltation year (owner's decision C, 2026-12-11).
    var p = Jm.periodAt({ chara: this.J.charaRao || this.J.chara }, ms); if (!p) return false;
    var sp = S(ev); if (!sp.jkar) return null;
    if (sp.ev === 'marriage') {
      // K.N. Rao's team, parameter 2: the chara ANTARDASHA sign connects - by the 1-7 axis or Jaimini (sign) aspect - with
      // the darakaraka, its navamsa sign, the dara pada (A7), the upapada or the 7th lord (rashi chart).
      if (!p.antar) return false;
      var J = this.J, dk = J.karakas.DK, dkLon = J.pos[dk], s7 = this.hs(7);
      var pts = [['the darakaraka (' + dk + ')', this.sign[dk]], ['the darakaraka\'s navamsa sign', Math.floor(dkLon / (30 / 9)) % 12],
        ['the dara pada (A7)', Jm.arudha(s7, J.pos)], ['the upapada', J.ul], ['the 7th lord (' + C.SIGN_LORD[s7] + ')', this.sign[C.SIGN_LORD[s7]]]];
      if (this.d9Stable) { var l97 = C.SIGN_LORD[mod(this.nav.Lagna + 6, 12)]; pts.push(['the navamsa\'s 7th lord (' + l97 + ')', this.sign[l97]]); }
      var as = p.antar.sign, hits = pts.filter(function (q) { var x = q[1]; return x === as || x === mod(as + 6, 12) || has(Jm.rashiDrishti(as), x); }).map(function (q) { return q[0]; });
      return hits.length ? 'the chara sub-period of ' + C.SIGNS[as] + ' is on the 1-7 axis with, or aspects, ' + hits.join(', ') : false;
    }
    var k = this.J.karakas[sp.jkar], ks = this.sign[k], good = [ks, this.hs(sp.house)];
    if (sp.ev === 'marriage') good.push(this.J.ul);
    var ok = function (s) { return has(good, s) || has(Jm.rashiDrishti(ks), s); };
    var hit = ok(p.maha.sign) ? p.maha.sign : p.antar && ok(p.antar.sign) ? p.antar.sign : null;
    return hit === null ? false : 'the chara period of ' + C.SIGNS[hit] + ' holds or receives the aspect of ' + k + ' (' + sp.jkar + ')' + (sp.ev === 'marriage' ? ' or is the upapada' : '') + ' or the ' + sp.house + 'th sign';
  };
  Ctx.prototype.kpr = function (ms, ev) {
    if (!this.kp) return null;
    var need = S(ev).kpset; if (!need) return null;   // no KP rule for this event: KP takes no part
    var va = this.vimAt(ms); if (!va[0]) return false;
    var a = this.kp.sig[va[0]].filter(function (h) { return has(need, h); }), b = this.kp.sig[va[1]].filter(function (h) { return has(need, h); });
    return b.length >= 2 && a.length >= 1 ? va[1] + ' signifies houses ' + b.join(', ') + ' and ' + va[0] + ' house ' + a.join(', ') + ' of ' + need.join(', ') : false;
  };
  Ctx.prototype.nj = function (ms, ev) {
    var t = this.transit(ms), sp0 = S(ev);
    if (typeof ev !== 'string') { if (!sp0.nadi) return null; return t.Jupiter === this.sign[sp0.nadi] ? 'Jupiter passes through natal ' + sp0.nadi + '\'s sign, ' + C.SIGNS[this.sign[sp0.nadi]] : false; }
    if (ev === 'marriage') {
      if (this.gender !== 'male' && this.gender !== 'female') return null;
      var k = this.gender === 'male' ? 'Venus' : 'Mars';
      return t.Jupiter === this.sign[k] ? 'Jupiter passes through natal ' + k + '\'s sign, ' + C.SIGNS[this.sign[k]] : false;
    }
    if (ev === 'child') return t.Jupiter === this.sign.Jupiter ? 'Jupiter returns to its natal sign, ' + C.SIGNS[this.sign.Jupiter] : false;
    // home: Jupiter over Mars was the engine's extension of the Nadi rule, with no text behind it; removed (owner, 2026-12-12)
    if (ev === 'home') return null;
    var hit = ['Jupiter', 'Sun', 'Venus'].filter(function (p) { return this.sign[p] === t.Saturn; }, this);
    return hit.length ? 'Saturn passes over natal ' + hit.join(' and ') : false;
  };

  /* ---------- Windows ---------- */
  function windows(ctx, ev, fromMs) {
    var sp = S(ev), r = sp.range || [16, 80], start = Math.max(ctx.birth + r[0] * YEAR, fromMs), end = Math.min(ctx.birth + r[1] * YEAR, fromMs + (sp.horizonYears || 200) * YEAR), months = [];
    for (var ms = start; ms < end; ms += MONTH) {
      var f = { 'K.N. Rao (Parashara)': ctx.kn(ms, ev), Jaimini: ctx.jcd(ms, ev), KP: ctx.kpr(ms, ev), Nadi: ctx.nj(ms, ev) };
      var on = Object.keys(f).filter(function (k) { return f[k]; });
      months.push({ ms: ms, on: on, why: on.map(function (k) { return k + ': ' + f[k]; }) });
    }
    var avail = { 'K.N. Rao (Parashara)': ctx.lagnaKnown && sp.ev === 'marriage', Jaimini: !!ctx.J && !!sp.jkar, KP: !!ctx.kp && !!sp.kpset, Nadi: typeof ev === 'string' ? (ev === 'marriage' ? ctx.gender === 'male' || ctx.gender === 'female' : ev !== 'home') : !!sp.nadi };
    var used = Object.keys(avail).filter(function (k) { return avail[k]; });
    var need = Math.min(2, used.length), out = [], cur = null;
    months.forEach(function (m) {
      if (m.on.length >= need && need > 0) {
        if (cur && m.ms - cur.end <= 2.5 * MONTH) { cur.end = m.ms + MONTH; cur.max = Math.max(cur.max, m.on.length); cur.systems = uniq(cur.systems.concat(m.on)); cur.why = uniq(cur.why.concat(m.why)); cur.n++; }
        else { cur = { start: m.ms, end: m.ms + MONTH, max: m.on.length, systems: m.on.slice(), why: m.why.slice(), n: 1 }; out.push(cur); }
      }
    });
    out.forEach(function (w) { w.ageFrom = (w.start - ctx.birth) / YEAR; w.ageTo = (w.end - ctx.birth) / YEAR; });
    var best = out.slice().sort(function (a, b) { return b.max - a.max || b.n - a.n || a.start - b.start; }).slice(0, 3).sort(function (a, b) { return a.start - b.start; });
    return { all: out, best: best, used: used, need: need, range: r };
  }

  /* ---------- Marriage ---------- */
  function marriage(ctx, R, rd, level, status, now) {
    var out = { votes: [], kind: [], partner: [], timing: null, early: [], late: [] }, self = ctx;
    // Promise, one voice per tradition
    if (rd.lagnaKnown) {
      var a7 = rd.areas[6], pv = a7.tone === '+' ? 1 : a7.tone === '−' ? -1 : 0;
      out.votes.push({ trad: 'Parashara', v: pv, text: '7th house: ' + (a7.items.map(function (x) { return x.text; }).join(' ') || 'no specific verse') });
    }
    if (ctx.kp) {
      var c7 = ctx.kp.cusps[6], s = ctx.kp.sig[c7.sub], fav = [2, 7, 11].filter(function (h) { return has(s, h); }), den = [4, 6, 10].filter(function (h) { return has(s, h); });
      out.votes.push({ trad: 'KP', v: fav.length && !den.length ? 1 : den.length && !fav.length ? -1 : 0,
        text: 'the 7th cusp sub-lord ' + c7.sub + ' signifies ' + (fav.length ? 'the marriage houses ' + fav.join(', ') : 'none of the marriage houses') + (den.length ? ' and the denying houses ' + den.join(', ') : '') + ' (Reader IV)' });
    }
    if (ctx.J) {
      var jm = Jm.marriage(ctx.J, 'explicit'), plus = jm.items.filter(function (x) { return x.tone === '+'; }).length, minus = jm.items.filter(function (x) { return x.tone === '−'; }).length;
      var jt = Jm.marriage(ctx.J, level).items.filter(function (x) { return x.tone !== '·'; }).map(function (x) { return x.text; }).join(' ');
      out.votes.push({ trad: 'Jaimini', v: plus > minus ? 1 : minus > plus ? -1 : 0, text: 'the upapada in ' + C.SIGNS[ctx.J.ul] + ': ' + (jt || (minus ? 'the texts see obstacles here' : 'no rule applies')) });
    }
    if (ctx.nd) {
      var pt = ctx.ndApi.partner(ctx.nd);
      if (pt) out.votes.push({ trad: 'Nadi', v: pt.reading.tone === 'good' ? 1 : pt.reading.tone === 'bad' ? -1 : 0, text: pt.karaka + ' (the partner\'s karaka) has ' + (pt.reading.tone === 'good' ? 'friendly' : pt.reading.tone === 'bad' ? 'unfriendly' : 'mixed') + ' company' });
    }
    var p = out.votes.filter(function (x) { return x.v > 0; }).length, m = out.votes.filter(function (x) { return x.v < 0; }).length, n = out.votes.length;
    out.verdict = !n ? 'unknown' : p > m && m === 0 ? 'promised' : p > m ? 'promised-delay' : m > p ? 'obstacles' : 'mixed';
    out.label = { promised: 'Not denied: marriage is promised', 'promised-delay': 'Not denied, with delays or obstacles to work through', mixed: 'Mixed: the traditions do not agree',
      obstacles: level === 'reserved' ? 'The texts see obstacles; patience helps' : 'The texts see strong obstacles (read by some as denial or long delay)', unknown: 'Not enough to judge' }[out.verdict];
    out.count = p + ' of ' + n + ' traditions see it promised' + (m ? ', ' + m + ' see obstacles' : '');

    // How you may meet (KP Reader IV, partner locality): the sub-lord of the 7th cusp's sub-lord, and the houses it owns
    if (ctx.kp) {
      var l2 = ctx.kp.planets[ctx.kp.cusps[6].sub].sub, owned = ctx.kp.owns[l2] || [];
      var k = owned.some(function (h) { return h === 5 || h === 9; }) ? 'a love marriage, with someone you meet yourself, possibly from far away or abroad'
        : owned.indexOf(11) >= 0 ? 'through friends' : owned.indexOf(3) >= 0 ? 'through a neighbour or relatives, a short journey away'
        : owned.some(function (h) { return h === 4 || h === 10; }) ? 'someone from your own town or locality, as families arrange' : null;
      if (k) out.kind.push({ text: 'KP: ' + k + ' (' + l2 + ', the deciding sub-lord, rules house ' + owned.join(' and ') + ').', src: 'KP Reader IV (partner locality)' });
    }
    if (ctx.J && Jm.marriage(ctx.J, level).far) out.kind.push({ text: 'Jaimini: the Moon in the 7th from the karakamsa points to someone from another country or far away.', src: 'B.V. Raman, Studies in Jaimini Astrology' });
    if (ctx.nd) {
      var kk = ctx.gender === 'male' ? 'Venus' : ctx.gender === 'female' ? 'Mars' : null;
      if (kk && [0, 6].some(function (o) { return ctx.sign.Rahu === mod(ctx.sign[kk] + o, 12); }))
        out.kind.push({ text: 'Nadi: Rahu with or opposite ' + kk + ' (the partner\'s karaka): someone from a different or unconventional background.', src: 'Bhrigu Nandi Nadi (Rahu: foreign or unconventional things)' });
    }

    // The partner (KP Reader IV table; Nadi; Jaimini)
    if (ctx.kp) {
      var c7b = ctx.kp.cusps[6], sp = c7b.sub, P = ctx.kp.planets[sp], use = sp;
      if (sp === 'Rahu' || sp === 'Ketu') { var joined = C.GRAHAS.filter(function (x) { return x !== sp && ctx.kp.planets[x].sign === P.sign; })[0]; use = joined || P.star; }
      var tbl = (R.kp.partner || {})[use], d = tbl ? tbl[C.SIGNS[ctx.kp.planets[use].sign]] : null;
      if (d) out.partner.push({ text: 'KP: ' + d + ' (' + use + ' in ' + C.SIGNS[ctx.kp.planets[use].sign] + ').', src: 'KP Reader IV (partner description)' });
      var age = { Saturn: 'a much older partner', Jupiter: 'a suitable age gap', Venus: 'a suitable age gap', Sun: 'a suitable age gap', Mars: 'little age difference', Mercury: 'little age difference', Moon: 'little age difference' }[c7b.sub] || { Saturn: 'a much older partner' }[c7b.star];
      if (age) out.partner.push({ text: 'KP: ' + age + ' (the 7th cusp sub-lord is ' + c7b.sub + ').', src: 'KP Reader IV (age difference)' });
    }
    if (ctx.nd) { var pn = ctx.ndApi.partner(ctx.nd); if (pn && pn.text) out.partner.push({ text: 'Nadi: ' + pn.text + '.', src: pn.source }); }
    if (ctx.J) Jm.marriage(ctx.J, level).items.filter(function (x) { return x.tone === '·'; }).forEach(function (x) { out.partner.push({ text: 'Jaimini: ' + x.text, src: 'BPHS 33.47–48; Raman' }); });

    // Early or late (KP Reader IV)
    if (rd.lagnaKnown) {
      var sat = [ctx.lagna, ctx.moon].some(function (ref) { return has([1, 3, 5, 7, 10], mod(ctx.sign.Saturn - ref, 12) + 1); });
      if (sat) out.late.push('Saturn in the 1st, 3rd, 5th, 7th or 10th from the Lagna or the Moon (Reader IV: a later marriage).');
      if (['Jupiter', 'Venus'].some(function (x) { return has([2, 7, 11], mod(ctx.sign[x] - ctx.lagna, 12) + 1); })) out.early.push('Jupiter or Venus in the 2nd, 7th or 11th (Reader IV: an earlier marriage).');
      if ([3, 7, 8, 11, 1].indexOf(ctx.sign.Venus) >= 0 && [3, 7, 8, 11, 1].indexOf(ctx.moon) >= 0) out.early.push('The Moon and Venus in fruitful signs (Reader IV: an earlier marriage).');
    }
    if (status !== 'married') out.timing = windows(ctx, 'marriage', now);
    return out;
  }

  /* ---------- Wealth and learning grades (engine design: each tradition scores -1 to +2) ---------- */
  function wealth(ctx, rd, level) {
    var votes = [];
    if (rd.lagnaKnown) {
      var y = rd.yogas.filter(function (x) { return /^(dhana_|raja|many_dignified|yavana_raja|gajakesari$)/.test(x.id); }).map(function (x) { return x.name; });
      var a2 = rd.areas[1], a11 = rd.areas[10], t = (a2.tone === '+' ? 1 : a2.tone === '−' ? -1 : 0) + (a11.tone === '+' ? 1 : a11.tone === '−' ? -1 : 0) + Math.min(2, y.length);
      votes.push({ trad: 'Parashara', v: Math.max(-1, Math.min(2, t)), text: (y.length ? 'wealth yogas: ' + y.join(', ') + '; ' : 'no wealth yoga; ') + 'the 2nd house reads ' + (a2.tone || 'quiet') + ', the 11th ' + (a11.tone || 'quiet') });
    }
    if (ctx.kp) {
      var s2 = ctx.kp.sig[ctx.kp.cusps[1].sub], g = [2, 6, 10, 11].filter(function (h) { return has(s2, h); }), b = [8, 12].filter(function (h) { return has(s2, h); });
      votes.push({ trad: 'KP', v: g.length >= 3 && !b.length ? 2 : g.length >= 2 ? 1 : g.length && b.length ? 0 : -1, text: 'the 2nd cusp sub-lord ' + ctx.kp.cusps[1].sub + ' signifies the wealth houses ' + (g.join(', ') || 'none') + (b.length ? ' and the expense houses ' + b.join(', ') : '') + ' (Reader III)' });
    }
    if (ctx.J) { var w = Jm.wealth(ctx.J, 'explicit'); votes.push({ trad: 'Jaimini', v: { plenty: 2, mixed: 0, ordinary: -1, none: 0 }[w.grade], text: w.text }); }
    var total = votes.reduce(function (a, x) { return a + x.v; }, 0), n = votes.length;
    var g4 = !n ? null : total >= Math.max(3, n + 1) ? 0 : total >= 2 ? 1 : total >= 0 ? 2 : 3;
    var GR = [['Great wealth (maha-dhana)', 'in today\'s terms, very well-off'], ['Comfortable wealth', 'ample means and savings'], ['Moderate wealth', 'enough for a good life, with care'],
      [level === 'reserved' ? 'Wealth built through steady effort' : 'Wealth comes with struggle', 'money that is earned slowly and held with discipline']];
    return { votes: votes, grade: g4, label: g4 === null ? 'Not enough to judge' : GR[g4][0], gloss: g4 === null ? '' : GR[g4][1], total: total };
  }
  function learning(ctx, rd) {
    var votes = [];
    if (rd.lagnaKnown) {
      var a4 = rd.areas[3], a5 = rd.areas[4], t = (a4.tone === '+' ? 1 : a4.tone === '−' ? -1 : 0) + (a5.tone === '+' ? 1 : a5.tone === '−' ? -1 : 0);
      var strong = ['Mercury', 'Jupiter'].filter(function (x) { var d = (ctx.chart.planets.filter(function (p) { return p.name === x; })[0] || {}).dignity; return /exalted|own|moola/.test(d || ''); });
      votes.push({ trad: 'Parashara', v: Math.max(-1, Math.min(2, t + strong.length)), text: 'the 4th house reads ' + (a4.tone || 'quiet') + ' and the 5th ' + (a5.tone || 'quiet') + (strong.length ? '; ' + strong.join(' and ') + ' in own or exaltation sign' : '') });
    }
    if (ctx.kp) { var s4 = ctx.kp.sig[ctx.kp.cusps[3].sub], g = [4, 9, 11].filter(function (h) { return has(s4, h); });
      votes.push({ trad: 'KP', v: [-1, 0, 1, 2][g.length], text: 'the 4th cusp sub-lord ' + ctx.kp.cusps[3].sub + ' signifies the learning houses ' + (g.join(', ') || 'none') + ' (Reader III: 4 and 9, with 11 for examinations)' }); }
    if (ctx.J) { var l = Jm.learning(ctx.J); votes.push({ trad: 'Jaimini', v: { high: 2, good: 1, ordinary: 0, none: 0 }[l.grade], text: l.items.length ? l.items.join('; ') : 'no planet in the karakamsa or its 5th' }); }
    if (ctx.nd) { var nl = ctx.ndApi.learning(ctx.nd); votes.push({ trad: 'Nadi', v: { good: 1, mixed: 0, bad: -1 }[nl.reading.tone], text: 'Mercury, the karaka of learning, has ' + { good: 'friendly', mixed: 'mixed', bad: 'unfriendly' }[nl.reading.tone] + ' company' }); }
    var total = votes.reduce(function (a, x) { return a + x.v; }, 0), n = votes.length;
    var CUT = [n + 1, 2, 0];                                   // lowest total for grades 0, 1 and 2
    var g4 = !n ? null : total >= CUT[0] ? 0 : total >= CUT[1] ? 1 : total >= CUT[2] ? 2 : 3;
    // The grade says how strongly the chart supports learning, in the texts' own terms (the learned, the very learned,
    // the scholar): never a degree level, and never a ranking against other people.
    var GR = [['Outstanding signs for learning', 'the texts see unusual ability and scholarship', 'Outstanding'],
      ['Strong signs for learning', 'study comes well and is rewarded', 'Strong'],
      ['Steady signs for learning', 'good results through effort, with some friction to work through', 'Steady'],
      ['Learning through effort and experience', 'the texts see obstacles in study, so persistence and practice count most', 'Through effort']];
    var toNext = null;
    if (g4 !== null && g4 > 0) { var need = Math.max(1, CUT[g4 - 1] - total); toNext = { need: need, grade: GR[g4 - 1][2], text: need + ' point' + (need > 1 ? 's' : '') + ' short of ' + GR[g4 - 1][2] }; }
    var score = g4 === null ? '' : 'Score ' + (total > 0 ? '+' : '') + total + ' from ' + n + ' tradition' + (n > 1 ? 's' : '') + ': ' + (toNext ? toNext.text : 'the top grade');
    return { votes: votes, grade: g4, label: g4 === null ? 'Not enough to judge' : GR[g4][0], gloss: g4 === null ? '' : GR[g4][1], total: total, toNext: toNext, score: score };
  }

  /* ---------- Turning point: the coming year with the most change (engine design, explained on the page) ---------- */
  function turningPoint(ctx, ndEvents, now) {
    var years = {}, birth = ctx.birth;
    function add(ms, pts, why) { var y = new Date(ms).getUTCFullYear(); if (ms < now || ms > now + 30 * YEAR) return; (years[y] = years[y] || { year: y, score: 0, why: [] }); years[y].score += pts; years[y].why.push(why); }
    ctx.chart.dasha.periods.forEach(function (p) { add(p.start, 3, 'a new Vimshottari mahadasha, of ' + p.lord + ', begins'); });
    if (ctx.J) ctx.J.chara.forEach(function (d) { add(d.start, 1, 'a new Jaimini chara period, of ' + C.SIGNS[d.sign] + ', begins'); });
    (ndEvents || []).forEach(function (e) {
      if (e.by === 'Saturn' && e.planet === 'Saturn') add(e.start, 2, 'Saturn returns to its natal sign');
      else if (e.by === 'Jupiter' && e.planet === 'Jupiter') add(e.start, 1, 'Jupiter returns to its natal sign');
    });
    var list = Object.keys(years).map(function (k) { return years[k]; }).sort(function (a, b) { return b.score - a.score || a.year - b.year; });
    if (!list.length) return null;
    var t = list[0]; t.age = t.year - new Date(birth).getUTCFullYear();
    return t;
  }

  function all(o) {
    var ctx = new Ctx(o.chart, o.kp, o.jm, o.gender); ctx.nd = o.nd; ctx.ndApi = o.ndApi; ctx.d9Stable = o.d9Stable === true;
    var now = o.now || Date.now(), age = (now - ctx.birth) / YEAR;
    return {
      age: age,
      marriage: age >= 16 || o.status === 'married' ? marriage(ctx, o.R, o.rd, o.level, o.status, now) : null,
      wealth: wealth(ctx, o.rd, o.level),
      learning: learning(ctx, o.rd),
      // A visitor who says they have children is not shown years for children (owner, 2026-12-12); no rule changes.
      children: age >= 16 && age < 50 && !(o.past && o.past.kids === 'yes') ? windows(ctx, 'child', now) : null,
      haveChildren: !!(o.past && o.past.kids === 'yes'),
      growth: windows(ctx, 'career', now),
      turning: turningPoint(ctx, o.ndEvents, now)
    };
  }
  return { all: all, windows: windows, Ctx: Ctx, RANGE: RANGE };
});
