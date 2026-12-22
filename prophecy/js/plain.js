/* oceanofwisdom.site · Astrology Engine
   "Your reading in plain words": the short version of the report, for readers who do not know astrology.
   It adds nothing of its own. Every line is taken from the reading the engine has already worked out
   (reading.js for the nature, yogas and periods; lifeq.js and lifeq2.js for the life questions), keeps that line's
   level (Reserved, Candid or Explicit) and names the book it comes from. The full workings stay below it.
   Owner's rules kept here (2026-12-12): every claim names its source; nothing is hidden and no false hope is given;
   the hard lines appear only at Candid (softened) and Explicit (as the books state them); a period the texts call a
   danger to life is called a grave time at Explicit, and death is never predicted. */
(function (root) {
  'use strict';

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function cap(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function monthYear(ms) { return new Date(ms).toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' }); }
  function span(a, b) { var x = monthYear(a), y = monthYear(b); return x === y ? x : x + ' to ' + y; }
  // Ages across a period, as a range: "age 43-50", or "age 43" when it falls inside one year of age (owner, 2026-12-13)
  var YEAR = 365.25 * 864e5;
  function ageRange(birth, a, b) {
    if (!birth) return '';
    var x = Math.max(0, Math.floor((a - birth) / YEAR)), y = Math.max(x, Math.floor((b - birth) / YEAR));
    return 'age ' + x + (y > x ? '\u2013' + y : '');
  }
  function words(list, n) { list = (list || []).slice(0, n || list.length); if (list.length < 2) return list.join(''); return list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1]; }
  function from(src) { return el('small', 'pl-src', 'From: ' + src); }
  // The books divide life into planetary periods (dashas); say so in plain words, with the planets named
  function periodName(p) { return 'the ' + p.maha + ' and ' + p.antar + ' period'; }
  // The two planets of a period, as the site's own painted bodies, before the period's line (owner, 2026-12-13)
  function who(lineEl, p) {
    if (!lineEl || !p || !p.maha) return lineEl;
    var w = el('span', 'pl-who'); w.setAttribute('aria-hidden', 'true');
    [p.maha, p.antar].forEach(function (n, i) { if (!n || (i && n === p.maha)) return; var b = el('span', 'pl pl-' + String(n).toLowerCase()); b.title = n; w.appendChild(b); });
    lineEl.insertBefore(w, lineEl.firstChild); lineEl.classList.add('pl-has-who'); return lineEl;
  }

  function block(title, icon, cls) {
    var b = el('section', 'pl-block' + (cls ? ' ' + cls : ''));
    var h = el('h3', 'pl-h'); if (icon) { var i = el('span', 'pl-ic', icon); i.setAttribute('aria-hidden', 'true'); h.appendChild(i); }
    h.appendChild(document.createTextNode(title)); b.appendChild(h);
    return b;
  }
  function line(parent, lead, text, src, cls) {
    var p = el('p', 'pl-line' + (cls ? ' ' + cls : ''));
    if (lead) { p.appendChild(el('b', null, lead)); p.appendChild(document.createTextNode(' ')); }
    p.appendChild(document.createTextNode(text));
    if (src) { p.appendChild(document.createTextNode(' ')); p.appendChild(from(src)); }
    parent.appendChild(p); return p;
  }

  function verdictWords(v, level) {
    if (v === 'good') return 'a good time';
    if (v === 'mixed') return level === 'reserved' ? 'a mixed time that asks for some care' : 'a mixed time, with good and hard sides';
    if (v === 'bad') return level === 'reserved' ? 'a time for patience and care' : 'a hard time';
    return 'a quiet time, with nothing strong either way';
  }
  // A period's hard side, at the reader's level, in the order the report gives it
  function hardSide(p, level) {
    var out = [];
    if (level === 'reserved') { out.push(p.gentle || 'The texts advise patience and care in this period.'); if (p.health) out.push(p.health.text); return out; }
    if (p.bad && p.bad.length) out.push((level === 'explicit' ? 'The books name: ' : 'The books warn of: ') + words(p.bad) + '.');
    if (p.health) {
      if (p.health.kind === 'names') {
        var named = (p.health.list || []).filter(function (x) { return !/not named/i.test(x); });
        out.push((named.length ? 'Illness the text names for this period: ' + words(named) + '.' : 'The text warns of illness in this period without naming one.') );
      }
      else if (p.health.kind === 'themes') out.push('Parts of the body the text links to this period: ' + words(p.health.list) + '. Not medical advice.');
    }
    // Maraka periods keep the check-up wording at every level: the texts count them as dangerous only within a
    // computed life span, which this site never computes (BPHS 44). 'Grave time' is kept for verses that speak of danger to life.
    if (p.maraka) out.push(p.maraka);
    return out;
  }

  function build(o) {
    var rd = o.rd, L = o.life || {}, level = o.level, now = o.now || Date.now(), birth = o.birth;
    function aged(a, b) { var r = ageRange(birth, a, b); return span(a, b) + (r ? ' (' + r + ')' : ''); }
    var box = el('div', 'pl-body');

    var intro = el('p', 'pl-intro');
    intro.textContent = 'This is your reading in everyday words. Each line says which book it comes from. The full workings, with every chart, table and verse for readers who know astrology, are further down.';
    box.appendChild(intro);

    // 1. What the books say about you
    var nat = (rd.nature || []).filter(function (n) { return !/planets for your Lagna/i.test(n.title); });
    if (nat.length) {
      var b1 = block('What the books say about you', '🪷');
      nat.forEach(function (n) {
        var t = n.title.replace(/^Your Lagna:/, 'Your rising sign (Lagna) is').replace(/^Your Moon sign:/, 'Your Moon sign is').replace(/^Your ([^:]+):/, 'Your $1 is');
        line(b1, t + '.', 'In the books\' words: ' + String(n.text).replace(/;\s*/g, ', ') + '.', n.source);
      });
      box.appendChild(b1);
    }

    // 2. Your strong points
    if ((rd.yogas || []).length || (rd.strengths || []).length) {
      var b2 = block('Your strong points', '✨');
      (rd.yogas || []).slice(0, 5).forEach(function (y) {
        line(b2, cap(String(y.meaning).replace(/\s*\([^)]*\d[^)]*\)/g, '').split(/;\s*/)[0].replace(/[.\s]+$/, '').replace(/\bdashas\b/g, 'planetary periods').replace(/\bdasha\b/g, 'planetary period')) + '.', 'The books call this a ' + y.name.replace(/\s*\(.*\)$/, '') + '.', y.source);
      });
      if ((rd.yogas || []).length > 5) b2.appendChild(el('p', 'pl-more', 'And ' + (rd.yogas.length - 5) + ' more, in the full workings below.'));
      (rd.strengths || []).slice(0, 3).forEach(function (s) { line(b2, s.title + '.', 'The books count a planet in its exaltation, moolatrikona or own sign as strong; the signs are those of BPHS 3.49–54.', s.source || 'BPHS 3.49–54'); });
      box.appendChild(b2);
    }

    var periods = (rd.periods || []).slice().sort(function (a, b) { return a.start - b.start; });
    var nowP = periods.filter(function (p) { return p.now; })[0];
    var ahead = periods.filter(function (p) { return p.start > now; });

    // 3. Right now
    if (nowP) {
      var b3 = block('Where you are now', '🧭');
      who(line(b3, 'Until ' + monthYear(nowP.end) + (birth ? ' (' + ageRange(birth, Math.max(nowP.start, now), nowP.end) + ')' : '') + ':', 'you are in ' + periodName(nowP) + ', which the books call ' + verdictWords(nowP.verdict, level) + '.', nowP.source), nowP);
      if (nowP.good && nowP.good.length) line(b3, 'The good side:', 'the books expect ' + words(nowP.good, 6) + '.', null, 'good');
      if (nowP.dhana) line(b3, 'Money:', nowP.dhana, null, 'good');
      if (nowP.verdict === 'bad' || nowP.verdict === 'mixed') hardSide(nowP, level).forEach(function (t) { line(b3, level === 'reserved' ? 'Go gently:' : 'The hard side:', t, null, level === 'explicit' ? 'hard' : 'care'); });
      box.appendChild(b3);
    }

    // 4. Good times ahead
    var goods = ahead.filter(function (p) { return p.verdict === 'good' || p.dhana; }).slice(0, 4);
    var b4 = block('Good times ahead', '🌅');
    if (goods.length) goods.forEach(function (p) {
      who(line(b4, aged(p.start, p.end) + ':', cap(periodName(p)) + '. ' + (p.good.length ? 'The books expect ' + words(p.good, 5) + '.' : '') + (p.dhana ? ' ' + p.dhana : ''), p.source, 'good'), p);
    });
    else b4.appendChild(el('p', 'pl-line', 'None of the periods in the next ten years is judged good by the verses the engine reads.'));
    box.appendChild(b4);

    // 5. Times to take care (all three levels: Reserved as care, Candid softened, Explicit as the books say it)
    var hards = ahead.filter(function (p) { return p.verdict === 'bad'; });
    if (hards.length < 3) hards = hards.concat(ahead.filter(function (p) { return p.verdict === 'mixed'; })).sort(function (a, b) { return a.start - b.start; });
    var showHard = level === 'explicit' ? hards : hards.slice(0, 4);
    var b5 = block(level === 'reserved' ? 'Times to go gently' : level === 'explicit' ? 'Hard times ahead, as the books state them' : 'Times to take care', level === 'explicit' ? '⚠️' : '🕯️', level === 'explicit' ? 'pl-hard' : '');
    if (level === 'explicit') b5.appendChild(el('p', 'pl-warn', 'The books\' hard readings for your chart, not softened. Death is never predicted here.'));
    if (showHard.length) showHard.forEach(function (p) {
      var lead = aged(p.start, p.end) + ':';
      var bits = [cap(periodName(p)) + ', ' + verdictWords(p.verdict, level) + '.'].concat(hardSide(p, level));
      who(line(b5, lead, bits.join(' '), p.source, level === 'explicit' ? 'hard' : 'care'), p);
    });
    else b5.appendChild(el('p', 'pl-line', 'None of the periods in the next ten years is judged hard by the verses the engine reads.'));
    if (level !== 'explicit' && hards.length > showHard.length) b5.appendChild(el('p', 'pl-more', 'And ' + (hards.length - showHard.length) + ' more, in the full workings below.'));
    box.appendChild(b5);

    // 6. Life questions, in short
    var b6 = block('The big questions, in short', '💬'), any = false;
    function next(t) { return t && t.best && t.best.length ? t.best.slice().sort(function (a, b) { return a.start - b.start; })[0] : null; }
    function when(label, t, src) {
      var w = next(t); if (!w) return;
      any = true;
      line(b6, label + ':', 'the earliest window any tradition points to is ' + aged(w.start, w.end) + ', by the ' + w.trad + ' rule. It is what the texts point to, not a promise.', src);
    }
    if (L.marriage && L.marriage.timing) when('Marriage', L.marriage.timing, 'BPHS; KP Reader IV; BPHS 30; Bhrigu Nandi Nadi');
    if (L.children && !L.haveChildren) when('Children', L.children, 'BPHS; KP; Jaimini; Bhrigu Nandi Nadi');
    if (L.growth) when('Rise in work and income', L.growth, 'BPHS; KP Reader III; Jaimini; Bhrigu Nandi Nadi');
    var S = L.second || null;
    if (S && S.home && S.home.timing) when('Your own home', S.home.timing, 'BPHS 15; Phaladeepika XVI; KP Reader III');
    if (S && S.fields && S.fields.list && S.fields.list.length) {
      any = true;
      line(b6, 'Work that suits you:', 'the texts point to ' + words(S.fields.list.map(function (f) { return f.field; }), 5) + ' (not ranked).', 'Brihat Jataka X; BPHS; Phaladeepika V');
    }
    if (any) { b6.appendChild(el('p', 'pl-more', 'Each tradition\'s own answer, and twelve more questions, are in the full workings below.')); box.appendChild(b6); }

    // 7. Health
    var w = rd.wellness || {};
    var b7 = block(level === 'reserved' ? 'Looking after yourself' : 'Health, in the books\' view', '🌿');
    if (level === 'reserved') {
      var care = (w.care || []).filter(function (c) { return c.end > now; }).slice(0, 4);
      if (care.length) line(b7, 'Periods to take good care of your health:', care.map(function (c) { return aged(c.start, c.end); }).join('; ') + '.', 'BPHS antardasha verses');
      else b7.appendChild(el('p', 'pl-line', 'No period in the next ten years carries a health caution in the verses.'));
    } else if ((w.themes || []).length) {
      line(b7, 'Parts of the body the books ask you to look after:', words(w.themes.map(function (t) { return t.theme; })) + '.', 'Phaladeepika XIV and the BPHS antardasha verses');
      if (level === 'explicit') {
        var names = [].concat.apply([], w.themes.map(function (t) { return t.names || []; }));
        names = names.filter(function (x, i) { return names.indexOf(x) === i && !/not named/i.test(x); });
        if (names.length) line(b7, 'Illness tendencies they name:', words(names) + '.', null, 'hard');
      }
    } else b7.appendChild(el('p', 'pl-line', 'No part of the body is pointed to by two or more separate indications in your chart.'));
    b7.appendChild(el('p', 'pl-more', 'This is what classical texts say, not medical advice. For any health concern, see a doctor.'));
    box.appendChild(b7);

    if (level === 'explicit') {
      var b8 = el('p', 'pl-more');
      b8.textContent = 'The books also make general statements that are never applied to anyone\'s chart. They are under "What the texts also say", at the end of the full workings.';
      box.appendChild(b8);
    }

    var how = el('p', 'pl-how');
    how.appendChild(document.createTextNode('How this was made: each line comes from the book named beside it. In our own tests on 138 documented lives, the texts\' timing rules did no better than chance. '));
    var a = el('a', null, 'See how our reports are made'); a.href = '/jyotish/sources.html'; how.appendChild(a); how.appendChild(document.createTextNode('.'));
    box.appendChild(how);
    return box;
  }

  var api = { build: build, monthYear: monthYear };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.OOWPlain = api;
})(typeof window !== 'undefined' ? window : this);
