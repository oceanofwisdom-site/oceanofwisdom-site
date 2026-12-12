/* Ocean of Wisdom · Prophecy Engine · the Match report page: two people's details, then the report. */
(function () {
  'use strict';
  var C = window.OOWCalc, V = window.OOWChartView, $ = function (id) { return document.getElementById(id); };
  var people = [{ place: null }, { place: null }], RULES = null, cities = null, loading = null;
  var printTitle = '';

  function h(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  // Names, birth details and places are kept out of Google's page translator (the site's language menu), so they never leave the device.
  function keep(e) { e.classList.add('notranslate'); e.setAttribute('translate', 'no'); return e; }
  function np(name, text, tag) { var e = h(tag || 'p'); e.appendChild(keep(h('span', null, name))); e.appendChild(document.createTextNode(': ' + text)); return e; }
  function norm(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  var PL = window.OOWPlaces;   // js/places.js: towns first, then Indian villages by name prefix
  function loadCities() {
    return PL.load().then(function (l) { cities = l; return l; });
    return loading;
  }
  function label(c) { return PL.label(c); }

  function personFields(i) {
    var box = document.querySelector('.mt-person[data-p="' + i + '"] .mt-fields');
    box.innerHTML =
      '<label class="pe-field">Name <small>Optional</small><input type="text" id="m' + i + '-name" autocomplete="off"></label>' +
      '<label class="pe-field">Date of birth<input type="date" id="m' + i + '-date" min="1800-01-01" max="2100-12-31"></label>' +
      '<label class="pe-field">Time of birth<input type="time" id="m' + i + '-time" value="12:00"></label>' +
      '<label class="pe-check" style="margin:0"><input type="checkbox" id="m' + i + '-unknown"><span>The birth time is not known</span></label>' +
      '<div class="pe-field pe-place">Place of birth<input type="text" id="m' + i + '-place" autocomplete="off" placeholder="Start typing a town" role="combobox" aria-expanded="false" aria-controls="m' + i + '-results"><ul class="pe-results notranslate" translate="no" id="m' + i + '-results" role="listbox" hidden></ul><p class="pe-placeinfo notranslate" translate="no" id="m' + i + '-info"></p></div>' +
      '<fieldset class="pe-fieldset"><legend>Gender <small style="font-weight:400;color:#a9c3cf">· the classical tables count some factors one way; for other pairs both ways are averaged</small></legend><div class="pe-pills n3">' +
      ['female', 'male', 'other'].map(function (g) { return '<label class="pe-pill"><input type="radio" name="m' + i + '-gender" value="' + g + '"' + (g === 'other' ? ' checked' : '') + '>' + { female: 'Female', male: 'Male', other: 'Another identity, or not said' }[g] + '</label>'; }).join('') + '</div></fieldset>';
    var inp = $('m' + i + '-place'), ul = $('m' + i + '-results');
    inp.addEventListener('input', function () {
      people[i].place = null; $('m' + i + '-info').textContent = '';
      var raw = this.value, q = norm(raw.trim());
      var draw = function (out) {
        ul.innerHTML = '';
        out.forEach(function (c) { var li = h('li'), b = h('button', null, label(c)); b.type = 'button'; b.addEventListener('click', function () { people[i].place = c; inp.value = label(c); ul.hidden = true; $('m' + i + '-info').textContent = c.lat.toFixed(2) + '°, ' + c.lon.toFixed(2) + '° · ' + c.tz; }); li.appendChild(b); ul.appendChild(li); });
        ul.hidden = !out.length; inp.setAttribute('aria-expanded', String(!!out.length));
      };
      loadCities().then(function () {
        if (q.length < 2) { ul.innerHTML = ''; ul.hidden = true; return; }
        var towns = PL.search(raw); draw(towns);
        if (towns.length < PL.SHOW) PL.villages(raw).then(function (v) { if (inp.value === raw && v.length) draw(towns.concat(v).slice(0, PL.SHOW)); });
      });
    });
  }

  function read(i) {
    var d = $('m' + i + '-date').value, unk = $('m' + i + '-unknown').checked, t = unk ? '12:00' : ($('m' + i + '-time').value || '12:00');
    return { name: $('m' + i + '-name').value.trim() || (i ? 'The second person' : 'The first person'), date: d, time: t, unknown: unk, place: people[i].place,
      gender: (document.querySelector('input[name="m' + i + '-gender"]:checked') || {}).value };
  }
  function err(m) { var e = $('m-error'); e.textContent = m || ''; e.hidden = !m; }

  // Every kuta is counted from the Moon's nakshatra, which changes on most days: with the birth time unknown, say
  // whether it changed on this day and when, rather than present the noon Moon as certain.
  function moonChange(p) {
    var noon = chartOf({ date: p.date, time: '12:00', place: p.place }), mid = noon.utcMs - 12 * 3600000;   // local midnight
    var ch = C.moonNakChanges(mid, mid + 86340000);
    if (!ch.length) return null;
    var hm = function (ms) { var m = Math.round((ms - mid) / 60000); return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + m % 60).slice(-2); };
    return ch.map(function (c) { return 'from ' + c.from + ' into ' + c.to + ' at about ' + hm(c.at); }).join(', then ');
  }

  function chartOf(p) {
    var d = p.date.split('-'), t = p.time.split(':');
    // Old Indian clocks follow Lahiri's table by the state of the birthplace (calc.js birthOffsetMinutes).
    return C.chart({ y: +d[0], m: +d[1], d: +d[2], hh: +t[0], mi: +t[1], lat: p.place.lat, lon: p.place.lon, tz: p.place.tz,
      region: C.indiaRegion(p.place.prov || '', p.place.lat, p.place.lon) });
  }

  function under18(date) {
    var d = date.split('-'), t = new Date(), age = t.getFullYear() - +d[0];
    if (t.getMonth() + 1 < +d[1] || (t.getMonth() + 1 === +d[1] && t.getDate() < +d[2])) age--;
    return age < 18;
  }
  function run(e) {
    e.preventDefault(); err('');
    var a = read(0), b = read(1), purpose = (document.querySelector('input[name="purpose"]:checked') || {}).value, level = (document.querySelector('input[name="level"]:checked') || {}).value;
    if (!a.date || !b.date) return err('Please enter both dates of birth.');
    var td = new Date(), today = td.getFullYear() + '-' + ('0' + (td.getMonth() + 1)).slice(-2) + '-' + ('0' + td.getDate()).slice(-2);
    if (a.date > today || b.date > today) return err('A date of birth is in the future: please check both dates.');
    if (!a.place || !b.place) return err('Please choose both places of birth from the list.');
    if (!$('m-consent').checked) return err('Please confirm that the second person has agreed to have their chart checked.');
    // The engine is for adults (owner, 2026-12-12): a birth date under 18 gets only the safe report, with parental guidance (PG)
    if ((under18(a.date) || under18(b.date)) && level !== 'reserved') return err('A birth date is under 18, so only the safe report (Reserved) is given, with parental guidance (PG).');
    if (level !== 'reserved' && !$('m-understand').checked) return err('Please tick "I understand" to continue at this level, or choose the safe report (Reserved).');
    if (level !== 'reserved' && !$('m-adult').checked) return err('The Candid and Explicit reports are for adults: please confirm you are 18 or older, or choose the safe report (Reserved).');
    if (level === 'candid' && !$('m-candid-ok').checked) return err('Please read the Candid warning and tick it, or choose the safe report (Reserved).');
    if (level === 'explicit' && !$('m-explicit-ok').checked) return err('Please read the whole Explicit warning and tick it, or choose the safe report (Reserved).');
    var p = (RULES ? Promise.resolve(RULES) : fetch('/prophecy/data/reading.json').then(function (r) { return r.json(); }).then(function (d) { RULES = d; return d; }));
    p.then(function (R) { render(a, b, purpose, level, R); }).catch(function () { err('The matching rules could not be loaded. Please check your connection and try again.'); });
  }

  function render(a, b, purpose, level, R) {
    var ca = chartOf(a), cb = chartOf(b), Mt = window.OOWMatch;
    var A = Mt.person(ca, a.name, a.gender, !a.unknown), B = Mt.person(cb, b.name, b.gender, !b.unknown);
    $('mt-hero').hidden = true; $('mt-form-wrap').hidden = true; $('mt-result').hidden = false; window.scrollTo({ top: 0 });
    $('mt-disc-pg').hidden = !(under18(a.date) || under18(b.date)); $('mt-disc-candid').hidden = level !== 'candid'; $('mt-disc-explicit').hidden = level !== 'explicit';
    $('mt-kind').textContent = (purpose === 'marriage' ? 'Marriage match' : 'Business partnership') + ' · ' + { reserved: 'Reserved', candid: 'Candid', explicit: 'Explicit' }[level] + ' level';
    $('mt-names').textContent = a.name + ' & ' + b.name;
    $('mt-meta').textContent = [a, b].map(function (x) { return x.name + ': ' + x.date + (x.unknown ? ' (time not known)' : ' ' + x.time) + ', ' + label(x.place); }).join(' · ');
    // The two charts, side by side
    var cw = $('mt-charts'); cw.innerHTML = '';
    [[a, ca], [b, cb]].forEach(function (x) {
      var card = h('div', 'pe-card'); card.appendChild(keep(h('h3', null, x[0].name)));
      var host = h('div', 'pe-chart'); card.appendChild(host); cw.appendChild(card);
      V.render(host, x[1], 'south', 0);
      card.appendChild(h('p', 'pe-rd-note', 'Moon in ' + C.SIGNS[x[1].planets[1].sign] + ', ' + x[1].planets[1].nakshatra.name + ' pada ' + x[1].planets[1].nakshatra.pada + (x[0].unknown ? '' : ' · Lagna ' + C.SIGNS[x[1].ascendant.sign])));
      var ch = x[0].unknown ? moonChange(x[0]) : null;
      if (ch) card.appendChild(h('p', 'pe-rd-note warn', 'Birth time not known: on this day the Moon moved ' + ch + ' (local time). The matching below uses the noon Moon; a birth at another time of the day could change the result.'));
    });
    var body = $('mt-body'); body.innerHTML = '';
    if (purpose === 'marriage') marriage(A, B, level, R, body, a, b); else business(A, B, R, body, a, b);
    document.title = 'Match report · The Prophecy Engine'; printTitle = 'Match report · ' + a.name + ' & ' + b.name;
  }

  function why(lines, src) { var d = h('details', 'pe-why'); d.appendChild(h('summary', null, 'Why?')); var ul = h('ul'); lines.forEach(function (l) { ul.appendChild(h('li', null, l)); }); if (lines.length) d.appendChild(ul); d.appendChild(h('span', 'src', 'Source: ' + src + '.')); return d; }
  function item(cls, title, sub, nodes) { var c = h('article', 'pe-rd-item ' + (cls || '')); c.appendChild(h('h4', null, title)); if (sub) c.appendChild(h('span', 'when', sub)); var g = h('div', 'grow'); nodes.forEach(function (n) { g.appendChild(typeof n === 'string' ? h('p', null, n) : n); }); c.appendChild(g); return c; }
  function list(a) { var ul = h('ul'); a.forEach(function (x) { ul.appendChild(h('li', null, x)); }); return ul; }

  function marriage(A, B, level, R, body, a, b) {
    var m = window.OOWMatch.marriage(A, B, R.match, level);
    $('mt-sub').textContent = 'Muhurta Chintamani, Raman, KP Reader IV';
    body.appendChild(h('span', 'pe-badge-big ' + (/grave/.test(m.head) ? 'bad' : /Good/.test(m.head) ? 'good' : 'mixed'), m.head));
    var g = h('div', 'pe-rd-grid two'); g.style.marginTop = '14px';
    // Kutas, as bars
    var bars = h('div', 'mt-kutas');
    m.kuta.rows.forEach(function (r) {
      var row = h('div', 'mt-kuta'); row.appendChild(h('span', 'n', r.name));
      var bar = h('span', 'b'), fill = h('i'); fill.style.width = (r.pts === null ? 0 : r.pts / r.max * 100) + '%'; if (r.pts === 0) fill.className = 'z'; bar.appendChild(fill); row.appendChild(bar);
      row.appendChild(h('span', 'v', r.pts === null ? 'not judged' : r.pts + ' / ' + r.max)); bars.appendChild(row);
      if (r.note && level !== 'reserved') row.appendChild(h('small', null, r.note));
    });
    var ck = item(m.kuta.grave.length ? 'bad' : m.kuta.total / m.kuta.max >= 0.6 ? 'good' : 'mixed', 'The eight kutas: ' + m.kuta.total + ' of ' + m.kuta.max, m.kuta.max < 36 ? 'out of the points the text lets us judge' : 'out of 36', [bars]);
    ck.appendChild(why(['Muhurta Chintamani gives no minimum score; any nadi or bhakoot fault and its exceptions are named.', 'Varna is shown only as a temperament grade; the old caste names behind it are never displayed.'], m.kuta.source)); g.appendChild(ck);
    var cp = item(m.poruthams.grave.length ? 'bad' : m.poruthams.agree >= m.poruthams.of - 1 ? 'good' : 'mixed', 'South Indian poruthams: ' + m.poruthams.agree + ' of ' + m.poruthams.of + ' agree', 'Raman; KP Reader IV',
      [list(m.poruthams.items.map(function (x) { return (x.ok ? '✓ ' : '✗ ') + x.name + ': ' + x.text; }))]);
    cp.appendChild(why(['Rajju and vedha are the factors the South Indian tradition weighs most.'], m.poruthams.source)); g.appendChild(cp);
    var kd = item(m.kuja.every(function (k) { return !k.present || k.cancelled; }) ? 'good' : 'mixed', 'Kuja dosha', null,
      [np(a.name, m.kuja[0].text), np(b.name, m.kuja[1].text), h('p', null, m.kujaMatch)]);
    kd.appendChild(why([m.kujaWeight], R.match.sources.kuja)); g.appendChild(kd);
    var hm = item('', 'Harmony between the two charts', null, [m.harmony.items.length ? list(m.harmony.items.map(function (x) { return x.text; })) : 'None of Raman\'s cross-chart factors stands out.']);
    hm.appendChild(why(['Raman: more than kuta points, the overall structure of both charts matters.'], m.harmony.source)); g.appendChild(hm);
    if (level !== 'reserved') {
      var rk = item('mixed', 'Risk factors the texts name', 'Risks, never verdicts about a person', [np(a.name, m.risks[0].length ? '' : 'none of the listed combinations.'), m.risks[0].length ? list(m.risks[0]) : h('span'), np(b.name, m.risks[1].length ? '' : 'none of the listed combinations.'), m.risks[1].length ? list(m.risks[1]) : h('span'), h('p', 'pe-rd-note', 'Raman: when both charts carry similar combinations, matching them softens their effect.')]);
      rk.appendChild(why([], 'Raman, Muhurtha IX (pp.75–77)')); g.appendChild(rk);
    }
    // Each chart's own marriage promise (from the life questions)
    var promise = [[a, A], [b, B]].map(function (x) {
      try {
        var ch = x[1].chart, kp = x[1].lagnaKnown ? window.OOWKP.build(ch, { lat: x[0].place.lat, lon: x[0].place.lon }, R) : null, jm = x[1].lagnaKnown ? window.OOWJaimini.build(ch) : null;
        var nd = window.OOWNadi.build(ch, R, x[0].gender), rd = window.OOWReading.read(ch, R, { level: level, lagnaStable: x[1].lagnaKnown });
        var L = window.OOWLife.all({ chart: ch, kp: kp, jm: jm, nd: nd, ndApi: window.OOWNadi, ndEvents: [], gender: x[0].gender, R: R, rd: rd, level: level, status: 'unsaid' });
        return np(x[0].name, L.marriage ? L.marriage.label + ' (' + L.marriage.count + ').' : 'not judged.', 'li');
      } catch (e) { return np(x[0].name, 'could not be judged.', 'li'); }
    });
    var pr = item('', 'Each chart\'s own promise of marriage', 'Four traditions, as in the life questions', [(function () { var ul = h('ul'); promise.forEach(function (li) { ul.appendChild(li); }); return ul; })()]);
    pr.appendChild(why(['Raman: judge the 7th house in each chart first; matching comes after.'], 'BPHS; KP Reader IV; BPHS 30; Bhrigu Nandi Nadi'));
    g.appendChild(pr);
    if (g.children.length % 2) g.lastChild.style.gridColumn = '1 / -1';
    body.appendChild(g);
  }

  function business(A, B, R, body, a, b) {
    var kpA = A.lagnaKnown ? window.OOWKP.build(A.chart, { lat: a.place.lat, lon: a.place.lon }, R) : null, kpB = B.lagnaKnown ? window.OOWKP.build(B.chart, { lat: b.place.lat, lon: b.place.lon }, R) : null;
    var z = window.OOWMatch.business(A, B, kpA, kpB), hm = window.OOWMatch.harmony(A, B, 'reserved');
    $('mt-sub').textContent = 'KP Readers III and VI; Raman';
    body.appendChild(h('span', 'pe-badge-big ' + (z.v >= 2 ? 'good' : z.v <= -1 ? 'bad' : 'mixed'), z.v >= 2 ? 'The texts see a workable partnership' : z.v <= -1 ? 'The texts see strain; put the terms in writing' : 'Mixed: some support, some strain'));
    var g = h('div', 'pe-rd-grid two'); g.style.marginTop = '14px';
    z.each.forEach(function (x) { var c = item('', x.name, 'KP partnership reading', [x.text]); keep(c.querySelector('h4')); c.appendChild(why([R.match.business_continue], R.match.sources.business)); g.appendChild(c); });
    var c2 = item('', 'Understanding between the two', null, [z.lords, hm.items.length ? list(hm.items.map(function (x) { return x.text.replace(/: a stable, affectionate marriage|: strong attachment/, ': a natural understanding'); })) : '']);
    c2.appendChild(why(['The Moon-sign lords\' natural friendship (BPHS 3.55); Raman\'s cross-chart factors, which he applies to marriage and business alike.'], 'BPHS; Raman, How to Judge a Horoscope II')); g.appendChild(c2);
    body.appendChild(g);
  }

  function start() {
    personFields(0); personFields(1);
    $('mt-form').addEventListener('submit', run);
    [].forEach.call(document.querySelectorAll('input[name="level"]'), function (r) { r.addEventListener('change', function () { $('m-adult-row').hidden = this.value === 'reserved'; $('m-warn-candid').hidden = this.value !== 'candid'; $('m-warn-explicit').hidden = this.value !== 'explicit'; }); });
    $('mt-edit').addEventListener('click', function () { $('mt-result').hidden = true; $('mt-hero').hidden = false; $('mt-form-wrap').hidden = false; window.scrollTo({ top: 0 }); });
    $('mt-pdf').addEventListener('click', function () { [].forEach.call(document.querySelectorAll('.pe-why'), function (d) { d.open = true; }); window.print(); });
    window.addEventListener('beforeprint', function () { if (printTitle) { document.title = printTitle; } });
    window.addEventListener('afterprint', function () { if (printTitle) document.title = 'Match report · The Prophecy Engine'; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
