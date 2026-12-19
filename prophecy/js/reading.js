/* oceanofwisdom.site · Astrology Engine · the reading (Parashari layer).
   Reads the compiled rule library (/prophecy/data/reading.json, built by scripts/build_reading_rules.py)
   and the calculated chart, and returns what the classical texts say, with the rule behind every line.

   Safety, at every level: no prediction of death, life span or a family member's death (the library holds
   none; scripts/build_reading_rules.py and the tests check it); illness only as tendencies, by level;
   remedies only when the visitor asked for them.

   Conditions are checked three-valued: true, false, or unknown (null) when a rule needs the Lagna and the
   birth time is not known well enough to fix it. Unknown never counts as a match. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./calc.js'));
  else root.OOWReading = factory(root.OOWCalc);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  var KENDRA = [1, 4, 7, 10], TRINE = [1, 5, 9], DUSTHANA = [6, 8, 12];
  var HOUSE_NAMES = ['', 'Self, body and vitality', 'Wealth, speech and family', 'Courage, effort and siblings', 'Home, mother and comforts',
    'Children, intelligence and merit', 'Rivals, debts and health', 'Partner and partnerships', 'Obstacles and hidden matters',
    'Fortune, father and dharma', 'Career, status and deeds', 'Gains, friends and hopes', 'Expenses, distant lands and release'];
  var LINK = { nature: '/jyotish/houses.html', moon: '/jyotish/index.html', planets: '/jyotish/planets.html', yogas: '/jyotish/yogas.html',
    dasha: '/jyotish/dashas.html', transit: '/jyotish/transits.html', health: '/jyotish/health.html', remedies: '/jyotish/remedies.html', houses: '/jyotish/houses.html' };
  var DOCTOR = 'This is what a classical text says, not a medical diagnosis. If you have any health concern, see a doctor.';

  function mod(a, n) { return ((a % n) + n) % n; }
  function cfg(k) { var K = typeof module === 'object' && module.exports ? require('./config.js') : (typeof self !== 'undefined' ? self.OOWConfig : null); return K ? K.get(k) : undefined; }
  function has(list, x) { return list.indexOf(x) >= 0; }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }

  /* ---------- The chart, as the rules see it ---------- */
  function Ctx(chart, opts) {
    var self = this;
    this.chart = chart; this.opts = opts || {};
    this.lagnaKnown = !chart.ascendant.chandra && opts.lagnaStable !== false;
    this.lag = chart.ascendant.sign;
    this.P = {}; chart.planets.forEach(function (p) { self.P[p.name] = p; });
    this.waxing = chart.panchanga.paksha === 'Shukla';
  }
  Ctx.prototype.sign = function (n) { return this.P[n].sign; };
  Ctx.prototype.houseOf = function (n) { return mod(this.P[n].sign - this.lag, 12) + 1; };
  Ctx.prototype.lordOf = function (h) { return C.SIGN_LORD[mod(this.lag + h - 1, 12)]; };
  Ctx.prototype.owns = function (n) {               // houses a planet rules, counted from the Lagna
    var out = []; for (var h = 1; h <= 12; h++) if (this.lordOf(h) === n) out.push(h); return out;
  };
  Ctx.prototype.isYK = function (n) {
    var o = this.owns(n); return o.some(function (h) { return has([4, 7, 10], h); }) && o.some(function (h) { return has([5, 9], h); });
  };
  Ctx.prototype.benefic = function (n) {             // BPHS 34.8-10: natural nature; the Moon by phase; Mercury by company
    if (n === 'Jupiter' || n === 'Venus') return true;
    if (n === 'Moon') return this.waxing;
    if (n === 'Mercury') { var s = this.sign('Mercury'), self = this; return !['Sun', 'Mars', 'Saturn', 'Rahu', 'Ketu'].some(function (m) { return self.sign(m) === s; }) && !(this.sign('Moon') === s && !this.waxing); }
    return false;
  };
  // Does a aspect b: the full aspects of BPHS 26.2-5 - every planet the 7th; Saturn also the 3rd and 10th, Jupiter the
  // 5th and 9th, Mars the 4th and 8th. BPHS gives the nodes no other aspect, so they aspect the 7th only (as in lifeq.js).
  Ctx.prototype.aspects = function (a, b) {
    var h = mod(this.sign(b) - this.sign(a), 12) + 1;
    if (h === 7) return true;
    var sp = { Mars: [4, 8], Jupiter: [5, 9], Saturn: [3, 10] }[a] || ((a === 'Rahu' || a === 'Ketu') && cfg('node_aspects') === '5_7_9_12' ? [5, 9, 12] : null);
    return !!sp && has(sp, h);
  };
  Ctx.prototype.dig = function (n) {
    var d = this.P[n].dignity;
    return { exalted: 'exalted', moolatrikona: 'mt', 'own sign': 'own', "friend's sign": 'friend', "enemy's sign": 'enemy', "neutral's sign": 'neutral', debilitated: 'debilitated' }[d] || 'none';
  };
  Ctx.prototype.navSign = function (n) { return Math.floor(this.P[n].lon / (30 / 9)) % 12; };
  // 'Strong' and 'weak' as the verses use them, in the terms Phaladeepika XXVI.30-32 gives (the same the transit judge
  // uses below): strong when exalted, in its own sign or moolatrikona; weak when debilitated, in an enemy's sign or
  // combust. Anything else is neither. The engine's own extensions (a friend's sign in an angle or trine counted as
  // strong, a planet in the 6th, 8th or 12th counted as weak) had no text behind them and are removed (owner,
  // 2026-12-12: HOW).
  Ctx.prototype.strong = function (n) {
    var d = this.dig(n), p = this.P[n];
    if (p.combust || d === 'debilitated' || d === 'enemy') return false;
    return has(['exalted', 'mt', 'own'], d);
  };
  Ctx.prototype.weak = function (n) {
    var d = this.dig(n);
    return !!(this.P[n].combust || d === 'debilitated' || d === 'enemy');
  };

  /* ---------- Targets ("malefics", "the 9th lord", "Saturn or Rahu") ---------- */
  Ctx.prototype.targetSet = function (T, P, M) {
    var self = this, names = C.GRAHAS.filter(function (n) { return n !== P; });
    if (T.anyOf) {
      var parts = T.anyOf.map(function (t) { return self.targetSet(t, P, M); });
      if (parts.some(function (x) { return x === null; })) return null;
      return { list: uniq([].concat.apply([], parts.map(function (x) { return x.list; }))), all: false };
    }
    if (T.planets) return { list: T.planets.filter(function (n) { return n !== P; }), all: !!T.all };
    if (T.lords) { if (!this.lagnaKnown) return null; return { list: uniq(T.lords.map(function (h) { return self.lordOf(h); })).filter(function (n) { return n !== P; }), all: !!T.all }; }
    var k = T.kind, f;
    if (k === 'malefic') f = function (n) { return !self.benefic(n); };
    else if (k === 'benefic') f = function (n) { return self.benefic(n); };
    else if (k === 'dasha') f = function (n) { return n === M; };
    else if (k === 'friendly') f = function (n) { return (C.FRIENDS[P] || []).indexOf(n) >= 0; };
    else if (k === 'combust') f = function (n) { return self.P[n].combust; };
    else if (k === 'debilitated') f = function (n) { return self.dig(n) === 'debilitated'; };
    else {
      if (!this.lagnaKnown) return null;
      if (k === 'yk') f = function (n) { return self.isYK(n); };
      else if (k === 'ykExalted') f = function (n) { return self.isYK(n) && self.dig(n) === 'exalted'; };
      else if (k === 'maraka') f = function (n) { return has(self.owns(n), 2) || has(self.owns(n), 7); };
      else if (k === 'kendraLord') f = function (n) { return self.owns(n).some(function (h) { return has(KENDRA, h); }); };
      else return null;
    }
    return { list: names.filter(f), all: false };
  };

  /* ---------- Conditions ---------- */
  function or3(vals) { if (vals.some(function (v) { return v === true; })) return true; return vals.some(function (v) { return v === null; }) ? null : false; }
  function and3(vals) { if (vals.some(function (v) { return v === false; })) return false; return vals.some(function (v) { return v === null; }) ? null : true; }

  Ctx.prototype.test = function (c, P, M) {
    var self = this;
    if (c.or) return or3(c.or.map(function (x) { return self.test(x, P, M); }));
    if (c.and) return and3(c.and.map(function (x) { return self.test(x, P, M); }));
    if (c.not) { var v = this.test(c.not, P, M); return v === null ? null : !v; }
    if (c.dig) return has(c.dig, this.dig(P));
    if (c.h) {
      return or3(c.from.map(function (ref) {
        var base;
        if (ref === 'lagna') { if (!self.lagnaKnown) return null; base = self.lag; }
        else base = self.sign(ref === 'dasha' ? M : ref);
        return has(c.h, mod(self.sign(P) - base, 12) + 1);
      }));
    }
    if (c.with || c.asp || c.exch) {
      var T = this.targetSet(c.with || c.asp || c.exch, P, M);
      if (T === null) return null;
      if (!T.list.length) return false;
      var hit = function (n) {
        if (c.with) return self.sign(n) === self.sign(P);
        if (c.asp) return self.aspects(n, P);
        return C.SIGN_LORD[self.sign(P)] === n && C.SIGN_LORD[self.sign(n)] === P;   // exchange of signs
      };
      return T.all ? T.list.every(hit) : T.list.some(hit);
    }
    if (c.nav) {
      if (P === 'Rahu' || P === 'Ketu') return null;
      var ns = this.navSign(P), lord = C.SIGN_LORD[ns];
      return c.nav.some(function (k) {
        if (k === 'own') return lord === P;
        if (k === 'exalted') return C.EXALT[P][0] === ns;
        if (k === 'debilitated') return mod(C.EXALT[P][0] + 6, 12) === ns;
        if (k === 'benefic') return has(['Jupiter', 'Venus', 'Mercury', 'Moon'], lord);
        if (k === 'malefic') return has(['Sun', 'Mars', 'Saturn'], lord);
        if (k === 'friend') return (C.FRIENDS[P] || []).indexOf(lord) >= 0;
        return false;
      });
    }
    if (c.sign) return has(c.sign, this.sign(P));
    if (c.benSign) return has(['Jupiter', 'Venus', 'Mercury', 'Moon'], C.SIGN_LORD[this.sign(P)]);
    if (c.malSign) return has(['Sun', 'Mars', 'Saturn'], C.SIGN_LORD[this.sign(P)]);
    if (c.comb) return !!this.P[P].combust;
    if (c.waxing) return this.waxing;
    if (c.waning) return !this.waxing;
    if (c.strong) return this.strong(P);
    if (c.weak) return this.weak(P);
    if (!this.lagnaKnown && (c.digbala || c.lordOf || c.yk || c.benInFrom)) return null;
    if (c.digbala) return this.houseOf(P) === { Sun: 10, Mars: 10, Moon: 4, Venus: 4, Mercury: 1, Jupiter: 1, Saturn: 7 }[P];
    if (c.lordOf) return this.owns(P).some(function (h) { return has(c.lordOf, h); });
    if (c.yk) return this.isYK(P);
    if (c.benInFrom) return C.GRAHAS.some(function (n) { return n !== P && self.benefic(n) && has(c.benInFrom, mod(self.sign(n) - self.sign(M), 12) + 1); });
    return null;
  };

  /* ---------- Periods ---------- */
  // BPHS 47.5-6 when no specific verse decides: 'favourable if, at the commencement of the Dasha, the Dasha lord be in
  // the Ascendant, in his sign of exaltation, in his own sign or in a friend's sign; unfavourable if in the 6th, the 8th
  // or the 12th house, in his sign of debilitation or in an inimical sign' - the lord's place when the period begins.
  Ctx.prototype.atStart = function (P, ms) {
    var lon = C.positionsAt(ms)[P], s = Math.floor(lon / 30);
    return { lon: lon, sign: s, dignity: C.dignity(P, lon), house: this.lagnaKnown ? mod(s - this.lag, 12) + 1 : null };
  };
  Ctx.prototype.general = function (P, startMs) {
    var st = startMs != null ? this.atStart(P, startMs) : null;
    var d = st ? ({ exalted: 'exalted', moolatrikona: 'mt', 'own sign': 'own', "friend's sign": 'friend', "enemy's sign": 'enemy', "neutral's sign": 'neutral', debilitated: 'debilitated' }[st.dignity] || 'none') : this.dig(P);
    var h = st ? st.house : this.lagnaKnown ? this.houseOf(P) : null;
    var good = has(['exalted', 'mt', 'own', 'friend'], d) || h === 1, bad = d === 'debilitated' || d === 'enemy' || (h !== null && has(DUSTHANA, h));
    return { good: good, bad: bad };
  };
  Ctx.prototype.judge = function (rule, P, M, startMs) {
    var self = this, why = [], good = false, bad = false, notes = [], unknown = 0;
    rule.goodWhen.forEach(function (c) { var v = self.test(c.if, P, M); if (v === true) { good = true; why.push({ dir: '+', text: c.text }); if (c.note) notes.push(c.note); } else if (v === null) unknown++; });
    rule.badWhen.forEach(function (c) { var v = self.test(c.if, P, M); if (v === true) { bad = true; why.push({ dir: '−', text: c.text }); if (c.note) notes.push(c.note); } else if (v === null) unknown++; });
    var general = false;
    if (!good && !bad) {
      var g = this.general(P, startMs), where = startMs != null ? describeAt(self, P, this.atStart(P, startMs)) : describe(self, P); general = true;
      if (g.good) { good = true; why.push({ dir: '+', text: 'no specific verse applies; by the general rule, when the period begins the lord is ' + where, src: 'BPHS 47.5–6' }); }
      if (g.bad) { bad = true; why.push({ dir: '−', text: 'no specific verse applies; by the general rule, when the period begins the lord is ' + where, src: 'BPHS 47.5–6' }); }
    }
    // Uttara Kalamrita VI (Kalidasa; P.S. Sastri tr., p. 154): Rahu and Ketu 'acquire the strength of the lord of the house in
    // which they are posited', and the results of that house are read 'in the light of the strength of the lord of that
    // house'. So a node's period also leans with the strength of its sign lord (owner's decision, 2026-12-11).
    if (P === 'Rahu' || P === 'Ketu') {
      var dl = C.SIGN_LORD[this.sign(P)], ds = this.strong(dl), dw = this.weak(dl), at = describe(self, dl);
      if (ds === true) { good = true; why.push({ dir: '+', text: 'in a sign of ' + dl + ', which is strong (' + at + '), and takes on its sign lord\'s strength', src: 'Uttara Kalamrita VI, p. 154' }); }
      else if (dw === true) { bad = true; why.push({ dir: '−', text: 'in a sign of ' + dl + ', which is weak (' + at + '), and takes on its sign lord\'s weakness', src: 'Uttara Kalamrita VI, p. 154' }); }
      else if (ds === null || dw === null) unknown++;
    }
    return { verdict: good && bad ? 'mixed' : good ? 'good' : bad ? 'bad' : 'neutral', why: why, notes: notes, general: general, unknown: unknown };
  };
  function describe(ctx, P) {
    var d = ctx.P[P].dignity, parts = [];
    if (d) parts.push('in ' + (d === 'exalted' || d === 'debilitated' ? d : d === 'moolatrikona' ? 'its moolatrikona' : 'a' + (d[0] === 'e' ? 'n ' : ' ') + d));
    if (ctx.lagnaKnown) parts.push('in the ' + ord(ctx.houseOf(P)) + ' house');
    if (ctx.P[P].combust) parts.push('combust');
    return parts.join(', ') || 'without special dignity';
  }
  function describeAt(ctx, P, st) {
    var d = st.dignity, parts = ['in ' + C.SIGNS[st.sign]];
    if (d && d !== "neutral's sign") parts.push(d === 'exalted' || d === 'debilitated' ? d : d === 'moolatrikona' ? 'its moolatrikona' : 'a' + (d[0] === 'e' ? 'n ' : ' ') + d);
    if (st.house) parts.push('the ' + ord(st.house) + ' house from your Lagna');
    return parts.join(', ');
  }
  function ord(n) { return n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'); }

  /* ---------- Health, by level ---------- */
  function themesOf(names, R) { return uniq([].concat.apply([], names.map(function (n) { var t = R.themes[n]; return t ? (R.areas[t] || [t]) : []; }))); }

  /* ---------- Yogas ---------- */
  function yogas(ctx, R, level) {
    var out = [], P = ctx.P, L = ctx.lagnaKnown;
    function add(id, why) { var y = R.yogas[id]; if (y) out.push({ id: id, name: y.name, meaning: y.meaning, source: y.source, why: why, link: LINK.yogas }); }
    var dig = function (n) { return ctx.dig(n); }, kendraFrom = function (n, base) { return has(KENDRA, mod(ctx.sign(n) - base, 12) + 1); };
    if (L) {
      [['ruchaka', 'Mars'], ['bhadra', 'Mercury'], ['hamsa', 'Jupiter'], ['malavya', 'Venus'], ['sasa', 'Saturn']].forEach(function (x) {
        if (has(['exalted', 'own', 'mt'], dig(x[1])) && has(KENDRA, ctx.houseOf(x[1]))) add(x[0], x[1] + ' is ' + describe(ctx, x[1]) + '.');
      });
      // Raja yoga, BPHS 34.11-12: an angular lord and a trinal lord exchange signs, or join in an angle or a trine, or
      // aspect each other fully; or a trinal lord is in an angle, or an angular lord in a trine (Santhanam's reading). The
      // wider connections of Phaladeepika XV.30 are the default since the owner's decision B (see below).
      // BPHS 34.15: an angle or trine lord that also owns an 'evil house' gives no raja yoga by these relations. The evil
      // houses are those of 34.2-7: 'Any planet owning the 3rd, 6th, or the 11th will give evil effects'; the lords of
      // the 2nd, 8th and 12th 'depend on their association' (Santhanam's verse; the same reading in a class on BPHS 34
      // supplied by the owner). Until the full audit the engine also counted 2, 8, 12, from Santhanam's note 7, not the
      // verse. Santhanam's note to 34.15: when the evil house is the planet's moolatrikona the evil lordship prevails;
      // when the angle or trine is, the good one does (kept, as the translator's note).
      var EVIL = [3, 6, 11], MT_SIGN = { Sun: 4, Moon: 1, Mars: 0, Mercury: 5, Jupiter: 8, Venus: 6, Saturn: 10 };
      var clean = function (n, good) {
        var o = ctx.owns(n); if (!o.some(function (h) { return has(EVIL, h); })) return true;
        return MT_SIGN[n] != null && good.some(function (h) { return o.indexOf(h) >= 0 && mod(ctx.lag + h - 1, 12) === MT_SIGN[n]; });
      };
      var kl = uniq([1, 4, 7, 10].map(function (h) { return ctx.lordOf(h); })).filter(function (n) { return clean(n, [1, 4, 7, 10]); });
      var tl = uniq([1, 5, 9].map(function (h) { return ctx.lordOf(h); })).filter(function (n) { return clean(n, [1, 5, 9]); });
      var pairs = [], seen = [], lords = function (n) { return '(lord of the ' + ctx.owns(n).map(ord).join(' and ') + ')'; };
      // The verses for each ascendant (BPHS 34.19-42, read beside Laghu Parashari, Row 1900, st. 41-71) decide over the
      // general rule above where they name a pair (audits/LAGHU_PARASHARI_COMPARISON.md; owner, 2026-12-11):
      // Gemini - Jupiter with Saturn gives no yoga, 'as for Aries' (BPHS 34.25-26; LP 46).
      // Cancer - Jupiter with Mars gives raja yoga although Jupiter owns the 6th (BPHS 34.27-28 counts Jupiter auspicious; LP 50).
      // Aquarius - Venus with Mars: BPHS 34.41-42 makes Mars a malefic and Venus the only raja-yoga planet (default, owner's
      // decision A); switch aquarius_venus_mars 'laghu_parashari' gives the raja yoga of LP 68.
      var LAGNA_PAIRS = { 2: { deny: [['Jupiter', 'Saturn']], src: 'BPHS 34.25–26; Laghu Parashari 46' },
        3: { allow: [['Mars', 'Jupiter']], src: 'BPHS 34.27–28; Laghu Parashari 50' },
        10: { allow: cfg('aquarius_venus_mars') === 'laghu_parashari' ? [['Mars', 'Venus']] : [], src: 'Laghu Parashari 68' } }[ctx.lag] || {};
      var denied = function (a, b) { return (LAGNA_PAIRS.deny || []).some(function (d) { return (d[0] === a && d[1] === b) || (d[0] === b && d[1] === a); }); };
      var cands = []; kl.forEach(function (a) { tl.forEach(function (b) { cands.push([a, b, false]); }); });
      (LAGNA_PAIRS.allow || []).forEach(function (pr) { cands.push([pr[0], pr[1], true]); });
      cands.forEach(function (cand) {
        var a = cand[0], b = cand[1];
        if (a === b || denied(a, b)) return;
        var hA = ctx.houseOf(a), together = ctx.sign(a) === ctx.sign(b);
        // switch raja_yoga_forms. Default 'phaladeepika' (owner's decision B): the five connections of Phaladeepika XV.30,
        // used for this yoga by XX.45-47 - exchange, together in any sign, mutual aspect, mutual angles (4th/10th, 90 deg)
        // or mutual trines (5th/9th); the owner's class notes on BPHS 34 read the same. 'santhanam': both in an angle or
        // a trine, full mutual aspect only. BPHS 34.15's cancellation (EVIL above) applies either way.
        var wide = cfg('raja_yoga_forms') !== 'santhanam', hd = mod(ctx.sign(b) - ctx.sign(a), 12) + 1;
        var rel = (C.SIGN_LORD[ctx.sign(a)] === b && C.SIGN_LORD[ctx.sign(b)] === a) ? 'have exchanged signs'
          : together && (wide || has(KENDRA, hA) || has(TRINE, hA)) ? 'are together in the ' + ord(hA) + ' house'
          : (!together && ctx.aspects(a, b) && ctx.aspects(b, a)) ? 'aspect each other'
          : (wide && has([4, 10], hd)) ? 'stand in mutual angles (4th and 10th from each other)'
          : (wide && has([5, 9], hd)) ? 'stand in mutual trines (5th and 9th from each other)' : null;
        var key = [a, b].sort().join('+');
        if (rel && seen.indexOf(key) < 0) { seen.push(key); pairs.push(a + ' ' + lords(a) + ' and ' + b + ' ' + lords(b) + ' ' + rel + (cand[2] ? ' (named for this ascendant: ' + LAGNA_PAIRS.src + ')' : '') + '.'); }
      });
      tl.forEach(function (b) { if (ctx.lordOf(1) !== b && has([4, 7, 10], ctx.houseOf(b))) pairs.push(b + ', a trinal lord ' + lords(b) + ', is in the ' + ord(ctx.houseOf(b)) + ' house, an angle.'); });
      kl.forEach(function (a) { if (ctx.lordOf(1) !== a && has([5, 9], ctx.houseOf(a))) pairs.push(a + ', an angular lord ' + lords(a) + ', is in the ' + ord(ctx.houseOf(a)) + ' house, a trine.'); });
      // BPHS 34.16-17: Rahu and Ketu take the nature of the lord they join and the house they occupy; a node in an angle
      // joined with or aspected by a trine lord, or in a trine with an angle lord, becomes a yoga karaka.
      ['Rahu', 'Ketu'].forEach(function (nd) {
        var hN = ctx.houseOf(nd), want = has(KENDRA, hN) ? tl : has([5, 9], hN) ? kl : [];
        var by = want.filter(function (l) { return ctx.sign(l) === ctx.sign(nd) || ctx.aspects(l, nd); });
        if (by.length) pairs.push(nd + ', in the ' + ord(hN) + ' house, is ' + (ctx.sign(by[0]) === ctx.sign(nd) ? 'joined by ' : 'aspected by ') + by[0] + ' ' + lords(by[0]) + ': a yoga karaka (BPHS 34.17).');
      });
      var yk = C.GRAHAS.filter(function (n) { return ctx.isYK(n); });
      yk.forEach(function (n) { pairs.push(n + ' rules both an angle and a trine (the ' + ctx.owns(n).map(ord).join(' and ') + '): a yoga karaka.'); });
      if (pairs.length) add('raja', pairs.join(' '));
      var l10 = ctx.lordOf(10);
      if (has(['exalted', 'own', 'mt'], dig(l10))) {
        var aspL = mod(ctx.lag - ctx.sign(l10), 12) + 1, sp = { Mars: [4, 8], Jupiter: [5, 9], Saturn: [3, 10] }[l10] || [];
        if (aspL === 7 || has(sp, aspL)) add('raja_10th_lord', 'The 10th lord, ' + l10 + ', is ' + describe(ctx, l10) + ' and aspects the Lagna.');
      }
      var six = ctx.lordOf(6), eight = ctx.lordOf(8), twelve = ctx.lordOf(12);
      if (has(DUSTHANA, ctx.houseOf(six))) add('harsha', 'The 6th lord, ' + six + ', is in the ' + ord(ctx.houseOf(six)) + ' house.');
      if (has(DUSTHANA, ctx.houseOf(eight))) add('sarala', 'The 8th lord, ' + eight + ', is in the ' + ord(ctx.houseOf(eight)) + ' house.');
      if (has(DUSTHANA, ctx.houseOf(twelve))) add('vimala', 'The 12th lord, ' + twelve + ', is in the ' + ord(ctx.houseOf(twelve)) + ' house.');
      var dignK = C.GRAHAS.slice(0, 7).filter(function (n) { return has(['exalted', 'own', 'mt'], dig(n)) && has(KENDRA, ctx.houseOf(n)); });
      if (dignK.length >= 3) add('many_dignified', dignK.join(', ') + ' are in their own or exaltation signs and in angles.');
      // Obedience audit, 2026-12-12: these four yogas were in the library but never computed.
      var BEN = ['Jupiter', 'Venus', 'Mercury'], MAL = ['Sun', 'Mars', 'Saturn', 'Rahu', 'Ketu'];
      var together = function (a, b) { return ctx.sign(a) === ctx.sign(b); };
      // BPHS 39.33-37: the 5th and 9th lords together or in mutual aspect; or the 4th and 10th lords exchanged and aspected
      // by the 5th and 9th lords. (The verse's first clause, a 4th or 10th lord with a 5th or 9th lord, is in the raja yoga above.)
      var l4 = ctx.lordOf(4), l5 = ctx.lordOf(5), l9 = ctx.lordOf(9), l10x = ctx.lordOf(10), r910 = [];
      if (l5 !== l9 && (together(l5, l9) || (ctx.aspects(l5, l9) && ctx.aspects(l9, l5)))) r910.push('the 5th lord ' + l5 + ' and the 9th lord ' + l9 + (together(l5, l9) ? ' are together' : ' aspect each other'));
      if (l4 !== l10x && C.SIGN_LORD[ctx.sign(l4)] === l10x && C.SIGN_LORD[ctx.sign(l10x)] === l4 && [l5, l9].every(function (x) { return (ctx.aspects(x, l4) || together(x, l4)) && (ctx.aspects(x, l10x) || together(x, l10x)); })) r910.push('the 4th and 10th lords ' + l4 + ' and ' + l10x + ' have exchanged signs and the 5th and 9th lords aspect them');
      if (r910.length) add('raja_9_10', r910.join('; ').replace(/^./, function (c) { return c.toUpperCase(); }) + '.');
      // BPHS 39.21 and 39.48: benefics in the angles; stronger still with the malefics in the 3rd, 6th and 11th.
      if (BEN.every(function (n) { return has(KENDRA, ctx.houseOf(n)); })) add('benefics_in_angles', 'Jupiter, Venus and Mercury are all in angles' + (['Sun', 'Mars', 'Saturn'].every(function (n) { return has([3, 6, 11], ctx.houseOf(n)); }) ? ', and the Sun, Mars and Saturn all in the 3rd, 6th or 11th (stronger still, BPHS 39.48)' : '') + '.');
      // BPHS 36.37: benefics in the 7th and 8th from the Lagna, free from the conjunction or aspect of malefics.
      var in78 = BEN.filter(function (n) { return has([7, 8], ctx.houseOf(n)); });
      if (in78.length === BEN.length && !MAL.some(function (m) { return in78.some(function (n) { return together(m, n) || ctx.aspects(m, n); }); })) add('lagnadhi', 'Jupiter, Venus and Mercury are in the 7th and 8th houses, with no malefic joining or aspecting them.');
      // BPHS 41.9-15: the Lagna in a planet's own sign with that planet in it, joined or aspected by the planets named for it.
      var DL = { Sun: ['Mars', 'Jupiter'], Moon: ['Mercury', 'Jupiter'], Mars: ['Mercury', 'Venus', 'Saturn'], Mercury: ['Saturn', 'Jupiter'], Jupiter: ['Mercury', 'Mars'], Venus: ['Saturn', 'Mercury'], Saturn: ['Mars', 'Jupiter'] };
      var ll = ctx.lordOf(1);
      if (DL[ll] && ctx.houseOf(ll) === 1 && DL[ll].every(function (x) { return together(x, ll) || ctx.aspects(x, ll); })) add('dhana_lagna', ll + ', the Lagna lord, is in its own sign in the Lagna, joined or aspected by ' + DL[ll].join(' and ') + '.');
    }
    // BPHS 37.5: Adhi yoga from the Moon - the benefics in the 6th, 7th and 8th from it (obedience audit, 2026-12-12).
    var fromMoon = function (n) { return mod(ctx.sign(n) - ctx.sign('Moon'), 12) + 1; };
    if (['Jupiter', 'Venus', 'Mercury'].every(function (n) { return has([6, 7, 8], fromMoon(n)); })) add('adhi', 'Jupiter, Venus and Mercury are in the 6th, 7th and 8th from the Moon.');
    // Gajakesari (full form): Jupiter in an angle from the Lagna or the Moon, joined or aspected by a benefic, not debilitated, combust or in an enemy's sign
    var jupOk = !has(['debilitated', 'enemy'], dig('Jupiter')) && !P.Jupiter.combust;
    var jupK = kendraFrom('Jupiter', ctx.sign('Moon')) || (L && has(KENDRA, ctx.houseOf('Jupiter')));
    var jupBen = C.GRAHAS.some(function (n) { return n !== 'Jupiter' && ctx.benefic(n) && (ctx.sign(n) === ctx.sign('Jupiter') || ctx.aspects(n, 'Jupiter')); });
    if (jupOk && jupK && jupBen) add('gajakesari', 'Jupiter is in an angle from ' + (kendraFrom('Jupiter', ctx.sign('Moon')) ? 'the Moon' : 'the Lagna') + ', joined or aspected by a benefic, and free of debilitation, combustion and an enemy\'s sign.');
    else if (kendraFrom('Jupiter', ctx.sign('Moon'))) add('gajakesari_basic', 'Jupiter is in the ' + ord(mod(ctx.sign('Jupiter') - ctx.sign('Moon'), 12) + 1) + ' from the Moon.');
    // Jataka Parijata VII.116, second form: the Moon aspected by Venus, Jupiter and Mercury, none debilitated or combust
    // (read as all three, as the library records the verse; an owner question in the audit)
    else if (['Venus', 'Jupiter', 'Mercury'][cfg('gajakesari_jp_second_form') === 'any' ? 'some' : 'every'](function (n) { return ctx.aspects(n, 'Moon') && dig(n) !== 'debilitated' && !P[n].combust; })) add('gajakesari_basic', 'The Moon is aspected by Venus, Jupiter and Mercury, none of them debilitated or combust.');
    // Lunar yogas (BPHS 37.7-10): planets other than the Sun in the 2nd and 12th from the Moon. Only the five Mars-Saturn
    // count, not the nodes: Brihat Jataka XIII.4 gives Sunapha and Anapha 'thirty-one sorts' each - every group of those
    // five (2^5 - 1). Owner's decision, 2026-12-10.
    var five = ['Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'], ms = ctx.sign('Moon');
    var in2 = five.filter(function (n) { return ctx.sign(n) === mod(ms + 1, 12); }), in12 = five.filter(function (n) { return ctx.sign(n) === mod(ms - 1, 12); });
    if (in2.length && in12.length) add('durudhara', in2.join(', ') + ' in the 2nd and ' + in12.join(', ') + ' in the 12th from the Moon.');
    else if (in2.length) add('sunapha', in2.join(', ') + ' in the 2nd from the Moon.');
    else if (in12.length) add('anapha', in12.join(', ') + ' in the 12th from the Moon.');
    else {
      var withMoon = five.some(function (n) { return ctx.sign(n) === ms; });
      // BPHS 37.11-13 read with Garga as Bhattotpala quotes him ('kascit syad va vina candram lagnat kendragato'): a planet
      // OTHER THAN THE MOON in an angle from the Lagna cancels Kemadruma; the Moon itself there does not. Owner's
      // decision (A), 2026-12-10. Until then the engine also let the Moon in an angle cancel it (the 'others' that
      // Brihat Jataka XIII.3 reports; Varahamihira himself, says Bhattotpala, accepts Kemadruma even then).
      var inAngle = L && five.some(function (n) { return has(KENDRA, ctx.houseOf(n)); });
      if (!withMoon && L && !inAngle && level !== 'reserved') add('kemadruma', 'No planet (leaving out the Sun) is with the Moon, in the 2nd or 12th from it, or in an angle from the Lagna.');
    }
    // Wealth from the Moon: benefics in the 3rd, 6th, 10th and 11th from it (all three: great; two: moderate; one: little)
    var up = ['Mercury', 'Jupiter', 'Venus'].filter(function (n) { return has([3, 6, 10, 11], mod(ctx.sign(n) - ms, 12) + 1); });
    if (up.length) add('dhana_moon', up.join(', ') + ' in the upachaya houses from the Moon: ' + ['', 'one benefic, a little wealth', 'two benefics, moderate wealth', 'all three benefics, great wealth'][up.length] + '.');
    var ex = C.GRAHAS.slice(0, 7).filter(function (n) { return dig(n) === 'exalted'; });
    if (ex.length >= 3) add('yavana_raja', ex.join(', ') + ' are exalted.');
    // Cancellation of debilitation, first two conditions of the verse
    C.GRAHAS.slice(0, 7).forEach(function (n) {
      if (dig(n) !== 'debilitated') return;
      var ds = ctx.sign(n), dl = C.SIGN_LORD[ds], el = C.SIGN_LORD[C.EXALT[n][0]], why = [];
      [dl, el].forEach(function (l) { if (l === n) return;
        if (kendraFrom(l, ms)) why.push(l + ' (lord of the debilitation or exaltation sign) is in an angle from the Moon');
        else if (L && has(KENDRA, ctx.houseOf(l))) why.push(l + ' (lord of the debilitation or exaltation sign) is in an angle from the Lagna'); });
      if (dl !== el && has(KENDRA, mod(ctx.sign(dl) - ctx.sign(el), 12) + 1)) why.push(dl + ' and ' + el + ' are in angles from each other');
      if (why.length) add('neecha_bhanga', n + ' is debilitated, but ' + why.join('; ') + '.');
    });
    return out;
  }

  /* ---------- The reading ---------- */
  function read(chart, R, o) {
    o = o || {};
    var level = o.level || 'reserved', now = o.now || Date.now();
    var ctx = new Ctx(chart, { lagnaStable: o.lagnaStable });
    var out = { level: level, lagnaKnown: ctx.lagnaKnown, nature: [], strengths: [], yogas: [], areas: [], periods: [], low: [], opportunity: [], wellness: {}, remedies: [], transits: [], method: [] };
    var P = ctx.P, moon = P.Moon;

    // Your nature (background layers: they describe, they never time an event)
    if (ctx.lagnaKnown) out.nature.push({ title: 'Your Lagna: ' + C.SIGNS[ctx.lag], text: R.lagna.signs[C.SIGNS[ctx.lag]], source: R.lagna.source, link: LINK.nature });
    // BPHS 34 (Santhanam), by Lagna: the functional benefics, malefics and yoga karaka; shown here and named for each
    // period lord below (obedience audit, 2026-12-12: the tables were in the library but never used). Library-only notes
    // (verse references) are not shown.
    var FN = ctx.lagnaKnown ? R.functional[C.SIGNS[ctx.lag]] : null;
    if (FN) out.nature.push({ title: 'The planets for your Lagna', text: 'Functional benefics: ' + FN.benefic.join(', ') + '; functional malefics: ' + FN.malefic.join(', ') + (FN.yoga_karaka ? '; yoga karaka: ' + FN.yoga_karaka : '') + (FN.notes && !/^\d/.test(FN.notes) ? '. ' + FN.notes.replace(/\.?$/, '.') : '.'), source: 'BPHS 34 (Santhanam), by Lagna', link: LINK.planets });
    out.nature.push({ title: 'Your Moon sign: ' + C.SIGNS[moon.sign], text: R.moon.signs[C.SIGNS[moon.sign]], source: R.moon.source, link: LINK.moon });
    var nk = R.moon.nakshatras[moon.nakshatra.name];
    // Shown unless the whole text is withheld (Ardra, Ashlesha: verdicts only); a part withheld is marked in the library
    // and the marker is not shown. Until the obedience audit (2026-12-12) any text containing 'omitted' was hidden.
    if (nk && !/^\(verdicts only/.test(nk)) out.nature.push({ title: 'Your birth star: ' + moon.nakshatra.name, text: nk.replace(/\s*\((a verdict|verdicts) omitted\)/, ''), source: R.moon.source, link: LINK.moon });
    // Said, not silently dropped (HOW audit, 2026-12-19): for Ardra and Ashlesha the book gives only verdicts on character.
    else if (nk) out.nature.push({ title: 'Your birth star: ' + moon.nakshatra.name, text: 'For this birth star the book gives only verdicts on a person\'s character, which this site does not apply to anyone. They are listed, with their source, under "What the texts also say".', source: R.moon.source, link: LINK.moon });

    // Strength: dignified planets and their house; yogas
    C.GRAHAS.forEach(function (n) {
      var d = ctx.dig(n); if (!has(['exalted', 'mt', 'own'], d)) return;
      var item = { title: n + ' ' + { exalted: 'exalted', mt: 'in its moolatrikona', own: 'in its own sign' }[d] + ' in ' + C.SIGNS[P[n].sign], text: '', source: 'BPHS 3.49–54 (dignity)', link: LINK.planets };
      if (ctx.lagnaKnown) { var ph = R.inHouse.placements[n + '-' + ctx.houseOf(n)]; if (ph) { item.text = 'In the ' + ord(ctx.houseOf(n)) + ' house: ' + ph.text + '.'; item.source += '; ' + R.inHouse.source; } }
      out.strengths.push(item);
    });
    out.yogas = yogas(ctx, R, level);

    // Life areas, house by house: the house lord's placement and the planets in the house
    if (ctx.lagnaKnown) {
      for (var h = 1; h <= 12; h++) {
        var lord = ctx.lordOf(h), lh = ctx.houseOf(lord), lp = R.lords.placements[h + '-' + lh], items = [], tone = 0, n = 0;
        if (lp) { items.push({ text: 'Its lord ' + lord + ' is in the ' + ord(lh) + ': ' + lp.text + '.', source: R.lords.source + ' (' + h + 'th lord in the ' + ord(lh) + ')', pol: lp.pol }); tone += lp.pol === '+' ? 1 : lp.pol === '-' ? -1 : 0; n++; }
        chart.planets.forEach(function (p) {
          if (ctx.houseOf(p.name) !== h) return;
          var ip = R.inHouse.placements[p.name + '-' + h];
          if (ip) { items.push({ text: p.name + ' here: ' + ip.text + '.', source: R.inHouse.source, pol: ip.pol }); tone += ip.pol === '+' ? 1 : ip.pol === '-' ? -1 : 0; n++; }
        });
        out.areas.push({ house: h, sign: C.SIGNS[mod(ctx.lag + h - 1, 12)], name: HOUSE_NAMES[h], items: items, tone: !n ? '' : tone > 0 ? '+' : tone < 0 ? '−' : 'mixed', link: LINK.houses });
      }
    }

    // Periods: the running sub-period and the next ones, over about ten years
    var horizon = now + 10 * 365.25 * 864e5;
    chart.dasha.periods.forEach(function (md) {
      md.antar.forEach(function (ad) {
        if (ad.end < now || ad.start > horizon) return;
        var rule = (R.antar[md.lord] || {})[ad.lord]; if (!rule) return;
        var j = ctx.judge(rule, ad.lord, md.lord, ad.start);
        var role = !FN ? null : FN.benefic.indexOf(ad.lord) >= 0 ? 'a functional benefic' : FN.malefic.indexOf(ad.lord) >= 0 ? 'a functional malefic' : FN.yoga_karaka && FN.yoga_karaka.indexOf(ad.lord) >= 0 ? 'the yoga karaka' : null;
        var per = { functional: role ? ad.lord + ' is ' + role + ' for a ' + C.SIGNS[ctx.lag] + ' Lagna (BPHS 34).' : null, maha: md.lord, antar: ad.lord, start: ad.start, end: ad.end, now: ad.start <= now && now < ad.end, verdict: j.verdict, why: j.why, notes: j.notes,
          source: rule.source, general: j.general, unknown: j.unknown, link: LINK.dasha, good: [], bad: [], health: null, maraka: false, remedies: [] };
        if (j.verdict === 'good' || j.verdict === 'mixed') per.good = rule.good.slice();
        if (j.verdict === 'bad' || j.verdict === 'mixed') {
          per.bad = level === 'reserved' ? [] : rule.bad.slice();
          if (level === 'reserved') per.gentle = 'The texts advise patience and care in this period.';
          if (rule.illness.length) {
            if (level === 'reserved') per.health = { kind: 'care', text: 'Take good care of your health in this period.' };
            else if (level === 'candid') per.health = { kind: 'themes', list: themesOf(rule.illness, R), text: 'Not medical advice.' };
            else per.health = { kind: 'names', list: rule.illness.slice(), text: DOCTOR, source: rule.source };
          }
        }
        // Maraka (BPHS ch. 44 and the dasha chapters): lords of the 2nd and 7th. Never a prediction of death.
        if (rule.maraka && ctx.lagnaKnown && (has(ctx.owns(ad.lord), 2) || has(ctx.owns(ad.lord), 7)) && level !== 'reserved') {
          per.maraka = level === 'candid' ? 'A period the classical texts treat with caution (' + ad.lord + ' rules the ' + ctx.owns(ad.lord).filter(function (x) { return x === 2 || x === 7; }).map(ord).join(' and ') + ').'
            : 'A maraka period in the classical texts (' + ad.lord + ' rules the ' + ctx.owns(ad.lord).filter(function (x) { return x === 2 || x === 7; }).map(ord).join(' and ') + '). The texts ask for care with health in such periods; a routine medical check-up is sensible. This is not a prediction: the texts count a maraka period as dangerous only within a computed life span, which this site never computes (BPHS 44).';
        }
        if (o.remedies && (j.verdict === 'bad' || j.verdict === 'mixed') && rule.remedies.length) per.remedies = rule.remedies.slice();
        // Wealth in the periods of the 5th and 9th lords (BPHS dhana yoga, R.yogas.dhana_5_9)
        if (ctx.lagnaKnown && (ad.lord === ctx.lordOf(5) || ad.lord === ctx.lordOf(9))) per.dhana = 'The texts expect gains of wealth in the periods of the 5th and 9th lords, according to their strength (' + R.yogas.dhana_5_9.source + ').';
        out.periods.push(per);
      });
    });
    // The main periods (mahadashas) running within the horizon: BPHS 47, judged by each lord's own verses (47.7-89) and,
    // where none applies, by the general rule (47.5-6); the timing within the period by the lord's decanate (47.3-4); the
    // effects in proportion to the lord's strength (47.3). Obedience audit, 2026-12-12: these rules were in the library but
    // never shown.
    out.mahas = [];
    chart.dasha.periods.forEach(function (md) {
      if (md.end < now || md.start > horizon) return;
      var rule = R.maha[md.lord]; if (!rule) return;
      var j = ctx.judge(rule, md.lord, md.lord, md.start), pl = P[md.lord];
      var nm = md.lord === 'Sun' || md.lord === 'Moon' ? 'the ' + md.lord : md.lord;
      var dec = Math.floor(mod(pl.lon, 30) / 10), rev = md.lord === 'Rahu' || md.lord === 'Ketu' || pl.retrograde, part = rev ? 2 - dec : dec;
      var mp = { lord: md.lord, start: md.start, end: md.end, now: md.start <= now && now < md.end, verdict: j.verdict, why: j.why, source: rule.source, link: LINK.dasha,
        general: R.maha_general[0].rule + ' (BPHS ' + R.maha_general[0].source + ')',
        timing: (rule.timing && (!/^In the bad case/.test(rule.timing) || j.verdict !== 'good') ? rule.timing + ' ' : '') + 'By the decanate of ' + nm + ' (' + (dec * 10) + '–' + (dec * 10 + 10) + '° of its sign' + (rev ? (md.lord === 'Rahu' || md.lord === 'Ketu' ? ', and the nodes give their effects in reverse order' : ', retrograde, so in reverse order') : '') + '), the effects come mainly ' + ['at the start', 'in the middle', 'near the end'][part] + ' of the period (BPHS ' + R.maha_general[2].source + ').',
        strength: R.maha_general[1].rule.replace(/\.$/, '') + ': ' + nm + ' is ' + (ctx.strong(md.lord) === true ? 'strong' : ctx.weak(md.lord) === true ? 'weak' : 'of middling strength') + ' (BPHS ' + R.maha_general[1].source + ').',
        good: [], bad: [], health: null };
      if (j.verdict === 'good' || j.verdict === 'mixed') mp.good = rule.good.slice();
      if (j.verdict === 'bad' || j.verdict === 'mixed') {
        mp.bad = level === 'reserved' ? [] : rule.bad.slice();
        if (level === 'reserved') mp.gentle = 'The texts advise patience and care in this period.';
        if (rule.illness.length) mp.health = level === 'reserved' ? { kind: 'care', text: 'Take good care of your health in this period.' } : level === 'candid' ? { kind: 'themes', list: themesOf(rule.illness, R), text: 'Not medical advice.' } : { kind: 'names', list: rule.illness.slice(), text: DOCTOR, source: rule.source };
      }
      out.mahas.push(mp);
    });
    out.low = out.periods.filter(function (p) { return p.verdict === 'bad' || p.verdict === 'mixed'; });
    out.opportunity = out.periods.filter(function (p) { return p.verdict === 'good' || p.verdict === 'mixed' || p.dhana; });

    // Wellness: an illness theme is shown only when at least two separate rules point to it (Phaladeepika XIV.1)
    // Each theme counts for its broad body area(s) (R.areas); an area needs at least two separate
    // indications (Phaladeepika XIV.1), and only the strongest few are shown.
    var votes = {};
    function vote(names, from) {
      names.forEach(function (nm) {
        var t = R.themes[nm]; if (!t) return;
        (R.areas[t] || [t]).forEach(function (area) {
          var v = votes[area] = votes[area] || { theme: area, from: [], names: [] };
          if (v.from.indexOf(from) < 0) v.from.push(from);
          if (v.names.indexOf(nm) < 0) v.names.push(nm);
        });
      });
    }
    if (ctx.lagnaKnown) {
      var six = ctx.lordOf(6), sixSign = ctx.sign(six);
      chart.planets.forEach(function (p) {
        var hh = ctx.houseOf(p.name);
        if ((hh === 6 || hh === 8 || hh === 12) && R.disease.byPlanet[p.name]) vote(R.disease.byPlanet[p.name], p.name + ' in the ' + ord(hh) + ' house (Phaladeepika XIV)');
        if (p.name !== six && p.sign === sixSign && R.disease.byPlanet[p.name]) vote(R.disease.byPlanet[p.name], p.name + ' with the 6th lord (Phaladeepika XIV)');
      });
      if (R.disease.byPlanet[six]) vote(R.disease.byPlanet[six], 'the 6th lord, ' + six + ' (Phaladeepika XIV)');
    }
    out.periods.forEach(function (p) { if (p.verdict === 'bad' || p.verdict === 'mixed') { var rule = R.antar[p.maha][p.antar]; vote(rule.illness, 'the ' + p.maha + '–' + p.antar + ' period (' + rule.source + ')'); } });
    var themes = Object.keys(votes).map(function (k) { return votes[k]; }).filter(function (v) { return v.from.length >= 2; })
      .sort(function (a, b) { return b.from.length - a.from.length || a.theme.localeCompare(b.theme); }).slice(0, 4);
    out.wellness = {
      level: level,
      care: out.periods.filter(function (p) { return p.health; }).map(function (p) { return { maha: p.maha, antar: p.antar, start: p.start, end: p.end }; }),
      themes: level === 'reserved' ? [] : themes.map(function (v) { return { theme: v.theme, from: v.from, names: level === 'explicit' ? v.names : [] }; }),
      note: level === 'explicit' ? DOCTOR : 'Not medical advice: these are the body areas the classical texts link to your chart. If you have any health concern, see a doctor.',
      rule: R.disease.rule, link: LINK.health
    };

    // Remedies (only on request): BPHS 84 worship for the lords of the difficult periods ahead
    if (o.remedies) {
      uniq(out.low.map(function (p) { return p.antar; })).forEach(function (n) {
        out.remedies.push({ planet: n, form: R.remedies.forms[n], homa: R.remedies.homa[n], metal: R.remedies.metal[n], count: R.remedies.count, offerings: R.remedies.offerings,
          period: out.low.filter(function (p) { return p.antar === n; }).reduce(function (a, p) { return a.concat(p.remedies); }, []).filter(function (x, i, a) { return a.indexOf(x) === i; }),
          source: R.remedies.source, link: LINK.remedies });
      });
    }

    out.method = [
      'Sidereal zodiac (Lahiri), whole-sign houses, Vimshottari dasha with the balance measured by time (BPHS 46.16).',
      'Period judgements: the antardasha verses of BPHS (chapters 53–61), each condition checked against your chart; where no verse applies, the general rule of BPHS 47.5–6.',
      'Aspects: the full aspects of BPHS 26 (every planet the 7th; Mars, Jupiter and Saturn their special aspects). Rahu and Ketu aspect the 7th only, as BPHS gives them no other.',
      '"Strong" and "weak" in the verses are read as Phaladeepika XXVI.30-32 puts them: exalted, own sign or moolatrikona is strong; debilitated, an enemy\'s sign or combust is weak; anything else is neither.'
    ];
    // Saravali 54 (owner's choice, 2026-12-12): each planet's points in the sign it occupies, in its own Ashtakavarga.
    // Explicit level only; needs the Lagna. The text's death for 0 points reads as a grave time.
    out.natalPoints = [];
    var N54 = R.ashtakavarga && R.ashtakavarga.natal54;
    if (N54 && level === 'explicit' && ctx.lagnaKnown) ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'].forEach(function (pl) {
      var pts = bav(R, chart, pl), p = chart.planets.filter(function (q) { return q.name === pl; })[0]; if (!pts || !p) return;
      var n = pts[p.sign], key = pl + ' ' + n, gen = (N54.general.split('; ').filter(function (x) { return x.indexOf(n + ' - ') === 0; })[0] || '').replace(n + ' - ', '');
      var own = N54.per_planet[pl][String(n)], grave = N54.grave.indexOf(key) >= 0;
      out.natalPoints.push({ planet: pl, sign: p.sign, points: n, general: gen, text: grave ? 'a grave time in the texts\' view: take extra care of your health and safety' : own, illness: (N54.illness[key] || []).slice(), source: N54.source });
    });
    if (!ctx.lagnaKnown) out.method.push('Your birth time does not fix the Lagna, so every rule that needs it is left out, never guessed.');
    return out;
  }

  /* ---------- Transits of Jupiter and Saturn over the next year (Phaladeepika XXVI), counted from the Moon ---------- */
  function transits(R, moonSign, from, siderealAt, natal, level) {
    var out = [], step = 5 * 864e5, end = from + 366 * 864e5;
    // Ketu beside Rahu: 'Rahu and Ketu are treated alike' (Phaladeepika XXVI.2); added in the obedience audit, 2026-12-12
    ['Jupiter', 'Saturn', 'Rahu', 'Ketu'].forEach(function (pl) {
      var seg = null;
      for (var t = from; t <= end + step; t += step) {
        var lon = siderealAt(Math.min(t, end)), s = Math.floor(lon[pl] / 30);
        if (!seg || seg.sign !== s || t > end) {
          if (seg) { seg.end = Math.min(t, end); seg.felt = feltSpan(seg.planet, seg, siderealAt); seg.stars = starPath(R, seg.planet, seg, siderealAt, natal, level); seg.latta = lattaPath(R, seg.planet, seg, siderealAt, natal, level); out.push(seg); }
          if (t > end) break;
          var hFrom = mod(s - moonSign, 12) + 1, good = has(R.gochara.good[pl], hFrom);
          // Obstruction (vedha) by the other slow planets during the stay; the fast ones pass in days
          // Phaladeepika XXVI.3-8 give vedha places for the seven planets only, none for Rahu (whose would always fall on Ketu)
          var vh = good && pl !== 'Rahu' && pl !== 'Ketu' ? R.gochara.vedha[pl][String(hFrom)] : null, blocked = [];
          if (vh) ['Jupiter', 'Saturn', 'Rahu', 'Ketu'].forEach(function (o) { if (o !== pl && mod(Math.floor(lon[o] / 30) - moonSign, 12) + 1 === vh) blocked.push(o); });
          var gj = gochara(R, pl, hFrom, lon, natal, blocked, level);
          seg = { planet: pl, sign: s, house: hFrom, start: t, good: gj.outcome === 'good', houseGood: good, outcome: gj.outcome, mods: gj.mods, points: gj.points, blocked: blocked, source: R.gochara.source, link: LINK.transit };
        }
      }
    });
    // The popular names sade sati, ardhashtama and ashtama shani were removed (owner, 2026-12-12: every reading needs a
    // named source; no classical text names these periods, which the verses treat as ordinary Saturn transits).
    return out;
  }

  /* ---------- Judging one transit (Phaladeepika XXVI; obedience audit, 2026-12-12) ----------
     The house from the Moon gives the first verdict (XXVI.1-2, 9-24) and an obstruction cancels a good one (XXVI.3-8,
     passed in as 'blocked'). Then, as the verses state:
       XXVI.32 - in a good house but debilitated, in an enemy's sign or combust: nothing; in a bad house so placed: worse.
       XXVI.31 - in a bad house but exalted, in its own sign or moolatrikona: no harm; in a good house so placed: full good.
       XXVI.30 - a good transit aspected by a malefic, or a bad one aspected by a benefic, comes to nothing; likewise when
                 aspected by its enemies.
       XXVI.41 - a sign with many Ashtakavarga points is always good. 'Many' is read as 5 or more of 8, where Phaladeepika
                 XXIII.11's scale turns good (an engine reading); needs the birth Lagna, since the Lagna gives points too.
     The order (XXVI.32, then 31, then 30, then 41) is the engine's; the verses do not rank them. Aspects are those of the
     other transiting planets by sign (all the 7th; Mars also the 4th and 8th, Jupiter the 5th and 9th, Saturn the 3rd and
     10th). The time within the sign when the effect is felt (XXVI.25) is given separately. */
  var GO_BEN = ['Jupiter', 'Venus', 'Mercury'], GO_MAL = ['Saturn', 'Mars', 'Sun', 'Rahu', 'Ketu'];
  var GO_SPECIAL = { Mars: [4, 8], Jupiter: [5, 9], Saturn: [3, 10] }, GO_ALL = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
  var FELT = { Sun: 0, Mars: 0, Jupiter: 1, Venus: 1, Moon: 2, Saturn: 2 };
  function bav(R, natal, pl) {
    if (!natal || natal.ascendant.chandra || !R.ashtakavarga || !R.ashtakavarga.places[pl]) return null;
    var pts = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], at = {}; natal.planets.forEach(function (p) { at[p.name] = p.sign; }); at.Lagna = natal.ascendant.sign;
    Object.keys(R.ashtakavarga.places[pl]).forEach(function (c) { R.ashtakavarga.places[pl][c].forEach(function (n) { pts[mod(at[c] + n - 1, 12)]++; }); });
    return pts;
  }
  function gochara(R, pl, hse, lon, natal, blocked, level) {
    var houseGood = has(R.gochara.good[pl] || [], hse), s = Math.floor(lon[pl] / 30), mods = [], M = R.gochara_fx.modifiers || [];
    var src = function (i) { return M[i] ? M[i].source : 'Phaladeepika XXVI'; };
    var out = houseGood ? (blocked && blocked.length ? 'nothing' : 'good') : 'bad';
    var dig = C.dignity(pl, lon[pl]), comb = !!(C.COMBUST[pl] && Math.abs(mod(lon[pl] - lon.Sun + 180, 360) - 180) <= C.COMBUST[pl][0]);
    var weak = dig === 'debilitated' || dig === "enemy's sign" || comb, strong = dig === 'exalted' || dig === 'own sign' || dig === 'moolatrikona';
    var PH = { debilitated: 'debilitated', "enemy's sign": "in an enemy's sign", exalted: 'exalted', 'own sign': 'in its own sign', moolatrikona: 'in its moolatrikona' };
    var how = comb ? 'combust' : PH[dig] || dig;
    if (houseGood && weak && out === 'good') { out = 'nothing'; mods.push('but ' + how + ', so it gives nothing (' + src(2) + ')'); }
    else if (!houseGood && weak) { out = 'worse'; mods.push('and ' + how + ', which aggravates the harm (' + src(2) + ')'); }
    if (!houseGood && strong) { out = 'nothing'; mods.push('but ' + PH[dig] + ', so it does no harm (' + src(1) + ')'); }
    else if (houseGood && strong && out === 'good') mods.push(PH[dig] + ': full good (' + src(1) + ')');
    // Rahu and Ketu always stand opposite, so the other node is not counted as aspecting a node (as for vedha, XXVI.3-8)
    var asp = GO_ALL.filter(function (q) { if (q === pl || lon[q] == null || ((pl === 'Rahu' || pl === 'Ketu') && (q === 'Rahu' || q === 'Ketu'))) return false; var d = mod(s - Math.floor(lon[q] / 30), 12) + 1; return d === 7 || has(GO_SPECIAL[q] || [], d); });
    var en = asp.filter(function (q) { return has(C.ENEMIES[pl] || [], q); }), ma = asp.filter(function (q) { return has(GO_MAL, q); }), be = asp.filter(function (q) { return has(GO_BEN, q); });
    if (out === 'good' && (ma.length || en.length)) { out = 'nothing'; mods.push('but aspected by ' + uniq(ma.concat(en)).join(' and ') + ', so it comes to nothing (' + src(0) + ')'); }
    else if ((out === 'bad' || out === 'worse') && (be.length || en.length)) { out = 'nothing'; mods.push('but aspected by ' + uniq(be.concat(en)).join(' and ') + ', so the harm comes to nothing (' + src(0) + ')'); }
    var pts = bav(R, natal, pl), n = pts ? pts[s] : null;
    var lifted = n != null && n >= 5 && out !== 'good';
    if (lifted) { out = 'good'; mods.push('in a sign where it has ' + n + ' of 8 Ashtakavarga points, so it is good after all (' + src(3) + '; ' + (R.ashtakavarga.points_source || 'Phaladeepika XXIII.11') + ' for the scale)'); }
    // Phaladeepika XXIII.11's eight steps, shown beside the transit as information; they do not change its outcome. The
    // verse's reading of 0 points is never used. Reserved level: the four low steps read 'a time to go steadily'.
    // Added on the owner's choice, 2026-12-12.
    var st = n != null && n >= 1 && R.ashtakavarga.scale ? R.ashtakavarga.scale[String(n)] : null, grade = null;
    if (st) {
      grade = { n: n, pol: st.pol, text: st.pol === '-' && level === 'reserved' ? 'a time to go steadily' : st.text };
      mods.push((lifted ? 'and ' : 'it has ' + n + ' of 8 Ashtakavarga points here, and ') + (R.ashtakavarga.points_source || 'Phaladeepika XXIII.11') + ' reads ' + n + (n === 1 ? ' point' : ' points') + ' as ' + grade.text);
    }
    // Phaladeepika XXVI.33-34, the hard transits, shown beside the transit at the Explicit level only (owner, 2026-12-12); they do not
    // change its verdict. The danger to life both verses add is never stated (site rule). Ketu takes Rahu's place (XXVI.2).
    // Added on the owner's choice, 2026-12-12.
    var HD = R.gochara_fx.hard, hard = null, hp = pl === 'Ketu' ? 'Rahu' : pl;
    if (HD && level === 'explicit') {
      if (has(HD.xxvi33.planets, hp) && has(HD.xxvi33.houses, hse)) hard = { source: 'Phaladeepika XXVI.33', text: HD.xxvi33.text, grave: GRAVE };
      else if (HD.xxvi34.places[hp] === hse) hard = { source: 'Phaladeepika XXVI.34', text: HD.xxvi34.text };
      if (hard) mods.push(hard.source + ' names this among the hard transits: ' + hard.text + (out === 'good' || out === 'nothing' ? ' (shown as the verse gives it, beside the verdict)' : '') + (hard.grave ? '. ' + hard.grave.replace(/\.$/, '') : ''));
    }
    return { outcome: out, mods: mods, points: n, grade: grade, hard: hard, felt: FELT[pl] == null ? null : FELT[pl] };
  }
  /* XXVI.35-40 (owner's choice, 2026-12-12): the 27 stars counted from the birth star are laid on the limbs of a figure,
     and the star a planet passes through gives a result. Shown beside the transit at the Explicit level only, as information; it does not change
     the verdict. A row whose reading is danger to life is never stated. */
  var NAK = 360 / 27;
  function limbRow(R, pl, count) { var T = R.gochara_fx.limbs && R.gochara_fx.limbs[pl]; if (!T) return null; for (var i = 0; i < T.length; i++) if (count >= T[i].a && count <= T[i].b) return { i: i, r: T[i] }; return null; }
  // A row whose reading is danger to life reads as a grave time, never as death (owner's choice of wording, 2026-12-12)
  var GRAVE = 'The texts treat this as a grave time. Take extra care of your health and safety.';
  function limbText(r, level) { return r.never ? 'a grave time in the texts\' view: take extra care of your health and safety' : r.pol === '-' && level === 'reserved' ? 'a time to go steadily' : r.text; }
  function starPath(R, pl, seg, siderealAt, natal, level) {
    if (!natal || !R.gochara_fx.limbs || level !== 'explicit') return null;
    var birth = natal.planets[1].nakshatra.index, step = pl === 'Moon' ? 2 * 3600e3 : 6 * 3600e3, out = [], cur = null;
    if (seg.end - seg.start > 90 * 864e5) step = 864e5;
    for (var t = seg.start; t <= seg.end; t += step) {
      var tt = Math.min(t, seg.end), star = Math.floor(mod(siderealAt(tt)[pl], 360) / NAK), count = mod(star - birth, 27) + 1, lr = limbRow(R, pl, count);
      if (!lr) continue;
      if (cur && cur.row === lr.i) { cur.to = tt; if (cur.counts.indexOf(count) < 0) cur.counts.push(count); }
      else { cur = { row: lr.i, from: tt, to: tt, counts: [count], limb: lr.r.limb, text: limbText(lr.r, level), pol: lr.r.never ? '-' : lr.r.pol }; out.push(cur); }
      if (t >= seg.end) break;
    }
    out.forEach(function (x) { delete x.row; });
    return out;
  }
  /* XXVI.42-47 (owner's choice, 2026-12-12): a planet's latta is the star a set count ahead of (or behind) the star it
     occupies; when that star is the birth star, the verse gives illness and anguish, and a reading for the planet.
     Explicit level only; it does not change the verdict. Ketu takes Rahu's count. A reading of death reads as a grave time. */
  function lattaPath(R, pl, seg, siderealAt, natal, level) {
    var LT = R.gochara_fx.latta, c = LT && LT.counts[pl === 'Ketu' ? 'Rahu' : pl];
    if (!c || !natal || level !== 'explicit') return null;
    var birth = natal.planets[1].nakshatra.index, step = pl === 'Moon' ? 1800e3 : seg.end - seg.start > 90 * 864e5 ? 864e5 : 6 * 3600e3, out = [], cur = null;
    for (var t = seg.start; t <= seg.end; t += step) {
      var tt = Math.min(t, seg.end), star = Math.floor(mod(siderealAt(tt)[pl], 360) / NAK);
      var latta = c.dir === 'forward' ? mod(star + c.n - 1, 27) : mod(star - c.n + 1, 27), hit = latta === birth;
      if (hit) { if (cur) cur.to = tt; else { cur = { from: tt, to: tt }; out.push(cur); } } else cur = null;
      if (t >= seg.end) break;
    }
    if (!out.length) return null;
    var text = LT.general + (c.grave ? '; ' + GRAVE.charAt(0).toLowerCase() + GRAVE.slice(1).replace(/\.$/, '') : c.text ? '; ' + c.text : '');
    return out.map(function (x) { return { from: x.from, to: x.to, count: c.n, dir: c.dir, text: text }; });
  }
  // XXVI.25: the part of a stay when the effect is felt (the decanate), as dates
  function feltSpan(pl, seg, siderealAt) {
    if (FELT[pl] == null) return null; var a = null, b = null, step = pl === 'Moon' ? 1800e3 : 6 * 3600e3;
    for (var t = seg.start; t < seg.end; t += step) { var dg = mod(siderealAt(t)[pl], 30); if (Math.floor(dg / 10) === FELT[pl]) { if (a === null) a = t; b = t; } }
    return a === null ? null : { from: a, to: b, part: ['the first ten degrees', 'the middle ten degrees', 'the last ten degrees'][FELT[pl]] };
  }

  /* ---------- The coming weeks and days: the Sun, Mercury and Venus over two months, the Moon over a week ----------
     Phaladeepika XXVI: the result of each planet in each house from the birth Moon (XXVI.9-25), its favourable houses
     (XXVI.1-2) and the obstruction (vedha) of a favourable transit by another planet in its vedha house (XXVI.3-8), with
     the verse's exceptions (no vedha between the Sun and Saturn, nor between the Moon and Mercury). Added in the
     obedience audit (2026-12-12): these rules were in the library but never shown. */
  function fastTransits(R, moonSign, from, siderealAt, level, natal) {
    var out = [], step = 6 * 3600e3, ALL = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
    var span = { Sun: 60, Mercury: 60, Venus: 60, Mars: 60, Moon: 7 };
    function house(lon, pl) { return mod(Math.floor(lon[pl] / 30) - moonSign, 12) + 1; }
    function blockedBy(pl, hse, lon) {
      var vh = R.gochara.vedha[pl] ? R.gochara.vedha[pl][String(hse)] : null; if (!vh) return [];
      return ALL.filter(function (q) { return q !== pl && !((pl === 'Sun' && q === 'Saturn') || (pl === 'Saturn' && q === 'Sun') || (pl === 'Moon' && q === 'Mercury') || (pl === 'Mercury' && q === 'Moon')) && house(lon, q) === vh; });
    }
    // Mars added on the owner's choice to read every transit rule (2026-12-12): XXVI.9-25 give its results house by house
    ['Sun', 'Mercury', 'Venus', 'Mars', 'Moon'].forEach(function (pl) {
      var end = from + span[pl] * 864e5, seg = null;
      for (var t = from; ; t += step) {
        var last = t >= end, lon = siderealAt(Math.min(t, end)), s = Math.floor(lon[pl] / 30);
        if (!seg || seg.sign !== s || last) {
          if (seg) { seg.end = Math.min(t, end); if (seg.end - seg.start >= 3600e3) { seg.felt = feltSpan(pl, seg, siderealAt); seg.stars = starPath(R, pl, seg, siderealAt, natal, level); seg.latta = lattaPath(R, pl, seg, siderealAt, natal, level); out.push(seg); } }
          if (last) break;
          var hse = house(lon, pl), good = has(R.gochara.good[pl] || [], hse), bl = good ? blockedBy(pl, hse, lon) : [], fx = (R.gochara_fx.planets[pl] || {})[String(hse)];
          var gj = gochara(R, pl, hse, lon, natal, bl, level);
          var text = fx ? (fx.pol === '-' && level === 'reserved' ? 'a time to go steadily' : fx.text) : '';
          var health = fx && fx.pol === '-' && fx.illness.length ? (level === 'reserved' ? null : level === 'candid' ? { kind: 'themes', list: themesOf(fx.illness, R) } : { kind: 'names', list: fx.illness.slice() }) : null;
          seg = { planet: pl, sign: s, house: hse, start: t, good: gj.outcome === 'good', houseGood: good, outcome: gj.outcome, mods: gj.mods, points: gj.points, blocked: bl, pol: fx ? fx.pol : '0', text: text, health: gj.outcome === 'nothing' ? null : health, source: R.gochara_fx.source + '; ' + R.gochara.source };
        }
      }
    });
    return out;
  }

  return { read: read, transits: transits, fastTransits: fastTransits, gochara: gochara, bav: bav, starPath: starPath, limbRow: limbRow, lattaPath: lattaPath, Ctx: Ctx, HOUSE_NAMES: HOUSE_NAMES };
});
