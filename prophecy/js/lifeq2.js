/* Ocean of Wisdom · Prophecy Engine · life questions, second set: your own home, the kind of work, the
   fields that suit you, name and fame, honours and power, vehicles, living abroad and the spiritual life.

   As with the first set, each tradition gives its own vote from its own texts, and nothing is averaged
   away. The sources are in prophecy/data/reading.json (life2, kp, nadi), compiled from prophecy/rules:
     Parashara - Phaladeepika V (work), XVI (houses), XXVII (ascetic yogas); BPHS 15, 21, 23; Brihat Jataka X, XV
     KP        - Readers III and VI: the cusp sub-lord and the houses it signifies
     Jaimini   - argala (BPHS 31) on the 4th and on the arudha lagna; the karakamsa (BPHS 33)
     Nadi      - Bhrigu Nandi Nadi karakas: Sun (government), Mars (land), Venus (vehicles), Saturn (work),
                 Rahu (foreign things), Ketu (religion and pilgrimage)
   Where the engine has to combine rules (buy or build, the modern field names, the grades), it says so on
   the page. Nothing here predicts death, imprisonment, caste or a child's sex; our back-tests found none
   of these methods better than chance, and the page says that too. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./calc.js'), require('./jaimini.js'), require('./lifeq.js'));
  else root.OOWLife2 = factory(root.OOWCalc, root.OOWJaimini, root.OOWLife);
})(typeof self !== 'undefined' ? self : this, function (C, Jm, L1) {
  'use strict';
  var BENEFIC = ['Jupiter', 'Venus', 'Mercury', 'Moon'], MALEFIC = ['Sun', 'Mars', 'Saturn', 'Rahu', 'Ketu'];
  var ASPECTS = { Mars: [4, 7, 8], Jupiter: [5, 7, 9], Saturn: [3, 7, 10] };
  // switch node_aspects (config.js): BPHS 26 gives the nodes the 7th only; P.S. Sastri's note adds the 5th, 9th and 12th
  function cfgNodes() { var K = typeof module === 'object' && module.exports ? require('./config.js') : (typeof self !== 'undefined' ? self.OOWConfig : null); return K && K.get('node_aspects') === '5_7_9_12'; }
  function aspList(p) { return ASPECTS[p] || ((p === 'Rahu' || p === 'Ketu') && cfgNodes() ? [5, 7, 9, 12] : [7]); }
  var KT = [1, 4, 5, 7, 9, 10], DUS = [6, 8, 12];
  var DIG = { exalted: 5, moolatrikona: 4, 'own sign': 3, "friend's sign": 2, "neutral's sign": 1, "enemy's sign": 0, debilitated: -1 };
  function mod(a, n) { return ((a % n) + n) % n; }
  function has(l, x) { return l.indexOf(x) >= 0; }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function clamp(v) { return v > 0 ? 1 : v < 0 ? -1 : 0; }
  function navSign(lon) { return Math.floor(mod(lon, 360) / (30 / 9)) % 12; }

  function Kit(o) {
    var k = this, ch = o.chart;
    this.o = o; this.ch = ch; this.kp = o.kp; this.J = o.jm; this.nd = o.nd; this.ndApi = o.ndApi; this.R = o.R; this.rd = o.rd; this.level = o.level;
    this.known = !ch.ascendant.chandra; this.lagna = ch.ascendant.sign; this.P = {}; this.sign = {};
    ch.planets.forEach(function (p) { k.P[p.name] = p; k.sign[p.name] = p.sign; });
  }
  Kit.prototype.hs = function (h, ref) { return mod((ref === undefined ? this.lagna : ref) + h - 1, 12); };
  Kit.prototype.lord = function (h, ref) { return C.SIGN_LORD[this.hs(h, ref)]; };
  Kit.prototype.houseOf = function (p, ref) { return mod(this.sign[p] - (ref === undefined ? this.lagna : ref), 12) + 1; };
  Kit.prototype.inH = function (h, ref) { var s = this.hs(h, ref), k = this; return C.GRAHAS.filter(function (p) { return k.sign[p] === s; }); };
  Kit.prototype.dig = function (p) { var d = (this.P[p] || {}).dignity; return d in DIG ? DIG[d] : 1; };
  Kit.prototype.strong = function (p) { return this.dig(p) >= 3; };
  Kit.prototype.aspects = function (p, s) { var ps = this.sign[p]; return aspList(p).some(function (h) { return mod(ps + h - 1, 12) === s; }); };
  Kit.prototype.touches = function (p, h, ref) {         // a planet in the house, aspecting it, or with its lord
    var s = this.hs(h, ref); if (this.sign[p] === s) return 'in the ' + ord(h);
    if (this.aspects(p, s)) return 'aspecting the ' + ord(h);
    var l = this.lord(h, ref); if (l !== p && this.sign[p] === this.sign[l]) return 'with the ' + ord(h) + ' lord';
    return null;
  };
  Kit.prototype.sig = function (p) { return this.kp ? (this.kp.sig[p] || []) : []; };
  Kit.prototype.cuspSub = function (n) { return this.kp ? this.kp.cusps[n - 1].sub : null; };
  function ord(n) { return n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'); }
  function tone(a) { return a && a.tone === '+' ? 1 : a && a.tone === '−' ? -1 : 0; }
  function tally(votes) {
    var p = votes.filter(function (x) { return x.v > 0; }).length, m = votes.filter(function (x) { return x.v < 0; }).length, n = votes.length;
    return { plus: p, minus: m, n: n, verdict: !n ? 'unknown' : p >= Math.ceil(n / 2) && m === 0 ? 'promised' : p > m ? 'promised-delay' : m > p ? 'obstacles' : 'mixed',
      count: p + ' of ' + n + ' traditions lean yes' + (m ? ', ' + m + ' see obstacles' : '') };
  }
  function nadiVote(k, karaka, what) {
    if (!k.nd) return null;
    var r = k.ndApi.karaka(k.nd, karaka);
    return { trad: 'Nadi', v: r.tone === 'good' ? 1 : r.tone === 'bad' ? -1 : 0,
      text: karaka + ', the karaka of ' + what + ', has ' + { good: 'friendly', mixed: 'mixed', bad: 'unfriendly' }[r.tone] + ' company (Bhrigu Nandi Nadi)' };
  }
  function kpVote(k, cusp, set, what, src) {
    if (!k.kp) return null;
    var sub = k.cuspSub(cusp), s = k.sig(sub), hit = set.filter(function (h) { return has(s, h); });
    return { trad: 'KP', v: hit.length >= 2 ? 1 : hit.length === 1 ? 0 : -1, hits: hit, sub: sub,
      text: 'the ' + ord(cusp) + ' cusp sub-lord ' + sub + ' signifies ' + (hit.length ? 'houses ' + hit.join(', ') : 'none') + ' of ' + set.join(', ') + ' (' + what + '; ' + src + ')' };
  }

  /* ---------- Your own home ---------- */
  function home(k) {
    var V = k.R.life2.verses, votes = [], notes = [];
    if (k.known) {
      var l4 = k.lord(4), l10 = k.lord(10), sc = tone(k.rd.areas[3]), why = [];
      if (k.dig(l4) >= 3 || navSign(k.P[l4].lon) === k.sign[l4]) { sc++; why.push('the 4th lord ' + l4 + ' is strong (' + V['BPHS 15.3'].source + ': land, vehicles and a home)'); }
      if (k.sign[l4] === k.sign[l10] && has(KT, k.houseOf(l4))) { sc++; why.push('the 4th and 10th lords are together in a good house (' + V['BPHS 15.4'].source + ': beautiful houses)'); }
      if (has([1, 4], k.houseOf(l4)) && has([1, 4], k.houseOf('Venus'))) { sc++; why.push('the 4th lord and Venus are in the Lagna or 4th (' + V['XVI.13'].source + ')'); }
      if (has(DUS, k.houseOf(l4))) { sc--; why.push('the 4th lord is in the ' + ord(k.houseOf(l4)) + ' (' + V['XVI.14'].source + ')'); }
      if (['Rahu', 'Saturn'].some(function (p) { return k.houseOf(p) === 4 && k.sign[l4] === k.sign[p]; })) { sc--; why.push((k.level === 'reserved' ? 'an older house that needs care' : 'Rahu or Saturn in the 4th with its lord: an older house that needs repair') + ' (' + V['XVI.14'].source + ')'); }
      votes.push({ trad: 'Parashara', v: clamp(sc), text: why.length ? why.join('; ') : 'the 4th house reads ' + (k.rd.areas[3].tone || 'quiet') + ', with no special verse' });
    }
    var kv = kpVote(k, 4, [4, 11, 12], 'owning a building', 'Reader III'); if (kv) votes.push(kv);
    if (k.J && k.known) {
      var a = Jm.argala(k.J, k.hs(4)), jv = a.ben.length > a.mal.length ? 1 : a.mal.length > a.ben.length ? -1 : 0;
      votes.push({ trad: 'Jaimini', v: jv, text: 'argala on the 4th, the house of homes (BPHS 31): ' + (a.ben.length ? 'benefic ' + a.ben.join(', ') : '') + (a.ben.length && a.mal.length ? '; ' : '') + (a.mal.length ? 'malefic ' + a.mal.join(', ') : '') + (!a.ben.length && !a.mal.length ? 'none unobstructed' : '') });
    }
    var nv = nadiVote(k, 'Mars', 'land and property'); if (nv) votes.push(nv);
    var t = tally(votes);
    var label = { promised: 'A home of your own is promised', 'promised-delay': 'A home of your own, after effort or some delay', mixed: 'Mixed: the traditions do not agree',
      obstacles: k.level === 'reserved' ? 'The texts see delays; steady saving helps' : 'The texts see obstacles to owning property', unknown: 'Not enough to judge' }[t.verdict];

    // Buy or build (engine reading from the karakas): Mars (land, building) and Saturn (construction and labour)
    // point to building; Venus and the Moon (comforts, a ready home) and Mercury (trade, real estate) to buying.
    var bb = null;
    if (k.known) {
      var bld = ['Mars', 'Saturn'].map(function (p) { var w = k.touches(p, 4); return w ? p + ' ' + w : null; }).filter(Boolean);
      var buy = ['Venus', 'Moon', 'Mercury'].map(function (p) { var w = k.touches(p, 4); return w ? p + ' ' + w : null; }).filter(Boolean);
      var choice = bld.length > buy.length ? 'build' : buy.length > bld.length ? 'buy' : bld.length ? 'either' : null;
      bb = { choice: choice, label: { build: 'Build, or buy land and build', buy: 'Buy a ready home', either: 'Either: the signs point both ways' }[choice] || 'No clear sign either way',
        why: (bld.length ? 'towards building: ' + bld.join(', ') : '') + (bld.length && buy.length ? '; ' : '') + (buy.length ? 'towards buying: ' + buy.join(', ') : '') };
    }
    // Native place or away
    var nat = 0, away = 0, place = [];
    if (k.known) {
      var ll = k.lord(1), comp = C.GRAHAS.filter(function (p) { return p !== ll && k.sign[p] === k.sign[ll]; })[0];
      if (comp) {
        var cp = k.P[comp], mode = cp.sign % 3;
        if (cp.dignity === 'own sign' || cp.dignity === 'moolatrikona') { nat++; place.push(comp + ', with the Lagna lord, is in its own sign: one\'s native place (' + V['XVI.3'].source + ')'); }
        else if (mode === 0) { away++; place.push(comp + ', with the Lagna lord, is in a movable sign: often on the move (' + V['XVI.3'].source + ')'); }
        else if (mode === 1) { nat++; place.push(comp + ', with the Lagna lord, is in a fixed sign: settled in one place (' + V['XVI.3'].source + ')'); }
      }
      var l10b = k.lord(10), s10 = k.hs(10), own10 = k.sign[l10b] === s10 || k.aspects(l10b, s10);
      var others10 = C.GRAHAS.filter(function (p) { return p !== l10b && (k.sign[p] === s10 || k.aspects(p, s10)); });   // every planet aspects the 7th (BPHS 26.2-5)
      if (own10 && !others10.length) { nat++; place.push('the 10th is held or aspected by its own lord only: earning in your own country (Phaladeepika V.9)'); }
      else if (others10.length && !own10) { away++; place.push('the 10th is held or aspected by other planets (' + others10.join(', ') + '): earning away from home (Phaladeepika V.9)'); }
    }
    if (k.kp) {
      var s4 = k.sig(k.cuspSub(4));
      if (has(s4, 12) || has(s4, 9) || has(s4, 3)) { away++; place.push('KP: the 4th cusp sub-lord also signifies ' + [3, 9, 12].filter(function (h) { return has(s4, h); }).join(', ') + ' (distance from home; Reader III, change of residence 3, 9, 12)'); }
      else if (has(s4, 4) || has(s4, 2)) { nat++; place.push('KP: the 4th cusp sub-lord signifies the home houses without 3, 9 or 12'); }
    }
    var where = nat > away ? 'native' : away > nat ? 'away' : place.length ? 'either' : null;
    var whereLabel = { native: 'Most likely in your native place', away: 'Most likely away from your native place, where your work takes you', either: 'Either: the signs point both ways' }[where] || 'No clear sign either way';
    return { votes: votes, verdict: t.verdict, label: label, count: t.count, buyBuild: bb, where: where, whereLabel: whereLabel, place: place };
  }

  /* ---------- Kind of work and the fields that suit you ---------- */
  function tenthLords(k) {
    var refs = [];
    if (k.known) refs.push(['the Lagna', k.lagna]);
    refs.push(['the Moon', k.sign.Moon], ['the Sun', k.sign.Sun]);
    return refs.map(function (r) { var l = C.SIGN_LORD[mod(r[1] + 9, 12)], ns = navSign(k.P[l].lon); return { from: r[0], lord: l, nav: ns, navLord: C.SIGN_LORD[ns], strength: k.dig(l) }; })
      .sort(function (a, b) { return b.strength - a.strength; });
  }
  function work(k) {
    var W = k.R.life2.work, votes = [], tl = tenthLords(k), lead = tl[0];
    // Parashara: Phaladeepika V.2 (Sun: service under a ruler), V.6 (Jupiter: royal favour); Mercury and Venus trade and
    // the arts; Saturn service and labour. With the 10th itself: the Sun there points to government, the 7th lord there to business.
    var g = 0, b = 0, s = 0, pw = [];
    // The owner's decision C (2026-12-12; audits/WORK_RULE_RESEARCH.md): all three navamsa lords count (Bhattotpala on
    // Brihat Jataka X.1); the strongest leads (Phaladeepika V.1; Raman, How to Judge II ch. XIV); lords of equal strength
    // give a blend (Raman). Strength is sign dignity, as before.
    var KIND = function (n) { return n === 'Sun' || n === 'Jupiter' ? 'g' : n === 'Mercury' || n === 'Venus' ? 'b' : 's'; };
    var WHAT = { g: function (n) { return n === 'Sun' ? 'service under a ruler' : 'royal favour'; }, b: function () { return 'trade, writing or the arts'; }, s: function () { return 'work for and with others'; } };
    var tied = tl.filter(function (l) { return l.strength === lead.strength; }), kinds = uniq(tied.map(function (l) { return KIND(l.navLord); }));
    var blend = kinds.length > 1;
    (blend ? tied : [lead]).forEach(function (l) {
      var kd = KIND(l.navLord); if (kd === 'g') g += 2; else if (kd === 'b') b += 2; else s += 2;
      pw.push((blend ? 'the 10th lord ' : 'the strongest 10th lord, ') + l.lord + ' (from ' + l.from + '), is in a ' + C.SIGNS[l.nav] + ' navamsa ruled by ' + l.navLord + ': ' + WHAT[kd](l.navLord) + ' (Phaladeepika V)');
    });
    if (blend) pw.push('these 10th lords are of equal strength, so their influences blend and more than one line of work may show (Raman)');
    var tenth = k.known ? k.inH(10) : k.inH(10, k.sign.Moon);
    if (has(tenth, 'Sun')) { g++; pw.push('the Sun in the 10th (government and authority)'); }
    if (k.known && (k.houseOf(k.lord(7)) === 10 || k.houseOf(k.lord(10)) === 7)) { b++; pw.push('the 7th and 10th lords are linked (partnership and trade)'); }
    if (k.known && (k.houseOf(k.lord(6)) === 10 || k.houseOf(k.lord(10)) === 6)) { s++; pw.push('the 6th and 10th lords are linked (service)'); }
    var pk = g > b && g > s ? 'government' : b > g && b > s ? 'business' : s > g && s > b ? 'private' : 'mixed';
    votes.push({ trad: 'Parashara', kind: pk, text: pw.join('; ') });
    if (k.kp) {
      var sub = k.cuspSub(10), si = k.sig(sub), job = [2, 6, 10].filter(function (h) { return has(si, h); }), bus = [2, 7, 10].filter(function (h) { return has(si, h); });
      var gov = has(k.sig('Sun'), 10) || sub === 'Sun' || k.kp.planets[sub].star === 'Sun';
      var kk = has(si, 6) && !has(si, 7) ? (gov ? 'government' : 'private') : has(si, 7) && !has(si, 6) ? 'business' : job.length > bus.length ? (gov ? 'government' : 'private') : bus.length > job.length ? 'business' : 'mixed';
      votes.push({ trad: 'KP', kind: kk, text: 'the 10th cusp sub-lord ' + sub + ' signifies ' + (si.filter(function (h) { return has([2, 6, 7, 10, 11], h); }).join(', ') || 'none of 2, 6, 7, 10, 11') + ' (service 2, 6, 10; business 2, 7, 10: Reader III)' + (gov ? '; the Sun signifies the 10th (government)' : '') });
    }
    if (k.nd) {
      var R = k.ndApi.karaka(k.nd, 'Saturn'), comp = R.around.filter(function (x) { return x.place === 'with it' || /7th/.test(x.place); }).map(function (x) { return x.planet; });
      var nk = has(comp, 'Sun') ? 'government' : (has(comp, 'Mercury') || has(comp, 'Venus')) ? 'business' : 'private';
      votes.push({ trad: 'Nadi', kind: nk, text: 'Saturn, the karaka of work, ' + (comp.length ? 'has ' + comp.join(' and ') + ' with or opposite it' : 'stands alone') + (nk === 'government' ? ' (the Sun: government)' : nk === 'business' ? ' (Mercury or Venus: trade)' : '') + ' (Bhrigu Nandi Nadi)' });
    }
    var cnt = { government: 0, private: 0, business: 0 };
    votes.forEach(function (v) { if (cnt[v.kind] !== undefined) cnt[v.kind]++; });
    var top = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; }), lead2 = cnt[top[0]] > cnt[top[1]] ? top[0] : 'mixed';
    var LBL = { government: 'Government service', private: 'A salaried job in the private sector', business: 'Your own business or independent work', mixed: 'Mixed: the traditions point different ways' };
    votes.forEach(function (v) { v.v = 0; v.text = LBL[v.kind] + ': ' + v.text; });
    // Brihat Jataka X.1, first half: planets in the 10th from the Lagna or the Moon give income through the father,
    // the mother, an opponent, a friend, a brother, the wife or a servant, by the planet (Sun to Saturn). Worded for
    // everyone: 'a sibling' and 'the spouse'.
    var SRC = { Sun: 'the father', Moon: 'the mother', Mars: 'an opponent or rival', Mercury: 'a friend', Jupiter: 'a sibling', Venus: 'the spouse', Saturn: 'people who work for you' };
    var sources = [];
    [['the Lagna', k.known ? k.lagna : null], ['the Moon', k.sign.Moon]].forEach(function (r) {
      if (r[1] === null) return;
      C.GRAHAS.slice(0, 7).forEach(function (p) { if (k.sign[p] === mod(r[1] + 9, 12)) sources.push({ planet: p, from: r[0], through: SRC[p] }); });
    });
    // Garga, quoted by Bhattotpala: each of these gives in its own dasha. The years of each planet's Vimshottari maha dasha.
    var yr = function (ms) { return new Date(ms).getUTCFullYear(); }, md = ((k.ch.dasha || {}).periods || []);
    // Clipped to working ages, 16 to 75 (the engine's usual limit for timing; no life span is implied).
    var Y = 365.25 * 864e5, a0 = k.ch.utcMs + 16 * Y, a1 = k.ch.utcMs + 75 * Y;
    var whenOf = function (p) { var d = md.filter(function (x) { return x.lord === p; })[0]; if (!d) return null; var f = Math.max(d.start, a0), t = Math.min(d.end, a1); return f < t ? { from: yr(f), to: yr(t) } : null; };
    var timing = uniq(sources.map(function (x) { return x.planet; }).concat(tl.map(function (l) { return l.navLord; })))
      .map(function (p) { return { planet: p, dasha: whenOf(p) }; }).filter(function (x) { return x.dasha; })
      .sort(function (a, b2) { return a.dasha.from - b2.dasha.from; });
    return { votes: votes, kind: lead2, label: LBL[lead2], counts: cnt, lead: lead, lords: tl, blend: blend, sources: sources, timing: timing };
  }
  var FIELDS = [
    ['Government, administration and public service', /government|administration|ruler|authority|politic|audit|official/],
    ['Teaching, research and law', /teach|universit|law|judici|scripture|shastra|research|learned|scholar|doctorate/],
    ['Writing, publishing and media', /writ|publish|journal|editing|media|communication|poetry|clerical|publicity/],
    ['Arts, acting, music and film', /\barts?\b|music|dance|film|cinema|entertainment|acting|fashion|beauty|design|perfume/],
    ['Business, trade and finance', /business|trade|commerce|financ|bank|money-lending|brokerage|account|insurance|sales|treasury|commission/],
    ['Medicine, health and care', /medic|surgery|nursing|health|pharm|\bcare\b|hospital|maternity/],
    ['Engineering, technology and construction', /engineer|construction|technolog|electric|electronic|mining|metal|\bIT\b|mines|minerals/],
    ['Defence, police and sport', /defence|military|police|security|weapon|battle|sport|uniform|navy/],
    ['Land, agriculture and food', /\bland\b|agricultur|farm|food|dairy|cattle|real estate|cooking|fruit|roots/],
    ['Travel, shipping and hospitality', /travel|shipping|hotel|restaurant|hospitality|transport|export|journeys/],
    ['Spiritual, religious and advisory work', /spiritual|relig|priest|mantra|pilgrim|astrolog|occult|advis|counsel/]
  ];
  function fields(k, wk) {
    var W = k.R.life2.work, score = {}, why = {};
    function add(text, w, src) { FIELDS.forEach(function (f) { if (f[1].test(text)) { score[f[0]] = (score[f[0]] || 0) + w; (why[f[0]] = why[f[0]] || []).push(src); } }); }
    wk.lords.forEach(function (l) { var e = W.by[l.navLord], top = l.strength === wk.lead.strength; if (e) add(e.text + ' ' + e.modern, top ? 3 : 1, (top ? (wk.blend ? 'Phaladeepika V and Raman (a 10th lord of equal top strength, from ' : 'Phaladeepika V (strongest 10th lord, from ') + l.from + ', ' : 'Brihat Jataka X.1 with Bhattotpala (10th lord from ' + l.from + ', ') + l.navLord + ' navamsa)'); });
    if (k.nd) {
      var N = k.R.nadi, sat = k.ndApi.karaka(k.nd, 'Saturn');
      if (N.saturn_in_sign[C.SIGNS[k.sign.Saturn]]) add(N.saturn_in_sign[C.SIGNS[k.sign.Saturn]], 1, 'Nadi summary, IJCRME 2022 (Saturn in ' + C.SIGNS[k.sign.Saturn] + ')');
      sat.around.filter(function (x) { return x.place === 'with it' || /7th|same direction/.test(x.place); }).forEach(function (x) { if (N.planet_fields[x.planet]) add(N.planet_fields[x.planet], 1, 'Nadi summary, IJCRME 2022 (' + x.planet + ' with Saturn)'); });
    }
    if (k.kp) {
      var s2 = k.sig(k.cuspSub(2));
      (k.R.kp.second || []).forEach(function (r) { if (r.houses.length === 2 && r.houses[0] === 2 && has(s2, r.houses[1]) && !r.illness.length) add(r.text, 1, 'KP (2nd cusp sub-lord: houses ' + r.houses.join(' and ') + ')'); });
    }
    if (k.J) { var am = k.J.karakas.AmK, e2 = W.by[am]; if (e2) add(e2.modern, 1, 'Jaimini (' + am + ' is the Amatyakaraka, the karaka of career)'); }
    var list = Object.keys(score).sort(function (a, b) { return score[b] - score[a]; }).slice(0, 4).map(function (f) { return { field: f, score: score[f], why: uniq(why[f]) }; });
    var lead = W.by[wk.lead.navLord];
    return { list: list, classical: lead ? lead.text : '', modern: lead ? lead.modern : '', navLord: wk.lead.navLord, source: W.source };
  }

  /* ---------- Name and fame; honours and power ---------- */
  function rajaYogas(k) { return (k.rd.yogas || []).filter(function (y) { return /raja|yogakaraka|mahapurusha|ruchaka|bhadra|hamsa|malavya|sasa|gajakesari|neecha/.test(y.id); }); }
  function fame(k) {
    var V = k.R.life2.verses, votes = [];
    if (k.known) {
      var sc = 0, why = [], l10 = k.lord(10), ll = k.lord(1);
      var ben10 = k.inH(10).some(function (p) { return has(BENEFIC, p); });
      if ((ben10 && k.strong(l10) && has(KT, k.houseOf(l10))) || k.houseOf(ll) === 10) { sc += 2; why.push('a benefic in the 10th with a strong 10th lord, or the Lagna lord in the 10th: widely respected and renowned (' + V['XVI.27'].source + ')'); }
      if (has(KT, k.houseOf(ll)) && k.dig(ll) >= 3) { sc++; why.push('the Lagna lord is strong in a kendra or trikona: honour and praise from those in power (' + V['XVI.2'].source + ')'); }
      var ry = rajaYogas(k); if (ry.length) { sc += ry.length >= 3 ? 2 : 1; why.push('yogas of standing: ' + ry.slice(0, 4).map(function (y) { return y.name; }).join(', ')); }
      votes.push({ trad: 'Parashara', v: Math.min(2, sc) - (sc ? 0 : 1), text: why.join('; ') || 'no verse of renown applies' });
    }
    if (k.kp) {
      var sa = k.sig(k.cuspSub(1)), pub = has(sa, 10) && has(sa, 11);
      votes.push({ trad: 'KP', v: pub ? 1 : has(sa, 10) ? 0 : -1, text: 'the ascendant sub-lord ' + k.cuspSub(1) + (has(sa, 10) ? ' signifies the 10th (Reader III: honour, awards, prestige, public rise)' : ' does not signify the 10th') + (pub ? ' and the 11th' : '') });
    }
    if (k.J) {
      var a = Jm.argala(k.J, k.J.al);
      votes.push({ trad: 'Jaimini', v: a.ben.length > a.mal.length ? 1 : a.ben.length || a.mal.length ? 0 : -1, text: 'argala on the arudha lagna, your image in the world (BPHS 31: fame and fortune): ' + (a.ben.length ? 'benefic ' + a.ben.join(', ') : '') + (a.ben.length && a.mal.length ? '; ' : '') + (a.mal.length ? 'malefic ' + a.mal.join(', ') : '') + (!a.ben.length && !a.mal.length ? 'none unobstructed' : '') });
    }
    var nv = nadiVote(k, 'Sun', 'status and authority'); if (nv) votes.push(nv);
    var tot = votes.reduce(function (s, x) { return s + x.v; }, 0), n = votes.length;
    var g = !n ? null : tot >= n + 1 ? 0 : tot >= 1 ? 1 : tot >= -1 ? 2 : 3;
    var GR = [['Wide public recognition', 'a name known well beyond your own field'], ['Known and respected in your field', 'a good name among those who know your work'],
      ['Respected in your own circle', 'recognition among family, friends and colleagues'], [k.level === 'reserved' ? 'A quieter path, valued by those close to you' : 'A private life rather than public fame', 'contentment away from the spotlight']];
    return { votes: votes, grade: g, label: g === null ? 'Not enough to judge' : GR[g][0], gloss: g === null ? '' : GR[g][1] };
  }
  function power(k, wk) {
    var V = k.R.life2.verses, out = [];
    function item(id, title, pts, why) { out.push({ id: id, title: title, points: pts, grade: pts >= 3 ? 'strong' : pts >= 2 ? 'some' : 'few', label: pts >= 3 ? 'Strong indications' : pts >= 2 ? 'Some indications' : 'Few indications', why: why }); }
    var ry = k.known ? rajaYogas(k) : [];
    // Government honours and awards
    var p1 = 0, w1 = [];
    if (k.known && has([10, 11], k.houseOf('Sun')) && k.dig('Sun') >= 2) { p1 += 2; w1.push('the Sun, the karaka of authority, is well placed in the ' + ord(k.houseOf('Sun'))); }
    // BPHS 21.8 gives honour, wealth and courage for its first condition only; its other two (the 11th lord in the 10th
    // with the 10th lord in the lagna, or the 10th and 11th lords together in a kendra) give 'a happy life' (Phase 3).
    if (k.known && k.dig(k.lord(10)) === 5 && k.sign.Jupiter === k.sign[k.lord(10)] && k.houseOf(k.lord(9)) === 10) { p1++; w1.push('the 10th lord is exalted with Jupiter and the 9th lord is in the 10th (' + V['BPHS 21.8'].source + ': honour, wealth and courage)'); }
    if (k.kp) { var sa = k.sig(k.cuspSub(1)); if (has(sa, 10)) { p1++; w1.push('KP: the ascendant sub-lord signifies the 10th (Reader III: honour, awards)'); } }
    if (k.nd && k.ndApi.karaka(k.nd, 'Sun').tone === 'good') { p1++; w1.push('Nadi: the Sun has friendly company'); }
    item('honours', 'Government honours and awards', p1, w1);
    // High office in government
    var p2 = wk.kind === 'government' ? 1 : 0, w2 = wk.kind === 'government' ? ['the work reading leans to government service'] : [];
    if (ry.length) { p2 += ry.length >= 2 ? 2 : 1; w2.push('yogas of standing: ' + ry.slice(0, 3).map(function (y) { return y.name; }).join(', ')); }
    if (k.kp) { var s10 = k.sig(k.cuspSub(10)), pr = [2, 6, 10, 11].filter(function (h) { return has(s10, h); }); if (pr.length >= 3) { p2++; w2.push('KP: the 10th cusp sub-lord signifies ' + pr.join(', ') + ' (Reader III: promotion)'); } }
    item('office', 'A high position in government', p2, w2);
    // Politics (KP Reader III: Jupiter, Mercury, Mars and Saturn signifying 1, 6, 9, 10, 11)
    var p3 = 0, w3 = [];
    if (k.kp) { var pol = ['Jupiter', 'Mercury', 'Mars', 'Saturn'].filter(function (p) { return [1, 6, 9, 10, 11].filter(function (h) { return has(k.sig(p), h); }).length >= 3; }); if (pol.length >= 2) { p3 += pol.length >= 3 ? 2 : 1; w3.push('KP: ' + pol.join(', ') + ' signify three or more of houses 1, 6, 9, 10, 11 (Reader III: political success)'); } }
    if (ry.length) { p3++; w3.push('yogas of standing in the chart'); }
    if (k.known && ['Sun', 'Mars', 'Saturn', 'Rahu'].filter(function (p) { return k.houseOf(p) === 10 || k.houseOf(p) === 11; }).length >= 2) { p3++; w3.push('two or more of the Sun, Mars, Saturn and Rahu in the 10th or 11th (houses of action and gain)'); }
    item('politics', 'A powerful position in politics', p3, w3);
    return out;
  }

  /* ---------- Vehicles, living abroad, the spiritual life ---------- */
  function vehicles(k) {
    var V = k.R.life2.verses, votes = [];
    if (k.known) {
      var l4 = k.lord(4), sc = 0, why = [];
      if (k.dig(l4) >= 3) { sc++; why.push('the 4th lord ' + l4 + ' is strong (' + V['BPHS 15.3'].source + ')'); }
      if (has([1, 4], k.houseOf(l4)) && has([1, 4], k.houseOf('Venus'))) { sc++; why.push('the 4th lord and Venus in the Lagna or 4th (' + V['XVI.13'].source + ': vehicles)'); }
      // BPHS 20.29: the Lagna and 9th lords exchanged (each in the other's house) with Jupiter in the 7th - gains of wealth and
      // vehicles (obedience audit, 2026-12-12: in the library, never used until now)
      if (k.houseOf(k.lord(1)) === 9 && k.houseOf(k.lord(9)) === 1 && k.lord(1) !== k.lord(9) && k.houseOf('Jupiter') === 7) { sc++; why.push('the Lagna and 9th lords have exchanged houses and Jupiter is in the 7th (' + V['BPHS 20.29'].source + ': wealth and vehicles)'); }
      if (k.dig('Venus') <= 0) { sc--; why.push('Venus is ' + (k.P.Venus.dignity === 'debilitated' ? 'debilitated' : 'in an enemy sign')); }
      votes.push({ trad: 'Parashara', v: clamp(sc), text: why.join('; ') || 'no special verse; the 4th house reads ' + (k.rd.areas[3].tone || 'quiet') });
    }
    var kv = kpVote(k, 4, [4, 9, 10, 11], 'vehicles', 'Reader III'); if (kv) votes.push(kv);
    var nv = nadiVote(k, 'Venus', 'comforts and vehicles'); if (nv) votes.push(nv);
    var t = tally(votes);
    return { votes: votes, verdict: t.verdict, count: t.count, label: { promised: 'Comforts and vehicles are promised', 'promised-delay': 'Vehicles and comforts, with some effort', mixed: 'Mixed: the traditions do not agree', obstacles: k.level === 'reserved' ? 'Modest comforts, chosen with care' : 'The texts see few vehicles or comforts', unknown: 'Not enough to judge' }[t.verdict] };
  }
  function abroad(k) {
    var V = k.R.life2.verses, votes = [];
    if (k.known) {
      var s12 = k.hs(12), l12 = k.lord(12), mal = MALEFIC.filter(function (p) { return k.sign[p] === s12 || k.sign[p] === k.sign[l12] && p !== l12; });
      var sc = mal.length ? 1 : 0, why = mal.length ? ['malefics (' + mal.join(', ') + ') with the 12th or its lord: travel to distant lands (' + V['BPHS 23.11–12'].source + ')'] : [];
      if (has([9, 12], k.houseOf('Rahu'))) { sc++; why.push('Rahu, the karaka of foreign things, in the ' + ord(k.houseOf('Rahu'))); }
      if (has([6, 8, 12], k.houseOf(k.lord(4))) || k.houseOf(k.lord(1)) === 12) { sc++; why.push('the 4th or Lagna lord in a house of distance (6, 8 or 12)'); }
      var ben12 = BENEFIC.filter(function (p) { return k.sign[p] === s12 || (k.sign[p] === k.sign[l12] && p !== l12); });
      votes.push({ trad: 'Parashara', v: sc >= 2 ? 1 : sc === 1 ? 0 : -1, text: why.join('; ') || (ben12.length ? 'benefics (' + ben12.join(', ') + ') with the 12th or its lord: travel within your own country (' + V['BPHS 23.11–12'].source + ')' : 'the 12th and its lord show no sign of distant lands (' + V['BPHS 23.11–12'].source + ')') });
    }
    if (k.kp) {
      var best = [9, 12].map(function (c) { return kpVote(k, c, [3, 9, 12], 'overseas', 'Reader VI'); }).sort(function (a, b) { return b.hits.length - a.hits.length; })[0];
      votes.push(best);
    }
    if (k.nd) {
      var comp = ['Moon', 'Saturn'].filter(function (p) { return [0, 6].some(function (o) { return k.sign.Rahu === mod(k.sign[p] + o, 12); }); });
      votes.push({ trad: 'Nadi', v: comp.length ? 1 : 0, text: comp.length ? 'Rahu (foreign things) with or opposite ' + comp.join(' and ') + ' (the mind and travel; work): life or work abroad (Bhrigu Nandi Nadi)' : 'Rahu is not with the Moon or Saturn: no special sign of foreign residence (Bhrigu Nandi Nadi)' });
    }
    var t = tally(votes);
    return { votes: votes, verdict: t.verdict, count: t.count, label: { promised: 'Likely to live or work abroad for a time', 'promised-delay': 'Travel and work abroad is likely; a settled life abroad is less certain', mixed: 'Mixed: travel abroad, with your base most likely at home', obstacles: 'Mainly in your own country', unknown: 'Not enough to judge' }[t.verdict] };
  }
  function spiritual(k) {
    var votes = [];
    if (k.known) {
      var sc = tone(k.rd.areas[8]), why = [];
      var counts = {}; C.GRAHAS.forEach(function (p) { if (p !== 'Rahu' && p !== 'Ketu') counts[k.sign[p]] = (counts[k.sign[p]] || 0) + 1; });
      var grp = Object.keys(counts).filter(function (s) { return counts[s] >= 4; })[0];
      if (grp !== undefined) {
        // Strength required (owner, 2026-12-11, by the core values): BPHS 79.2-3 ('four or more planets possessed of
        // strength'), Brihat Jataka XV.1 ('powerful'; Iyer: with none powerful there is no such yoga) and the oldest text,
        // Yavanajataka 22.1-2 (initiations as many as the strong planets) agree; only Phaladeepika XXVII.2 asks for four in
        // one house alone, and its view is still stated. Strength is Varahamihira's own (Brihat Jataka II.19-21,
        // bjStrength below). The texts' ascetic orders are not named: the owner's rule is no religion predictions.
        var B = bjStrength(k), group = SEVEN.filter(function (p) { return k.sign[p] === +grp; });
        var powerful = group.filter(function (p) { return B[p].powerful; });
        var top = group.slice().sort(function (a, b) { return B[b].count - B[a].count || NAISARGIKA.indexOf(a) - NAISARGIKA.indexOf(b); })[0];
        if (powerful.length) sc += 2;
        var t = 'four or more planets in one sign (' + group.join(', ') + '). BPHS 79.2-3, Brihat Jataka XV.1 and the oldest text, Yavanajataka 22, make this a yoga of renunciation only when the planets are strong (measured here by Brihat Jataka II.19-21): ';
        if (!powerful.length) t += 'none of them is, so by these books the yoga does not form. Phaladeepika XXVII.2 alone counts four planets in one sign without strength, as a strong inner calling';
        else {
          t += powerful.join(', ') + (powerful.length > 1 ? ' are' : ' is') + ', so the yoga forms (Phaladeepika XXVII.2 agrees); the strongest is ' + top + ' (' + B[top].kinds.join(', ') + ')';
          var war = (k.ch.wars || C.planetaryWars(k.ch.planets)).filter(function (w) { return w.loser === top; })[0];
          var seen = SEVEN.some(function (p) { return p !== top && k.aspects(p, k.sign[top]); });
          if (k.P[top].combust) t += '. But ' + top + ' is combust: reverence for the renunciate path without taking it up (Brihat Jataka XV.2)';
          else if (war) t += '. But ' + top + ' is defeated in planetary war by ' + war.winner + ' (BPHS 79.9): ' + (seen ? 'a strong wish for it that is not fulfilled (Brihat Jataka XV.2)' : 'it is taken up and later left (Brihat Jataka XV.1)');
        }
        why.push(t);
      }
      var b12 = k.inH(12).filter(function (p) { return has(BENEFIC, p); });
      if (b12.length && (k.dig(k.lord(12)) === 5 || C.GRAHAS.some(function (p) { return has(BENEFIC, p) && k.sign[p] === k.sign[k.lord(12)]; }))) { sc++; why.push('a benefic in the 12th with its lord exalted or with a benefic (BPHS 23.10: liberation)'); }
      if (k.houseOf('Ketu') === 12 || k.houseOf('Jupiter') === 9) { sc++; why.push(k.houseOf('Ketu') === 12 ? 'Ketu in the 12th' : 'Jupiter in the 9th'); }
      votes.push({ trad: 'Parashara', v: clamp(sc), text: why.join('; ') || 'the 9th house, of dharma and pilgrimage, reads ' + (k.rd.areas[8].tone || 'quiet') });
    }
    if (k.J) {
      var s12 = mod(k.J.karakamsa + 11, 12), inn = k.J.inSign(s12);
      votes.push({ trad: 'Jaimini', v: has(inn, 'Ketu') || inn.some(function (p) { return has(BENEFIC, p); }) ? 1 : 0, text: '12th from the karakamsa (BPHS 33): ' + (inn.length ? inn.join(', ') : 'empty') + (has(inn, 'Ketu') ? ' (Ketu there: the texts speak of liberation)' : '') });
    }
    var nv = nadiVote(k, 'Ketu', 'religion, temples and pilgrimage'); if (nv) votes.push(nv);
    var tot = votes.reduce(function (s, x) { return s + x.v; }, 0), n = votes.length;
    var g = !n ? null : tot >= 2 ? 0 : tot >= 0 ? 1 : 2;
    var GR = [['A strong spiritual pull', 'pilgrimage, practice and inner life matter deeply'], ['A balanced inner life', 'faith and practice alongside worldly duties'], ['A worldly focus', 'meaning found mostly through family, work and service']];
    return { votes: votes, grade: g, label: g === null ? 'Not enough to judge' : GR[g][0], gloss: g === null ? '' : GR[g][1] };
  }

  /* ---------- Varahamihira's strengths (Brihat Jataka II.19-21), for Brihat Jataka XV.1 ----------
     Positional (sthana), II.19 in Varahamihira's Sanskrit (Sitaram Jha's edition with Bhattotpala, owner-supplied):
     'svocca-suhrt-svatrikona-navamsaih sthanabalam svagrhopagataish ca' - own exaltation, a friend's sign, own
     moolatrikona, own navamsa, own sign; any one suffices ('etesham anyatame'). Bhattotpala: the friend is the
     TEMPORAL friend ('tatkalikasya suhrdo', II.18: 2nd/12th, 3rd/11th, 4th/10th). Iyer's 'own drekkana' is not in the
     verse (Sastri's translation agrees with the Sanskrit).
     Directional (dik): Mercury and Jupiter in the 1st, the Sun and Mars in the 10th, Saturn in the 7th, the Moon and
     Venus in the 4th (II.19). Motional (cheshta): the Sun and the Moon in the six signs from Capricorn; the others
     retrograde, with the Moon, or the northern winner of a planetary war (II.20; Iyer's 'greatest brilliancy' is, in
     Sastri's reading, the brilliance of the northern planet in a planetary war - the same condition). Temporal (kala): the Moon, Mars and Saturn at night, Mercury always, the
     others by day; malefics in the dark half, benefics in the bright half; the lord of the weekday and of the
     hour (II.21; the lords of the year and month are not used). Natural strength (II.21): Sun > Moon > Venus >
     Jupiter > Mercury > Mars > Saturn, used to break ties.
     Engine choices (owner question): 'powerful' = three or more of the four kinds; the strongest = the most kinds.
     Sastri's note to XV.1: four or more strong planets, 'one of them exceedingly strong'; for exact strength he refers
     to Sripati's numerical rules - a shadbala implementation (BPHS 27; Raman, Graha and Bhava Balas) is planned. */
  var SEVEN = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
  var NAISARGIKA = ['Sun', 'Moon', 'Venus', 'Jupiter', 'Mercury', 'Mars', 'Saturn'];
  var HORA_ORDER = ['Sun', 'Venus', 'Mercury', 'Moon', 'Saturn', 'Jupiter', 'Mars'], DAY_LORD = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
  var DIK = { Mercury: 1, Jupiter: 1, Sun: 10, Mars: 10, Saturn: 7, Moon: 4, Venus: 4 };
  function bjStrength(k) {
    var ch = k.ch, out = {}, wars = C.planetaryWars(ch.planets), pc = ch.panchanga || {};
    var day = mod(ch.ascendant.lon - k.P.Sun.lon, 360) < 180;        // the Sun above the horizon
    var waxing = mod(k.P.Moon.lon - k.P.Sun.lon, 360) < 180;
    var dayLord = pc.weekday != null ? DAY_LORD[pc.weekday] : null, horaLord = null;
    if (dayLord && pc.sunrise) {
      var rise = ch.utcMs >= pc.sunrise ? pc.sunrise : pc.sunrise - 864e5, hrs = Math.floor((ch.utcMs - rise) / 36e5);
      horaLord = HORA_ORDER[(HORA_ORDER.indexOf(dayLord) + hrs) % 7];
    }
    SEVEN.forEach(function (p) {
      var P = k.P[p], kinds = [], d = P.dignity;
      var nv = navSign(P.lon), L = C.SIGN_LORD[P.sign], tf = L !== p && k.P[L] && has([2, 3, 4, 10, 11, 12], mod(k.sign[L] - P.sign, 12) + 1);
      if (d === 'exalted' || d === 'own sign' || d === 'moolatrikona' || C.SIGN_LORD[nv] === p || tf) kinds.push('positional');
      if (k.known && k.houseOf(p) === DIK[p]) kinds.push('directional');
      var ch1 = p === 'Sun' || p === 'Moon' ? has([9, 10, 11, 0, 1, 2], P.sign)
        : P.retrograde || k.sign[p] === k.sign.Moon || wars.some(function (w) { return w.winner === p; });
      if (ch1) kinds.push('motional');
      var kala = p === 'Mercury' || (has(['Moon', 'Mars', 'Saturn'], p) ? !day : day) || (has(['Sun', 'Mars', 'Saturn'], p) ? !waxing : waxing) || p === dayLord || p === horaLord;
      if (kala) kinds.push('temporal');
      out[p] = { kinds: kinds, count: kinds.length, powerful: kinds.length >= 3 };
    });
    return out;
  }

  /* ---------- Karma and this life ----------
     The texts take every birth to follow karma (BPHS 2.8), so the engine never says a birth is or is not
     karmic. It shows how strongly the chart stresses karmic themes (an engine measure, factors listed), the
     soul's significator (BPHS 32), Ketu and Rahu by house (a popular modern reading, marked as such), Saturn
     by house, and which of the Vedic debts (Taittiriya Samhita 6.3.10.5; Shatapatha Brahmana 11.5.6) the
     chart puts weight on. How each debt is repaid is shown only to visitors who asked for remedies. */
  var DEBT_NAME = { pitru: 'To parents and ancestors (pitru rina)', rishi: 'To teachers and learning (rishi rina)', deva: 'To the divine and one\'s dharma (deva rina)', manushya: 'To people and community (manushya rina)' };
  function karma(k, showRepay) {
    var K = k.R.life2.karma, NODES = ['Saturn', 'Rahu', 'Ketu'];
    var seven = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
    var ak = k.J ? k.J.karakas.AK : seven.slice().sort(function (a, b) { return (k.P[b].lon % 30) - (k.P[a].lon % 30); })[0];
    function afflicted(p) { return k.P[p].dignity === 'debilitated' || NODES.some(function (n) { return n !== p && k.sign[n] === k.sign[p]; }); }
    function lordWeak(h) { var l = k.lord(h); return has(DUS, k.houseOf(l)) || afflicted(l); }
    // How strongly the chart stresses karmic themes (engine measure)
    var f = [];
    if (k.sign.Saturn === k.lagna || k.sign.Saturn === k.sign.Moon || k.aspects('Saturn', k.lagna) || k.aspects('Saturn', k.sign.Moon)) f.push('Saturn, the karaka of karma, joins or aspects the ' + (k.known ? 'Lagna or ' : '') + 'Moon');
    if (['Rahu', 'Ketu'].some(function (n) { return k.sign[n] === k.sign.Moon || k.sign[n] === k.sign.Sun || (k.known && (k.houseOf(n) === 1 || k.houseOf(n) === 7)); })) f.push('Rahu or Ketu ' + (k.known ? 'on the Lagna–7th axis or ' : '') + 'with the Sun or Moon');
    if (afflicted(ak)) f.push('the Atmakaraka, ' + ak + ', is afflicted (BPHS 32.9–12: it colours all the other karakas)');
    if (k.sign.Ketu === k.sign[ak]) f.push('Ketu joins the Atmakaraka');
    if (k.known) { var dus = C.GRAHAS.filter(function (p) { return has(DUS, k.houseOf(p)); }); if (dus.length >= 3) f.push(dus.length + ' planets in the 6th, 8th and 12th (' + dus.join(', ') + ')'); }
    var g = f.length >= 4 ? 0 : f.length >= 2 ? 1 : 2;
    var INT = [['Strong', 'the chart carries karmic themes strongly: much of this life is about working through them'], ['Marked', 'karmic themes are clear in a few areas of life'], ['Light', 'the chart carries karma lightly: more of this life is new ground']];
    // The Vedic debts the chart puts weight on (engine choice from the classical karakas and houses)
    var D = { pitru: [], rishi: [], deva: [], manushya: [] };
    ['Sun', 'Moon'].forEach(function (p) { if (afflicted(p)) D.pitru.push((p === 'Sun' ? 'the Sun (father)' : 'the Moon (mother)') + ' is ' + (k.P[p].dignity === 'debilitated' ? 'debilitated' : 'joined by ' + NODES.filter(function (n) { return k.sign[n] === k.sign[p]; }).join(' and '))); });
    if (k.known && lordWeak(9)) D.pitru.push('the 9th lord (father, ancestors) is weak or in the 6th, 8th or 12th');
    if (afflicted('Jupiter') || k.P.Jupiter.combust) D.rishi.push('Jupiter (teachers, knowledge) is ' + (k.P.Jupiter.combust ? 'combust' : k.P.Jupiter.dignity === 'debilitated' ? 'debilitated' : 'joined by ' + NODES.filter(function (n) { return k.sign[n] === k.sign.Jupiter; }).join(' and ')));
    if (k.known && lordWeak(5)) D.rishi.push('the 5th lord (learning) is weak or in the 6th, 8th or 12th');
    if (k.known) {
      [9, 12].forEach(function (h) { var m = k.inH(h).filter(function (p) { return has(MALEFIC, p); }); if (m.length) D.deva.push(m.join(' and ') + ' in the ' + ord(h) + (h === 9 ? ' (dharma)' : ' (offering, letting go)')); });
      [7, 11].forEach(function (h) { var m = k.inH(h).filter(function (p) { return p === 'Saturn' || p === 'Rahu' || p === 'Ketu' || p === 'Mars'; }); if (m.length) D.manushya.push(m.join(' and ') + ' in the ' + ord(h) + (h === 7 ? ' (dealings with others)' : ' (community)')); });
    }
    var debts = Object.keys(D).filter(function (d) { return D[d].length; }).sort(function (a, b) { return D[b].length - D[a].length; })
      .map(function (d) { return { id: d, name: DEBT_NAME[d], why: D[d], repay: showRepay ? K.five_offerings.repaid_by[d] : null }; });
    function nodeTheme(p) { var hN = k.houseOf(p); return { planet: p, house: hN, theme: K.house_themes[String(hN)] }; }
    return {
      birth: 'In the classical view every birth follows karma (BPHS 2.8), so no birth is "not karmic". What differs is how strongly the chart carries karmic themes, and where.',
      intensity: { grade: g, label: INT[g][0], gloss: INT[g][1], factors: f },
      ak: { planet: ak, lesson: K.atmakaraka_lessons.by_planet[ak] },
      ketu: nodeTheme('Ketu'), rahu: nodeTheme('Rahu'), saturn: nodeTheme('Saturn'),
      debts: debts, repayShown: !!showRepay, known: k.known,
      sources: { debts: K.three_debts.source + '; ' + K.five_offerings.source, nodes: K.node_axis.source, ak: K.atmakaraka.source + '; ' + K.atmakaraka_lessons.source }
    };
  }

  function all(o) {
    var k = new Kit(o), now = o.now || Date.now(), age = (now - o.chart.utcMs) / (365.25 * 864e5);
    var wk = work(k), ctx = new L1.Ctx(o.chart, o.kp, o.jm, o.gender); ctx.nd = o.nd; ctx.ndApi = o.ndApi; ctx.d9Stable = o.d9Stable === true;
    var hm = home(k);
    hm.timing = age < 75 ? L1.windows(ctx, 'home', now) : null;
    return { home: hm, work: wk, fields: fields(k, wk), fame: fame(k), power: power(k, wk), vehicles: vehicles(k), abroad: abroad(k), spiritual: spiritual(k), karma: karma(k, o.remedies) };
  }
  return { all: all, bjStrength: function (o) { return bjStrength(new Kit(o)); }, spiritual: function (o) { return spiritual(new Kit(o)); }, FIELDS: FIELDS.map(function (f) { return f[0]; }) };
});
