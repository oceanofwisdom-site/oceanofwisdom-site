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
    var ch = C.chart(input), notes = [];
    if (v.acc === '15' || v.acc === '60' || v.acc === '120') {
      var span = +v.acc * 60000, lo = shifted(input, -span), hi = shifted(input, span);
      var lagSet = uniq([lo.ascendant.signName, ch.ascendant.signName, hi.ascendant.signName]);
      var nakSet = uniq([lo.planets[1].nakshatra.name, ch.planets[1].nakshatra.name, hi.planets[1].nakshatra.name]);
      notes.push(lagSet.length > 1 ? 'Your Lagna could be ' + lagSet.join(' or ') + ' within the time range you gave, so the houses may shift; everything else below is unaffected.' : 'Your Lagna stays ' + ch.ascendant.signName + ' across the whole time range you gave.');
      if (nakSet.length > 1) notes.push('The Moon changes nakshatra within your time range (' + nakSet.join(' / ') + '), which also changes the starting dasha.');
    }
    if (v.acc === 'unknown') notes.push('Without a birth time the Lagna and houses cannot be known, so the chart uses the Moon\'s sign as the first house (Chandra Lagna), a classical alternative. The planets\' signs are certain unless one changed sign on that day; the Moon moves about 13° a day.');
    if (v.acc === 'unknown') ch = moonChart(ch);
    return { chart: ch, notes: notes };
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
