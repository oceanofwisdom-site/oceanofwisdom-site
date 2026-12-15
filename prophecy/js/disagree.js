/* oceanofwisdom.site · Astrology Engine · "Where the books disagree".
   Where the classical books (or the modern almanacs) differ on a rule the engine uses, the engine follows one of them;
   the choice is a switch in config.js (from prophecy/rules/decisions.json). For one chart, this module turns each
   switch to the other view, works out again only the part of the reading it touches, and says what would change.
   The switch is always put back, even if a calculation fails. Nothing leaves the device. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./calc.js'), require('./reading.js'), require('./jaimini.js'), require('./nadi.js'), require('./config.js'));
  else root.OOWDisagree = factory(root.OOWCalc, root.OOWReading, root.OOWJaimini, root.OOWNadi, root.OOWConfig);
})(typeof self !== 'undefined' ? self : this, function (C, Rd, Jm, Nd, K) {
  'use strict';

  // The views, in plain words, with the book behind each. Keys are the switch values in decisions.json.
  var VIEWS = {
    raja_yoga_forms: { title: 'Raja yoga: which links between the lords count', views: {
      phaladeepika: 'Phaladeepika (XV.30; XX.45–47): the lord of an angle and the lord of a trine form a raja yoga if they exchange signs, sit together, aspect each other fully, or stand in mutual angles (4th and 10th) or mutual trines (5th and 9th) from each other.',
      santhanam: 'Brihat Parashara Hora Shastra (34.11–12, in R. Santhanam’s translation): only an exchange of signs, sitting together in an angle or a trine, or a full mutual aspect.' } },
    aquarius_venus_mars: { title: 'Aquarius ascendant: Venus with Mars', views: {
      bphs: 'Brihat Parashara Hora Shastra (34.41–42): for Aquarius, Mars is a malefic and Venus the only planet that gives raja yoga, so the two together give none.',
      laghu_parashari: 'Laghu Parashari (Jataka Chandrika, tr. B. Suryanarain Row, 1900, stanza 68): for Aquarius, Venus with Mars gives raja yoga.' } },
    gajakesari_jp_second_form: { title: 'Gaja Kesari yoga, second form', views: {
      all: 'Jataka Parijata (VII.116) read strictly: the Moon must be aspected by Venus, Jupiter and Mercury, all three.',
      any: 'A looser reading of the same verse: an aspect from any one of the three is enough.' } },
    node_aspects: { title: 'Which houses Rahu and Ketu aspect', views: {
      '7': 'Brihat Parashara Hora Shastra (26.2–5): like every planet, Rahu and Ketu fully aspect the 7th house from where they stand, and no other.',
      '5_7_9_12': 'P.S. Sastri, in a note to Uttara Kalamrita, says Parashara also gives them the 5th, 9th and 12th. That is not in the edition of Brihat Parashara Hora Shastra this engine uses.' } },
    node_own_signs: { title: 'Which signs Rahu and Ketu own', views: {
      aquarius_scorpio: 'Brihat Parashara Hora Shastra (47.34–36, given there for judging the nodes’ periods) and Kalidasa’s Uttara Kalamrita: Rahu owns Aquarius and Ketu owns Scorpio.',
      virgo_pisces: 'The view of “some” reported in the same verse (and of the Gopala Ratnakara): Rahu owns Virgo and Ketu owns Pisces.' } },
    node_type: { title: 'Mean or true Rahu and Ketu', views: {
      mean: 'The mean node, Rahu’s average position, as N.C. Lahiri’s Indian Ephemeris prints it.',
      true: 'The true node, Rahu’s position at that very moment, as modern KP practice (S.P. Khullar) and most modern software use it. It can lie up to 2° from the mean.' },
      note: 'The classical books do not settle this; modern almanac makers differ.' },
    dasha_balance: { title: 'The dasha balance at birth', views: {
      time: 'Brihat Parashara Hora Shastra (46.16): by time, the share of its stay in the birth nakshatra the Moon has still to spend (bhayāta and bhabhoga).',
      arc: 'By arc: the share of the nakshatra’s span, in degrees, the Moon still has to cross; R. Santhanam calls it a simpler method of modern researchers.' },
      note: 'Almanacs differ; the two agree when the Moon moves at an even speed, and drift apart when it does not.' },
    ist_start: { title: 'When Indian Standard Time began', views: {
      '1906-01-01': '1 January 1906, as B.V. Raman’s 110-Year Ephemeris and N.C. Lahiri’s Tables of Ascendants give it.',
      '1906-07-01': '1 July 1906, a date given elsewhere, for which this engine has found no source.' } },
    bombay_time: { title: 'Which clock a Bombay birth record used', views: {
      true: 'Bombay time, for births in Bombay from 1906 to September 1941, as most local records of the time were kept.',
      false: 'Indian Standard Time from 1906.' } },
    jaimini_co_lords: { title: 'Jaimini: Ketu and Rahu as co-lords', views: {
      true: 'In the chara dasha, Ketu is counted as co-lord of Scorpio and Rahu of Aquarius when the years of those signs are worked out.',
      false: 'Only Mars rules Scorpio and only Saturn rules Aquarius.' } },
    nadi_enmity: { title: 'Nadi: which planets count as enemies', views: {
      tiers: 'Two tiers: enmities in R.G. Rao’s short table (Essence of Nadi) count fully, those found only in the longer table count half.',
      ijcrme: 'Only the longer table of enmities (Core of Nadi), each counting fully.',
      rao_short: 'Only R.G. Rao’s short table (Essence of Nadi).' } }
  };
  var ORDER = ['raja_yoga_forms', 'aquarius_venus_mars', 'gajakesari_jp_second_form', 'node_aspects', 'node_own_signs', 'node_type', 'dasha_balance', 'ist_start', 'bombay_time', 'jaimini_co_lords', 'nadi_enmity'];
  // The switch's possible values (decisions.json), here so the module needs no extra file.
  var VALUES = { raja_yoga_forms: ['phaladeepika', 'santhanam'], aquarius_venus_mars: ['bphs', 'laghu_parashari'], gajakesari_jp_second_form: ['all', 'any'], node_aspects: ['7', '5_7_9_12'],
    node_own_signs: ['aquarius_scorpio', 'virgo_pisces'], node_type: ['mean', 'true'], dasha_balance: ['time', 'arc'], ist_start: ['1906-01-01', '1906-07-01'],
    bombay_time: [true, false], jaimini_co_lords: [true, false], nadi_enmity: ['tiers', 'ijcrme', 'rao_short'] };

  function mod(a, n) { return ((a % n) + n) % n; }
  function ord(n) { return n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'); }
  function day(ms) { return new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }); }
  function planet(ch, n) { for (var i = 0; i < ch.planets.length; i++) if (ch.planets[i].name === n) return ch.planets[i]; return null; }
  function listAnd(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  // Run fn with switch k set to v, then put the old value back whatever happens.
  function withSwitch(k, v, fn) { var old = K.get(k); K.set(k, v); try { return fn(); } finally { K.set(k, old); } }

  // The yogas as single statements ("Raja yoga: Jupiter and Venus stand in mutual angles"), so two readings can be compared.
  function yogaLines(rd) {
    var out = [];
    (rd.yogas || []).forEach(function (y) {
      String(y.why || '').split(/\.\s+(?=[A-Z])/).forEach(function (s) { s = s.trim(); if (s) out.push(y.name + '\u0001' + s.replace(/\.$/, '')); });
      if (!y.why) out.push(y.name + '\u0001');
    });
    return out;
  }
  // Lines of one yoga under one heading: { text: 'Raja yoga ...', items: ['Jupiter and Venus ...', ...] }.
  function grouped(lead, lines) {
    var by = {}, order = [];
    lines.forEach(function (l) { var k = l.split('\u0001')[0], w = l.split('\u0001')[1]; if (!by[k]) { by[k] = []; order.push(k); } if (w) by[k].push(w + '.'); });
    return order.map(function (k) { return { text: lead + ' ' + k + (by[k].length ? ':' : '.'), items: by[k] }; });
  }
  function periodLines(rd) { return (rd.periods || []).map(function (p) { return p.maha + '–' + p.antar + ' (' + day(p.start) + ')|' + p.verdict; }); }
  function readingDiff(a, b) {
    var ya = yogaLines(a), yb = yogaLines(b), pa = periodLines(a), pb = periodLines(b), out = [];
    var only = ya.filter(function (x) { return yb.indexOf(x) < 0; }), extra = yb.filter(function (x) { return ya.indexOf(x) < 0; });
    out = out.concat(grouped('Found by this reading, not by the other view:', only), grouped('The other view would add', extra));
    var changed = [];
    pa.forEach(function (x, i) { var y = pb[i]; if (y && x.split('|')[0] === y.split('|')[0] && x !== y) changed.push(x.split('|')[0] + ': ' + x.split('|')[1] + ' here, ' + y.split('|')[1] + ' under the other view'); });
    if (changed.length) out.push('Periods judged differently: ' + changed.join('; ') + '.');
    return out;
  }
  // A copy of the chart with every planet's dignity worked out again under the current switches.
  function redignify(ch) { var c = Object.assign({}, ch); c.planets = ch.planets.map(function (p) { return Object.assign({}, p, { dignity: C.dignity(p.name, p.lon) }); }); return c; }

  var EFFECT = {
    // Only an Aquarius ascendant can be touched; elsewhere the choice is left out of the panel.
    aquarius: function (o, alt, k) { if (o.chart.ascendant.sign !== 10 || o.chart.ascendant.chandra) return null; return EFFECT.reading(o, alt, k); },
    reading: function (o, alt, k) {
      var b = withSwitch(k, alt, function () { return Rd.read(k === 'node_own_signs' ? redignify(o.chart) : o.chart, o.R, o.readOpts); });
      return readingDiff(o.rd, b);
    },
    node_aspects: function (o, alt) {
      var out = [];
      if (alt === '5_7_9_12') {
        var asc = o.chart.ascendant.sign, word = o.chart.ascendant.chandra ? 'houses counted from your Moon' : 'houses';
        ['Rahu', 'Ketu'].forEach(function (n) {
          var p = planet(o.chart, n); if (!p) return;
          var h = mod(p.sign - asc, 12) + 1, hs = [5, 9, 12].map(function (x) { return mod(h - 1 + x - 1, 12) + 1; }).sort(function (a, b) { return a - b; });
          var who = o.chart.planets.filter(function (q) { return q.name !== n && hs.indexOf(mod(q.sign - asc, 12) + 1) >= 0; }).map(function (q) { return q.name; });
          out.push(n + ' would also aspect your ' + listAnd(hs.map(ord)) + ' ' + word + (who.length ? ', where your ' + listAnd(who) + (who.length === 1 ? ' is' : ' are') : '') + '.');
        });
      }
      return out.concat(EFFECT.reading(o, alt, 'node_aspects'));
    },
    node_own_signs: function (o, alt) {
      var out = [];
      ['Rahu', 'Ketu'].forEach(function (n) {
        var p = planet(o.chart, n); if (!p) return;
        var here = C.dignity(n, p.lon), there = withSwitch('node_own_signs', alt, function () { return C.dignity(n, p.lon); });
        if (here !== there) out.push(n + ' is in ' + p.signName + ': ' + (here || 'no special dignity') + ' here, ' + (there || 'no special dignity') + ' under the other view.');
      });
      return out.concat(EFFECT.reading(o, alt, 'node_own_signs'));
    },
    node_type: function (o, alt) {
      if (!o.input) return null;
      var b = withSwitch('node_type', alt, function () { return C.chart(o.input); }), p = planet(o.chart, 'Rahu'), q = planet(b, 'Rahu');
      if (!p || !q) return null;
      var d = Math.abs(mod(q.lon - p.lon + 180, 360) - 180), where = function (x) { return x.signName + ', ' + x.nakshatra.name + ' pada ' + x.nakshatra.pada; };
      var deg = d < 0.05 ? 'less than a tenth of a degree' : d.toFixed(1) + '°';
      if (where(p) === where(q)) return ['The two lie ' + deg + ' apart for your birth: Rahu stays in ' + where(p) + ' and Ketu opposite, so nothing in the reading changes.'];
      return ['The two lie ' + deg + ' apart for your birth: Rahu would move from ' + where(p) + ' to ' + where(q) + ', and Ketu with it' + (p.sign === q.sign ? ' (a different pada, so a different navamsa).' : '.') + ' This reading uses the first.'];
    },
    dasha_balance: function (o, alt) {
      if (!o.input) return null;
      var b = C.chart(Object.assign({}, o.input, { dashaMethod: alt })), a = o.chart.dasha.periods[0], z = b.dasha.periods[0];
      if (!a || !z) return null;
      var days = Math.round((z.end - a.end) / 864e5);
      if (Math.abs(days) < 1) return ['The two give the same dates for your chart, to the day.'];
      var cur = o.chart.dasha.periods.filter(function (p) { return p.start <= o.now && o.now < p.end; })[0];
      return ['Every dasha date would move ' + Math.abs(days) + ' day' + (Math.abs(days) === 1 ? '' : 's') + ' ' + (days > 0 ? 'later' : 'earlier') +
        (cur ? ': your current ' + cur.lord + ' period would end on ' + day(cur.end + days * 864e5) + ' instead of ' + day(cur.end) : '') + '.'];
    },
    clock: function (o, alt, k) {
      if (!o.input) return null;
      var b = withSwitch(k, alt, function () { return C.chart(o.input); });
      if (Math.abs(b.utcMs - o.chart.utcMs) < 1000) return null;   // not about this birth
      var m = Math.round((b.utcMs - o.chart.utcMs) / 60000), a1 = o.chart.ascendant, a2 = b.ascendant;
      return ['Read that way, the moment of your birth would be ' + Math.abs(m) + ' minutes ' + (m > 0 ? 'later' : 'earlier') + ', and the Lagna ' + a2.signName + ' ' + a2.deg.toFixed(1) + '° instead of ' + a1.signName + ' ' + a1.deg.toFixed(1) + '°' + (a2.sign === a1.sign ? ' (the same sign).' : ': a different sign.')];
    },
    jaimini_co_lords: function (o, alt) {
      if (!o.lagnaStable || !Jm || !o.jm) return null;
      var b = withSwitch('jaimini_co_lords', alt, function () { return Jm.build(o.chart); }), out = [];
      o.jm.chara.slice(0, 12).forEach(function (r, i) { var s = b.chara[i]; if (s && s.sign === r.sign && s.years !== r.years) out.push(C.SIGNS[r.sign] + ' ' + r.years + ' years here, ' + s.years + ' under the other view'); });
      return out.length ? ['The chara dasha periods would change length: ' + out.join('; ') + ', and the later dates move with them.'] : ['The chara dasha comes out the same for your chart.'];
    },
    nadi_enmity: function (o, alt) {
      if (!Nd || !o.nd) return null;
      var b = withSwitch('nadi_enmity', alt, function () { return Nd.build(o.chart, o.R, o.gender); }), out = [];
      [['Work', Nd.work], ['Learning', Nd.learning], ['Partner', Nd.partner]].forEach(function (x) {
        try { var r1 = x[1](o.nd).reading, r2 = withSwitch('nadi_enmity', alt, function () { return x[1](b).reading; });
          if (r1 && r2 && r1.tone !== r2.tone) out.push(x[0] + ' (read from ' + r1.karaka + '): ' + r1.tone + ' here, ' + r2.tone + ' with this table'); } catch (e) { /* skip */ }
      });
      return out.length ? ['The Nadi reading would change. ' + out.join('; ') + '.'] : [];
    }
  };
  var KIND = { raja_yoga_forms: 'reading', aquarius_venus_mars: 'aquarius', gajakesari_jp_second_form: 'reading', node_aspects: 'node_aspects', node_own_signs: 'node_own_signs', node_type: 'node_type',
    dasha_balance: 'dasha_balance', ist_start: 'clock', bombay_time: 'clock', jaimini_co_lords: 'jaimini_co_lords', nadi_enmity: 'nadi_enmity' };

  /* o: { chart, input, R, rd, jm, nd, gender, lagnaStable, level, now }
     Returns [{ key, title, chosen, other: [{ text, effect: [lines], differs }], differs, note }], those that change this chart first.
     A switch that cannot touch this birth at all (a clock rule for another time or place) is left out. */
  function compare(o) {
    o.readOpts = { level: o.level || 'candid', remedies: false, lagnaStable: o.lagnaStable, now: o.now || Date.now() };
    if (!o.rd) o.rd = Rd.read(o.chart, o.R, o.readOpts);
    var out = [];
    ORDER.forEach(function (k) {
      var V = VIEWS[k], cur = K.get(k), others = VALUES[k].filter(function (v) { return String(v) !== String(cur); });
      if (!V || cur === undefined) return;
      var items = [], skip = false;
      others.forEach(function (alt) {
        var eff; try { eff = EFFECT[KIND[k]](o, alt, k); } catch (e) { eff = null; }
        if (eff === null && (KIND[k] === 'clock' || KIND[k] === 'aquarius')) { skip = true; return; }
        eff = eff || [];
        var same = !eff.length || eff.every(function (l) { return typeof l === 'string' && /nothing in the reading changes|same dates|comes out the same/.test(l); });
        items.push({ text: V.views[String(alt)], effect: eff, differs: !same });
      });
      if (skip && !items.length) return;
      out.push({ key: k, title: V.title, chosen: V.views[String(cur)], note: V.note || '', other: items, differs: items.some(function (i) { return i.differs; }) });
    });
    return out.filter(function (x) { return x.differs; }).concat(out.filter(function (x) { return !x.differs; }));
  }
  return { compare: compare, VIEWS: VIEWS, VALUES: VALUES };
});
