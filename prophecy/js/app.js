/* Ocean of Wisdom · Prophecy Engine · page flow: questionnaire, pause, results. All on the visitor's device. */
(function () {
  'use strict';
  var C = window.OOWCalc, N = window.OOWNames, V = window.OOWChartView;
  var $ = function (id) { return document.getElementById(id); };
  var state = { step: 1, place: null, chart: null, style: 'south', lang: 0, input: null };
  var VCOL = { Ketu: '#8a4b25', Venus: '#e9d3a0', Sun: '#f39a1e', Moon: '#c9ced8', Mars: '#d4572d', Rahu: '#7a68c4', Jupiter: '#c99a6b', Saturn: '#6f87a6', Mercury: '#8fb79a' };
  var LEVEL = { reserved: 'Reserved', candid: 'Candid', explicit: 'Explicit' };
  var FAQ = {
    time: 'Look on the birth certificate or the hospital record; in India the municipal birth register also records it. A family horoscope written at birth usually notes the time too. If you only know it roughly, choose how sure you are and I will show which parts of the chart could change.',
    place: 'Choose the nearest large town in the list: within about 50 km the chart barely changes. Or open "enter coordinates" and type the latitude and longitude from any map, with the time zone used at the birthplace.',
    private: 'Nothing leaves this device. The chart is calculated here, in your browser; your details are not sent anywhere or saved. Close the page and they are gone.',
    levels: 'Reserved keeps the wording gentle. Candid names difficult periods plainly and shows health only as body areas. Explicit gives the texts\' own lists with chapter and verse, for adults. No level ever predicts death or life span.',
    owl: null
  };

  /* ---------- Time zones and places ---------- */
  function fillZones() {
    var sel = $('f-tz'), zones = [];
    try { zones = Intl.supportedValuesOf('timeZone'); } catch (e) { zones = ['Asia/Kolkata', 'UTC', 'Europe/London', 'America/New_York', 'Asia/Dubai', 'Asia/Singapore', 'Australia/Sydney']; }
    zones.forEach(function (z) { var o = document.createElement('option'); o.value = o.textContent = z; sel.appendChild(o); });
    sel.value = zones.indexOf('Asia/Kolkata') >= 0 ? 'Asia/Kolkata' : zones[0];
  }
  var cities = null, citiesLoading = null;
  function loadCities() {
    if (cities) return Promise.resolve(cities);
    if (!citiesLoading) citiesLoading = fetch('/prophecy/data/cities.json').then(function (r) { return r.json(); }).then(function (d) {
      cities = d.rows.map(function (r) { return { city: r[0], prov: r[1], country: r[2], lat: r[3], lon: r[4], tz: r[5], key: norm(r[0] + ' ' + r[1]) }; });
      return cities;
    });
    return citiesLoading;
  }
  function norm(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function searchCities(q) {
    q = norm(q.trim()); if (q.length < 2) return [];
    var out = [];
    for (var i = 0; i < cities.length && out.length < 8; i++) {
      var c = cities[i], k = norm(c.city);
      if (k.indexOf(q) === 0 || c.key.indexOf(' ' + q) >= 0 && out.length < 8) out.push(c);
    }
    return out;
  }
  function placeLabel(c) { return c.city + (c.prov && c.prov !== c.city ? ', ' + c.prov : '') + ', ' + c.country; }
  function coords(lat, lon) { return Math.abs(lat).toFixed(2) + '° ' + (lat >= 0 ? 'N' : 'S') + ', ' + Math.abs(lon).toFixed(2) + '° ' + (lon >= 0 ? 'E' : 'W'); }
  function showResults(list) {
    var ul = $('pe-results'), inp = $('f-place');
    ul.innerHTML = '';
    if (!list.length) { ul.hidden = true; inp.setAttribute('aria-expanded', 'false'); return; }
    list.forEach(function (c, i) {
      var li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.setAttribute('role', 'option'); b.id = 'pe-opt-' + i;
      b.innerHTML = '<span></span><br><small></small>';
      b.firstChild.textContent = placeLabel(c); b.lastChild.textContent = coords(c.lat, c.lon) + ' · ' + c.tz;
      b.addEventListener('click', function () { choosePlace(c); });
      li.appendChild(b); ul.appendChild(li);
    });
    ul.hidden = false; inp.setAttribute('aria-expanded', 'true');
  }
  function choosePlace(c) {
    state.place = c; $('f-place').value = placeLabel(c);
    $('pe-placeinfo').textContent = coords(c.lat, c.lon) + ' · time zone ' + c.tz;
    showResults([]);
  }

  /* ---------- Steps ---------- */
  function readInput() {
    var date = $('f-date').value, time = $('f-time').value || '12:00';
    var acc = (document.querySelector('input[name="acc"]:checked') || {}).value || '0';
    if (acc === 'unknown') time = '12:00';
    var manual = $('pe-manual').open && $('f-lat').value !== '' && $('f-lon').value !== '';
    var place = manual ? { city: 'Coordinates', prov: '', country: '', lat: +$('f-lat').value, lon: +$('f-lon').value, tz: $('f-tz').value, manual: true } : state.place;
    return { name: $('f-name').value.trim(), date: date, time: time, acc: acc, place: place,
      gender: (document.querySelector('input[name="gender"]:checked') || {}).value,
      level: (document.querySelector('input[name="level"]:checked') || {}).value,
      remedies: $('f-remedies').checked, understand: $('f-understand').checked, adult: $('f-adult').checked };
  }
  function error(msg) { var e = $('pe-error'); e.textContent = msg || ''; e.hidden = !msg; }
  function validate(step) {
    var v = readInput();
    if (step === 1) {
      if (!v.date) return 'Please enter the date of birth.';
      var y = +v.date.slice(0, 4); if (y < 1800 || y > 2100) return 'Please enter a date between 1800 and 2100.';
      if (!v.place) return 'Please choose the place of birth from the list, or enter its coordinates.';
      if (v.place.manual && (Math.abs(v.place.lat) > 89 || Math.abs(v.place.lon) > 180)) return 'Please check the latitude and longitude.';
    }
    if (step === 2) {
      if (v.level !== 'reserved' && !v.understand) return 'Please tick "I understand" to continue at this level, or choose Reserved.';
      if (v.level === 'explicit' && !v.adult) return 'The Explicit level is for adults: please confirm you are 18 or older, or choose another level.';
    }
    return null;
  }
  function go(step) {
    state.step = step;
    [1, 2, 3].forEach(function (n) {
      document.querySelector('[data-panel="' + n + '"]').hidden = n !== step;
      var li = document.querySelector('.pe-steps li[data-step="' + n + '"]');
      if (n === step) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    $('pe-back').hidden = step === 1;
    $('pe-next').textContent = step === 1 ? 'Next: your choices' : step === 2 ? 'Next: check and read' : 'Read my chart';
    if (step === 3) summary();
    error('');
  }
  function summary() {
    var v = readInput(), dl = $('pe-summary'), acc = { '0': 'to the minute', '15': 'within 15 minutes', '60': 'within an hour', '120': 'within two hours', unknown: 'not known (noon is used)' }[v.acc];
    var rows = [['Name', v.name || '(not given)'], ['Date of birth', fmtDate(v.date)], ['Time of birth', v.acc === 'unknown' ? 'Not known' : v.time + ', ' + acc],
      ['Place', v.place.manual ? coords(v.place.lat, v.place.lon) : placeLabel(v.place)], ['Time zone', v.place.tz],
      ['Gender', { female: 'Female', male: 'Male', other: 'Not used' }[v.gender]], ['Level', LEVEL[v.level]], ['Remedies', v.remedies ? 'Shown' : 'Not shown']];
    dl.innerHTML = '';
    rows.forEach(function (r) { var d = document.createElement('div'); d.innerHTML = '<dt></dt><dd></dd>'; d.firstChild.textContent = r[0]; d.lastChild.textContent = r[1]; dl.appendChild(d); });
  }
  function fmtDate(iso) { var p = iso.split('-'); var d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }); }

  /* ---------- Pause ---------- */
  function pause(then) {
    var p = $('pe-pause'), b = $('pe-ready'), left = 9;
    p.hidden = false; document.body.style.overflow = 'hidden';
    b.disabled = true; b.textContent = 'Your reading is ready in ' + left + '…';
    var t = setInterval(function () {
      left--; if (left > 0) { b.textContent = 'Your reading is ready in ' + left + '…'; return; }
      clearInterval(t); b.disabled = false; b.textContent = 'I am ready'; b.focus();
    }, 1000);
    b.onclick = function () { p.hidden = true; document.body.style.overflow = ''; then(); };
  }

  /* ---------- Compute and render ---------- */
  function compute(v) {
    var p = v.date.split('-'), t = v.time.split(':');
    var input = { y: +p[0], m: +p[1], d: +p[2], hh: +t[0], mi: +t[1], lat: v.place.lat, lon: v.place.lon, tz: v.place.tz };
    var ch = C.chart(input), notes = [], lagnaStable = v.acc !== 'unknown';
    if (v.acc === '15' || v.acc === '60' || v.acc === '120') {
      var span = +v.acc * 60000, lo = shifted(input, -span), hi = shifted(input, span);
      var lagSet = uniq([lo.ascendant.signName, ch.ascendant.signName, hi.ascendant.signName]);
      var nakSet = uniq([lo.planets[1].nakshatra.name, ch.planets[1].nakshatra.name, hi.planets[1].nakshatra.name]);
      if (lagSet.length > 1) lagnaStable = false;
      notes.push(lagSet.length > 1 ? 'Your Lagna could be ' + lagSet.join(' or ') + ' within the time range you gave, so the houses may shift; everything else below is unaffected.' : 'Your Lagna stays ' + ch.ascendant.signName + ' across the whole time range you gave.');
      if (nakSet.length > 1) notes.push('The Moon changes nakshatra within your time range (' + nakSet.join(' / ') + '), which also changes the starting dasha.');
    }
    if (v.acc === 'unknown') notes.push('Without a birth time the Lagna and houses cannot be known, so the chart uses the Moon\'s sign as the first house (Chandra Lagna), a classical alternative. The planets\' signs are certain unless one changed sign on that day; the Moon moves about 13° a day.');
    if (v.acc === 'unknown') ch = moonChart(ch);
    return { chart: ch, notes: notes, lagnaStable: lagnaStable };
  }
  function shifted(input, ms) {
    var utc = C.localToUtc(input.y, input.m, input.d, input.hh, input.mi, input.tz) + ms;
    var off = C.zoneOffsetMinutes(utc, input.tz), d = new Date(utc + off * 60000);
    return C.chart({ y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), hh: d.getUTCHours(), mi: d.getUTCMinutes(), lat: input.lat, lon: input.lon, tz: input.tz });
  }
  function moonChart(ch) {
    var moon = ch.planets[1], ms = moon.sign;
    var c = Object.assign({}, ch, { ascendant: Object.assign({}, ch.ascendant, { sign: ms, signName: C.SIGNS[ms], chandra: true }) });
    c.planets = ch.planets.map(function (p) { return Object.assign({}, p, { house: ((p.sign - ms + 12) % 12) + 1 }); });
    return c;
  }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }

  function render(v, res) {
    var ch = res.chart; state.chart = ch; state.input = v;
    $('pe-r-level').textContent = LEVEL[v.level] + ' level · Vedic chart (sidereal)';
    $('pe-r-name').textContent = v.name || 'Your chart';
    var wd = N.weekdays[ch.panchanga.weekday][0];
    var off = ch.offsetMinutes, offTxt = 'UTC' + (off >= 0 ? '+' : '−') + Math.floor(Math.abs(off) / 60) + (Math.abs(off) % 60 ? ':' + String(Math.abs(off) % 60).padStart(2, '0') : '');
    $('pe-r-meta').textContent = 'Born ' + fmtDate(v.date) + (v.acc === 'unknown' ? ' (time not known)' : ' at ' + v.time) + ' · ' + (v.place.manual ? coords(v.place.lat, v.place.lon) : placeLabel(v.place) + ' (' + coords(v.place.lat, v.place.lon) + ')') + ' · ' + offTxt;
    var intent = $('f-intention').value.trim();
    $('pe-r-intention').hidden = !intent; $('pe-r-intention').textContent = intent ? 'Your intention: ' + intent : '';
    $('pe-r-uncertain').hidden = !res.notes.length; $('pe-r-uncertain').textContent = res.notes.join(' ');
    $('pe-r-ayan').textContent = 'Lahiri ayanamsa ' + V.dm(ch.ayanamsa);
    drawChart(); drawPanchanga(); drawKeys(); drawPlanets(); drawDasha();
    drawReading(v, res);
    document.title = 'Prophecy Engine · ' + (v.name || 'Your chart');
    void wd;
  }
  function drawChart() { V.render($('pe-chart'), state.chart, state.style, state.lang); }
  var resizeT, lastW = 0;
  window.addEventListener('resize', function () {
    clearTimeout(resizeT);
    resizeT = setTimeout(function () { var w = $('pe-chart').clientWidth; if (state.chart && w && Math.abs(w - lastW) > 20) { lastW = w; drawChart(); drawDasha(); } }, 200);
  });
  function drawPanchanga() {
    var L = state.lang, pa = state.chart.panchanga, lab = N.labels[L], dl = $('pe-panchanga');
    $('pe-p-title').textContent = lab.title; $('pe-p-sub').textContent = lab.sub;
    var nk = N.naks[pa.nakshatra.index][L] + ' (' + (pa.nakshatra.index + 1) + ') · ' + lab.pada + ' ' + pa.nakshatra.pada;
    var solar = L === 2 ? N.tamilMonths[pa.solarSign] : N.signs[pa.solarSign][L];
    var eras = N.eras[L];
    var rows = [[lab.weekday, N.weekdays[pa.weekday][L]], [lab.tithi, N.paksha[pa.paksha][L] + ' ' + N.tithis[pa.tithi][L]], [lab.nakshatra, nk],
      [lab.yoga, N.yogaName(pa.yoga, L)], [lab.karana, N.karanaName(pa.karana, L)],
      [lab.month, N.lunarMonths[pa.lunarMonthIndex][L] + ' (' + lab.lunar + ') · ' + solar + ' (' + lab.solar + ')'],
      [lab.year, eras[0] + ' ' + pa.shaka + ' · ' + eras[1] + ' ' + pa.vikram + ' · ' + eras[2] + ' ' + pa.kollam]];
    dl.innerHTML = '';
    rows.forEach(function (r) { var dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = r[0]; dd.textContent = r[1]; dl.appendChild(dt); dl.appendChild(dd); });
    dl.lang = ['en', 'hi', 'ta', 'ml'][L];
    drawPhase(pa, L);
  }
  // Moon phase at birth: a lit disc and the thirty tithis of the lunar month, the birth tithi marked
  function drawPhase(pa, L) {
    var e = pa.elongation, rad = e * Math.PI / 180, r = 26, c = 30, rx = Math.abs(Math.cos(rad)) * r;
    var wax = e < 180, sweepT = wax ? (Math.cos(rad) > 0 ? 0 : 1) : (Math.cos(rad) < 0 ? 0 : 1);
    var lit = Math.round((1 - Math.cos(rad)) / 2 * 100);
    var disc = '<svg viewBox="0 0 60 60" width="60" height="60" aria-hidden="true"><defs><radialGradient id="pe-moonlit" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fffbe9"/><stop offset="1" stop-color="#d9cfae"/></radialGradient></defs>' +
      '<circle cx="30" cy="30" r="27" fill="#13262b" stroke="rgba(240,213,141,.4)"/>' +
      '<path fill="url(#pe-moonlit)" d="M' + c + ' ' + (c - r) + 'A' + r + ' ' + r + ' 0 0 ' + (wax ? 1 : 0) + ' ' + c + ' ' + (c + r) + 'A' + rx.toFixed(2) + ' ' + r + ' 0 0 ' + sweepT + ' ' + c + ' ' + (c - r) + 'Z"/></svg>';
    var dots = '';
    for (var t = 1; t <= 30; t++) {
      var k = t === pa.tithiNumber ? ' now' : '', f = t === 15 ? ' full' : t === 30 ? ' new' : '';
      dots += '<i class="' + (t <= 15 ? 'sh' : 'kr') + f + k + '" title="' + (t <= 15 ? N.paksha.Shukla[0] : N.paksha.Krishna[0]) + ' ' + (t <= 15 ? t : t - 15) + '"></i>';
    }
    $('pe-phase').innerHTML = '<div class="pe-phase-disc">' + disc + '<span>' + lit + '%</span></div>' +
      '<div class="pe-phase-strip"><div class="pe-phase-dots" role="img" aria-label="Tithi ' + pa.tithiNumber + ' of 30">' + dots + '</div>' +
      '<div class="pe-phase-scale"><span></span><span></span></div></div>';
    var sc = $('pe-phase').querySelectorAll('.pe-phase-scale span');
    sc[0].textContent = N.paksha.Shukla[L]; sc[1].textContent = N.paksha.Krishna[L];
  }
  function drawKeys() {
    var ch = state.chart, L = state.lang, moon = ch.planets[1], sun = ch.planets[0], now = C.currentPeriod(ch.dasha, Date.now());
    var asc = ch.ascendant;
    var keys = [
      [asc.chandra ? 'Chandra Lagna (Moon chart)' : 'Lagna (ascendant)', N.signs[asc.sign][L], asc.chandra ? 'birth time not known' : V.dm(asc.deg) + ' · ' + N.naks[asc.nakshatra.index][L]],
      ['Moon sign (rashi)', N.signs[moon.sign][L], N.naks[moon.nakshatra.index][L] + ' · pada ' + moon.nakshatra.pada],
      ['Sun sign (sidereal)', N.signs[sun.sign][L], V.dm(sun.deg)],
      ['Running dasha', now ? N.planets[now.maha.lord][L] + ' · ' + N.planets[now.antar.lord][L] : '—', now ? 'until ' + new Date(now.antar.end).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : '']
    ];
    var box = $('pe-keys'); box.innerHTML = '';
    keys.forEach(function (k) { var d = document.createElement('div'); d.className = 'pe-key'; d.innerHTML = '<span></span><b></b><small></small>'; d.children[0].textContent = k[0]; d.children[1].textContent = k[1]; d.children[2].textContent = k[2]; box.appendChild(d); });
  }
  // A card for each graha: its labelled picture (a slow, living zoom) and where it stood at birth.
  function drawGallery() {
    var g = $('pe-gallery'), L = state.lang; g.innerHTML = '';
    state.chart.planets.forEach(function (p) {
      var d = document.createElement('figure'); d.className = 'pe-gcard' + (p.retrograde ? ' retro' : '');
      var dig = p.dignity ? p.dignity.replace('mt', 'moolatrikona') : '';
      d.innerHTML = '<div class="pe-gimg"><img loading="lazy" decoding="async" width="240" height="240" alt=""></div><figcaption><b></b><span></span><em></em><small></small></figcaption>';
      var img = d.querySelector('img'); img.src = '/assets/sky/planets/' + p.name.toLowerCase() + '-card.webp'; img.alt = N.planets[p.name][0];
      d.querySelector('b').textContent = N.planets[p.name][L] + (p.retrograde && p.name !== 'Rahu' && p.name !== 'Ketu' ? ' ᴿ' : '');
      d.querySelector('span').textContent = N.signs[p.sign][L] + ' ' + V.dm(p.deg);
      d.querySelector('em').textContent = state.chart.ascendant.chandra ? 'house ' + p.house + ' from the Moon' : 'House ' + p.house;
      d.querySelector('small').textContent = N.naks[p.nakshatra.index][L] + ' ' + p.nakshatra.pada + (dig ? ' · ' + dig : '') + (p.retrograde ? ' · retrograde' : '');
      g.appendChild(d);
    });
  }
  function drawPlanets() {
    drawGallery();
    var tb = $('pe-planets'), L = state.lang; tb.innerHTML = '';
    state.chart.planets.forEach(function (p) {
      var tr = document.createElement('tr');
      var dig = p.dignity || '—', cls = /exalted|moolatrikona|own/.test(dig) ? 'good' : /debilitated|enemy/.test(dig) ? 'bad' : 'note';
      var st = [];
      if (p.retrograde && p.name !== 'Rahu' && p.name !== 'Ketu') st.push('<span class="pe-tag note">retrograde</span>');
      if (p.combust) st.push('<span class="pe-tag bad">combust</span>');
      tr.innerHTML = '<td><span class="pe-ico"><span class="pl pl-' + p.name.toLowerCase() + '" aria-hidden="true"></span></span><strong></strong></td><td></td><td></td><td></td><td></td><td>' + (p.dignity ? '<span class="pe-tag ' + cls + '"></span>' : '<span style="color:#a9c3cf">—</span>') + '</td><td>' + (st.join(' ') || '<span style="color:#a9c3cf">—</span>') + '</td>';
      tr.children[0].querySelector('strong').textContent = N.planets[p.name][L];
      tr.children[1].textContent = N.signs[p.sign][L];
      tr.children[2].textContent = V.dm(p.deg);
      tr.children[3].textContent = N.naks[p.nakshatra.index][L] + ' · ' + p.nakshatra.pada;
      tr.children[4].textContent = p.house;
      if (p.dignity) tr.children[5].firstChild.textContent = dig;
      tb.appendChild(tr);
    });
  }
  function drawDasha() {
    var ch = state.chart, L = state.lang, birth = ch.utcMs, span = 100 * 365.25 * 864e5, end = birth + span, now = Date.now();
    var life = $('pe-life'); life.innerHTML = ''; var lifeW = life.clientWidth || 1000;
    ch.dasha.periods.forEach(function (p) {
      var s = Math.max(p.start, birth), e = Math.min(p.end, end); if (e <= s) return;
      var w = (e - s) / span * 100, d = document.createElement('div');
      d.style.flex = '0 0 ' + w.toFixed(3) + '%'; d.style.background = VCOL[p.lord];
      d.title = N.planets[p.lord][0] + ' period: ' + yr(p.start) + '–' + yr(p.end);
      var px = w / 100 * lifeW, nm = N.planets[p.lord][L], ab = N.abbr[p.lord][L]; d.textContent = px > nm.length * 7.5 + 14 ? nm : px > ab.length * 7.5 + 12 ? ab : '';
      life.appendChild(d);
    });
    if (now > birth && now < end) { var m = document.createElement('span'); m.className = 'pe-life-now'; m.style.left = ((now - birth) / span * 100).toFixed(2) + '%'; m.title = 'Today'; life.appendChild(m); }
    $('pe-life-scale').innerHTML = '<span>Birth ' + yr(birth) + '</span><span>Age 25</span><span>Age 50</span><span>Age 75</span><span>Age 100</span>';
    $('pe-d-sub').textContent = 'First period: ' + N.planets[ch.dasha.firstLord][L] + ', ' + ch.dasha.balanceYears.toFixed(1) + ' years remaining at birth';
    var cur = C.currentPeriod(ch.dasha, now) || { maha: ch.dasha.periods[0], antar: null };
    $('pe-d-now').textContent = (C.currentPeriod(ch.dasha, now) ? 'Now running: ' : 'First period: ') + N.planets[cur.maha.lord][L] + ' mahadasha, ' + yr(cur.maha.start) + '–' + yr(cur.maha.end) + ', and its sub-periods';
    var g = $('pe-antar'); g.innerHTML = '';
    cur.maha.antar.forEach(function (a) {
      var d = document.createElement('div'); if (cur.antar && a.lord === cur.antar.lord) d.className = 'now';
      d.innerHTML = '<span class="pe-ico"><span class="pl pl-' + a.lord.toLowerCase() + '" aria-hidden="true"></span></span><span><b></b><small></small></span>';
      d.querySelector('b').textContent = N.planets[cur.maha.lord][L] + ' · ' + N.planets[a.lord][L];
      d.querySelector('small').textContent = mon(a.start) + ' – ' + mon(a.end);
      g.appendChild(d);
    });
  }
  function yr(ms) { return new Date(ms).getUTCFullYear(); }
  function mon(ms) { return new Date(ms).toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' }); }

  /* ---------- The reading ---------- */
  var RULES = null;
  function loadRules() {
    if (RULES) return Promise.resolve(RULES);
    return fetch('/prophecy/data/reading.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) { RULES = d; return d; });
  }
  function h(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function monthYear(ms) { return new Date(ms).toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' }); }
  function why(lines, source, link) {
    var d = h('details', 'pe-why'); d.appendChild(h('summary', null, 'Why?'));
    var ul = h('ul'); (lines || []).forEach(function (l) { ul.appendChild(h('li', null, l)); }); if (ul.children.length) d.appendChild(ul);
    var src = h('span', 'src', 'Source: ' + source + '. ');
    if (link) { var a = h('a', null, 'Learn more'); a.href = link; src.appendChild(a); }
    d.appendChild(src); return d;
  }
  function item(cls, title, when, body) {
    var c = h('article', 'pe-rd-item ' + (cls || '')); c.appendChild(h('h4', null, title));
    if (when) c.appendChild(h('span', 'when', when));
    var g = h('div', 'grow'); (body || []).forEach(function (b) { if (b) g.appendChild(typeof b === 'string' ? h('p', null, b) : b); }); c.appendChild(g);
    return c;
  }
  function list(arr) { var ul = h('ul'); arr.forEach(function (x) { ul.appendChild(h('li', null, cap(x))); }); return ul; }
  function cap(t) { return t ? t.charAt(0).toUpperCase() + t.slice(1) : t; }
  function empty(text) { return h('p', 'pe-empty', text); }
  var VERDICT = { good: 'Favourable', bad: 'Difficult', mixed: 'Mixed', neutral: 'Quiet' };

  function drawReading(v, res) {
    $('pe-rd-loading').hidden = false; $('pe-rd-body').hidden = true;
    $('pe-rd-sub').textContent = LEVEL[v.level] + ' level' + (v.remedies ? ' · remedies shown' : '');
    loadRules().then(function (R) {
      var rd = window.OOWReading.read(state.chart, R, { level: v.level, remedies: v.remedies, lagnaStable: res.lagnaStable, now: Date.now() });
      var tr = window.OOWReading.transits(R, state.chart.planets[1].sign, Date.now(), function (ms) { return C.siderealPositions(window.Astronomy.MakeTime(new Date(ms))).lon; });
      state.reading = rd;
      var kp = null;
      if (res.lagnaStable && window.OOWKP) { try { kp = window.OOWKP.build(state.chart, { lat: v.place.lat, lon: v.place.lon }, R); } catch (e) { kp = null; } }
      state.kp = kp;
      // Jaimini (needs a fixed Lagna for the chara dasha and arudhas) and Nadi (karaka-based; works without it)
      state.jm = null; state.nd = null; state.ndEvents = [];
      try { if (res.lagnaStable && window.OOWJaimini) state.jm = window.OOWJaimini.build(state.chart); } catch (e) { state.jm = null; }
      try { if (window.OOWNadi) { state.nd = window.OOWNadi.build(state.chart, R, v.gender); state.ndEvents = window.OOWNadi.transits(state.nd, 100); } } catch (e) { state.nd = null; }
      paintReading(rd, tr, v);
      paintKP(kp, R, v);
      paintJaimini(state.jm, v);
      paintNadi(state.nd, state.ndEvents, v);
      $('pe-rd-loading').hidden = true; $('pe-rd-body').hidden = false;
    }).catch(function () { $('pe-rd-loading').textContent = 'The reading could not be loaded. Please check your connection and try again.'; });
  }

  function paintReading(rd, tr, v) {
    var lagNote = rd.lagnaKnown ? '' : ' Rules that need the Lagna are left out, because your birth time does not fix it.';
    // SLOW at a glance
    var goodT = tr.filter(function (t) { return t.good; }).length;
    var slow = [['S', 'Strength', rd.yogas.length + ' yoga' + (rd.yogas.length === 1 ? '' : 's') + ', ' + rd.strengths.length + ' strong graha' + (rd.strengths.length === 1 ? '' : 's'), 'rd-strength'],
      ['L', 'Low', rd.low.length + ' period' + (rd.low.length === 1 ? '' : 's') + ' asking for care', 'rd-low'],
      ['O', 'Opportunity', rd.opportunity.length + ' period' + (rd.opportunity.length === 1 ? '' : 's') + ', ' + goodT + ' helpful transit' + (goodT === 1 ? '' : 's'), 'rd-opp'],
      ['W', 'Wellness', v.level === 'reserved' ? rd.wellness.care.length + ' take-care period' + (rd.wellness.care.length === 1 ? '' : 's') : rd.wellness.themes.length + ' area' + (rd.wellness.themes.length === 1 ? '' : 's') + ' to look after', 'rd-well']];
    var nav = $('pe-slow'); nav.innerHTML = '';
    slow.forEach(function (x) { var a = h('a'); a.href = '#' + x[3]; a.appendChild(h('b', null, x[0])); a.appendChild(h('span', null, x[1])); a.appendChild(h('small', null, x[2])); nav.appendChild(a); });

    // Your nature
    var box = $('pe-rd-nature'); box.innerHTML = ''; box.style.setProperty('--cols', rd.nature.length);
    rd.nature.forEach(function (n) { var c = item('', n.title, null, [cap(n.text) + '.']); c.appendChild(why(['A background reading: it describes you and never times an event.'], n.source, n.link)); box.appendChild(c); });

    // Strength
    box = $('pe-rd-strength'); box.innerHTML = '';
    rd.yogas.forEach(function (y) { var c = item('good', y.name, null, ['The texts expect: ' + y.meaning + '.']); c.appendChild(why([y.why], y.source, y.link)); box.appendChild(c); });
    rd.strengths.forEach(function (st) { var c = item('good', st.title, null, [st.text || 'A graha in its own dignity gives its good results more fully (Brihat Jataka XX.11).']); c.appendChild(why(['Dignity from the exaltation, moolatrikona and own signs of BPHS 3.'], st.source, st.link)); box.appendChild(c); });
    if (!box.children.length) box.appendChild(empty('No yoga from the texts the engine checks is formed in your chart, and no graha is in its own or exaltation sign.' + lagNote));
    if (box.children.length % 2) { box.lastChild.style.gridColumn = '1 / -1'; }

    // Timeline of periods
    var tl = $('pe-rd-timeline'); tl.innerHTML = '';
    var t0 = rd.periods.length ? rd.periods[0].start : 0, t1 = rd.periods.length ? rd.periods[rd.periods.length - 1].end : 1;
    rd.periods.forEach(function (p, i) {
      var a = h('a', p.verdict + (p.now ? ' now' : '')); a.href = '#per-' + i; a.style.flex = '0 0 ' + ((p.end - p.start) / (t1 - t0) * 100).toFixed(3) + '%';
      a.title = p.maha + '–' + p.antar + ': ' + monthYear(p.start) + ' – ' + monthYear(p.end) + ' · ' + VERDICT[p.verdict];
      a.textContent = (p.end - p.start) / (t1 - t0) > 0.09 ? p.antar : p.antar.slice(0, 2); tl.appendChild(a);
    });

    function periodCard(p, i, side) {
      var body = [];
      if (side === 'low') {
        if (p.bad.length) body.push(list(p.bad));
        if (p.gentle) body.push(p.gentle);
        if (p.health) { var hb = h('p', p.health.kind === 'care' ? 'care' : 'health', p.health.kind === 'care' ? p.health.text : (p.health.kind === 'themes' ? 'Body areas the text links to this period: ' : 'Illness tendencies the text names for this period: ') + (p.health.list ? p.health.list.join(', ') + '. ' : '') + (p.health.kind === 'care' ? '' : p.health.text)); body.push(hb); }
        if (p.maraka) body.push(h('p', 'care', p.maraka));
      } else {
        if (p.good.length) body.push(list(p.good));
        if (p.dhana) body.push(p.dhana);
      }
      if (p.notes.length) body.push('The verse adds: ' + p.notes.join('; ') + '.');
      body.push(traditions(p));
      if (p.remedies.length && side === 'low') body.push('Remedies the text gives for this period: ' + p.remedies.join('; ') + '.');
      var c = item(p.verdict, p.maha + ' – ' + p.antar + (p.now ? ' (running now)' : ''), monthYear(p.start) + ' – ' + monthYear(p.end) + ' · ' + VERDICT[p.verdict], body);
      c.id = side === 'low' || !document.getElementById('per-' + i) ? 'per-' + i : '';
      var lines = p.why.map(function (w) { return (w.dir === '+' ? 'Favourable: ' : 'Unfavourable: ') + p.antar + ' is ' + w.text + (w.src ? ' (' + w.src + ')' : '') + '.'; });
      if (p.unknown && !rd.lagnaKnown) lines.push(p.unknown + ' condition' + (p.unknown === 1 ? '' : 's') + ' could not be checked without a fixed Lagna.');
      c.appendChild(why(lines, p.source + ' (' + p.maha + ' period, ' + p.antar + ' sub-period)', p.link));
      return c;
    }
    var low = $('pe-rd-low'), opp = $('pe-rd-opp'); low.innerHTML = ''; opp.innerHTML = '';
    rd.periods.forEach(function (p, i) {
      if (p.verdict === 'bad' || p.verdict === 'mixed') low.appendChild(periodCard(p, i, 'low'));
      if (p.verdict === 'good' || p.verdict === 'mixed' || p.dhana) opp.appendChild(periodCard(p, i, 'opp'));
      if (p.verdict === 'neutral' && !p.dhana) opp.appendChild(periodCard(p, i, 'opp'));
    });
    if (!low.children.length) low.appendChild(empty('None of the periods in the next ten years is judged difficult by the verses.'));
    if (!opp.children.length) opp.appendChild(empty('None of the periods in the next ten years is judged favourable by the verses.'));
    [low, opp].forEach(function (g) { if (g.children.length % 2 && g.children.length > 1) g.lastChild.style.gridColumn = '1 / -1'; });

    // Transits: one card per planet, its stays over the next twelve months
    var tb = $('pe-rd-transits'); tb.innerHTML = '';
    ['Jupiter', 'Saturn', 'Rahu'].forEach(function (pl) {
      var segs = tr.filter(function (t) { return t.planet === pl; }), ul = h('ul', 'pe-transit'), pops = [];
      segs.forEach(function (t) {
        var li = h('li', t.good ? 'good' : t.blocked.length ? 'mixed' : 'neutral');
        li.appendChild(h('b', null, monthYear(t.start) + ' – ' + monthYear(t.end)));
        li.appendChild(h('span', null, C.SIGNS[t.sign] + ', ' + t.house + (t.house === 1 ? 'st' : t.house === 2 ? 'nd' : t.house === 3 ? 'rd' : 'th') + ' from your Moon: ' +
          (t.good ? 'favourable' : t.blocked.length ? 'favourable by house, but obstructed by ' + t.blocked.join(' and ') : 'not one of its favourable houses')));
        ul.appendChild(li);
        if (t.popular && pops.indexOf(t.popular) < 0) pops.push(t.popular);
      });
      var body = [ul];
      pops.forEach(function (x) { body.push(h('p', 'care', x + ' (a widely used name; the classical texts treat it as an ordinary Saturn transit).')); });
      var c = item(segs.some(function (t) { return t.good; }) ? 'good' : 'neutral', pl, 'Counted from your Moon sign, ' + C.SIGNS[state.chart.planets[1].sign], body);
      c.appendChild(why([pl + ' is favourable in the ' + RULES.gochara.good[pl].join(', ') + ' from the Moon sign; another slow planet in the matching obstruction (vedha) house cancels the good result.'], segs.length ? segs[0].source : 'Phaladeepika XXVI', '/jyotish/transits.html'));
      tb.appendChild(c);
    });

    // Wellness
    var w = $('pe-rd-well'); w.innerHTML = '';
    if (v.level === 'reserved') {
      w.appendChild(h('p', 'pe-rd-note', 'At the Reserved level, health appears only as periods to take good care of yourself.'));
      var g = h('div', 'pe-rd-grid two');
      rd.wellness.care.forEach(function (c) { g.appendChild(item('mixed', c.maha + ' – ' + c.antar, monthYear(c.start) + ' – ' + monthYear(c.end), ['Take good care of your health in this period.'])); });
      if (!g.children.length) g.appendChild(empty('No period in the next ten years carries a health caution in the verses.'));
      w.appendChild(g);
    } else {
      w.appendChild(h('p', 'pe-rd-note', rd.wellness.note));
      var g2 = h('div', 'pe-well');
      rd.wellness.themes.forEach(function (t) {
        var d = h('div'); d.appendChild(h('b', null, cap(t.theme)));
        d.appendChild(h('small', null, t.from.length + ' separate indications' + (t.names.length ? '; tendencies the texts name: ' + t.names.join(', ') : '')));
        d.appendChild(why(t.from, 'Phaladeepika XIV and the BPHS antardasha verses', rd.wellness.link)); g2.appendChild(d);
      });
      if (!g2.children.length) w.appendChild(empty('No body area is pointed to by two or more separate indications in your chart.')); else w.appendChild(g2);
    }

    // Life areas
    var ar = $('pe-rd-areas'); ar.innerHTML = '';
    if (!rd.areas.length) ar.appendChild(empty('The houses are counted from the Lagna, which your birth time does not fix, so this part is left out.'));
    rd.areas.forEach(function (a) {
      var c = item(a.tone === '+' ? 'good' : a.tone === '−' ? 'bad' : a.tone === 'mixed' ? 'mixed' : 'neutral', a.house + '. ' + a.name, a.sign, a.items.map(function (x) { return x.text; }));
      c.appendChild(why(a.items.map(function (x) { return x.source; }), 'Phaladeepika VIII and the house-lord verses of BPHS', a.link)); ar.appendChild(c);
    });

    // Remedies
    $('pe-rd-remedies-wrap').hidden = !v.remedies;
    var rm = $('pe-rd-remedies'); rm.innerHTML = '';
    if (v.remedies) {
      rd.remedies.forEach(function (r) {
        var body = ['Worship of ' + r.planet + ', pictured as BPHS 84 describes: ' + r.form + '.', 'An image of ' + r.metal + ', and a homa with ' + r.homa + ' wood: ' + r.count + '.'];
        if (r.period.length) body.push('For the period itself, the text gives: ' + r.period.join('; ') + '.');
        var c = item('', 'For ' + r.planet, null, body); c.appendChild(why(['Offered for the periods of ' + r.planet + ' that the verses judge difficult.'], r.source, r.link)); rm.appendChild(c);
      });
      if (!rm.children.length) rm.appendChild(empty('No difficult period lies ahead in the next ten years, so no remedy is called for.'));
    }

    var m = $('pe-rd-method'); m.innerHTML = ''; rd.method.forEach(function (x) { m.appendChild(h('li', null, x)); });
  }

  // The PDF carries every source: open all the 'Why?' notes while printing, then put them back.
  var openedForPrint = [];
  window.addEventListener('beforeprint', function () { var pd = $('pe-print-date'); if (pd) pd.textContent = 'Printed ' + new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) + '.'; openedForPrint = [].slice.call(document.querySelectorAll('.pe-why:not([open]), .pe-method:not([open])')); openedForPrint.forEach(function (d) { d.open = true; }); });
  window.addEventListener('afterprint', function () { openedForPrint.forEach(function (d) { d.open = false; }); openedForPrint = []; });

  /* ---------- The four traditions on a period (decisions.json, synthesis: one vote each, never averaged) ---------- */
  function traditions(p) {
    var rows = [], votes = [];
    var pv = p.verdict === 'good' ? 1 : p.verdict === 'bad' ? -1 : 0;
    rows.push(['Parashara', pv, VERDICT[p.verdict] + ' by the BPHS verses for ' + p.maha + '–' + p.antar]); votes.push(pv);
    if (state.kp) {
      var kv = window.OOWKP.periodView(state.kp, RULES, p.maha, p.antar, state.input.level), kvote = window.OOWKP.vote(kv);
      rows.push(['KP', kvote, (kv.on.length ? 'brings ' + kv.on.map(function (x) { return x.label; }).join(', ') + ' (sub-lord ' + kv.sub + ')' : 'no life area clearly brought to fruition') + (kv.off.length ? '; works against ' + kv.off.map(function (x) { return x.label; }).join(', ') : '') + (kv.health ? '. ' + kv.health : '')]); votes.push(kvote);
    }
    if (state.jm) {
      var jv = window.OOWJaimini.vote(state.jm, p.start, p.end);
      if (jv) { rows.push(['Jaimini', jv.vote, 'chara period of ' + C.SIGNS[jv.mahaSign] + ', sub-period ' + C.SIGNS[jv.antarSign] + ': ' + (jv.maha.why.concat(jv.antar.why).slice(0, 2).map(function (w) { return w.text; }).join('; ') || 'no rule applies')]); votes.push(jv.vote); }
    }
    if (state.nd) {
      var nv = window.OOWNadi.vote(state.ndEvents, p.start, p.end);
      rows.push(['Nadi', nv.vote, nv.events.length ? nv.events.slice(0, 3).map(function (e) { return e.by + ' reaches ' + e.planet + ': ' + e.text; }).join('; ') : 'Jupiter and Saturn reach no natal planet in this period']); votes.push(nv.vote);
    }
    var plus = votes.filter(function (x) { return x > 0; }).length, minus = votes.filter(function (x) { return x < 0; }).length, n = votes.length;
    var sum = plus && minus ? 'The traditions differ: ' + plus + ' favourable, ' + minus + ' difficult, ' + (n - plus - minus) + ' neutral'
      : plus >= 3 ? 'Favourable: ' + plus + ' of ' + n + ' traditions agree' : minus >= 3 ? 'Difficult: ' + minus + ' of ' + n + ' traditions agree'
      : plus ? 'Leaning favourable: ' + plus + ' of ' + n + ' traditions' : minus ? 'Leaning difficult: ' + minus + ' of ' + n + ' traditions' : 'Quiet: no tradition leans either way';
    var box = h('div', 'pe-trad'); box.appendChild(h('div', 'pe-trad-sum', sum));
    rows.forEach(function (r) { var row = h('div', 'pe-trad-row'); row.appendChild(h('b', null, r[0])); row.appendChild(h('i', r[1] > 0 ? 'p' : r[1] < 0 ? 'm' : 'z', r[1] > 0 ? '+' : r[1] < 0 ? '−' : '·')); row.appendChild(h('span', null, cap(r[2]))); box.appendChild(row); });
    return box;
  }

  /* ---------- The Jaimini view ---------- */
  var JNAME = { AK: ['Atmakaraka', 'the self'], AmK: ['Amatyakaraka', 'career'], BK: ['Bhratrikaraka', 'siblings'], MK: ['Matrikaraka', 'mother, home'], PK: ['Putrakaraka', 'children'], GK: ['Gnatikaraka', 'challenges'], DK: ['Darakaraka', 'partner'] };
  function paintJaimini(J, v) {
    var body = $('pe-jm-body'); body.innerHTML = '';
    if (!J) { body.appendChild(empty('The Jaimini view starts from the Lagna (the chara dasha and the arudhas), which your birth time does not fix, so it is left out.')); return; }
    var Jm = window.OOWJaimini, lv = v.level;
    var kar = h('div', 'pe-karakas');
    ['AK', 'AmK', 'BK', 'MK', 'PK', 'GK', 'DK'].forEach(function (k) { var d = h('div'); d.appendChild(spinIcon(J.karakas[k])); d.appendChild(h('b', null, J.karakas[k])); d.appendChild(h('small', null, JNAME[k][0] + ' · ' + JNAME[k][1])); kar.appendChild(d); });
    body.appendChild(kar);
    body.appendChild(h('p', 'pe-rd-note', 'Karakamsa (the Atmakaraka’s navamsa): ' + C.SIGNS[J.karakamsa] + ' · Arudha lagna (your image in the world): ' + C.SIGNS[J.al] + ' · Upapada (marriage): ' + C.SIGNS[J.ul] + '. Seven karakas, as the Jaimini commentators and K.N. Rao use them (BPHS 32 records an eight-karaka variant).'));
    var g = h('div', 'pe-rd-grid two');
    var now = Jm.periodAt(J, Date.now());
    if (now) {
      var jm = Jm.judgeSign(J, now.maha.sign), ja = now.antar ? Jm.judgeSign(J, now.antar.sign) : null;
      var c = item(jm.verdict, 'Running chara period: ' + C.SIGNS[now.maha.sign], monthYear(now.maha.start) + ' – ' + monthYear(now.maha.end) + ' (' + now.maha.years + ' years)' + (now.antar ? ' · sub-period ' + C.SIGNS[now.antar.sign] + ' until ' + monthYear(now.antar.end) : ''),
        [list(jm.why.map(function (w) { return w.text; }).concat(ja ? ja.why.slice(0, 2).map(function (w) { return 'sub-period: ' + w.text; }) : []))]);
      c.appendChild(why(['Each sign’s period is judged by the BPHS 50 rules as Murthy summarises them; two or more net points make it favourable or difficult (an engine choice).'], 'BPHS 46.155–167 (chara dasha); BPHS 50 (results)', '/jyotish/jaimini.html'));
      g.appendChild(c);
    }
    var w = Jm.wealth(J, lv);
    var cw = item(w.grade === 'plenty' ? 'good' : w.grade === 'ordinary' ? 'bad' : w.grade === 'mixed' ? 'mixed' : 'neutral', 'Wealth from the arudha lagna', C.SIGNS[w.al], [w.text, (w.benefics.length ? 'Benefic argalas: ' + w.benefics.join(', ') + '. ' : '') + (w.malefics.length ? 'Malefic argalas: ' + w.malefics.join(', ') + '.' : '')]);
    cw.appendChild(why(['Planets in the 2nd, 4th and 11th from the arudha lagna and from its 7th intervene (argala) unless outnumbered by planets in the 12th, 10th and 3rd.'], w.source, '/jyotish/jaimini.html'));
    g.appendChild(cw);
    var m = Jm.marriage(J, lv);
    var cm = item('', 'Marriage and partner', 'Upapada ' + C.SIGNS[m.ul] + ' · Darakaraka ' + m.dk, [m.items.length ? list(m.items.map(function (x) { return x.text; })) : 'No upapada or karakamsa rule from the texts applies.']);
    cm.appendChild(why(['The upapada is the arudha of the 12th house (Jaimini Sutras 1.4.1); the Darakaraka is the planet with the fewest degrees in its sign.'], m.source, '/jyotish/jaimini.html'));
    g.appendChild(cm);
    var l = Jm.learning(J);
    var cl = item(l.grade === 'high' ? 'good' : l.grade === 'none' ? 'neutral' : 'mixed', 'Learning', '5th from the karakamsa: ' + C.SIGNS[l.sign], [l.items.length ? list(l.items) : 'No planet in the karakamsa or its 5th: the text gives no reading here.']);
    cl.appendChild(why(['Planets in the karakamsa and in the 5th from it describe learning and calling.'], l.source, '/jyotish/jaimini.html'));
    g.appendChild(cl);
    if (g.children.length % 2) g.lastChild.style.gridColumn = '1 / -1';
    body.appendChild(g);
  }

  /* ---------- The Nadi view ---------- */
  function paintNadi(D, events, v) {
    var body = $('pe-nd-body'); body.innerHTML = '';
    if (!D) { body.appendChild(empty('The Nadi view could not be drawn.')); return; }
    var Nd = window.OOWNadi, g = h('div', 'pe-rd-grid two');
    var wk = Nd.work(D), cw = item(wk.reading.tone, 'Work, read from Saturn', 'Saturn in ' + C.SIGNS[wk.reading.sign], [list(wk.fields), 'Fields of ' + C.SIGNS[wk.reading.sign] + ': ' + wk.signField + '.']);
    cw.appendChild(why(wk.reading.why, wk.source, '/jyotish/nadi.html')); g.appendChild(cw);
    var pt = Nd.partner(D);
    if (pt) { var cp = item(pt.reading.tone, 'The partner, read from ' + pt.karaka, pt.karaka + ' in ' + C.SIGNS[D.sign[pt.karaka]] + (pt.with.length ? ' · with ' + pt.with.join(', ') : ''), [pt.text ? cap(pt.text) + '.' : 'No planet comes with ' + pt.karaka + ': the table gives no description.']);
      cp.appendChild(why(pt.reading.why.concat(['Venus describes the partner in a man’s chart and Mars in a woman’s; this is skipped for visitors who do not identify as male or female.']), pt.source, '/jyotish/nadi.html')); g.appendChild(cp); }
    var ln = Nd.learning(D), cl = item(ln.reading.tone, 'Learning, read from Mercury', 'Mercury in ' + C.SIGNS[ln.reading.sign], [ln.reading.tone === 'good' ? 'Friendly planets around Mercury: learning comes well.' : ln.reading.tone === 'bad' ? 'Unfriendly planets around Mercury: learning takes more effort.' : 'Mixed company around Mercury: learning comes with ups and downs.']);
    cl.appendChild(why(ln.reading.why, ln.source, '/jyotish/nadi.html')); g.appendChild(cl);
    var now = Date.now(), soon = events.filter(function (e) { return e.end > now && e.start < now + 12 * 365.25 * 864e5; });
    var ul = h('ul', 'pe-transit');
    soon.forEach(function (e) { var li = h('li', e.tone > 0 ? 'good' : e.tone < 0 ? 'mixed' : ''); li.appendChild(h('b', null, monthYear(Math.max(e.start, now)) + ' – ' + monthYear(e.end) + ' · age ' + Math.floor(e.age) + (Math.floor(e.endAge) > Math.floor(e.age) ? '–' + Math.floor(e.endAge) : ''))); li.appendChild(h('span', null, e.by + ' reaches ' + e.planet + ' (' + C.SIGNS[e.sign] + '): ' + e.text)); ul.appendChild(li); });
    var ct = item('', 'When Jupiter and Saturn reach your planets', 'The next twelve years', [soon.length ? ul : 'No contact in the next twelve years.']);
    ct.appendChild(why([RULES.nadi.jupiter_rule, RULES.nadi.saturn_rule], 'Bhrigu Nandi Nadi (R.G. Rao)', '/jyotish/nadi.html'));
    g.appendChild(ct);
    if (g.children.length % 2) g.lastChild.style.gridColumn = '1 / -1';
    body.appendChild(g);
  }

  /* ---------- The KP view ---------- */
  function paintKP(kp, R, v) {
    var wrap = $('rd-kp'), body = $('pe-kp-body'), intro = $('pe-kp-intro');
    if (!kp) { body.hidden = true; intro.textContent = 'KP works from the exact house cusps, so it needs a birth time that fixes the Lagna. With the time you gave, the KP view is left out rather than guessed.'; return; }
    body.hidden = false; wrap.hidden = false;
    var K = window.OOWKP, lv = v.level;
    // Promises
    var pr = $('pe-kp-promises'); pr.innerHTML = '';
    var proms = K.promises(kp, R, lv);
    if (!proms.length) pr.appendChild(empty('At your birthplace\'s latitude Placidus cusps cannot be drawn reliably, so the cusp sub-lord rules are left out (decisions.json, high latitude).'));
    proms.forEach(function (p) {
      var c = item(p.verdict, p.title, p.cusp + 'th cusp · sub-lord ' + p.sub, [p.text]);
      c.appendChild(why(['The ' + p.cusp + 'th cusp lies in the star of ' + p.star + ' and the sub of ' + p.sub + '.', p.sub + ' signifies houses ' + p.signifies.join(', ') + '.',
        'Houses that give it: ' + p.favour.join(', ') + '; houses that oppose it (the 12th from each): ' + p.negate.join(', ') + '.', R.kp.cusp_rule], p.source, '/jyotish/kp.html'));
      pr.appendChild(c);
    });
    // 1st and 2nd cusp sub-lord readings
    var rdg = $('pe-kp-readings'); rdg.innerHTML = '';
    var cr = K.cuspReadings(kp, R, lv);
    [['Your nature, by the 1st cusp sub-lord', cr.asc, cr.ascSub, 1], ['How money comes, by the 2nd cusp sub-lord', cr.second, cr.secondSub, 2]].forEach(function (x) {
      if (kp.highLatitude) return;
      var c = item('', x[0], 'Sub-lord ' + x[2] + ' · signifies ' + kp.sig[x[2]].join(', '), [x[1].length ? list(x[1].map(function (r) { return r.text + ' (' + r.houses.join(' + ') + ')'; })) : 'None of the combinations in the table matches this sub-lord.']);
      c.appendChild(why(['Each line is a combination of houses from KP Reader III that the sub-lord signifies, read together with the ' + (x[3] === 1 ? '1st' : '2nd') + '.'], R.kp.reader3, '/jyotish/kp.html'));
      rdg.appendChild(c);
    });
    // Ruling planets at this moment, at the birthplace
    var rp = K.rulingPlanets(Date.now(), v.place.lat, v.place.lon, v.place.tz, R), rbox = $('pe-kp-ruling'); rbox.innerHTML = '';
    var g = h('div', 'pe-rp');
    rp.forEach(function (x) { var d = h('div'); d.appendChild(spinIcon(x.planet)); d.appendChild(h('b', null, x.planet)); d.appendChild(h('small', null, x.role)); g.appendChild(d); });
    rbox.appendChild(g);
    rbox.appendChild(h('p', 'pe-rd-note', 'At this moment, for your birthplace. KP checks a judgement against the ruling planets: an event comes when the periods of its significators and the ruling planets agree. ' + R.kp.ruling_strength.replace(/\s*\(Reader VI\)\.?$/, '.') + ' (' + R.kp.ruling_source + ')'));
    // Tables
    var tb = $('pe-kp-tables'); tb.innerHTML = '';
    var t1 = h('table', 'pe-kp-table'); t1.innerHTML = '<thead><tr><th>Cusp</th><th>Sign</th><th>Star</th><th>Sub</th><th>Significators (strongest first)</th></tr></thead>';
    var b1 = h('tbody');
    kp.cusps.forEach(function (c, i) {
      var lv4 = kp.levels[i], sg = [].concat(lv4.a, lv4.b, lv4.c, lv4.d).filter(function (x, j, a) { return a.indexOf(x) === j; });
      var tr = h('tr'); [String(c.house), C.SIGNS[c.sign] + ' ' + V.dm(c.lon % 30), c.star, c.sub, sg.join(', ')].forEach(function (t) { tr.appendChild(h('td', null, t)); }); b1.appendChild(tr);
    });
    t1.appendChild(b1);
    var t2 = h('table', 'pe-kp-table'); t2.innerHTML = '<thead><tr><th>Graha</th><th>House</th><th>Star</th><th>Sub</th><th>Signifies houses</th></tr></thead>';
    var b2 = h('tbody');
    C.GRAHAS.forEach(function (n) { var p = kp.planets[n], tr = h('tr'); [n, String(p.bhava), p.star, p.sub, kp.sig[n].join(', ')].forEach(function (t) { tr.appendChild(h('td', null, t)); }); b2.appendChild(tr); });
    t2.appendChild(b2);
    [t1, t2].forEach(function (t) { var w = h('div', 'pe-table-wrap'); w.appendChild(t); tb.appendChild(w); });
    tb.appendChild(h('p', 'pe-rd-note', 'KP ayanamsa ' + V.dm(kp.ayanamsa) + ' (Krishnamurti\'s table); Placidus cusps. Significators of a house, strongest first: ' + R.kp.significators.join('; ') + ' (' + R.kp.significators_source + ').'));
    tb.lastChild.style.gridColumn = '1 / -1';
  }
  function spinIcon(n) { var o = h('span', 'pl-orbit'), c = h('span', 'pl-counter'), b = h('span', 'pl pl-' + n.toLowerCase()); b.setAttribute('aria-hidden', 'true'); c.appendChild(b); o.appendChild(c); return o; }

  /* ---------- The sky band: fills the starry pause under the site banner (this page only) ---------- */
  var SKY_ORDER = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
  function skyHost(cb, tries) {
    var gap = document.querySelector('#oow-cinematic-hero .oow-star-gap');
    if (gap) return cb(gap);
    if ((tries || 0) < 40) setTimeout(function () { skyHost(cb, (tries || 0) + 1); }, 100);
  }
  function drawSky(lon, title, when, retro) {
    skyHost(function (gap) {
      var sky = gap.querySelector('.pe-sky');
      if (!sky) { sky = document.createElement('div'); sky.className = 'pe-sky'; gap.appendChild(sky); gap.classList.add('pe-sky-gap'); }
      var L = state.lang, html = '<p class="pe-sky-title"><b></b><span></span></p><div class="pe-sky-band" role="img"><div class="pe-sky-lanes">';
      var pts = SKY_ORDER.map(function (n) { return { n: n, x: lon[n] / 360 * 100 }; }).sort(function (a, b) { return a.x - b.x; });
      // Planets close together stack upwards in up to four lanes; a fifth or more steps a little to the side.
      var laneEnd = [-99, -99, -99, -99];
      pts.forEach(function (p) {
        var lane = 0; while (lane < 4 && p.x - laneEnd[lane] < 3.2) lane++;
        if (lane === 4) { p.x += 1.6; lane = 0; while (lane < 3 && p.x - laneEnd[lane] < 1.5) lane++; }
        laneEnd[lane] = p.x; p.lane = lane;
      });
      pts.forEach(function (p) {
        html += '<span class="pe-sky-pl lane' + p.lane + '" style="left:' + p.x.toFixed(2) + '%" title="' + N.planets[p.n][0] + ' · ' + N.signs[Math.floor(lon[p.n] / 30)][0] + ' ' + V.dm(lon[p.n] % 30) + '">' +
          '<span class="pl-orbit' + (retro[p.n] ? ' pl-retro' : '') + '"><span class="pl-counter"><span class="pl pl-' + p.n.toLowerCase() + '"></span></span></span></span>';
      });
      html += '</div><div class="pe-sky-signs">';
      for (var i = 0; i < 12; i++) html += '<span><b>' + N.signs[i][L] + '</b><i>' + N.signs[i][L].slice(0, 3) + '</i></span>';
      html += '</div></div>';
      sky.innerHTML = html;
      sky.querySelector('.pe-sky-title b').textContent = title;
      sky.querySelector('.pe-sky-title span').textContent = when;
      sky.querySelector('.pe-sky-band').setAttribute('aria-label', title + ', ' + when + ': ' + SKY_ORDER.map(function (n) { return N.planets[n][0] + ' in ' + N.signs[Math.floor(lon[n] / 30)][0]; }).join(', '));
    });
  }
  function skyNow() {
    try {
      var now = new Date(), lon = C.siderealPositions(window.Astronomy.MakeTime(now)).lon;
      var next = C.siderealPositions(window.Astronomy.MakeTime(new Date(now.getTime() + 864e5))).lon, retro = {};
      SKY_ORDER.forEach(function (n) { retro[n] = n !== 'Sun' && n !== 'Moon' && ((next[n] - lon[n] + 540) % 360 - 180) < 0; });
      drawSky(lon, 'The sky now', now.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) + ' · the nine grahas on the sidereal zodiac', retro);
    } catch (e) { /* the band is decoration; the engine works without it */ }
  }
  function skyBirth() {
    var lon = {}, retro = {}; state.chart.planets.forEach(function (p) { lon[p.name] = p.lon; retro[p.name] = p.retrograde; });
    drawSky(lon, 'The sky at your birth', new Date(state.chart.utcMs).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) + ' · the nine grahas on the sidereal zodiac', retro);
  }

  /* ---------- Wiring ---------- */
  function start() {
    fillZones();
    skyNow();
    $('f-place').addEventListener('focus', loadCities);
    $('f-place').addEventListener('input', function () {
      state.place = null; $('pe-placeinfo').textContent = '';
      var q = this.value; loadCities().then(function () { showResults(searchCities(q)); });
    });
    $('f-place').addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { var f = document.querySelector('#pe-results button'); if (f) { e.preventDefault(); f.focus(); } }
      if (e.key === 'Escape') showResults([]);
    });
    $('pe-results').addEventListener('keydown', function (e) {
      var b = document.activeElement; if (!b || b.tagName !== 'BUTTON') return;
      var li = b.parentNode;
      if (e.key === 'ArrowDown' && li.nextSibling) { e.preventDefault(); li.nextSibling.firstChild.focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); if (li.previousSibling) li.previousSibling.firstChild.focus(); else $('f-place').focus(); }
      if (e.key === 'Escape') { showResults([]); $('f-place').focus(); }
    });
    document.addEventListener('click', function (e) { if (!e.target.closest('.pe-place')) showResults([]); });
    document.querySelectorAll('input[name="level"]').forEach(function (r) {
      r.addEventListener('change', function () { $('pe-adult-row').hidden = r.value !== 'explicit' || !r.checked; });
    });
    $('pe-next').addEventListener('click', function () {
      var err = validate(state.step); if (err) return error(err);
      if (state.step < 3) return go(state.step + 1);
      var v = readInput();
      pause(function () {
        var res = compute(v);
        $('pe-hero').hidden = true; $('pe-form-wrap').hidden = true; $('pe-result').hidden = false;
        render(v, res); lastW = $('pe-chart').clientWidth; skyBirth();
        window.scrollTo({ top: 0 });
      });
    });
    $('pe-back').addEventListener('click', function () { go(state.step - 1); });
    $('pe-edit').addEventListener('click', function () { skyNow(); $('pe-result').hidden = true; $('pe-hero').hidden = false; $('pe-form-wrap').hidden = false; go(1); window.scrollTo({ top: 0 }); });
    $('pe-pdf').addEventListener('click', function () { window.print(); });
    document.querySelectorAll('[data-style]').forEach(function (b) {
      b.addEventListener('click', function () { state.style = b.dataset.style; document.querySelectorAll('[data-style]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); drawChart(); });
    });
    document.querySelectorAll('[data-plang]').forEach(function (b) {
      b.addEventListener('click', function () { state.lang = +b.dataset.plang; document.querySelectorAll('[data-plang]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); drawChart(); drawPanchanga(); drawKeys(); drawPlanets(); drawDasha(); });
    });
    document.querySelectorAll('[data-faq]').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.dataset.faq;
        if (k === 'owl') { if (window.OwlGuide) window.OwlGuide.open(); return; }
        $('pe-owl-bubble').textContent = FAQ[k];
      });
    });
    var today = new Date(); $('f-date').max = today.toISOString().slice(0, 10);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
