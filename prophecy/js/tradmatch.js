/* oceanofwisdom.site · Astrology Engine · which tradition matches the visitor's past (owner's idea, 2026-12-12;
   plan: audits/TRADITION_MATCH_PLAN.md).

   Each tradition times a past event only by its own books, exactly as the life questions do (lifeq.js):
     Parashara - K.N. Rao's parameters 1 and 4 (his team states them for marriage only)
     Jaimini   - the chara dasha sign holds the karaka or is the house sign (BPHS 46; K.N. Rao)
     KP        - the sub-period lord signifies the event's houses (KP Readers III and IV)
     Nadi      - Jupiter or Saturn reaching a natal planet (R.G. Rao, Bhrigu Nandi Nadi)
   Each tradition is read in up to three charts: the birth time given and the time a few minutes either side. A
   tradition's answer to a question counts only when all its charts agree on it.

   The visitor may give the year of past events, then answer a few crux questions, chosen where the traditions
   disagree most. A match is a tradition that marked what the visitor confirms (or left quiet what the visitor says
   did not happen). Each tradition's matches are counted against the matches luck alone would give at the rate it
   marks years. These counting rules are the engine's own method: no book states them, and the page says so.

   Never asked: deaths, illness, accidents, abuse, divorce, a child's sex, caste or religion. Answers stay on the
   device: this module only reads them. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.OOWTradMatch = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var YEAR = 365.25 * 864e5, MONTH = YEAR / 12;
  var TRADS = ['Parashara', 'KP', 'Jaimini', 'Nadi'];
  var SOURCE = { Parashara: "K.N. Rao's parameters (Parashara), for marriage only", KP: 'KP Readers III and IV', Jaimini: 'Jaimini chara dasha (BPHS 46; K.N. Rao)', Nadi: 'Bhrigu Nandi Nadi (R.G. Rao)' };
  // The events the engine already times in every tradition that has a rule for them; nothing else is asked.
  var EVENTS = {
    marriage: { label: 'marry', noun: 'Marriage', range: [16, 50] },
    child: { label: 'have a child', noun: 'A child born', range: [16, 50] },
    career: { label: 'start a new job or get a promotion', noun: 'A new job or promotion', range: [16, 70] },
    home: { label: 'buy or build a home of your own', noun: 'Buying or building a home', range: [21, 75] }
  };
  var LIMITS = { maxQuestions: 6, minAnswers: 4, minLead: 2, spanYears: 2 };

  function fires(ctx, t, ms, ev) {
    if (t === 'Parashara') return ev === 'marriage' && ctx.lagnaKnown ? !!ctx.kn(ms, ev) : null;
    if (t === 'Jaimini') return ctx.J ? !!ctx.jcd(ms, ev) : null;
    if (t === 'KP') return ctx.kp ? !!ctx.kpr(ms, ev) : null;
    if (t === 'Nadi') {
      if (ev === 'home') return null;
      if (ev === 'marriage' && ctx.gender !== 'male' && ctx.gender !== 'female') return null;
      return !!ctx.nj(ms, ev);
    }
    return null;
  }
  // Does tradition t mark any month of [fromMs, toMs) in one chart? Month flags are cached per chart.
  function marks(ctx, t, ev, fromMs, toMs) {
    var c = ctx._tm || (ctx._tm = {}), any = false;
    for (var ms = fromMs + MONTH / 2; ms < toMs; ms += MONTH) {
      var k = t + ev + Math.floor((ms - ctx.birth) / MONTH);
      if (!(k in c)) c[k] = fires(ctx, t, ms, ev);
      if (c[k] === null) return null;
      if (c[k]) any = true;
    }
    return any;
  }
  // A tradition's answer for a span: true / false when all its charts agree, 'unstable' when they do not, null
  // when the tradition has no rule for this event or chart.
  function answer(ctxs, t, ev, fromMs, toMs) {
    var vals = ctxs.map(function (c) { return marks(c, t, ev, fromMs, toMs); });
    if (vals[0] === null) return null;
    return vals.every(function (v) { return v === vals[0]; }) ? vals[0] : 'unstable';
  }
  function yearStart(y) { return Date.UTC(y, 0, 1); }
  // How often a tradition marks a span of this many years, over the event's age range up to now (main chart)
  function baseRate(ctx, t, ev, years, now) {
    var r = EVENTS[ev].range, b = new Date(ctx.birth).getUTCFullYear(), y0 = b + r[0], y1 = Math.min(b + r[1], new Date(now).getUTCFullYear()) - years;
    var on = 0, n = 0;
    for (var y = y0; y <= y1; y++) { var v = marks(ctx, t, ev, yearStart(y), yearStart(y + years)); if (v === null) return null; n++; if (v) on++; }
    return n ? on / n : null;
  }

  /* Crux questions: past spans of LIMITS.spanYears years where the traditions split most.
     o: { ctxs: [main, early, late], now, stated: { ev: year | 'none' | 'skip' }, age } */
  function questions(o) {
    var now = o.now || Date.now(), main = o.ctxs[0], by = new Date(main.birth).getUTCFullYear(), ny = new Date(now).getUTCFullYear();
    if ((now - main.birth) / YEAR < 18) return [];
    var stated = o.stated || {}, cand = [];
    Object.keys(EVENTS).forEach(function (ev) {
      if (stated[ev] && stated[ev] !== 'skip') return;          // the visitor already gave its year
      var r = EVENTS[ev].range;
      for (var y = by + r[0]; y + LIMITS.spanYears <= Math.min(by + r[1], ny); y += LIMITS.spanYears) {
        var a = {}, yes = 0, no = 0;
        TRADS.forEach(function (t) { var v = answer(o.ctxs, t, ev, yearStart(y), yearStart(y + LIMITS.spanYears)); if (v === true) yes++; if (v === false) no++; a[t] = v; });
        if (yes && no) cand.push({ ev: ev, from: y, to: y + LIMITS.spanYears - 1, split: Math.min(yes, no), said: a });
      }
    });
    cand.sort(function (x, y) { return y.split - x.split || y.from - x.from; });
    var out = [], perEv = {};
    cand.forEach(function (c) {
      if (out.length >= LIMITS.maxQuestions || (perEv[c.ev] || 0) >= 2) return;
      perEv[c.ev] = (perEv[c.ev] || 0) + 1;
      out.push({ id: c.ev + '-' + c.from, ev: c.ev, from: c.from, to: c.to, said: c.said,
        text: 'Did you ' + EVENTS[c.ev].label + ' between ' + c.from + ' and ' + c.to + '?' });
    });
    return out;
  }

  /* Count the matches. answers: { [question id]: 'yes' | 'no' | 'unsure' | 'skip' }; stated: { ev: year }.
     Returns each tradition's matches, what luck would give, and the tradition chosen (or null). */
  function score(o) {
    var now = o.now || Date.now(), main = o.ctxs[0], items = [];
    Object.keys(o.stated || {}).forEach(function (ev) {
      var y = o.stated[ev]; if (typeof y !== 'number' || !EVENTS[ev]) return;
      items.push({ ev: ev, from: yearStart(y), to: yearStart(y + 1), years: 1, yes: true, label: EVENTS[ev].noun + ' in ' + y });
    });
    (o.questions || []).forEach(function (q) {
      var a = (o.answers || {})[q.id]; if (a !== 'yes' && a !== 'no') return;
      items.push({ ev: q.ev, from: yearStart(q.from), to: yearStart(q.to + 1), years: q.to - q.from + 1, yes: a === 'yes', label: q.text + ' ' + (a === 'yes' ? 'Yes' : 'No') });
    });
    var by = {}, rates = {};
    TRADS.forEach(function (t) {
      var s = { tradition: t, source: SOURCE[t], answered: 0, matches: 0, luck: 0, unstable: 0 };
      items.forEach(function (it) {
        var v = answer(o.ctxs, t, it.ev, it.from, it.to); if (v === null) return;
        if (v === 'unstable') { s.unstable++; return; }
        var rk = it.ev + it.years; if (!(rk in rates)) rates[rk] = {};
        if (!(t in rates[rk])) rates[rk][t] = baseRate(main, t, it.ev, it.years, now);
        var b = rates[rk][t]; if (b === null) return;
        s.answered++; if (v === it.yes) s.matches++;
        s.luck += it.yes ? b : 1 - b;
      });
      s.luck = Math.round(s.luck * 10) / 10; s.score = Math.round((s.matches - s.luck) * 10) / 10;
      if (s.answered) by[t] = s;
    });
    var ranked = Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return b.score - a.score || b.matches - a.matches; });
    var lead = ranked[0], next = ranked[1], why = null, best = null;
    if (!items.length) why = 'no answers yet';
    else if (items.length < LIMITS.minAnswers) why = 'fewer than ' + LIMITS.minAnswers + ' answers';
    else if (!lead || lead.score <= 0) why = 'no tradition matched more than luck would give';
    else if (next && lead.score - next.score < LIMITS.minLead) why = 'no tradition leads by ' + LIMITS.minLead + ' or more';
    else best = lead.tradition;
    return { items: items.length, ranked: ranked, best: best, why: why, limits: LIMITS,
      method: "The engine's own method, not a rule from any book: each tradition's matches with your answers, counted against what luck would give at the rate it marks years." };
  }
  // A chosen tradition's own months ahead for an event (runs of months it marks in the main chart)
  function ahead(ctx, t, ev, fromMs, years) {
    var out = [], cur = null, r = EVENTS[ev] ? EVENTS[ev].range : [16, 80], end = Math.min(fromMs + (years || 10) * YEAR, ctx.birth + r[1] * YEAR);
    for (var ms = Math.max(fromMs, ctx.birth + r[0] * YEAR); ms < end; ms += MONTH) {
      var f = fires(ctx, t, ms, ev); if (f === null) return null;
      if (f) { if (cur && ms - cur.end < MONTH * 1.5) cur.end = ms + MONTH; else { cur = { start: ms, end: ms + MONTH }; out.push(cur); } }
    }
    out.forEach(function (w) { w.ageFrom = (w.start - ctx.birth) / YEAR; w.ageTo = (w.end - ctx.birth) / YEAR; });
    return out;
  }
  return { TRADS: TRADS, EVENTS: EVENTS, LIMITS: LIMITS, SOURCE: SOURCE, fires: fires, answer: answer, baseRate: baseRate, questions: questions, score: score, ahead: ahead };
});
