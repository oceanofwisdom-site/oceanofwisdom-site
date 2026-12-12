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
    place: 'Type the name of your town or village. Over half a million Indian villages are included, with their district so that villages of the same name can be told apart; old names such as Palghat, Trivandrum or Calicut work too. If yours is not in the list, choose the nearest one (within about 50 km the chart barely changes) or open "enter coordinates" and type the latitude and longitude from any map, with the time zone used at the birthplace.',
    private: 'Nothing leaves this device. The chart is calculated here, in your browser; your details are not sent anywhere or saved. Close the page and they are gone. If you want to keep a reading, "Save on this phone" locks your answers with a passcode you choose; only that passcode opens them. It even works with your internet switched off.',
    levels: 'The engine is for adults (18 and over); for a child\'s birth date only the safe report is given, with parental guidance (PG). Reserved, the safe report, keeps the wording gentle. Candid, for adults, names difficult periods plainly in softened words, after a strong warning to read it in good spirit and not as 100% true. Explicit, for adults only, gives the texts\' own lists and hard readings with chapter and verse, after a very strong warning, under a disclaimer. No level ever predicts death or life span: where a verse speaks of danger to life, the Explicit report calls it a grave time in the texts\' view.',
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
  // Birthplaces: js/places.js (towns first; Indian villages fetched by name prefix when the towns do not fill the list)
  var PL = window.OOWPlaces;
  function loadCities() { return PL.load().then(function (l) { cities = l; return l; }); }
  function norm(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function searchCities(q) { return PL.search(q); }
  function placeLabel(c) { return PL.label(c); }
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
      status: (document.querySelector('input[name="status"]:checked') || {}).value || 'unsaid',
      kids: radioVal('kids'), ownhome: radioVal('ownhome'), workfield: $('f-workfield').value || 'unsaid', livabroad: radioVal('livabroad'),
      level: (document.querySelector('input[name="level"]:checked') || {}).value,
      remedies: $('f-remedies').checked, understand: $('f-understand').checked, adult: $('f-adult').checked,
      candidOk: $('f-candid-ok').checked, explicitOk: $('f-explicit-ok').checked,
      clock: clockAsked(place, date) ? $('f-clock').value : 'auto',
      ghatikas: $('f-ghati').value === '' ? null : +$('f-ghati').value, palas: +$('f-pala').value || 0 };
  }
  function radioVal(name) { return (document.querySelector('input[name="' + name + '"]:checked') || {}).value || 'unsaid'; }
  /* What has already happened (owner, 2026-12-12; audits/PAST_EVENTS_QUESTIONS_PLAN.md): four optional answers that only
     leave out a "when" the visitor has already lived, or add a note beside the texts' verdict. They never change a rule,
     a vote or a verdict, they are asked of adults only, and they stay on this device. */
  function past(v) {
    if (minor(v.date)) return { kids: 'unsaid', ownhome: 'unsaid', workfield: 'unsaid', livabroad: 'unsaid' };
    return { kids: v.kids || 'unsaid', ownhome: v.ownhome || 'unsaid', workfield: v.workfield || 'unsaid', livabroad: v.livabroad || 'unsaid' };
  }
  function pastPanel() { var b = $('pe-past'); if (b) b.hidden = minor($('f-date').value); }
  function fillWorkFields() {
    var sel = $('f-workfield'); if (!sel || !window.OOWLife2 || sel.options.length > 2) return;
    window.OOWLife2.FIELDS.forEach(function (f) { var o = document.createElement('option'); o.value = f; o.textContent = f; sel.appendChild(o); });
  }
  /* Old Indian clocks (calc.js birthOffsetMinutes) and ghatikas after sunrise: asked for South Asian births only. */
  var SOUTH_ASIA = ['Asia/Kolkata', 'Asia/Calcutta', 'Asia/Karachi', 'Asia/Dhaka', 'Asia/Colombo', 'Asia/Kathmandu'];
  function clockAsked(place, date) { return !!(place && date && SOUTH_ASIA.indexOf(place.tz) >= 0); }
  function ghatiTxt(v) { return v.ghatikas + ' ghatikas ' + (v.palas || 0) + ' palas after sunrise'; }
  function updateClockRow() {
    var manual = $('pe-manual').open && $('f-lat').value !== '' && $('f-lon').value !== '';
    var place = manual ? { tz: $('f-tz').value } : state.place;
    $('pe-clock-row').hidden = !clockAsked(place, $('f-date').value);
    var g = $('f-clock').value === 'ghati'; $('pe-ghati').hidden = !g; $('pe-ghati').style.display = g ? 'flex' : 'none';
    $('f-time').disabled = g;
  }
  /* The province of 1941 that decides the clock: from the state in the place list, or the nearest listed town. */
  function regionOf(place) {
    if (!place || (place.tz !== 'Asia/Kolkata' && place.tz !== 'Asia/Calcutta')) return 'india';
    if (place.prov) return C.indiaRegion(place.prov, place.lat, place.lon);
    var best = null, bd = 1e9;
    (cities || []).forEach(function (c) {
      if (c.country !== 'India') return;
      var d = Math.pow(c.lat - place.lat, 2) + Math.pow((c.lon - place.lon) * Math.cos(place.lat * Math.PI / 180), 2);
      if (d < bd) { bd = d; best = c; }
    });
    return best && bd < 2.25 ? C.indiaRegion(best.prov, place.lat, place.lon) : C.indiaRegion('', place.lat, place.lon);   // within about 150 km
  }
  function todayStr() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  /* The whole engine is for adults (owner, 2026-12-12): a birth date under 18 gets only the safe report, with parental guidance (PG). */
  function ageOn(date, now) {
    if (!date) return null; var d = date.split('-'), t = now ? new Date(now) : new Date();
    var a = t.getFullYear() - +d[0]; if (t.getMonth() + 1 < +d[1] || (t.getMonth() + 1 === +d[1] && t.getDate() < +d[2])) a--; return a;
  }
  function minor(date) { var a = ageOn(date); return a != null && a < 18; }
  /* A reading never opens above what its ticks allow: a saved or edited input falls back to the safe report. */
  function gate(v) {
    var ok = v.level === 'reserved' || (!minor(v.date) && v.understand && v.adult && (v.level === 'candid' ? v.candidOk : v.level === 'explicit' ? v.explicitOk : false));
    if (!ok) { v = Object.assign({}, v, { level: 'reserved' }); }
    return v;
  }
  function levelPanels() {
    var lv = (document.querySelector('input[name="level"]:checked') || {}).value, kid = minor($('f-date').value);
    $('pe-pg').hidden = !kid; pastPanel();
    document.querySelectorAll('input[name="level"]').forEach(function (r) {
      var off = kid && r.value !== 'reserved'; r.disabled = off; r.closest('label').classList.toggle('pe-off', off);
      if (off && r.checked) { r.checked = false; document.querySelector('input[name="level"][value="reserved"]').checked = true; lv = 'reserved'; }
    });
    $('pe-warn-candid').hidden = lv !== 'candid';
    $('pe-warn-explicit').hidden = lv !== 'explicit';
    $('pe-adult-row').hidden = lv === 'reserved';
  }
  function error(msg) { var e = $('pe-error'); e.textContent = msg || ''; e.hidden = !msg; }
  function validate(step) {
    var v = readInput();
    if (step === 1) {
      if (!v.date) return 'Please enter the date of birth.';
      var y = +v.date.slice(0, 4); if (y < 1800 || y > 2100) return 'Please enter a date between 1800 and 2100.';
      if (v.date > todayStr()) return 'That date is in the future: please enter the date of birth.';
      if (!v.place) return 'Please choose the place of birth from the list, or enter its coordinates.';
      if (v.place.manual && (Math.abs(v.place.lat) > 89 || Math.abs(v.place.lon) > 180)) return 'Please check the latitude and longitude.';
      if (v.clock === 'ghati' && v.acc !== 'unknown' && (v.ghatikas == null || v.ghatikas < 0 || v.ghatikas > 59 || v.palas < 0 || v.palas > 59 || v.ghatikas % 1 || v.palas % 1)) return 'Please enter the ghatikas (0 to 59) and palas (0 to 59) after sunrise, as written in the horoscope.';
    }
    if (step === 2) {
      if (minor(v.date) && v.level !== 'reserved') return 'This birth date is under 18, so only the safe report (Reserved) is given, with parental guidance (PG).';
      if (v.level !== 'reserved' && !v.understand) return 'Please tick "I understand" to continue at this level, or choose the safe report (Reserved).';
      if (v.level !== 'reserved' && !v.adult) return 'The Candid and Explicit reports are for adults: please confirm you are 18 or older, or choose the safe report (Reserved).';
      if (v.level === 'candid' && !v.candidOk) return 'Please read the Candid warning and tick it, or choose the safe report (Reserved).';
      if (v.level === 'explicit' && !v.explicitOk) return 'Please read the whole Explicit warning and tick it, or choose the safe report (Reserved).';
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
    if (step === 2) levelPanels();
    if (step === 3) summary();
    error('');
  }
  var CLOCK_TXT = { auto: 'The ordinary clock', ghati: 'Ghatikas after sunrise', bombay: 'Bombay time', ist: 'Indian Standard Time', lmt: 'Local time of the birthplace', madras: 'Old railway (Madras) time', calcutta: 'Calcutta time' };
  function summary() {
    var v = readInput(), dl = $('pe-summary'), acc = { '0': 'to the minute', '15': 'within 15 minutes', '60': 'within an hour', '120': 'within two hours', unknown: 'not known (noon is used)' }[v.acc];
    var rows = [['Name', v.name || '(not given)'], ['Date of birth', fmtDate(v.date)], ['Time of birth', v.acc === 'unknown' ? 'Not known' : (v.clock === 'ghati' ? ghatiTxt(v) : v.time) + ', ' + acc],
      ['Place', v.place.manual ? coords(v.place.lat, v.place.lon) : placeLabel(v.place)], ['Time zone', v.place.tz],
      clockAsked(v.place, v.date) ? ['Clock', CLOCK_TXT[v.clock] || CLOCK_TXT.auto] : null,
      ['Gender', { female: 'Female', male: 'Male', other: 'Not used' }[v.gender]], ['Married', { single: 'Not yet', married: 'Yes', unsaid: 'Not said' }[v.status]],
      ['Children', { yes: 'Yes', no: 'Not yet', unsaid: 'Not said' }[past(v).kids]], ['Own home', { yes: 'Yes', no: 'Not yet', unsaid: 'Not said' }[past(v).ownhome]],
      ['Work now', { unsaid: 'Not said', none: 'Not working now' }[past(v).workfield] || past(v).workfield], ['Living abroad', { yes: 'Yes', no: 'No', unsaid: 'Not said' }[past(v).livabroad]],
      ['Level', LEVEL[v.level]], ['Remedies', v.remedies ? 'Shown' : 'Not shown']];
    dl.innerHTML = '';
    rows.filter(Boolean).forEach(function (r) { var d = document.createElement('div'); d.innerHTML = '<dt></dt><dd></dd>'; d.firstChild.textContent = r[0]; d.lastChild.textContent = r[1]; dl.appendChild(d); });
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
    var input = { y: +p[0], m: +p[1], d: +p[2], hh: +t[0], mi: +t[1], lat: v.place.lat, lon: v.place.lon, tz: v.place.tz,
      region: regionOf(v.place), clock: v.clock === 'ghati' ? 'auto' : (v.clock || 'auto') };
    if (v.clock === 'ghati' && v.ghatikas != null && v.acc !== 'unknown') { input.ghatikas = v.ghatikas; input.palas = v.palas || 0; }
    var ch = C.chart(input), notes = [], lagnaStable = v.acc !== 'unknown';
    if (v.acc === '15' || v.acc === '60' || v.acc === '120') {
      var span = +v.acc * 60000, lo = shifted(input, -span), hi = shifted(input, span);
      var lagSet = uniq([lo.ascendant.signName, ch.ascendant.signName, hi.ascendant.signName]);
      var nakSet = uniq([lo.planets[1].nakshatra.name, ch.planets[1].nakshatra.name, hi.planets[1].nakshatra.name]);
      if (lagSet.length > 1) lagnaStable = false;
      notes.push(lagSet.length > 1 ? 'Your Lagna could be ' + lagSet.join(' or ') + ' within the time range you gave, so the houses may shift; everything else below is unaffected.' : 'Your Lagna stays ' + ch.ascendant.signName + ' across the whole time range you gave.');
      if (nakSet.length > 1) notes.push('The Moon changes nakshatra within your time range (' + nakSet.join(' / ') + '), which also changes the starting dasha.');
      else { var dm = dashaSpread(lo, hi); if (dm >= 1) notes.push('Across your time range the dasha dates move by up to ' + dm + ' months, because the Moon keeps moving; read their start and end dates as that approximate.'); }
    }
    if (v.acc === 'unknown') {
      // The day's first and last minute: does the Moon change sign or nakshatra, and how far do the dasha dates move?
      var d0 = shifted(input, -12 * 3600000), d1 = shifted(input, (11 * 60 + 59) * 60000), m0 = d0.planets[1], m1 = d1.planets[1];
      if (m0.sign !== m1.sign) notes.push('The Moon changed sign on this day (' + m0.signName + ' / ' + m1.signName + '), so even the Moon-sign houses below may be wrong; a birth time would settle it.');
      var nc = C.moonNakChanges(d0.utcMs, d1.utcMs);
      if (nc.length) notes.push('The Moon changed nakshatra on this day (' + [nc[0].from].concat(nc.map(function (c) { return c.to; })).join(', then ') + '), and the dasha sequence starts from that nakshatra: the periods below are for noon and may be wrong.');
      else { var dy = Math.round(dashaSpread(d0, d1) / 12 * 10) / 10; notes.push('Without a birth time the dasha dates can be off by up to ' + dy + ' years (the Moon moves about 13° in a day); the order of the periods is right.'); }
    }
    // Bombay 1906-1955: two clocks ran side by side, so give the Lagna on the other one too.
    if (input.region === 'bombay' && input.clock === 'auto' && input.ghatikas == null && v.acc !== 'unknown' && input.y >= 1906 && input.y <= 1955) {
      var bt = input.y * 10000 + input.m * 100 + input.d <= 19410930, alt = C.chart(Object.assign({}, input, { clock: bt ? 'ist' : 'bombay' }));
      notes.push('Bombay kept two clocks until 1955: Bombay time (4 h 51 m ahead of GMT) and Indian Standard Time. This chart reads your time as ' + (bt ? 'Bombay time, as most Bombay records of 1906-1941 were' : 'the official clock (Indian Standard Time)') + ' and gives the Lagna ' + ch.ascendant.signName + ' ' + ch.ascendant.deg.toFixed(1) + '°. If the record was in ' + (bt ? 'Indian Standard Time' : 'Bombay time') + ', the Lagna would be ' + alt.ascendant.signName + ' ' + alt.ascendant.deg.toFixed(1) + '°' + (alt.ascendant.sign === ch.ascendant.sign ? ' (the same sign).' : ': a different sign, so please check which clock the record used and choose it under "Which clock".'));
    }
    // Hyderabad 1906 - Sept 1948: the Nizam's state is reported to have kept its own local time for civil records (about
    // 5 h 14 m ahead of GMT) until it joined India; railways and the Secunderabad cantonment are said to have used IST.
    // Not confirmed from a primary source (owner's research, 2026-12-11), so the default stays IST and the Lagna on the
    // local clock is given beside it. Within about 30 km of Hyderabad and Secunderabad only.
    if (input.tz === 'Asia/Kolkata' && input.clock === 'auto' && input.ghatikas == null && v.acc !== 'unknown' && nearHyderabad(input.lat, input.lon)) {
      var hn = input.y * 10000 + input.m * 100 + input.d;
      if (hn >= 19060101 && hn <= 19480930) {
        var hl = C.chart(Object.assign({}, input, { clock: 'lmt' }));
        notes.push('Hyderabad State is reported to have kept its own local time (about 5 h 14 m ahead of GMT) for civil records until 1948, and the railways and the Secunderabad cantonment to have used Indian Standard Time; we have not been able to confirm either from an official record. This chart reads your time as Indian Standard Time and gives the Lagna ' + ch.ascendant.signName + ' ' + ch.ascendant.deg.toFixed(1) + '°. If the record was in Hyderabad local time, the Lagna would be ' + hl.ascendant.signName + ' ' + hl.ascendant.deg.toFixed(1) + '°' + (hl.ascendant.sign === ch.ascendant.sign ? ' (the same sign).' : ': a different sign, so please check the record and, if it used local time, choose "Local time of the birthplace" under "Which clock".'));
      }
    }
    var cc = ch.clockFixed ? null : C.clockChange(input.y, input.m, input.d, input.hh, input.mi, input.tz);
    if (cc && v.acc !== 'unknown') notes.push(cc === 'overlap' ? 'Clocks went back that night, so ' + v.time + ' happened twice. The chart uses the first of the two; if the record means the second, the time was one hour later in absolute terms, so please check the Lagna.' : 'Clocks went forward that night, so ' + v.time + ' did not exist on the local clock. The chart reads it as if the clock had not yet changed; please check the time on the birth record.');
    if (v.acc === 'unknown') notes.push('Without a birth time the Lagna and houses cannot be known, so the chart uses the Moon\'s sign as the first house (Chandra Lagna), a classical alternative. The planets\' signs are certain unless one changed sign on that day; the Moon moves about 13° a day.');
    var W = window.OOWVarga, vg = null;
    if (W) {
      var mins = W.WINDOW[v.acc] || 3, early = shifted(input, -mins * 60000), late = shifted(input, mins * 60000);
      vg = { all: W.all(ch), stable: W.stability([early, ch, late]), mins: mins, unknown: v.acc === 'unknown' };
    }
    if (v.acc === 'unknown') ch = moonChart(ch);
    return { chart: ch, notes: notes, lagnaStable: lagnaStable, varga: vg, input: input };
  }
  // How far apart (months) two charts put the end of the first dasha, when both start from the same nakshatra.
  function dashaSpread(a, b) { return Math.round(Math.abs(a.dasha.periods[0].end - b.dasha.periods[0].end) / (30.44 * 864e5)); }
  function shifted(input, ms) { return C.chart(Object.assign({}, input, { shiftMs: ms })); }
  function moonChart(ch) {
    var moon = ch.planets[1], ms = moon.sign;
    var c = Object.assign({}, ch, { ascendant: Object.assign({}, ch.ascendant, { sign: ms, signName: C.SIGNS[ms], chandra: true }) });
    c.planets = ch.planets.map(function (p) { return Object.assign({}, p, { house: ((p.sign - ms + 12) % 12) + 1 }); });
    return c;
  }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  // Within about 30 km of Hyderabad (Charminar) - the city and Secunderabad.
  function nearHyderabad(lat, lon) { if (lat == null || lon == null) return false; var dy = (lat - 17.361) * 111, dx = (lon - 78.474) * 111 * Math.cos(lat * Math.PI / 180); return Math.sqrt(dx * dx + dy * dy) <= 30; }

  function render(v, res) {
    var ch = res.chart; state.chart = ch; state.input = v;
    $('pe-r-level').textContent = LEVEL[v.level] + ' level · Vedic chart (sidereal)';
    $('pe-r-name').textContent = v.name || 'Your chart';
    var wd = N.weekdays[ch.panchanga.weekday][0];
    var off = ch.offsetMinutes, sec = Math.round(Math.abs(off) * 60), hh = Math.floor(sec / 3600), mm = Math.floor(sec / 60) % 60, ss = sec % 60;
    var offTxt = 'UTC' + (off >= 0 ? '+' : '−') + hh + (mm || ss ? ':' + String(mm).padStart(2, '0') : '') + (ss ? ':' + String(ss).padStart(2, '0') : '');
    $('pe-r-meta').textContent = 'Born ' + fmtDate(v.date) + (v.acc === 'unknown' ? ' (time not known)' : v.clock === 'ghati' ? ', ' + ghatiTxt(v) : ' at ' + v.time) + ' · ' + (v.place.manual ? coords(v.place.lat, v.place.lon) : placeLabel(v.place) + ' (' + coords(v.place.lat, v.place.lon) + ')') + ' · ' + offTxt;
    var intent = $('f-intention').value.trim();
    $('pe-r-intention').hidden = !intent; $('pe-r-intention').textContent = intent ? 'Your intention: ' + intent : '';
    $('pe-r-uncertain').hidden = !res.notes.length; $('pe-r-uncertain').textContent = res.notes.join(' ');
    $('pe-r-ayan').textContent = 'Lahiri ayanamsa ' + V.dm(ch.ayanamsa);
    state.varga = res.varga; state.vgKey = state.vgKey || 'D9';
    drawChart(); drawPanchanga(); drawKeys(); drawPlanets(); drawVargas(); drawDasha();
    drawReading(v, res);
    // The name stays out of the tab title, which Google's page translator would read; it is used only as the PDF's name.
    document.title = 'Your chart · The Prophecy Engine'; state.printTitle = 'Prophecy Engine · ' + (v.name || 'Your chart');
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
      [lab.month, (pa.adhika ? ['Adhika', 'अधिक', 'அதிக', 'അധിക'][L] + ' ' : '') + N.lunarMonths[pa.lunarMonthIndex][L] + ' (' + lab.lunar + ') · ' + solar + ' (' + lab.solar + ')'],
      [lab.year, eras[0] + ' ' + pa.shaka + ' · ' + eras[1] + ' ' + pa.vikram + ' · ' + eras[2] + ' ' + pa.kollam]];
    // Born before sunrise: the Hindu day (vara) runs sunrise to sunrise, so it is still the previous weekday.
    if (pa.beforeSunrise && pa.sunrise) {
      var off = state.chart.offsetMinutes || 0, sr = new Date(pa.sunrise + off * 60000);
      var hh = sr.getUTCHours(), mm = String(sr.getUTCMinutes()).padStart(2, '0');
      var t = L === 0 ? ((hh % 12) || 12) + ':' + mm + (hh < 12 ? ' am' : ' pm') : hh + ':' + mm;
      var hindu = N.weekdays[pa.weekday][L], cal = N.weekdays[(pa.weekday + 1) % 7][L];
      var SUNRISE_NOTE = [
        'Born before sunrise ({t}), so in the Hindu calendar it is still {h}. By the ordinary calendar it is {c}.',
        'सूर्योदय ({t}) से पहले जन्म, इसलिए पंचांग में अभी {h} है। सामान्य कैलेंडर के अनुसार {c}।',
        'சூரிய உதயத்திற்கு ({t}) முன் பிறப்பு; ஆகவே பஞ்சாங்கப்படி இன்னும் {h}. சாதாரண நாட்காட்டிப்படி {c}.',
        'സൂര്യോദയത്തിന് ({t}) മുമ്പുള്ള ജനനം; അതിനാൽ പഞ്ചാംഗപ്രകാരം ഇപ്പോഴും {h}. സാധാരണ കലണ്ടർ പ്രകാരം {c}.'];
      rows[0][2] = SUNRISE_NOTE[L].replace('{t}', t).replace('{h}', hindu).replace('{c}', cal);
    }
    dl.innerHTML = '';
    rows.forEach(function (r) {
      var dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = r[0]; dd.textContent = r[1];
      if (r[2]) { var n = document.createElement('span'); n.className = 'pe-wd-note'; n.textContent = r[2]; dd.appendChild(n); }
      dl.appendChild(dt); dl.appendChild(dd);
    });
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
  /* ---------- Divisional charts (vargas): prophecy/js/varga.js ---------- */
  var VG_POINTS = ['Lagna', 'Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
  function drawVargas() {
    var W = window.OOWVarga, G = state.varga, box = $('pe-vargas');
    if (!W || !G) { if (box) box.hidden = true; return; }
    box.hidden = false;
    var L = state.lang, unk = G.unknown;
    $('pe-vg-sub').textContent = unk ? 'Without a birth time the lagna of every varga is unknown; the planets are shown where they stay the same through the day.' : 'Checked across your birth-time window of ' + G.mins + ' minutes either side';
    // Tabs
    var tabs = $('pe-vg-tabs'); tabs.innerHTML = '';
    W.LIST.forEach(function (d) {
      var b = h('button', 'pe-ask-chip', d.key); b.type = 'button'; b.title = d.name + ': ' + d.use; b.setAttribute('aria-pressed', String(d.key === state.vgKey));
      var unsteady = !unk && !G.stable[d.key].Lagna;
      if (unsteady) { b.classList.add('pe-vg-unsure'); b.title += ' (its lagna could change within your birth-time window)'; }
      b.addEventListener('click', function () { state.vgKey = d.key; drawVargas(); });
      tabs.appendChild(b);
    });
    // The chosen varga as a chart
    var d = W.LIST.filter(function (x) { return x.key === state.vgKey; })[0];
    V.render($('pe-vg-chart'), W.asChart(state.chart, G.all, d.key), state.style, L);
    var moving = VG_POINTS.filter(function (p) { return G.stable[d.key][p] === false && !(unk && p === 'Lagna'); });
    var ab = $('pe-vg-about'); ab.innerHTML = '';
    ab.appendChild(h('h3', null, d.key + ' · ' + d.name));
    ab.appendChild(h('p', null, 'Its use in BPHS: ' + d.use + '.'));
    ab.appendChild(h('p', moving.length ? 'pe-rd-note pe-vg-warn' : 'pe-rd-note', unk && d.key !== 'D1' ? 'Its lagna needs a birth time; only the planets that stay in one sign through the day are reliable here.' :
      moving.length ? 'Could change within your birth-time window: ' + moving.join(', ') + '. Read those with caution, or not at all.' : 'Stable across your birth-time window.'));
    // All sixteen at a glance
    var t = h('table', 'pe-table pe-vg-grid'), hr = h('tr'); hr.appendChild(h('th', null, ''));
    W.LIST.forEach(function (x) { var th = h('th', null, x.key); th.setAttribute('scope', 'col'); th.title = x.name; hr.appendChild(th); });
    var th0 = h('thead'); th0.appendChild(hr); t.appendChild(th0); var tb = h('tbody');
    VG_POINTS.forEach(function (p) {
      var tr = h('tr'), rh = h('th', null, p === 'Lagna' ? 'Lagna' : N.planets[p][L]); rh.setAttribute('scope', 'row'); tr.appendChild(rh);
      W.LIST.forEach(function (x) {
        var sgn = G.all[x.key][p], sure = G.stable[x.key][p] !== false && !(unk && p === 'Lagna');
        var td = h('td', sure ? '' : 'pe-vg-unsure', C.SIGNS[sgn].slice(0, 3) + (sure ? '' : '?'));
        td.title = (p === 'Lagna' ? 'Lagna' : p) + ' in ' + C.SIGNS[sgn] + ' in the ' + x.name + (sure ? '' : ': could change within your birth-time window');
        if (x.key === 'D9' && G.all.D1[p] === sgn) td.classList.add('pe-vg-vargottama');
        tr.appendChild(td);
      });
      tb.appendChild(tr);
    });
    t.appendChild(tb); var tw = $('pe-vg-table'); tw.innerHTML = ''; tw.appendChild(t);
    var vgo = W.vargottama(G.all).filter(function (p) { return G.stable.D9[p] !== false && !(unk && p === 'Lagna'); });
    tw.appendChild(h('p', 'pe-rd-note', 'A "?" marks a sign that could change within your birth-time window. ' + (vgo.length ? 'Vargottama (the same sign in the rashi and the navamsa, underlined in the D9 column): ' + vgo.join(', ') + '.' : 'No point is vargottama (the same sign in the rashi and the navamsa).')));
    // Each area of life in its own chart
    var AR = W.areas(G.all, { stable: G.stable, unknown: unk, level: state.input.level }), abox = $('pe-vg-areas'); abox.innerHTML = '';
    state.vgAreas = AR;
    var GOOD = { strong: 'good', mixed: 'mixed' };
    var agrid = h('div', 'pe-rd-grid two');
    AR.forEach(function (a) {
      var c = h('article', 'pe-rd-item ' + (a.status === 'read' ? (GOOD[a.j.grade] || 'neutral') : 'neutral')); c.id = 'vg-area-' + a.id;
      c.appendChild(h('h4', null, a.name + ' · ' + a.key));
      if (a.status !== 'read') {
        c.appendChild(h('p', 'pe-rd-note', a.status === 'no-time' ? 'Needs a birth time: the ' + a.key + ' lagna cannot be known without one.' : 'Not read: the ' + a.key + ' lagna could change within your birth-time window, so its houses cannot be fixed. An exact birth time would allow it.'));
      } else {
        var hd = h('div', 'pe-lq-head'); hd.appendChild(h('span', 'pe-badge-big ' + (GOOD[a.j.grade] || 'bad'), cap(a.label))); hd.appendChild(h('span', 'when', 'the ' + ordinal(a.house) + ' house of the ' + a.key + ', ' + C.SIGNS[a.j.sign])); c.appendChild(hd);
        var bits = a.j.plus.map(function (x) { return '+ ' + x; }).concat(a.j.minus.map(function (x) { return '− ' + x; }));
        c.appendChild(list(bits.length ? bits : ['nothing stands out either way']));
        c.appendChild(h('p', 'pe-rd-note', 'Its lord, ' + a.j.lord + ', is in ' + C.SIGNS[a.j.lordSign] + ' in the ' + a.key + '; the karaka ' + a.karaka.planet + ' is ' + { exalted: 'exalted', debilitated: 'debilitated', own: 'in its own sign', friend: 'in a friend\'s sign', enemy: 'in an enemy\'s sign', neutral: 'in a neutral sign' }[a.karaka.dignity] + ' there.' + (a.shaky.length ? ' Could change within your birth-time window: ' + a.shaky.join(', ') + '.' : '')));
        if (a.dasamsa) {
          var dz = a.dasamsa, lines = [];
          if (dz.lean) lines.push((dz.lean === 'service' ? 'More planets in the 6th than the 7th: a leaning to service' : 'More planets in the 7th than the 6th: a leaning to business') + ' (TOE XIII).');
          if (dz.boss) lines.push('The D10 lagna lord, ' + dz.lagnaLord + ', is in the ' + (dz.boss === 'own' ? '9th: a preference for being one\'s own boss' : '5th: a preference for service') + ' (TOE II.7).');
          lines.forEach(function (l) { c.appendChild(h('p', null, l)); });
        }
      }
      agrid.appendChild(c);
    });
    abox.appendChild(agrid);
    var HR = W.hora(G.all);
    abox.appendChild(h('p', 'pe-rd-note', 'Wealth and the hora (D2): the hora has only two signs, the Sun\'s half (Leo: ' + (HR.sun.join(', ') || 'none') + ') and the Moon\'s half (Cancer: ' + (HR.moon.join(', ') || 'none') + '), so it gives no house reading; BPHS weighs it through strength (below).'));
    try { vargaCardLines(); } catch (e) { }
    try { drawBphs7(G, unk); } catch (e) { }

    // Vimshopaka
    var vm = W.vimshopaka(G.all, 'shodasa'), sh = W.vimshopaka(G.all, 'shad'), sp = W.vimshopaka(G.all, 'sapta'), ds = W.vimshopaka(G.all, 'dasa');
    var sbox = $('pe-vg-strength'); sbox.innerHTML = '';
    var ul = h('ul', 'pe-vg-bars');
    Object.keys(vm).forEach(function (p) {
      var li = h('li'), lab = h('span', 'n', N.planets[p][L]), bar = h('span', 'bar'), fill = h('i'); fill.style.width = (vm[p].total / 20 * 100).toFixed(1) + '%'; bar.appendChild(fill);
      var shaky = ['D10', 'D16', 'D20', 'D24', 'D27', 'D30', 'D40', 'D45', 'D60'].some(function (k) { return G.stable[k][p] === false; });
      li.appendChild(lab); li.appendChild(bar); li.appendChild(h('span', 'v', vm[p].total.toFixed(1) + ' / 20 · ' + vm[p].band + (shaky ? ' (approximate)' : '')));
      li.title = 'Six vargas ' + sh[p].total.toFixed(1) + ', seven ' + sp[p].total.toFixed(1) + ', ten ' + ds[p].total.toFixed(1) + ', sixteen ' + vm[p].total.toFixed(1);
      ul.appendChild(li);
    });
    sbox.appendChild(ul);
    sbox.appendChild(h('p', 'pe-rd-note', 'Each planet scores by its compound friendship with the lord of the sign it falls in, in all sixteen vargas, weighted as BPHS gives (the navamsa and shashtiamsa count most). BPHS 7.30-32: above 15 wholly favourable results in its periods, 10-15 middling, 5-10 some good results, below 5 weak. "Approximate" means a higher varga could change within your birth-time window. Tap a row for the six-, seven- and ten-varga scores.'));
    var wy = $('pe-vg-why'); wy.innerHTML = '';
    wy.appendChild(why(['The sixteen vargas and their uses: BPHS 6.5-41 and 7.1-8. Vimshopaka strength: BPHS 7.17-32, with compound friendship from BPHS 3.55-56 (natural relationship plus position in the rashi chart). The engine\'s "strong" and "weak" in the dasha verses still come from dignity, combustion and house, as recorded in its design; Vimshopaka is shown here beside them. Checked against an independent implementation at 2,952 positions. These make the reading fuller and more traditional; they are not shown to make it more accurate.'], 'BPHS chapters 3, 6 and 7', '/jyotish/houses.html'));
  }

  // BPHS 6.52 and 7.1-8 (varga.js bphs7): the divisions BPHS gives a use but the life cards do not read, and 7.8 for every house
  var PEOPLE_HOUSES = [3, 4, 5, 7, 9];
  function drawBphs7(G, unk) {
    var box = $('pe-vg-b7'); if (!box) return; box.innerHTML = '';
    var lv = state.input.level, lagnaKnown = !unk && G.stable.D1.Lagna !== false;
    var J7 = null; try { J7 = lagnaKnown && window.OOWJaimini ? window.OOWJaimini.build(state.chart) : null; } catch (e) { J7 = null; }
    var r = W7().bphs7(state.chart, G.all, { al: J7 ? J7.al : null, lagnaKnown: lagnaKnown, stable: unk ? null : G.stable, level: lv });
    var rows = r.divisions.map(function (d) {
      if (!d.checked.length) return d.title + ' (' + d.key + ', ' + d.shows + '): not read, as it could change within your birth-time window.';
      var no = d.checked.filter(function (p) { return d.good.indexOf(p) < 0; });
      return d.title + ' (' + d.key + ', ' + d.shows + '): ' + (d.good.length ? 'in a good division: ' + d.good.join(', ') : 'none in a good division') + (no.length ? '; not: ' + no.join(', ') : '') + (d.unsure.length ? '; uncertain: ' + d.unsure.join(', ') : '') + '.';
    });
    box.appendChild(list(rows));
    if (r.shashtiamsa.length) box.appendChild(h('p', null, 'Shashtiamsa of each planet (BPHS 6.33-41; benefic or malefic as the translator marks them): ' + r.shashtiamsa.map(function (x) { return x.planet + ' ' + x.name + ' (' + (x.benefic ? 'benefic' : 'malefic') + ')'; }).join(', ') + '.'));
    if (r.bhavas.length) {
      var fl = r.bhavas.filter(function (b) { return !b.unsure && b.flourish && !b.diminish; }), mx = r.bhavas.filter(function (b) { return !b.unsure && b.flourish && b.diminish; }),
        dm = r.bhavas.filter(function (b) { return !b.unsure && b.diminish && !b.flourish; });
      var hs = function (a) { return a.map(function (b) { return ordinal(b.house) + ' (' + b.lord + ')'; }).join(', '); };
      var lines = [];
      if (fl.length) lines.push('Houses whose lord is in a benefic\'s shodashamsa, which BPHS says flourish: ' + hs(fl) + '.');
      if (mx.length) lines.push('Houses whose lord is in a benefic\'s shodashamsa but a malefic shashtiamsa, so both rules apply: ' + hs(mx) + '.');
      if (dm.length) {
        var ppl = dm.filter(function (b) { return PEOPLE_HOUSES.indexOf(b.house) >= 0; }), oth = dm.filter(function (b) { return PEOPLE_HOUSES.indexOf(b.house) < 0; });
        if (oth.length) lines.push('Houses whose lord is in a malefic shashtiamsa, ' + (lv === 'explicit' ? 'which BPHS says diminish: ' : 'which the texts say need more care: ') + hs(oth) + '.');
        if (ppl.length) lines.push('Houses of people whose lord is in a malefic shashtiamsa, which the texts say need more care: ' + hs(ppl) + '.');
      }
      if (r.bhavas.some(function (b) { return b.unsure; })) lines.push('Not read for ' + hs(r.bhavas.filter(function (b) { return b.unsure; })) + ': the lord\'s shashtiamsa or shodashamsa could change within your birth-time window.');
      box.appendChild(h('h4', null, 'BPHS 7.8: each house by its lord\'s shashtiamsa and shodashamsa'));
      box.appendChild(list(lines.length ? lines : ['No house meets either rule.']));
    } else box.appendChild(h('p', 'pe-rd-note', 'BPHS 7.8 reads each house by its lord, so it needs a birth time that fixes the Lagna.'));
    box.appendChild(h('p', 'pe-rd-note', r.source + '. A benefic shodashamsa is one in a sign of Jupiter, Venus, Mercury or the Moon (translator\'s note to 7.8).'));
  }
  function W7() { return window.OOWVarga; }
  // The navamsa lagna is fixed by the birth time (used by K.N. Rao's navamsa conditions in lifeq.js)
  function d9Fixed() { var G = state.varga; return !!(G && !G.unknown && G.stable && G.stable.D9 && G.stable.D9.Lagna !== false); }

  // One line in each life card that has a divisional chart of its own (drawn again whenever the cards are)
  function vargaCardLines() {
    (state.vgAreas || []).forEach(function (a) {
      if (!a.card) return;
      var el = document.getElementById(a.card); if (!el) return;
      var old = el.querySelector('.pe-vg-line'); if (old) old.remove();
      var p = h('p', 'pe-vg-line', a.key + ' (its own divisional chart, after Sanjay Rath, Timing of Events): ' + (a.status === 'read' ? a.label + (a.j.plus.length || a.j.minus.length ? ', with ' + a.j.plus.length + ' point' + (a.j.plus.length === 1 ? '' : 's') + ' for and ' + a.j.minus.length + ' against' : '') + '. ' : a.status === 'no-time' ? 'needs a birth time. ' : 'not read: your birth time is not exact enough for it. '));
      var lk = h('a', null, 'See it'); lk.href = '#vg-area-' + a.id; p.appendChild(lk);
      var w = el.querySelector('details.pe-why'); if (w && w.parentNode) w.parentNode.insertBefore(p, w); else el.appendChild(p);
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
  // One transit in words: the house verdict, an obstruction, the verses' modifiers (Phaladeepika XXVI.30-32, 41) and
  // when in the stay the effect is felt (XXVI.25).
  function transitWords(t, dates) {
    var base = t.houseGood ? 'favourable by house' : 'not one of its favourable houses';
    var bl = t.houseGood && t.blocked.length ? ', but obstructed by ' + t.blocked.join(' and ') : '';
    var md = t.mods && t.mods.length ? ', ' + t.mods.join(', ') : '';
    var res = { good: 'on balance favourable', nothing: 'on balance it comes to nothing', bad: 'on balance difficult', worse: 'on balance difficult, and more so' }[t.outcome] || '';
    var felt = t.felt ? ' Felt mainly in ' + t.felt.part + ' of the sign' + (dates ? ' (' + dates(t.felt.from) + ' – ' + dates(t.felt.to) + ')' : '') + ' (Phaladeepika XXVI.25).' : '';
    var ord = function (n) { return n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'); };
    var st = t.stars && t.stars.length ? ' Its star, counted from your birth star (Phaladeepika XXVI.35-40): ' + t.stars.map(function (x) {
      var c = x.counts.length > 1 ? 'the ' + ord(x.counts[0]) + ' to ' + ord(x.counts[x.counts.length - 1]) : 'the ' + ord(x.counts[0]);
      return c + (dates && t.stars.length > 1 ? ' (' + dates(x.from) + ' – ' + dates(x.to) + ')' : '') + ', on the ' + x.limb + ': ' + x.text; }).join('; ') + '.' : '';
    var lt = t.latta && t.latta.length ? ' Its latta (Phaladeepika XXVI.42-47: the ' + ord(t.latta[0].count) + ' star ' + (t.latta[0].dir === 'forward' ? 'ahead of' : 'behind') + ' its own) falls on your birth star' + (dates ? ' (' + t.latta.map(function (x) { return dates(x.from) + ' – ' + dates(x.to); }).join(', ') + ')' : '') + ': ' + t.latta[0].text + '.' : '';
    return base + bl + md + (res ? '; ' + res : '') + '.' + felt + st + lt;
  }
  // Phaladeepika XXVI.33-34 and 35-40 (owner's choice, 2026-12-12): named in the Why? notes at the Explicit level only
  function hardWhy(level) { return level !== 'explicit' ? '' : ' Phaladeepika XXVI.33-34 single out some transits as hard: the Sun, Mars, Jupiter or Saturn in the 12th, 8th or 1st (a fall from position and loss of money), and the Moon in the 8th, Mars in the 7th, Rahu in the 9th, Venus in the 6th, Jupiter in the 3rd, the Sun in the 5th, Saturn in the 1st or Mercury in the 4th (loss of honour and money). They are named beside the transit and do not change its verdict; XXVI.33 also adds danger to life, and XXVI.34 adds it "if all the conditions exist"; the verses\' own words are stronger than this site states, and XXVI.33\'s transits are shown as a grave time in the texts\' view, with a word to take extra care of health and safety. Death is never predicted on this site. Each transit also shows the star the planet passes, counted from your birth star, with the reading of XXVI.35-40 for it; where a verse\'s reading there is danger to life, it is shown as a grave time in the texts\' view. When a planet\'s latta (a star a set count ahead of or behind its own, XXVI.42-47) falls on your birth star, the dates and the verse\'s reading are shown; where several fall together the verse says the evil doubles or trebles.'; }
  function dayMonth(ms) { return new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); }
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
    // The disclaimer stands at the top of every report; the adults-only line at the Explicit level (owner, 2026-12-12)
    // and a line for each level, with PG for a child's chart (owner, 2026-12-12)
    if ($('pe-disclaimer-explicit')) $('pe-disclaimer-explicit').hidden = v.level !== 'explicit';
    if ($('pe-disclaimer-candid')) $('pe-disclaimer-candid').hidden = v.level !== 'candid';
    if ($('pe-disclaimer-reserved')) $('pe-disclaimer-reserved').hidden = v.level !== 'reserved';
    if ($('pe-disclaimer-pg')) $('pe-disclaimer-pg').hidden = !minor(v.date);
    loadRules().then(function (R) {
      var rd = window.OOWReading.read(state.chart, R, { level: v.level, remedies: v.remedies, lagnaStable: res.lagnaStable, now: Date.now() });
      var tr = window.OOWReading.transits(R, state.chart.planets[1].sign, Date.now(), function (ms) { return C.siderealPositions(window.Astronomy.MakeTime(new Date(ms))).lon; }, state.chart, v.level);
      var ftr = window.OOWReading.fastTransits(R, state.chart.planets[1].sign, Date.now(), function (ms) { return C.siderealPositions(window.Astronomy.MakeTime(new Date(ms))).lon; }, v.level, state.chart);
      state.fastTransits = ftr;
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
      paintDisagree({ chart: state.chart, input: res.input, R: R, rd: rd, jm: state.jm, nd: state.nd, gender: v.gender, lagnaStable: res.lagnaStable, level: v.level, now: Date.now() });
      try { state.coming = window.OOWComing.all({ chart: state.chart, R: R, level: v.level, now: Date.now(), kp: kp, KP: window.OOWKP, jm: state.jm, Jm: window.OOWJaimini, ndEvents: state.ndEvents }); paintComing(state.coming, v); } catch (e) { $('pe-coming').innerHTML = ''; $('pe-coming').appendChild(empty('The coming months could not be worked out for this chart.')); }
      try { state.life = window.OOWLife.all({ chart: state.chart, kp: kp, jm: state.jm, nd: state.nd, ndApi: window.OOWNadi, d9Stable: d9Fixed(), ndEvents: state.ndEvents, gender: v.gender, R: R, rd: rd, level: v.level, status: v.status, past: past(v), now: Date.now() });
        try { state.life.second = window.OOWLife2 ? window.OOWLife2.all({ chart: state.chart, kp: kp, jm: state.jm, nd: state.nd, ndApi: window.OOWNadi, d9Stable: d9Fixed(), R: R, rd: rd, level: v.level, gender: v.gender, remedies: !!v.remedies, past: past(v), now: Date.now() }) : null; } catch (e2) { state.life.second = null; }
        paintLife(state.life, v); askReset(); try { vargaCardLines(); } catch (e2) { /* a divisional-chart line must never break the life questions */ } } catch (e) { $('pe-lq').innerHTML = ''; $('pe-lq').appendChild(empty('The life questions could not be worked out for this chart.')); }
      $('pe-rd-loading').hidden = true; $('pe-rd-body').hidden = false;
    }).catch(function () { $('pe-rd-loading').textContent = 'The reading could not be loaded. Please check your connection and try again.'; });
  }

  /* ---------- Where the books disagree (disagree.js): each disputed rule beside the other view, and what it would change ---------- */
  function paintDisagree(o) {
    var box = $('pe-dis-body'); if (!box) return;
    box.innerHTML = '';
    var list = null;
    try { list = window.OOWDisagree ? window.OOWDisagree.compare(o) : null; } catch (e) { list = null; }
    if (!list) { box.appendChild(empty('The comparison could not be worked out for this chart.')); return; }
    var diff = list.filter(function (x) { return x.differs; }), same = list.filter(function (x) { return !x.differs; });
    box.appendChild(h('p', 'pe-rd-note', diff.length ? 'For your chart, ' + diff.length + ' of these ' + list.length + ' choices change something. They come first.' : 'None of the ' + list.length + ' choices changes anything in your chart.'));
    function effects(el, eff) {
      var ul = h('ul', 'pe-dis-eff');
      eff.forEach(function (l) {
        var li = h('li', null, typeof l === 'string' ? l : l.text);
        if (l && l.items && l.items.length) { var sub = h('ul'); l.items.forEach(function (t) { sub.appendChild(h('li', null, t)); }); li.appendChild(sub); }
        ul.appendChild(li);
      });
      el.appendChild(ul);
    }
    if (diff.length) {
      var grid = h('div', 'pe-rd-grid two');
      diff.forEach(function (x) {
        var c = h('article', 'pe-rd-item pe-dis-item'); c.appendChild(h('h4', null, x.title));
        var p1 = h('p', 'pe-dis-view'); p1.appendChild(h('b', null, 'This reading follows: ')); p1.appendChild(document.createTextNode(x.chosen)); c.appendChild(p1);
        x.other.forEach(function (it) {
          var p2 = h('p', 'pe-dis-view'); p2.appendChild(h('b', null, 'The other view: ')); p2.appendChild(document.createTextNode(it.text)); c.appendChild(p2);
          if (it.differs) { c.appendChild(h('p', 'pe-dis-in', 'In your chart:')); effects(c, it.effect); }
          else c.appendChild(h('p', 'pe-dis-in', 'In your chart: no difference.'));
        });
        if (x.note) c.appendChild(h('p', 'pe-rd-note', x.note));
        grid.appendChild(c);
      });
      box.appendChild(grid);
    }
    if (same.length) {
      var d = h('details', 'pe-method'); d.appendChild(h('summary', null, 'Choices that make no difference to your chart (' + same.length + ')'));
      var ul = h('ul');
      same.forEach(function (x) {
        var li = h('li'); li.appendChild(h('b', null, x.title + '. '));
        li.appendChild(document.createTextNode('This reading follows: ' + x.chosen + ' The other view: ' + x.other.map(function (i) { return i.text; }).join(' Or: ')));
        var e = [].concat.apply([], x.other.map(function (i) { return i.effect.filter(function (l) { return typeof l === 'string'; }); }));
        if (e.length) li.appendChild(document.createTextNode(' ' + e.join(' ')));
        ul.appendChild(li);
      });
      d.appendChild(ul); box.appendChild(d);
    }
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
    // Saravali 54's natal points, at the Explicit level (owner's choice, 2026-12-12)
    if (rd.natalPoints && rd.natalPoints.length) {
      var npl = h('ul', 'pe-transit');
      rd.natalPoints.forEach(function (x) { npl.appendChild(h('li', x.points >= 5 ? 'good' : x.points <= 3 ? 'mixed' : 'neutral', x.planet + ': ' + x.points + ' of 8 points in ' + C.SIGNS[x.sign] + '. ' + cap(x.text) + (x.general ? ' (the general reading: ' + x.general + ')' : '') + (x.illness.length ? '. Health: ' + x.illness.join(', ') + ' (not medical advice)' : '') + '.')); });
      var npc = item('', 'Points in your chart', 'Saravali 54', [npl]);
      npc.appendChild(why(['Each planet\'s own Ashtakavarga gives it 0 to 8 points in each sign (BPHS 66-72; Phaladeepika XXIII). Saravali 54 reads the points in the sign the planet occupies at birth as the colour of its promise: 8 outstanding rise, 7 wishes fulfilled, 6 fame and gains, 5 happiness and friendship, 4 ordinary, 3 money loss, 2 worries, 1 low vitality, 0 many troubles; then each planet has its own reading. Where the text speaks of death, the report calls it a grave time in the texts\' view; this site never predicts death.'], rd.natalPoints[0].source, '/jyotish/transits.html'));
      box.appendChild(npc);
    }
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
      if (p.functional) body.push(p.functional);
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
    // The main periods (BPHS 47)
    var mb = $('pe-rd-maha'); if (mb) { mb.innerHTML = '';
      (rd.mahas || []).forEach(function (m) {
        var body = [];
        if (m.why.length) body.push(list(m.why.map(function (w) { return (w.dir === '+' ? 'Favourable: ' : 'Difficult: ') + w.text + (w.src ? ' (' + w.src + ')' : ''); })));
        if (m.good.length) body.push(h('p', null, 'The verses give: ' + m.good.join('; ') + '.'));
        if (m.bad.length) body.push(h('p', null, 'And, for the difficult side: ' + m.bad.join('; ') + '.'));
        if (m.gentle) body.push(m.gentle);
        if (m.health) body.push(h('p', m.health.kind === 'care' ? 'care' : 'health', m.health.kind === 'care' ? m.health.text : (m.health.kind === 'themes' ? 'Body areas the text links to this period: ' : 'The text names: ') + m.health.list.join(', ') + '. ' + m.health.text));
        body.push(m.strength); body.push(m.timing);
        var c = item(m.verdict === 'good' ? 'good' : m.verdict === 'bad' ? 'bad' : m.verdict === 'mixed' ? 'mixed' : 'neutral', m.lord + ' mahadasha' + (m.now ? ' (running now)' : ''), monthYear(m.start) + ' – ' + monthYear(m.end), body);
        c.appendChild(why([m.general], m.source, m.link)); mb.appendChild(c);
      });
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
    ['Jupiter', 'Saturn', 'Rahu', 'Ketu'].forEach(function (pl) {
      var segs = tr.filter(function (t) { return t.planet === pl; }), ul = h('ul', 'pe-transit');
      segs.forEach(function (t) {
        var li = h('li', t.good ? 'good' : t.blocked.length ? 'mixed' : 'neutral');
        li.appendChild(h('b', null, monthYear(t.start) + ' – ' + monthYear(t.end)));
        li.appendChild(h('span', null, C.SIGNS[t.sign] + ', ' + t.house + (t.house === 1 ? 'st' : t.house === 2 ? 'nd' : t.house === 3 ? 'rd' : 'th') + ' from your Moon: ' +
          transitWords(t, monthYear)));
        ul.appendChild(li);
      });
      var body = [ul];
      var c = item(segs.some(function (t) { return t.good; }) ? 'good' : 'neutral', pl, 'Counted from your Moon sign, ' + C.SIGNS[state.chart.planets[1].sign], body);
      c.appendChild(why([pl + ' is favourable in the ' + RULES.gochara.good[pl].join(', ') + ' from the Moon sign; ' + (pl === 'Rahu' || pl === 'Ketu' ? 'the verses give no obstruction (vedha) for Rahu and Ketu, which are treated alike (Phaladeepika XXVI.2).' : 'another slow planet in the matching obstruction (vedha) house cancels the good result.') + ' Then the verses adjust it: a benefic\'s or malefic\'s aspect, or an enemy\'s, can make it come to nothing (XXVI.30); exaltation or its own sign removes the harm (XXVI.31); debility, an enemy\'s sign or combustion removes the good or deepens the harm (XXVI.32); many Ashtakavarga points make it good (XXVI.41: read as 5 or more of 8, an engine reading). The order in which these are applied is the engine\'s choice. Beside each, Phaladeepika XXIII.11 grades the transit by the planet\'s own points: 1 loss, 2 expense, 3 or 4 fear, 5 a wish fulfilled, 6 a companion, 7 wealth or property, 8 high position. The grade is shown as the verse gives it and does not change the result.' + hardWhy(v.level)], segs.length ? segs[0].source : 'Phaladeepika XXVI', '/jyotish/transits.html'));
      tb.appendChild(c);
    });

    // The coming weeks (the Sun, Mercury, Venus) and days (the Moon): Phaladeepika XXVI, house by house from the Moon
    var ftr = state.fastTransits || [];
    [['The coming weeks', ['Sun', 'Mercury', 'Venus', 'Mars'], 'the Sun, Mercury, Venus and Mars over the next two months'], ['The coming days', ['Moon'], 'the Moon over the next week']].forEach(function (grp) {
      var segs = ftr.filter(function (t) { return grp[1].indexOf(t.planet) >= 0; }); if (!segs.length) return;
      var ul = h('ul', 'pe-transit');
      segs.forEach(function (t) {
        var li = h('li', t.good ? 'good' : t.pol === '-' ? 'mixed' : 'neutral');
        li.appendChild(h('b', null, t.planet + ', ' + dayMonth(t.start) + ' – ' + dayMonth(t.end)));
        var hs = t.house + (t.house === 1 ? 'st' : t.house === 2 ? 'nd' : t.house === 3 ? 'rd' : 'th');
        li.appendChild(h('span', null, C.SIGNS[t.sign] + ', ' + hs + ' from your Moon: ' + transitWords(t, dayMonth) + (t.text ? ' The text for this house: ' + t.text + (t.outcome === 'nothing' ? ' (here it comes to nothing)' : '') : '') +
          (t.health ? '. Health: ' + (t.health.kind === 'themes' ? 'take care of ' : '') + t.health.list.join(', ') + (t.health.kind === 'names' ? ' (not medical advice)' : '') : '') + '.'));
        ul.appendChild(li);
      });
      var c = item('neutral', grp[0], 'Counted from your Moon sign, ' + C.SIGNS[state.chart.planets[1].sign] + ': ' + grp[2], [ul]);
      c.appendChild(why(['Each planet\'s result in each house from the Moon (Phaladeepika XXVI.9-25), its favourable houses (XXVI.1-2), and a favourable transit cancelled by a planet in its obstruction (vedha) house (XXVI.3-8; none between the Sun and Saturn or the Moon and Mercury). Then the verses adjust it: a benefic\'s or malefic\'s aspect, or an enemy\'s, can make it come to nothing (XXVI.30); exaltation or its own sign removes the harm (XXVI.31); debility, an enemy\'s sign or combustion removes the good or deepens the harm (XXVI.32); many Ashtakavarga points make it good (XXVI.41: read as 5 or more of 8, an engine reading). The order in which these are applied is the engine\'s choice. Beside each, Phaladeepika XXIII.11 grades the transit by the planet\'s own points: 1 loss, 2 expense, 3 or 4 fear, 5 a wish fulfilled, 6 a companion, 7 wealth or property, 8 high position. The grade is shown as the verse gives it and does not change the result.' + hardWhy(v.level)], segs[0].source, '/jyotish/transits.html'));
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
    // What the texts also say (owner, 2026-12-12): the reference-only library at the Explicit level, never applied to the chart
    $('pe-also-wrap').hidden = v.level !== 'explicit';
    $('pe-also').hidden = true; $('pe-also').innerHTML = ''; $('pe-also-open').setAttribute('aria-expanded', 'false'); $('pe-also-open').textContent = 'Show what the texts also say';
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
  window.addEventListener('beforeprint', function () { if (state.printTitle) document.title = state.printTitle; var pd = $('pe-print-date'); if (pd) pd.textContent = 'Printed ' + new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) + '.'; openedForPrint = [].slice.call(document.querySelectorAll('.pe-why:not([open]), .pe-method:not([open]):not(.pe-kp-tables)')); openedForPrint.forEach(function (d) { d.open = true; }); });
  window.addEventListener('afterprint', function () { if (state.printTitle) document.title = 'Your chart · The Prophecy Engine'; openedForPrint.forEach(function (d) { d.open = false; }); openedForPrint = []; });

  /* ---------- The owl's help mode: answers from the visitor's own reading, on this device only ---------- */
  var OWL_TERMS = [
    [/\b(lagna|ascendant|rising sign)\b|लग्न|ലഗ്ന|லக்ன/i, 'The Lagna (ascendant) is the sign rising on the eastern horizon at the moment of birth. It is the first house, and every other house is counted from it, so it needs an accurate birth time.', '/jyotish/houses.html'],
    [/\b(nakshatra|birth star|star sign)\b|नक्षत्र|നക്ഷത്ര|நட்சத்திர/i, 'A nakshatra is one of the 27 lunar mansions of 13°20′ each. Your birth star is the one the Moon was in when you were born; it also decides where your Vimshottari dasha begins.', '/jyotish/'],
    [/\bpratyantar|sub-?sub/i, 'A pratyantar is a sub-sub-period: each sub-period (antardasha) divides again into nine parts in the same order, each in proportion to its planet\'s years (BPHS 61). The "next two years" cards list them with what BPHS says of each.', '/jyotish/dashas.html'],
    [/\b(dasha|mahadasha|antardasha|bhukti|period)\b|दशा|ദശ|தசை/i, 'A dasha is a planetary period. The Vimshottari system gives 120 years in nine major periods (mahadashas), each divided into nine sub-periods (antardashas). The texts judge each by the placement of its lords.', '/jyotish/dashas.html'],
    [/\bsub[- ]?lord|\bkp\b|krishnamurti|cusp/i, 'KP (Krishnamurti Paddhati) uses Placidus house cusps and divides every nakshatra into nine unequal "subs". The planet a cusp\'s sub belongs to, its sub-lord, decides whether that house\'s promise is fulfilled.', '/jyotish/kp.html'],
    [/\b(jaimini|karaka|atmakaraka|darakaraka|upapada|arudha|karakamsa|chara)\b/i, 'Jaimini ranks the planets by their degrees into seven karakas (the Atmakaraka is the self, the Darakaraka the partner), reads the arudhas (how the world sees you; the upapada for marriage) and uses a dasha of signs, the chara dasha.', '/jyotish/jaimini.html'],
    [/\bnadi\b|bhrigu/i, 'The Nadi way (Bhrigu Nandi Nadi, as R.G. Rao applies it) reads each part of life from its karaka planet and the planets around it, and times events by when Jupiter and Saturn reach your natal planets.', '/jyotish/nadi.html'],
    [/\bslow\b/i, 'SLOW stands for Strength, Low, Opportunity and Wellness: the yogas and strong planets, the periods that ask for care, the periods and transits that open doors, and the body areas to look after.', '#rd-strength'],
    [/\b(vedha|obstruct)/i, 'Vedha is obstruction: a transit that would be favourable is cancelled when another planet stands in its paired vedha house at the same time (Phaladeepika XXVI).', '/jyotish/transits.html'],
    [/\bmaraka\b/i, 'Maraka periods, of the lords of the 2nd and 7th, are periods the classical texts treat with caution for health. The engine never predicts death; at Explicit level it simply suggests a medical check-up.', '/jyotish/longevity-maraka.html'],
    [/retrograde|anti-?clockwise|clockwise|spin|revolv|rotat/i, 'In the chart, a planet moving directly circles and turns clockwise; a retrograde planet circles and turns anticlockwise, as Rahu and Ketu always do. The animation only draws the result: it never changes the calculated degrees.', '#pe-chart'],
    [/\b(south|north|east) indian\b|chart style/i, 'The three chart styles show the same chart: South Indian keeps the signs fixed, North Indian keeps the houses fixed with the Lagna at the top, and East Indian keeps the signs fixed with Aries at the top centre. Use the buttons above the chart to switch.', '#pe-chart'],
    [/traditions? (agree|differ)|four traditions|votes?/i, 'Each tradition (Parashara, KP, Jaimini and Nadi) gives its own lean for a period from its own rules: favourable, difficult or neither. The cards show all four side by side and never average them away.', '#rd-low'],
    [/\b(true|accurate|accuracy|reliable|proof|proven|evidence|back-?test|scientific)\b/i, 'The chart itself is calculated precisely (to within about an arc-minute). What the texts say about it is a tradition, not a proven forecast: in our own test on 138 documented lives, the texts\' timing rules did no better than chance.', '/jyotish/#evidence'],
    [/\b(pdf|download|print)\b/i, 'Use "Download PDF" at the top of your reading. You can take the full report (about 30 pages) or tick only the parts you want.', '#pe-pdf'],
    [/life questions/i, 'The life questions bring the four traditions together on what people most often ask: marriage, wealth, learning, children, your own home, the kind of work and the fields that suit you, name and fame, honours and power, vehicles, living abroad, the spiritual life, growth and the next turning point. Each answer shows every tradition\'s vote, and the age windows show only months where at least two traditions agree.', '#rd-life'],
    [/next two years|three months at a time/i, 'The next two years are read three months at a time: the sub-sub-periods running (BPHS 61), the transits from your Moon sign (Phaladeepika XXVI) and how the four traditions lean. The colour strip at the top gives the whole two years at a glance.', '#rd-coming'],
    [/low periods|periods that ask for care/i, 'The Low list gathers the sub-periods of the next ten years that the BPHS verses judge difficult or mixed, with what the texts say of each and how the other traditions lean.', '#rd-low'],
    [/opportunit(y|ies) periods|open doors/i, 'Opportunity gathers the favourable sub-periods of the next ten years, and the periods of the 5th and 9th lords, which the texts link with gains.', '#rd-opp'],
    [/house by house|life areas/i, 'House by house reads each of the twelve houses from where its lord sits and which planets occupy it (Phaladeepika VIII and the BPHS house-lord verses).', '#rd-areas'],
    [/\bremed/i, 'Remedies appear only if you tick "Show traditional remedies" in the second step. They are what the classical texts prescribe, as practices of devotion and conduct; the texts promise nothing, and neither do we.', '/jyotish/remedies.html']
  ];
  function years(w) { return Math.floor(w.ageFrom) + (Math.floor(w.ageTo) > Math.floor(w.ageFrom) ? '–' + Math.floor(w.ageTo) : ''); }
  function caveat() { return ' These are what the texts point to; in our back-test their timing rules did no better than chance.'; }
  window.OwlGuideLocal = function (qEn, q) {
    var s = (qEn + ' ' + q).toLowerCase(), has = function (re) { return re.test(s); };
    var mine = /\b(my|me|i|will i|when|mine|am i|do i)\b|मेरा|मेरी|मुझे|എന്റെ|എനിക്ക്|என்|எனக்கு/i.test(s);
    var L = state.life, rd = state.reading, link = function (t, u) { return [{ t: t, u: u, d: '' }]; };
    // Help with the questionnaire
    if (!state.chart) {
      if (mine && has(/marri|wedding|spouse|partner|wealth|rich|money|career|job|child|study|education|future|year|month|house|home|property|vehicle|car\b|abroad|foreign|fame|famous|award|politic|government|business|spiritual|karm|debt/)) return { text: 'Fill in the three short steps and read your chart; then ask me again and I can answer from your own reading. It stays on this device.', links: [] };
      if (has(/birth time|time of birth|don'?t know.*time|exact time/)) return { text: FAQ.time, links: [] };
      if (has(/place|town|city|village|not in the list|coordinates/)) return { text: FAQ.place, links: [] };
      if (has(/privacy|private|stored|saved|safe|data/)) return { text: FAQ.private, links: [] };
      if (has(/level|reserved|candid|explicit/)) return { text: FAQ.levels, links: [] };
      if (has(/marital|are you married|why.*married|married question/)) return { text: 'The engine asks whether you are married so that, if you are, it speaks about married life rather than when you might marry. "Prefer not to say" is fine.', links: [] };
      if (has(/gender|male|female/)) return { text: 'A few classical rules depend on gender (the Nadi partner reading, for example). If you choose "another identity, or prefer not to say", those rules are simply left out.', links: [] };
    }
    // Terms used in the report
    for (var i = 0; i < OWL_TERMS.length; i++) {
      var T = OWL_TERMS[i];
      if (T[0].test(qEn) || T[0].test(q)) {
        if (/dasha|period/.test(s) && mine && state.chart) break;      // "what is my current period" is answered below
        return { text: T[1], links: link('Learn more', T[2]) };
      }
    }
    if (!state.chart || !rd) return null;
    // The visitor's own questions: understood, answered by the four traditions and added to 'Ask your own questions'
    var own = askRun(q, qEn);
    if (own && own.kind === 'topic') return { text: own.text, links: link('Your answer, in your reading', '#' + own.card.id) };
    if (own && (own.kind === 'refuse' || own.kind === 'limit')) return { text: own.text, links: link('Ask your own questions', '#rd-ask') };
    // From the visitor's own reading
    if (has(/marri|wedding|wed\b|spouse|husband|wife|partner|love|arranged|शादी|विवाह|വിവാഹ|கல்யாண|திருமண/)) {
      var M = L && L.marriage; if (!M) return { text: 'Marriage questions are shown from the age of 16.', links: [] };
      var t = M.label + ' (' + M.count + ').';
      if (M.kind.length) t += ' ' + M.kind[0].text;
      if (M.partner.length && has(/partner|spouse|husband|wife|who|what kind|nature|qualit/)) t += ' The partner: ' + M.partner.slice(0, 2).map(function (x) { return x.text; }).join(' ');
      if (M.timing && M.timing.best.length) { var b = M.timing.best.slice().sort(function (a, c) { return c.max - a.max; })[0]; t += ' The strongest window is around age ' + years(b) + ', when ' + b.max + ' traditions agree at once.' + caveat(); }
      return { text: t, links: link('Marriage, in your reading', '#lq-marriage') };
    }
    if (has(/rich|wealth|money|crore|lakh|finance|income|पैसा|धन|പണം|സമ്പത്ത്|பணம்|செல்வ/)) {
      var g = L.growth.best[0];
      return { text: 'The traditions together give: ' + L.wealth.label + (L.wealth.gloss ? ' (' + L.wealth.gloss + ')' : '') + '.' + (g ? ' The next window of rising income opens around age ' + years(g) + '.' + caveat() : ''), links: link('Wealth, in your reading', '#lq-wealth') };
    }
    if (has(/educat|study|studies|degree|phd|graduat|exam|learning|पढ़|शिक्षा|പഠന|വിദ്യാഭ്യാസ|படிப்ப|கல்வி/)) return { text: 'The traditions together give: ' + L.learning.label + (L.learning.gloss ? ' (' + L.learning.gloss + ')' : '') + '. The texts speak of degrees of learning, not of particular degrees; the modern level is only a gloss.', links: link('Learning, in your reading', '#lq-learning') };
    if (has(/child|children|baby|son|daughter|बच्च|संतान|കുട്ടി|குழந்தை/)) {
      if (L.haveChildren) return { text: 'You said you have children, so the engine does not show years for children. The sex of a child is never predicted.', links: link('Children, in your reading', '#lq-children') };
      var C2 = L.children; if (!C2) return { text: 'Children are shown between the ages of 16 and 50.', links: [] };
      return { text: C2.best.length ? 'The years the texts favour for children: ' + C2.best.map(years).join(', ') + ' (ages). These are years the texts favour, not a deadline or a promise; the sex of a child is never predicted.' + caveat() : 'No years ahead in which two traditions agree for children.', links: link('Children, in your reading', '#lq-children') };
    }
    // The second set of life questions (checked before the general work question)
    var S2 = L && L.second;
    if (S2 && has(/\b(house|home|flat|apartment|property|land|plot|build|construct)\b|घर|मकान|വീട്|வீடு/)) {
      var Hm = S2.home, hb = Hm.timing && Hm.timing.best.length ? Hm.timing.best.slice().sort(function (a, c) { return c.max - a.max; })[0] : null;
      return { text: Hm.label + ' (' + Hm.count + ').' + ' Where: ' + Hm.whereLabel + '.' + (Hm.owned ? ' You said you own your home, so no window for buying one is shown.' : '') + (hb ? ' The strongest window is around age ' + years(hb) + '.' + caveat() : ''), links: link('Your own home, in your reading', '#lq-home') };
    }
    if (S2 && has(/government|govt|sarkari|private (job|sector)|own business|business or|salaried|profession|which (job|field|career|line)|suit(s|ed)? me|field/)) {
      var F2 = S2.fields;
      return { text: 'The traditions lean to: ' + S2.work.label + '. The fields that suit you best: ' + F2.list.slice(0, 3).map(function (f) { return f.field; }).join('; ') + '.', links: link('Kind of work, in your reading', '#lq-work') };
    }
    if (S2 && has(/fame|famous|name and fame|popular|recogni|celebrity/)) return { text: S2.fame.label + (S2.fame.gloss ? ': ' + S2.fame.gloss : '') + '.', links: link('Name and fame', '#lq-fame') };
    if (S2 && has(/award|honou?r|politic|minister|mla|\bmp\b|power|position|officer|ias|ips|collector/)) return { text: S2.power.map(function (p) { return p.title + ': ' + p.label.toLowerCase(); }).join('; ') + '. These are tendencies the texts describe, never a promise of any office.', links: link('Honours, office and power', '#lq-power') };
    if (S2 && has(/vehicle|\bcar\b|bike|scooter|gaadi|गाड़ी|വാഹന|வாகன/)) return { text: S2.vehicles.label + ' (' + S2.vehicles.count + ').', links: link('Vehicles, in your reading', '#lq-vehicles') };
    if (S2 && has(/abroad|foreign|overseas|settle|emigrat|visa|विदेश|വിദേശ|வெளிநாடு/)) return { text: S2.abroad.label + ' (' + S2.abroad.count + ').', links: link('Living abroad, in your reading', '#lq-abroad') };
    if (S2 && S2.karma && has(/karm|past life|previous (life|birth)|debt|rina|rinam|ऋण|कर्म|കർമ|கர்ம/)) { var Kk = S2.karma; return { text: Kk.birth + ' Your Atmakaraka is ' + Kk.ak.planet + ' (' + Kk.ak.source + '). The Shatapatha Brahmana gives every person the same four debts, to the gods, the rishis, the fathers and men.', links: link('Karma and this life', '#lq-karma') }; }
    if (S2 && has(/spiritual|pilgrim|moksha|liberation|sanyas|meditat|god|temple/)) return { text: S2.spiritual.label + (S2.spiritual.gloss ? ': ' + S2.spiritual.gloss : '') + '.', links: link('The spiritual life', '#lq-spirit') };
    if (has(/career|job|work|promotion|business|growth|opportunit|नौकरी|काम|ജോലി|வேலை/)) {
      return { text: L.growth.best.length ? 'Windows of rise in work and income: ages ' + L.growth.best.map(years).join(', ') + '.' + caveat() : 'No window ahead where the traditions agree on a rise in work.', links: link('Growth, in your reading', '#lq-growth') };
    }
    if (has(/turning point|big change|change in (my )?life/)) return L.turning ? { text: 'Your next turning point is ' + L.turning.year + ', around age ' + L.turning.age + ': ' + L.turning.why.join('; ') + '.', links: link('Turning point', '#lq-turn') } : null;
    if (has(/tomorrow|next week|this week|next month|this month|coming|next (few )?months|this year|next year|future/)) {
      var W = state.coming; if (!W || !W.length) return null;
      var k = has(/next year/) ? 4 : 0, w = W[k];
      return { text: 'Months ' + w.from + '–' + w.to + ' from now: ' + w.summary + '.' + (w.periods[0] ? ' The period running: ' + w.periods[0].maha + '–' + w.periods[0].antar + '–' + w.periods[0].praty + ', ' + w.periods[0].text + '.' : '') + ' The engine reads the coming two years three months at a time.', links: link('The next two years', '#cm-' + k) };
    }
    if (has(/dasha|period|now running|current/)) {
      var now = rd.periods.filter(function (p) { return p.now; })[0];
      return now ? { text: 'You are now in the ' + now.maha + ' mahadasha, ' + now.antar + ' sub-period, until ' + monthYear(now.end) + '. The BPHS verses judge it ' + VERDICT[now.verdict].toLowerCase() + '.', links: link('The next ten years', '#rd-time') } : null;
    }
    if (has(/health|ill|disease|sick/)) return { text: state.input.level === 'reserved' ? 'At the Reserved level health appears only as periods to take good care of yourself; see Wellness in your reading. This is never medical advice.' : 'Wellness in your reading lists the body areas the texts link to your chart, each with two or more separate indications. It is not medical advice: for any health concern, see a doctor.', links: link('Wellness', '#rd-well') };
    if (has(/\b(my )?(lagna|ascendant|moon sign|rashi|birth star)\b/) && mine) {
      var a = state.chart.ascendant, m = state.chart.planets[1];
      return { text: (a.chandra ? 'Your birth time does not fix the Lagna. ' : 'Your Lagna is ' + C.SIGNS[a.sign] + '. ') + 'Your Moon sign is ' + C.SIGNS[m.sign] + ', and your birth star ' + m.nakshatra.name + ' (pada ' + m.nakshatra.pada + ').', links: link('Your chart', '#pe-chart') };
    }
    return null;
  };

  /* ---------- The next two years ---------- */
  function paintComing(W, v) {
    var strip = $('pe-strip'), grid = $('pe-coming'); strip.innerHTML = ''; grid.innerHTML = '';
    var TONE = { good: 'Favourable', 'lean-good': 'Leaning favourable', bad: 'Difficult', 'lean-bad': 'Leaning difficult', mixed: 'Mixed', quiet: 'Quiet' };
    W.forEach(function (w) {
      var a = h('a', w.tone); a.href = '#cm-' + w.k; a.appendChild(document.createTextNode(w.from + '–' + w.to + ' m')); a.appendChild(h('small', null, TONE[w.tone])); strip.appendChild(a);
      var c = card(w.tone, 'Months ' + w.from + '–' + w.to, monthYear(w.start) + ' – ' + monthYear(w.end)); c.id = 'cm-' + w.k;
      c.appendChild(h('span', 'pe-badge-big ' + ({ good: 'good', 'lean-good': 'good', bad: 'bad', 'lean-bad': 'bad', mixed: 'mixed' }[w.tone] || ''), w.summary));
      c.appendChild(h('p', 'pe-cm-sub', 'Periods running'));
      var ul = h('ul', 'pe-cm-list');
      w.periods.forEach(function (p) { ul.appendChild(h('li', p.pol === '+' ? 'p' : p.pol === '-' ? 'm' : '', p.maha + '–' + p.antar + '–' + p.praty + ' (from ' + new Date(p.start).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) + '): ' + p.text)); });
      c.appendChild(ul);
      c.appendChild(h('p', 'pe-cm-sub', 'The sky, from your Moon sign'));
      var ul2 = h('ul', 'pe-cm-list'), mars = w.transits.filter(function (t) { return t.planet === 'Mars'; });
      w.transits.filter(function (t) { return t.planet !== 'Mars'; }).forEach(function (t) {
        ul2.appendChild(h('li', t.good ? 'p' : t.blocked.length ? '' : 'm', t.planet + ' in ' + C.SIGNS[t.sign] + ' (' + t.house + (t.house === 1 ? 'st' : t.house === 2 ? 'nd' : t.house === 3 ? 'rd' : 'th') + ')' + (t.blocked.length ? ', obstructed by ' + t.blocked.join(' and ') : '') + (t.mods && t.mods.length ? ', ' + t.mods.join(', ') : '') + (t.text ? ': ' + t.text : '')));
      });
      if (mars.length) ul2.appendChild(h('li', mars.some(function (t) { return t.good; }) ? 'p' : '', 'Mars passes ' + mars.map(function (t) { return C.SIGNS[t.sign] + ' (' + t.house + ')' + (t.good ? ' +' : ''); }).join(' → ') + (mars[0].text ? '; in ' + C.SIGNS[mars[0].sign] + ': ' + mars[0].text : '') + mars.filter(function (t) { return t.hard; }).map(function (t) { return '; in ' + C.SIGNS[t.sign] + ', ' + t.hard.source + ' names a hard transit: ' + t.hard.text; }).join('')));
      c.appendChild(ul2);
      c.appendChild(voteRows(w.votes));
      if (w.health) c.appendChild(h('p', w.health.kind === 'care' ? 'care' : 'health', w.health.kind === 'care' ? w.health.text : (w.health.kind === 'themes' ? 'Body areas the texts link to these months: ' : 'Illness tendencies the texts name for these months: ') + w.health.list.join(', ') + '. ' + w.health.text));
      c.appendChild(why(['Sub-sub-periods: ' + RULES.pratyantar.rule, 'Transits are counted from the Moon sign; a favourable transit is cancelled when another planet stands in its obstruction (vedha) house. ' + RULES.gochara_fx.when + ' Then the verses adjust it: a benefic\'s or malefic\'s aspect, or an enemy\'s, can make it come to nothing (XXVI.30); exaltation or its own sign removes the harm (XXVI.31); debility, an enemy\'s sign or combustion removes the good or deepens the harm (XXVI.32); many Ashtakavarga points make it good (XXVI.41: read as 5 or more of 8, an engine reading). The order in which these are applied is the engine\'s choice. Beside each, Phaladeepika XXIII.11 grades the transit by the planet\'s own points: 1 loss, 2 expense, 3 or 4 fear, 5 a wish fulfilled, 6 a companion, 7 wealth or property, 8 high position. The grade is shown as the verse gives it and does not change the result.' + hardWhy(v.level),
        'The traditions\' leans are worked out as on the period cards; each tradition gives one vote.'], RULES.pratyantar.source + '; Phaladeepika XXVI', '/jyotish/transits.html'));
      grid.appendChild(c);
    });
  }

  /* ---------- PDF: the full report, or only the parts the visitor chooses ---------- */
  function setupPdf() {
    var pick = $('pe-pdf-pick'), parts = $('pe-pdf-parts');
    $('pe-pdf').addEventListener('click', function () { pick.hidden = !pick.hidden; this.setAttribute('aria-expanded', String(!pick.hidden)); $('pe-pdf-rem-row').hidden = !(state.input && state.input.remedies); if (!pick.hidden) pick.scrollIntoView({ block: 'nearest' }); });
    $('pe-pdf-cancel').addEventListener('click', function () { pick.hidden = true; $('pe-pdf').setAttribute('aria-expanded', 'false'); });
    [].forEach.call(document.querySelectorAll('input[name="pdfwhat"]'), function (r) { r.addEventListener('change', function () { parts.disabled = this.value !== 'pick'; }); });
    $('pe-pdf-go').addEventListener('click', function () {
      var mode = (document.querySelector('input[name="pdfwhat"]:checked') || {}).value;
      if (mode === 'pick') {
        var on = [].filter.call(parts.querySelectorAll('input:checked'), function (x) { return !x.closest('[hidden]'); }).map(function (x) { return x.value; });
        if (!on.length) { alert('Please tick at least one section.'); return; }
        document.body.classList.add('pe-pdf-picking');
        [].forEach.call(document.querySelectorAll('[data-pdf]'), function (el) { el.classList.toggle('pe-pdf-on', on.indexOf(el.getAttribute('data-pdf')) >= 0); });
      }
      pick.hidden = true; $('pe-pdf').setAttribute('aria-expanded', 'false');
      setTimeout(function () { window.print(); }, 50);
    });
    window.addEventListener('afterprint', function () { document.body.classList.remove('pe-pdf-picking'); [].forEach.call(document.querySelectorAll('.pe-pdf-on'), function (el) { el.classList.remove('pe-pdf-on'); }); });
  }

  /* ---------- The visitor's own questions (askq.js) ----------
     The owl, or the box under the life questions, passes a question here. It is understood (askq.interpret, with the
     browser's on-device AI as a second try where it exists), answered by the four traditions (askq.answer), and shown
     as a card. Eight questions per reading; then the visitor can download the answers. Nothing leaves the device. */
  var EXAMPLES = ['When will I buy a house?', 'Will I get a government job?', 'Should I start my own business?', 'When will I get a promotion?',
    'Will I settle abroad?', 'Will I win my court case?', 'Which career suits me best?', 'What is my karmic debt?'];
  function askCtx() { return { chart: state.chart, kp: state.kp, jm: state.jm, nd: state.nd, ndApi: window.OOWNadi, d9Stable: d9Fixed(), R: RULES, rd: state.reading, level: state.input.level, gender: state.input.gender, life: state.life, past: past(state.input), now: Date.now() }; }
  function askReset() {
    state.asked = [];
    var l = $('pe-ask-list'); if (!l) return;
    l.innerHTML = ''; $('pe-ask-in').disabled = false; $('pe-ask-go').disabled = false; $('pe-ask-done').hidden = true; askCount();
    var chips = $('pe-ask-chips'); chips.innerHTML = '';
    EXAMPLES.forEach(function (q) { var b = h('button', 'pe-ask-chip', q); b.type = 'button'; b.addEventListener('click', function () { $('pe-ask-in').value = q; askSubmit(q); }); chips.appendChild(b); });
  }
  function askCount() {
    var n = (state.asked || []).length, left = window.OOWAsk ? window.OOWAsk.LIMIT - n : 0;
    $('pe-ask-count').textContent = n + ' of 8 questions asked' + (left <= 0 ? '. You have asked all eight: download your answers below, or start a new reading to ask more.' : '');
    if (left <= 0) { $('pe-ask-in').disabled = true; $('pe-ask-go').disabled = true; }
    if (n) $('pe-ask-done').hidden = false;
  }
  // On-device AI (desktop Chrome's built-in model), only when the word lists cannot place a question
  var askLLM = null, askLLMTried = false;
  async function askAI(q) {
    try {
      if (!askLLMTried) {
        askLLMTried = true;
        if (window.LanguageModel && (await Promise.race([LanguageModel.availability(), new Promise(function (r) { setTimeout(function () { r('no'); }, 2000); })])) === 'available')
          askLLM = await LanguageModel.create({ initialPrompts: [{ role: 'system', content: 'You sort questions about a person\'s own life into one topic. Reply with only the topic id from the list, or "none".' }] });
      }
      if (!askLLM) return null;
      var list = window.OOWAsk.topics.map(function (t) { return t.id + ': ' + t.name; }).join('\n');
      var out = await Promise.race([askLLM.prompt('Topics:\n' + list + '\n\nQuestion: ' + q + '\nTopic id:'), new Promise(function (r) { setTimeout(function () { r(''); }, 8000); })]);
      var id = String(out || '').trim().toLowerCase().replace(/[^a-z_]/g, '');
      return window.OOWAsk.topics.some(function (t) { return t.id === id; }) ? id : null;
    } catch (e) { return null; }
  }
  // Returns { kind, text, card } and records answered questions
  function askRun(q, qEn, I) {
    var A = window.OOWAsk;
    if (!A || !state.chart) return null;
    I = I || A.interpret((qEn || '') + ' ' + q);
    if (I.kind === 'refuse') { var rc = askCard(q, null, I); return { kind: 'refuse', text: I.text + ' You could ask instead: "' + I.instead + '"', card: rc }; }
    if (I.kind !== 'topic') return { kind: I.kind };
    if ((state.asked || []).length >= A.LIMIT) return { kind: 'limit', text: 'You have asked all eight questions for this reading. You can download your answers, or start a new reading to ask more.' };
    var a = A.answer(I, askCtx());
    state.asked.push({ q: q, a: a });
    var card = askCard(q, a, I);
    askCount();
    var t = a.name + ': ' + a.label + ' (' + a.count + ').';
    if (a.extra) t += ' ' + a.extra;
    if (a.topic === 'love' && /serious|commit|current|this relationship|my (girl|boy)friend|partner/i.test(q + ' ' + (qEn || ''))) t += ' To read your current relationship, enter the month it began under "Is your current relationship a serious one?" in Love life over time: the engine reads the period it began in.';
    else if (a.notes.length) t += ' ' + a.notes[a.notes.length - 1];
    if (a.timing && a.timing.best.length) { var b = a.timing.best.slice().sort(function (x, y) { return y.max - x.max; })[0]; t += ' The strongest window is ' + monthYear(b.start) + ' – ' + monthYear(b.end) + ' (age ' + years(b) + ').'; }
    else if (a.timing) t += ' No window ahead in which two traditions agree.';
    return { kind: 'topic', text: t, card: card };
  }
  function askCard(q, a, I) {
    var list = $('pe-ask-list'), n = (state.asked || []).length;
    var c = h('article', 'pe-rd-item pe-ask-item' + (a ? '' : ' refuse')); c.id = a ? 'ask-' + n : 'ask-r-' + Date.now();
    var qh = h('p', 'pe-ask-q'); qh.appendChild(h('span', 'pe-ask-owl', '🦉')); var qb = h('b', 'notranslate', (a ? n + '. ' : '') + q); qb.setAttribute('translate', 'no'); qh.appendChild(qb); c.appendChild(qh);
    if (!a) { c.appendChild(h('p', null, I.text)); c.appendChild(h('p', 'pe-rd-note', 'You could ask instead: ' + I.instead)); list.appendChild(c); return c; }
    c.appendChild(h('h4', null, a.name + ({ when: ' · when', which: ' · which', where: ' · where' }[a.type] || '')));
    var hd = h('div', 'pe-lq-head'); hd.appendChild(h('span', 'pe-badge-big ' + ({ yes: 'good', 'yes-effort': 'mixed', mixed: 'mixed', obstacles: 'bad' }[a.verdict] || ''), a.label)); hd.appendChild(h('span', 'when', a.count)); c.appendChild(hd);
    if (a.votes.length) c.appendChild(voteRows(a.votes));
    if (a.extra) c.appendChild(h('p', null, a.extra));
    if (a.timing) { c.appendChild(h('p', null, 'When: the windows where the traditions agree')); c.appendChild(ruler(a.timing, state.chart.utcMs)); }
    a.notes.forEach(function (x) { c.appendChild(h('p', 'pe-rd-note', x)); });
    var foot = h('p', 'pe-rd-note', 'Our back-tests found these methods no better than chance: read this as what the texts say, not a forecast.');
    if (a.link) { var lk = h('a', null, ' See the full card above.'); lk.href = '#' + a.link; foot.appendChild(lk); }
    c.appendChild(foot);
    c.appendChild(why(['The owl understood this as "' + a.name + '". Each tradition answers from the house and karaka for it: Parashara from the house in your reading and the karaka\'s dignity, KP from the cusp sub-lord and KP\'s houses for this event, Jaimini from the argala on the house, the Nadi texts from the karaka\'s company. Timing uses the life questions\' rules, needing two traditions to agree.'], 'BPHS; KP Readers III, IV, VI; BPHS 31; Bhrigu Nandi Nadi', '/jyotish/houses.html'));
    list.appendChild(c);
    return c;
  }
  async function askSubmit(q) {
    q = String(q || '').trim(); if (!q || !state.chart) return;
    var A = window.OOWAsk, I = A.interpret(q);
    if (I.kind === 'unknown') { var id = await askAI(q); if (id) I = { kind: 'topic', topic: id, type: /\b(when|kab)\b|कब|എപ്പോൾ|எப்போது/i.test(q) ? 'when' : 'whether', horizon: null, ai: true }; }
    var r = askRun(q, q, I), box = $('pe-ask-list');
    if (!r || r.kind === 'unknown' || r.kind === 'empty') {
      var c = h('article', 'pe-rd-item pe-ask-item refuse'); c.appendChild(h('p', 'pe-ask-q', '🦉 ' + q));
      c.appendChild(h('p', null, 'I could not tell which part of life this question is about. Try naming it: marriage, work, money, home, studies, travel abroad, health, family, a legal case, fame, or karma. Or tap one of the examples above.'));
      box.appendChild(c); c.scrollIntoView({ block: 'nearest' }); return;
    }
    if (r.kind === 'limit') { askCount(); return; }
    $('pe-ask-in').value = '';
    if (r.card) r.card.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    if (window.OwlGuide && window.OwlGuide.say) try { window.OwlGuide.say(r.text); } catch (e) {}
  }
  function askSetup() {
    var f = $('pe-ask-form'); if (!f) return;
    f.addEventListener('submit', function (e) { e.preventDefault(); askSubmit($('pe-ask-in').value); });
    function printOnly(parts) {
      document.body.classList.add('pe-pdf-picking');
      [].forEach.call(document.querySelectorAll('[data-pdf]'), function (el) { el.classList.toggle('pe-pdf-on', parts.indexOf(el.getAttribute('data-pdf')) >= 0); });
      setTimeout(function () { window.print(); }, 50);
    }
    $('pe-ask-pdf').addEventListener('click', function () { printOnly(['chart', 'questions']); });
    $('pe-ask-full').addEventListener('click', function () { setTimeout(function () { window.print(); }, 50); });
  }

  /* ---------- Life questions ---------- */
  function voteRows(votes) {
    var box = h('div', 'pe-trad');
    votes.forEach(function (r) { var row = h('div', 'pe-trad-row'); row.appendChild(h('b', null, r.trad)); row.appendChild(h('i', r.v > 0 ? 'p' : r.v < 0 ? 'm' : 'z', r.v > 0 ? '+' : r.v < 0 ? '−' : '·')); row.appendChild(h('span', null, cap(r.text))); box.appendChild(row); });
    return box;
  }
  function ruler(t, birthMs) {
    var r = t.range, span = r[1] - r[0], wrap = h('div');
    var bar = h('div', 'pe-ruler'); bar.setAttribute('role', 'img');
    bar.setAttribute('aria-label', 'Ages ' + r[0] + ' to ' + r[1] + '; windows: ' + (t.best.map(function (w) { return Math.floor(w.ageFrom) + '–' + Math.ceil(w.ageTo); }).join(', ') || 'none'));
    t.all.forEach(function (w) { var d = h('span', 'w s' + w.max); d.style.left = ((w.ageFrom - r[0]) / span * 100).toFixed(2) + '%'; d.style.width = Math.max(0.6, (w.ageTo - w.ageFrom) / span * 100).toFixed(2) + '%'; d.title = 'Age ' + w.ageFrom.toFixed(1) + '–' + w.ageTo.toFixed(1) + ': ' + w.systems.join(', '); bar.appendChild(d); });
    var ageNow = (Date.now() - birthMs) / (365.25 * 864e5);
    if (ageNow > r[0] && ageNow < r[1]) { var n = h('span', 'now'); n.style.left = ((ageNow - r[0]) / span * 100).toFixed(2) + '%'; bar.appendChild(n); }
    for (var a = r[0]; a <= r[1]; a += (span > 40 ? 10 : 5)) { var tk = h('span', 'tick', String(a)); tk.style.left = ((a - r[0]) / span * 100) + '%'; bar.appendChild(tk); }
    wrap.appendChild(bar);
    var ul = h('ul', 'pe-transit');
    t.best.forEach(function (w) {
      var li = h('li', w.max >= 3 ? 'good' : 'mixed');
      li.appendChild(h('b', null, monthYear(w.start) + ' – ' + monthYear(w.end) + ' · age ' + Math.floor(w.ageFrom) + (Math.floor(w.ageTo) > Math.floor(w.ageFrom) ? '–' + Math.floor(w.ageTo) : '')));
      li.appendChild(h('span', null, 'Up to ' + w.max + ' of ' + t.used.length + ' traditions agree at the same time; across the window: ' + w.systems.join(', ') + '.'));
      var d = why(w.why.slice(0, 6), 'the back-test rules (PROTOCOL_V2): K.N. Rao, Jaimini chara dasha, KP, Nadi', '/jyotish/#evidence'); li.appendChild(d);
      ul.appendChild(li);
    });
    if (!t.best.length) wrap.appendChild(h('p', 'pe-rd-note', t.used.length < 2 ? 'Too few traditions can be applied to this chart to look for agreement.' : 'No months ahead in which two traditions agree.'));
    wrap.appendChild(ul);
    return wrap;
  }
  function meter(labels, on) { var m = h('div', 'pe-meter'); labels.forEach(function (l, i) { m.appendChild(h('span', i === on ? 'on' : '', l)); }); return m; }
  function card(cls, title, sub) { var c = h('article', 'pe-rd-item ' + (cls || '')); c.appendChild(h('h4', null, title)); if (sub) c.appendChild(h('span', 'when', sub)); return c; }

  function paintLife(L, v) {
    var box = $('pe-lq'), nav = $('pe-lq-nav'); box.innerHTML = ''; nav.innerHTML = '';
    var birth = state.chart.utcMs, tiles = [];
    // Marriage
    var M = L.marriage, cm = card('', 'Marriage', null); cm.id = 'lq-marriage'; cm.classList.add('wide');
    if (!M) { cm.appendChild(h('p', null, 'Marriage questions are shown from the age of 16.')); tiles.push(['Marriage', 'from age 16', 'lq-marriage']); }
    else {
      var hd = h('div', 'pe-lq-head'); hd.appendChild(h('span', 'pe-badge-big ' + ({ promised: 'good', 'promised-delay': 'mixed', mixed: 'mixed', obstacles: 'bad' }[M.verdict] || ''), M.label)); hd.appendChild(h('span', 'when', M.count)); cm.appendChild(hd);
      cm.appendChild(voteRows(M.votes));
      if (M.kind.length) { cm.appendChild(h('p', null, 'How you may meet: love or arranged, near or far')); cm.appendChild(list(M.kind.map(function (k) { return k.text; }))); }
      if (M.partner.length) { cm.appendChild(h('p', null, 'Your partner, as the texts describe')); cm.appendChild(list(M.partner.map(function (k) { return k.text; }))); }
      if (M.early.length || M.late.length) { cm.appendChild(h('p', null, 'Early or late')); cm.appendChild(list(M.early.concat(M.late))); }
      if (M.timing) { cm.appendChild(h('p', null, v.status === 'unsaid' ? 'When (if you are not yet married): the windows where the traditions agree' : 'When: the windows where the traditions agree')); cm.appendChild(ruler(M.timing, birth)); }
      else cm.appendChild(h('p', 'pe-rd-note', 'You said you are married, so no marriage timing is shown; the lines above describe what the texts see for the partnership.'));
      if (state.varga && window.OOWVarga) {
        var NM = window.OOWVarga.navamsaMarriage(state.chart, state.varga.all, { level: v.level, lagnaKnown: !!(state.reading && state.reading.lagnaKnown) && !state.varga.unknown, stable: state.varga.stable });
        var LEAN = { supports: 'supports the marriage promise', 'mostly supports': 'mostly supports the marriage promise', mixed: 'is mixed', 'mostly cautions': 'mostly asks for patience', cautions: v.level === 'reserved' ? 'asks for patience' : 'cautions: delay or effort', quiet: 'adds nothing either way' };
        var nv = h('div', 'pe-vg-marriage'); nv.id = 'lq-marriage-d9';
        nv.appendChild(h('p', null, 'The navamsa (D-9), the chart BPHS gives to the spouse, ' + LEAN[NM.lean] + '.'));
        if (NM.facts.length) nv.appendChild(list(NM.facts));
        if (NM.items.length) { var ul9 = h('ul', 'pe-vg-items'); NM.items.forEach(function (it) { var li = h('li', it.tone === '+' ? 'good' : it.tone === '-' ? 'mixed' : '', it.text + ' '); li.appendChild(h('small', null, '(' + it.src + ')')); ul9.appendChild(li); }); nv.appendChild(ul9); }
        if (NM.unsure.length) nv.appendChild(h('p', 'pe-rd-note', 'Not read, because it could change within your birth-time window: ' + NM.unsure.join(', ') + '.'));
        nv.appendChild(h('p', 'pe-rd-note', 'The navamsa is shown beside the four votes above, not counted in them. See every varga under "Divisional charts".'));
        cm.appendChild(nv);
      }
      cm.appendChild(why(['Promise: the 7th house (Parashara), the 7th cusp sub-lord (KP Reader IV), the upapada (Jaimini, BPHS 30) and the partner\'s karaka (Nadi). Each tradition casts one vote; the label counts them.'], 'BPHS; KP Reader IV; BPHS 30, 33; Bhrigu Nandi Nadi', '/jyotish/matching.html'));
      var best = M.timing && M.timing.best.length ? M.timing.best.slice().sort(function (a, b) { return b.max - a.max; })[0] : null;
      tiles.push(['Marriage', M.label.split(':')[0] + (best ? '; strongest window at age ' + Math.floor(best.ageFrom) + '–' + Math.floor(best.ageTo) : ''), 'lq-marriage']);
    }
    box.appendChild(cm);
    // Wealth
    var W = L.wealth, cw = card(W.grade === 0 || W.grade === 1 ? 'good' : W.grade === 2 ? 'mixed' : W.grade === 3 ? 'bad' : '', 'Wealth', W.gloss); cw.id = 'lq-wealth';
    cw.appendChild(meter(['Great wealth', 'Comfortable', 'Moderate', v.level === 'reserved' ? 'Steady effort' : 'Struggle'], W.grade));
    cw.appendChild(h('p', null, W.label + (W.gloss ? ': ' + W.gloss + '.' : '.'))); cw.appendChild(voteRows(W.votes));
    var gb = L.growth.best.slice().sort(function (a, b) { return a.start - b.start; })[0];
    cw.appendChild(h('p', 'pe-rd-note', gb ? 'Years of rising income: see Growth, below. KP reads money and work from the same houses (2, 6, 10, 11), so they rise together; the next such window opens around age ' + Math.floor(gb.ageFrom) + '.' : 'No window ahead where the traditions agree on rising income.'));
    cw.appendChild(why(['The grade is an engine choice: each tradition scores −1 to +2 from its own rules (Parashara: wealth yogas and the 2nd and 11th houses; KP: the 2nd cusp sub-lord; Jaimini: the argalas on the arudha lagna), and the total picks one of four grades. The texts speak of great, moderate or little wealth, never of amounts.'], 'BPHS; KP Reader III; Jaimini Sutras 1.3.22–23', '/jyotish/yogas.html'));
    box.appendChild(cw); tiles.push(['Wealth', W.label, 'lq-wealth']);
    // Learning
    var E = L.learning, ce = card(E.grade === 0 || E.grade === 1 ? 'good' : E.grade === 2 ? 'mixed' : E.grade === 3 ? 'neutral' : '', 'Learning', E.gloss); ce.id = 'lq-learning';
    ce.appendChild(meter(['Outstanding', 'Strong', 'Steady', 'Through effort'], E.grade));
    ce.appendChild(h('p', null, E.label + (E.gloss ? ': ' + E.gloss + '.' : '.')));
    if (E.score) ce.appendChild(h('p', 'pe-rd-note', E.score + '.'));
    ce.appendChild(voteRows(E.votes));
    var dp = h('p', 'pe-rd-note', 'Study results tend to rise and fall with your dasha periods, which can say more than the grade. '), dl = h('a', null, 'See your dasha periods');
    dl.href = '#pe-dasha'; dp.appendChild(dl); dp.appendChild(document.createTextNode('.')); ce.appendChild(dp);
    ce.appendChild(why(['The texts speak of the learned (vidvan), the very learned and the scholar: qualities of mind, not marks or degrees. The grade is an engine choice from the four traditions\' votes. It says how strongly the chart supports learning, not how you compare with other people.'], 'BPHS; KP Reader III; BPHS 33; Bhrigu Nandi Nadi', '/jyotish/houses.html'));
    box.appendChild(ce); tiles.push(['Learning', E.label, 'lq-learning']);
    // Children
    var cc = card('', 'Children', 'Years the texts favour'); cc.id = 'lq-children';
    if (L.haveChildren) cc.appendChild(h('p', 'pe-rd-note', 'You said you have children, so the years the texts favour for children are not shown. The texts never decide a child\'s sex, and neither do we.'));
    else if (!L.children) cc.appendChild(h('p', null, 'Shown between the ages of 16 and 50.'));
    else { cc.appendChild(h('p', 'pe-rd-note', 'These are the years the texts favour for children, not a deadline or a promise. The texts never decide a child\'s sex, and neither do we.')); cc.appendChild(ruler(L.children, birth)); }
    box.appendChild(cc); tiles.push(['Children', L.haveChildren ? 'you said you have children' : L.children && L.children.best.length ? 'years favoured from age ' + Math.floor(L.children.best[0].ageFrom) : 'years favoured', 'lq-children']);
    // Growth
    var cg = card('', 'Growth in work and income', 'Windows of rise'); cg.id = 'lq-growth';
    cg.appendChild(ruler(L.growth, birth));
    box.appendChild(cg); tiles.push(['Growth', gb ? 'next window from age ' + Math.floor(gb.ageFrom) : 'windows of rise', 'lq-growth']);
    if (L.second) paintLife2(L.second, v, box, tiles, birth);
    // Turning point
    var T = L.turning, ct = card('', 'Your next turning point', null); ct.id = 'lq-turn'; ct.classList.add('wide');
    if (T) {
      var tp = h('div', 'pe-turn'); tp.appendChild(h('b', 'big', String(T.year))); var tx = h('div');
      tx.appendChild(h('p', null, 'Around age ' + T.age + ': ' + T.why.join('; ') + '.'));
      tx.appendChild(h('p', 'pe-rd-note', 'The texts have no single rule for a turning point. The engine picks the coming year with the most change: a new Vimshottari mahadasha counts most, then Saturn returning to its natal sign, then a new Jaimini chara period or Jupiter\'s return.'));
      tp.appendChild(tx); ct.appendChild(tp);
    } else ct.appendChild(h('p', null, 'No marked change in the next thirty years.'));
    box.appendChild(ct); tiles.push(['Turning point', T ? T.year + ' (age ' + T.age + ')' : '—', 'lq-turn']);
    tiles.forEach(function (t) { var a = h('a'); a.href = '#' + t[2]; a.appendChild(h('b', null, t[0])); a.appendChild(h('small', null, t[1])); nav.appendChild(a); });
  }

  /* ---------- Love life over time (love.js) ---------- */
  var LOVE_KIND = { commitment: ['Commitment', 'good'], reunion: ['Tested, then renewed', 'mixed'], romance: ['Romance', 'good'], strain: ['Strain or distance', 'bad'] };
  function loveKindLabel(k, lv) { return k === 'strain' && lv === 'reserved' ? 'A testing time' : LOVE_KIND[k][0]; }
  function paintLove(v, box, tiles, age) {
    var c = card('', 'Love life over time', 'Romance and commitment, period by period'); c.id = 'lq-love'; c.classList.add('wide');
    box.appendChild(c);
    if (age < 18) { c.appendChild(h('p', null, 'Shown from the age of 18.')); tiles.push(['Love life', 'from age 18', 'lq-love']); return; }
    var T = window.OOWLove ? window.OOWLove.timeline({ chart: state.chart, kp: state.kp, gender: v.gender, now: Date.now() }) : null;
    if (!T || T.needsTime) { c.appendChild(h('p', null, 'The love-life timeline reads the KP cusps, which need a known birth time.')); tiles.push(['Love life', 'needs a birth time', 'lq-love']); return; }
    state.love = { T: T, answers: {} };
    c.appendChild(h('p', 'pe-rd-note', 'Each Vimshottari sub-period from age 15 to five years ahead is read for relationships by KP Reader IV (commitment from houses 2, 7, 11 in both the period and sub-period lords; strain from 1, 6, 10, 12; romance from the 5th with the 7th or 11th). Where Jupiter passes the partner\'s karaka in that period, the Nadi reading is shown beside it, on its own. Our back-tests found these timings no better than chance.'));
    var past = T.periods.filter(function (p) { return p.when === 'past'; }), ahead = T.periods.filter(function (p) { return p.when !== 'past'; });
    function row(p, ul, ask) {
      var li = h('li', LOVE_KIND[p.kind][1]); li.setAttribute('data-start', p.start);
      li.appendChild(h('b', null, monthYear(p.start) + ' – ' + monthYear(p.end) + ' · age ' + Math.floor(p.ageFrom) + (Math.floor(p.ageTo) > Math.floor(p.ageFrom) ? '–' + Math.floor(p.ageTo) : '') + ' · ' + loveKindLabel(p.kind, v.level) + (p.when === 'now' ? ' · now' : '')));
      li.appendChild(h('span', null, p.maha + '–' + p.antar + ' period. ' + p.on.map(function (k) { return k + ': ' + p.why[k]; }).join('. ') + '.'));
      if (ask) {
        var q = h('div', 'pe-love-ask'); q.appendChild(h('span', null, 'Did a relationship begin or matter to you then?'));
        [['yes', 'Yes'], ['no', 'No'], ['skip', 'Prefer not to say']].forEach(function (o2) {
          var b = h('button', 'pe-ask-chip', o2[1]); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
          b.addEventListener('click', function () { [].forEach.call(q.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', String(x === b)); }); state.love.answers[p.start] = o2[0]; loveCalibrate(v); });
          q.appendChild(b);
        });
        li.appendChild(q);
      }
      ul.appendChild(li);
    }
    c.appendChild(h('p', null, 'Your past: help the engine read you better'));
    if (past.length) {
      c.appendChild(h('p', 'pe-rd-note', 'Your answers stay on this device. The engine counts which tradition matched your own past, and shows that tradition\'s periods ahead first. A few matches can be chance.'));
      var pu = h('ul', 'pe-transit'); past.slice().sort(function (a, b) { return b.on.length - a.on.length || b.start - a.start; }).slice(0, 5).sort(function (a, b) { return a.start - b.start; }).forEach(function (p) { row(p, pu, true); }); c.appendChild(pu);
    } else c.appendChild(h('p', 'pe-rd-note', 'No past period stands out for relationships.'));
    c.appendChild(h('p', 'pe-love-cal', '')).id = 'pe-love-cal';
    c.appendChild(h('p', null, 'Now and ahead'));
    var au = h('ul', 'pe-transit'); au.id = 'pe-love-ahead'; ahead.forEach(function (p) { row(p, au, false); }); c.appendChild(au);
    if (!ahead.length) c.appendChild(h('p', 'pe-rd-note', 'No period in the next five years stands out for relationships.'));
    // The current relationship
    c.appendChild(h('p', null, 'Is your current relationship a serious one?'));
    var f = h('div', 'pe-love-now'), lab = h('label', null, 'When did it begin? '), inp = h('input'); inp.type = 'month'; inp.id = 'pe-love-start'; inp.max = new Date().toISOString().slice(0, 7);
    lab.setAttribute('for', 'pe-love-start'); f.appendChild(lab); f.appendChild(inp);
    var go = h('button', 'pe-btn', 'Read this beginning'); go.type = 'button'; f.appendChild(go); c.appendChild(f);
    var res = h('p', null, ''); res.id = 'pe-love-res'; c.appendChild(res);
    go.addEventListener('click', function () {
      if (!inp.value) { res.textContent = 'Please choose the month and year it began.'; return; }
      var b = window.OOWLove.beginning(T, Date.parse(inp.value + '-15T00:00:00Z'), v.level);
      var nxt = ahead.filter(function (p) { return p.kind === 'commitment' || p.kind === 'reunion'; })[0];
      res.textContent = b.text + (nxt ? ' The next period of commitment: ' + monthYear(nxt.start) + ' – ' + monthYear(nxt.end) + '.' : '') + ' This reads your chart only; it says nothing about the other person.';
    });
    // A relationship that ended: asked gently, read only if the visitor answers yes
    c.appendChild(h('p', null, 'Has a relationship you cared about ended before?'));
    var eq = h('div', 'pe-love-ask'), ef = h('div', 'pe-love-now'), eres = h('p', null, '');
    ef.hidden = true; eres.id = 'pe-love-endres';
    var elab = h('label', null, 'When did it end? (optional) '), ein = h('input'); ein.type = 'month'; ein.id = 'pe-love-end'; ein.max = new Date().toISOString().slice(0, 7);
    elab.setAttribute('for', 'pe-love-end'); ef.appendChild(elab); ef.appendChild(ein);
    var ego = h('button', 'pe-btn', 'Read this'); ego.type = 'button'; ego.id = 'pe-love-endgo'; ef.appendChild(ego);
    [['yes', 'Yes'], ['no', 'No'], ['skip', 'Prefer not to say']].forEach(function (o2) {
      var b = h('button', 'pe-ask-chip', o2[1]); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () {
        [].forEach.call(eq.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        ef.hidden = o2[0] !== 'yes'; eres.textContent = '';
        if (o2[0] === 'yes') ein.focus();
      });
      eq.appendChild(b);
    });
    c.appendChild(eq); c.appendChild(ef); c.appendChild(eres);
    ego.addEventListener('click', function () {
      var ms = ein.value ? Date.parse(ein.value + '-15T00:00:00Z') : null, Mk = state.life && state.life.marriage;
      var r = window.OOWLove.ending(T, ms, Mk ? Mk.kind : [], v.level, Date.now());
      eres.textContent = r.text + ' Your answer stays on this device.';
    });
    // Love marriage signs, and what the engine will not judge
    var M = state.life && state.life.marriage;
    if (M && M.kind.length) { c.appendChild(h('p', null, 'Love or arranged: what the texts say')); c.appendChild(list(M.kind.map(function (k) { return k.text; }))); }
    c.appendChild(h('p', 'pe-rd-note', 'Whether a partner is sincere or faithful cannot be read from your chart, and the engine never judges another person. With your partner\'s agreement, the Match report compares both charts; at Candid level it lists the texts\' risk factors as tendencies, never as a verdict.'));
    var ml = h('a', 'pe-match-link', 'Open the Match report →'); ml.href = '/prophecy/match.html'; c.appendChild(ml);
    c.appendChild(why(['KP Reader IV: marriage in the periods of significators of 2, 7 and 11; separation when they also signify 1, 6, 10 or 12, short and followed by reunion when the marriage houses remain; a love marriage when the 5th or 9th joins. Shown beside it, on its own: Bhrigu Nandi Nadi for Jupiter on the partner\'s karaka (Venus in a man\'s chart, Mars in a woman\'s; skipped otherwise).'], 'KP Reader IV; Bhrigu Nandi Nadi', '/jyotish/matching.html'));
    var nx = ahead[0];
    tiles.push(['Love life', nx ? loveKindLabel(nx.kind, v.level) + ' from ' + monthYear(nx.start) : 'no period ahead stands out', 'lq-love']);
  }
  function loveCalibrate(v) {
    var L = state.love, cal = window.OOWLove.calibrate(L.T, L.answers), el = $('pe-love-cal');
    if (!cal) { el.textContent = ''; return; }
    var parts = Object.keys(cal.by).map(function (k) { var r = cal.by[k]; return k + ' matched ' + (r.hit + r.correctNo) + ' of ' + (r.hit + r.miss + r.falseAlarm + r.correctNo); });
    el.textContent = 'From your ' + cal.answered + ' answer' + (cal.answered > 1 ? 's' : '') + ': ' + parts.join('; ') + '. ' + (cal.best ? cal.best + ' matched your past best, so its periods ahead are shown first, marked ★.' : 'No tradition stands out yet.') + ' A few matches can be chance.';
    var ul = $('pe-love-ahead'); if (!ul) return;
    var items = [].slice.call(ul.children);
    items.forEach(function (li) { var p = L.T.periods.filter(function (x) { return String(x.start) === li.getAttribute('data-start'); })[0]; var star = cal.best && p && p.why[cal.best]; li.classList.toggle('pe-love-best', !!star); var b = li.querySelector('b'); b.textContent = b.textContent.replace(/^★ /, ''); if (star) b.textContent = '★ ' + b.textContent; });
    items.sort(function (a, b) { return (b.classList.contains('pe-love-best') - a.classList.contains('pe-love-best')) || (+a.getAttribute('data-start') - +b.getAttribute('data-start')); }).forEach(function (li) { ul.appendChild(li); });
  }

  /* ---------- Life questions, second set ---------- */
  function ordinal(n) { return n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'); }
  var BADGE = { promised: 'good', 'promised-delay': 'mixed', mixed: 'mixed', obstacles: 'bad' };
  var TESTED = 'Our back-tests found these methods no better than chance; read this as what the texts say, not a forecast.';
  function headBadge(c, verdict, label, count) { var hd = h('div', 'pe-lq-head'); hd.appendChild(h('span', 'pe-badge-big ' + (BADGE[verdict] || ''), label)); if (count) hd.appendChild(h('span', 'when', count)); c.appendChild(hd); }
  function kindRows(votes) {
    var box = h('div', 'pe-trad');
    votes.forEach(function (r) { var row = h('div', 'pe-trad-row'); row.appendChild(h('b', null, r.trad)); row.appendChild(h('i', 'z', '·')); row.appendChild(h('span', null, cap(r.text))); box.appendChild(row); });
    return box;
  }
  // "When" for a life card: the same windows a typed "when" question gets (two or more traditions agreeing), so the two never differ.
  function cardWhen(c, topic, label, birth) {
    var A = window.OOWAsk, a = null;
    if (!A || !state.chart) return null;
    try { a = A.answer({ kind: 'topic', topic: topic, type: 'when' }, askCtx()); } catch (e) { return null; }
    if (!a || !a.timing) return null;
    c.appendChild(h('p', null, 'When: ' + label));
    if (a.timing.best.length) c.appendChild(ruler(a.timing, birth));
    else c.appendChild(h('p', 'pe-rd-note', 'No period in the next ' + (a.timing.range[1] - a.timing.range[0]) + ' years in which two traditions agree.'));
    return a.timing;
  }
  function firstAge(t) { var b = t && t.best && t.best.length ? t.best[0] : null; return b ? '; first window at age ' + Math.floor(b.ageFrom) : ''; }
  function paintLife2(S, v, box, tiles, birth) {
    var lv = v.level;
    try { paintLove(v, box, tiles, (Date.now() - birth) / (365.25 * 864e5)); } catch (e) { }
    // Your own home
    var H = S.home, ch = card('', 'Your own home', null); ch.id = 'lq-home'; ch.classList.add('wide');
    headBadge(ch, H.verdict, H.label, H.count); ch.appendChild(voteRows(H.votes));
    ch.appendChild(h('p', null, 'Where: ' + H.whereLabel + '.'));
    if (H.place.length) ch.appendChild(list(H.place));
    if (H.timing) { ch.appendChild(h('p', null, 'When: the windows where the traditions agree')); ch.appendChild(ruler(H.timing, birth)); }
    else if (H.owned) ch.appendChild(h('p', 'pe-rd-note', 'You said you own your home, so no "when" is shown for buying one; the lines above are what the texts see for your home.'));
    ch.appendChild(why(['Promise: the 4th house and its lord (BPHS 15.3–4; Phaladeepika XVI.13–14), the 4th cusp sub-lord with KP\'s houses for owning a building (4, 11, 12: Reader III), argala on the 4th (Jaimini, BPHS 31) and Mars, the karaka of land (Nadi). Where: Phaladeepika XVI.3 and V.9, and KP\'s houses of distance (3, 9, 12). Timing uses the same four rules as marriage, with the 4th house, Mars and the Matrikaraka. ' + TESTED], 'BPHS 15; Phaladeepika V, XVI; KP Reader III; BPHS 31; Bhrigu Nandi Nadi', '/jyotish/houses.html'));
    box.appendChild(ch);
    var hb = H.timing && H.timing.best.length ? H.timing.best[0] : null;
    tiles.push(['Own home', H.label.split(':')[0] + (hb ? '; first window at age ' + Math.floor(hb.ageFrom) : ''), 'lq-home']);

    // Kind of work, and the fields that suit you
    var Wk = S.work, F = S.fields, cw = card('', 'Kind of work, and the fields that suit you', null); cw.id = 'lq-work'; cw.classList.add('wide');
    headBadge(cw, Wk.kind === 'mixed' ? 'mixed' : 'promised', Wk.label, Wk.votes.length + ' traditions: ' + ['government', 'private', 'business'].filter(function (k) { return Wk.counts[k]; }).map(function (k) { return Wk.counts[k] + ' ' + { government: 'government', private: 'private job', business: 'own business' }[k]; }).join(', '));
    cw.appendChild(kindRows(Wk.votes));
    if (Wk.sources && Wk.sources.length) cw.appendChild(h('p', 'pe-rd-note', 'Sources of income (Brihat Jataka X.1): ' + Wk.sources.map(function (x) { return x.planet + ' in the 10th from ' + x.from + ', through ' + x.through; }).join('; ') + '.'));
    if (Wk.timing && Wk.timing.length) cw.appendChild(h('p', 'pe-rd-note', 'Each of these comes forward in its own dasha (Garga, quoted by Bhattotpala): ' + Wk.timing.map(function (x) { return x.planet + ' ' + x.dasha.from + '–' + x.dasha.to; }).join('; ') + '.'));
    cw.appendChild(h('p', null, 'The fields that suit you best'));
    var fl = h('ol', 'pe-fields'); F.list.forEach(function (f) { var li = h('li'); li.appendChild(h('b', null, f.field)); li.appendChild(h('span', null, ' · from ' + f.why.join('; '))); fl.appendChild(li); }); cw.appendChild(fl);
    var yf = past(v).workfield;
    if (yf === 'none') cw.appendChild(h('p', 'pe-rd-note', 'You said you are not working now. The fields above are what the texts point to; nothing here says when work will come.'));
    else if (yf !== 'unsaid') {
      var at = F.list.map(function (f) { return f.field; }).indexOf(yf);
      cw.appendChild(h('p', 'pe-rd-note', at >= 0 ? 'You said you work in ' + yf + '. It is number ' + (at + 1) + ' of the fields the texts point to for your chart, from ' + F.list[at].why.join('; ') + '.' : 'You said you work in ' + yf + '. It is not among the fields the texts point to for your chart. Many people do well outside them; this is what the texts say, not advice to change.'));
    }
    cw.appendChild(h('p', 'pe-rd-note', 'What the text says for your chart (' + F.navLord + ' navamsa): ' + F.classical + '. In today\'s terms: ' + F.modern + '.'));
    var tW = cardWhen(cw, 'job', 'periods for a career step (a new job or a rise), where the traditions agree', birth);
    cw.appendChild(why(['Work type: the navamsa lords of the 10th lords from the Lagna, Moon and Sun; all three count (Bhattotpala on Brihat Jataka X.1), the strongest leads (Phaladeepika V; B.V. Raman, How to Judge a Horoscope II), and lords of equal strength blend (Raman); planets in the 10th as sources of income (Brihat Jataka X.1), each coming forward in its own dasha (Garga, quoted by Bhattotpala); the Sun in the 10th and the 6th–10th and 7th–10th links (Phaladeepika V); the 10th cusp sub-lord with service houses 2, 6, 10 and business houses 2, 7, 10 (KP Reader III); and what joins Saturn, the karaka of work (Nadi). Fields: the same navamsa lords (Phaladeepika V, Brihat Jataka X), Saturn\'s sign and companions (Nadi), the 2nd cusp sub-lord (KP Reader III) and the Amatyakaraka (Jaimini). The modern field names are the rule library\'s own equivalents; the grouping into fields is an engine choice. ' + TESTED], F.source + '; KP Reader III; Bhrigu Nandi Nadi', '/jyotish/houses.html'));
    box.appendChild(cw);
    tiles.push(['Kind of work', Wk.label + (F.list.length ? '; ' + F.list[0].field.split(',')[0] : '') + firstAge(tW), 'lq-work']);

    // Name and fame
    var Fm = S.fame, cf = card(Fm.grade === 0 || Fm.grade === 1 ? 'good' : Fm.grade === 2 ? 'mixed' : 'neutral', 'Name and fame', Fm.gloss); cf.id = 'lq-fame';
    cf.appendChild(meter(['Wide recognition', 'Known in your field', 'Your own circle', lv === 'reserved' ? 'A quieter path' : 'A private life'], Fm.grade));
    cf.appendChild(h('p', null, Fm.label + (Fm.gloss ? ': ' + Fm.gloss + '.' : '.'))); cf.appendChild(voteRows(Fm.votes));
    var tF = cardWhen(cf, 'fame', 'periods when recognition comes most readily', birth);
    cf.appendChild(why(['Phaladeepika XVI.27 (a benefic in the 10th with a strong 10th lord, or the Lagna lord in the 10th: widely renowned) and XVI.2; yogas of standing; the ascendant sub-lord signifying the 10th (KP Reader III); argala on the arudha lagna (BPHS 31); the Sun (Nadi). The four grades are an engine choice. ' + TESTED], 'Phaladeepika XVI; KP Reader III; BPHS 31; Bhrigu Nandi Nadi', '/jyotish/yogas.html'));
    box.appendChild(cf); tiles.push(['Name and fame', Fm.label + firstAge(tF), 'lq-fame']);

    // Honours and power
    var cp = card('', 'Honours, office and power', 'Government awards, a high position, politics'); cp.id = 'lq-power';
    var pl = h('ul', 'pe-transit');
    S.power.forEach(function (p) { var li = h('li', p.grade === 'strong' ? 'good' : p.grade === 'some' ? 'mixed' : ''); li.appendChild(h('b', null, p.title + ': ' + p.label)); if (p.why.length) li.appendChild(h('span', null, cap(p.why.join('; ')) + '.')); pl.appendChild(li); });
    cp.appendChild(pl);
    cp.appendChild(h('p', 'pe-rd-note', 'These are tendencies the texts describe, never a promise of any office. For the years of rise, see Growth in work and income.'));
    cardWhen(cp, 'power', 'periods for honours or a position of responsibility', birth);
    cp.appendChild(why(['Honours: the Sun strong in the 10th or 11th, the 10th and 11th lords together in a kendra (BPHS 21.8), the ascendant sub-lord on the 10th (KP Reader III). Office: a government leaning in the work reading, yogas of standing, KP\'s promotion houses 2, 6, 10, 11. Politics: KP Reader III (Jupiter, Mercury, Mars and Saturn signifying 1, 6, 9, 10, 11), yogas of standing, and the Sun, Mars, Saturn and Rahu in the houses of action and gain. Two points or more make "some", three "strong": an engine choice. ' + TESTED], 'BPHS 21; KP Reader III; Phaladeepika XVI', '/jyotish/yogas.html'));
    box.appendChild(cp);
    tiles.push(['Honours and power', S.power.map(function (p) { return p.title.split(' ').slice(-1)[0] + ': ' + p.grade; }).join(' · '), 'lq-power']);

    // Vehicles
    var Ve = S.vehicles, cv = card(BADGE[Ve.verdict] || '', 'Vehicles and comforts', Ve.count); cv.id = 'lq-vehicles';
    cv.appendChild(h('p', null, Ve.label + '.')); cv.appendChild(voteRows(Ve.votes));
    var tV = cardWhen(cv, 'vehicle', 'periods for buying a vehicle', birth);
    cv.appendChild(why(['The 4th lord and Venus (BPHS 15.3; Phaladeepika XVI.13), KP\'s vehicle houses 4, 9, 10, 11 (Reader III) and Venus as the karaka of comforts and vehicles (Nadi). ' + TESTED], 'BPHS 15; Phaladeepika XVI; KP Reader III; Bhrigu Nandi Nadi', '/jyotish/houses.html'));
    box.appendChild(cv); tiles.push(['Vehicles', Ve.label + firstAge(tV), 'lq-vehicles']);

    // Living abroad
    var Ab = S.abroad, ca = card(BADGE[Ab.verdict] || '', 'Living or working abroad', Ab.count); ca.id = 'lq-abroad';
    ca.appendChild(h('p', null, Ab.label + '.')); ca.appendChild(voteRows(Ab.votes));
    var la = past(v).livabroad, abroadLean = Ab.verdict === 'promised' || Ab.verdict === 'promised-delay';
    if (la === 'yes') ca.appendChild(h('p', 'pe-rd-note', 'You said you live abroad now. ' + (Ab.verdict === 'unknown' ? 'The texts give no clear verdict for your chart.' : abroadLean ? 'The texts\' verdict for your chart agrees.' : 'The texts\' verdict for your chart is "' + Ab.label + '", so here your life and the texts differ. The verdict is shown as the texts give it.')));
    if (la === 'no' && abroadLean) ca.appendChild(h('p', 'pe-rd-note', 'You said you do not live abroad now. The texts\' verdict is about life as a whole, so it may still lie ahead, or it may not happen: the texts are not proven.'));
    var tA = cardWhen(ca, 'abroad', 'periods for travel or a move abroad', birth);
    ca.appendChild(why(['The 12th house and its lord with malefics: distant lands; with benefics: travel at home (BPHS 23.11–12); Rahu, the karaka of foreign things; KP\'s overseas houses 3, 9, 12 (Reader VI); Rahu with the Moon or Saturn (Nadi). ' + TESTED], 'BPHS 23; KP Reader VI; Bhrigu Nandi Nadi', '/jyotish/houses.html'));
    box.appendChild(ca); tiles.push(['Abroad', Ab.label.split(':')[0] + firstAge(tA), 'lq-abroad']);

    // Spiritual life
    var Sp = S.spiritual, cs = card('', 'The spiritual life', Sp.gloss); cs.id = 'lq-spirit';
    cs.appendChild(meter(['A strong pull', 'Balanced', 'A worldly focus'], Sp.grade));
    cs.appendChild(h('p', null, Sp.label + (Sp.gloss ? ': ' + Sp.gloss + '.' : '.'))); cs.appendChild(voteRows(Sp.votes));
    cardWhen(cs, 'spiritual', 'periods that favour a spiritual turn', birth);
    cs.appendChild(why(['The 9th house of dharma and pilgrimage; four or more planets in one sign (Phaladeepika XXVII.2; Brihat Jataka XV); a benefic in the 12th with a strong lord (BPHS 23.10); the 12th from the karakamsa (BPHS 33); Ketu, the karaka of religion and pilgrimage (Nadi). ' + TESTED], 'Phaladeepika XXVII; Brihat Jataka XV; BPHS 23, 33; Bhrigu Nandi Nadi', '/jyotish/yogas.html'));
    box.appendChild(cs); tiles.push(['Spiritual life', Sp.label, 'lq-spirit']);

    // Karma and this life
    var Ka = S.karma;
    if (Ka) {
      var ck = card('', 'Karma and this life', 'Is this a karmic birth? What does it ask you to repay?'); ck.id = 'lq-karma'; ck.classList.add('wide');
      ck.appendChild(h('p', null, Ka.birth));
      var kl = h('ul', 'pe-transit');
      function kli(title, text) { var li = h('li'); li.appendChild(h('b', null, title)); li.appendChild(h('span', null, text)); kl.appendChild(li); }
      kli('Your Atmakaraka is ' + Ka.ak.planet, cap(Ka.ak.rule) + ' (' + Ka.ak.source + ').');
      ck.appendChild(kl);
      ck.appendChild(h('p', null, 'The debts every person is born with (Shatapatha Brahmana I.7.2.1-5). The text gives them to everyone; the chart does not choose among them.'));
      var dl = h('ul', 'pe-transit');
      Ka.debts.forEach(function (d) { var li = h('li'); li.appendChild(h('b', null, d.name)); if (d.repay) li.appendChild(h('span', null, 'Discharged ' + d.repay + '.')); dl.appendChild(li); });
      ck.appendChild(dl);
      if (!Ka.repayShown) ck.appendChild(h('p', 'pe-rd-note', 'The text says how each debt is discharged. To see it, tick "Show traditional remedies" in step 2.'));
      ck.appendChild(why(['Every birth follows karma: BPHS 2.8. The debts: Shatapatha Brahmana I.7.2.1-5 says whoever is born owes a debt to the gods, the rishis, the fathers and men, and says how each is discharged; Taittiriya Samhita 6.3.10.5 names the first three (it speaks of a Brahman; the engine applies it to everyone and reads no caste). The texts give these debts to every person, so the engine does not say which one a chart stresses. BPHS 83, which names curses behind childlessness, is never applied here. ' + TESTED], Ka.sources.debts + '; ' + Ka.sources.ak, '/jyotish/remedies.html'));
      box.appendChild(ck);
      tiles.push(['Karma', 'Atmakaraka ' + Ka.ak.planet + '; the four debts', 'lq-karma']);
    }
  }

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
      if (jv) { rows.push(['Jaimini', jv.vote, 'chara period of ' + C.SIGNS[jv.mahaSign] + ', sub-period ' + C.SIGNS[jv.antarSign] + ': ' + (jv.maha.why.concat(jv.antar.why).slice(0, 3).map(function (w) { return (w.dir === '·' ? '' : w.dir + ' ') + w.text; }).join('; ') || 'no rule applies')]); votes.push(jv.vote); }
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
    var wk = Nd.work(D), cw = item(wk.reading.tone, 'Work, read from Saturn', 'Saturn in ' + C.SIGNS[wk.reading.natalSign] + (wk.reading.exchangedWith ? ', read in ' + C.SIGNS[wk.reading.sign] + ' by exchange with ' + wk.reading.exchangedWith : ''), [list(wk.fields), 'Fields of ' + C.SIGNS[wk.reading.sign] + ': ' + wk.signField + '.'].concat(wk.outside && wk.outside.away ? [wk.outside.text + ' (Bhrigu Nandi Nadi).'] : []));
    cw.appendChild(why(wk.reading.why, wk.source, '/jyotish/nadi.html')); g.appendChild(cw);
    var pt = Nd.partner(D);
    if (pt) { var cp = item(pt.reading.tone, 'The partner, read from ' + pt.karaka, pt.karaka + ' in ' + C.SIGNS[D.natalSign[pt.karaka]] + (pt.with.length ? ' · with ' + pt.with.join(', ') : ''), [pt.text ? cap(pt.text) + '.' : 'No planet comes with ' + pt.karaka + ': the table gives no description.']);
      cp.appendChild(why(pt.reading.why.concat(['Venus describes the partner in a man’s chart and Mars in a woman’s; this is skipped for visitors who do not identify as male or female.']), pt.source, '/jyotish/nadi.html')); g.appendChild(cp); }
    var ln = Nd.learning(D), cl = item(ln.reading.tone, 'Learning, read from Mercury', 'Mercury in ' + C.SIGNS[ln.reading.natalSign] + (ln.reading.exchangedWith ? ', read in ' + C.SIGNS[ln.reading.sign] + ' by exchange with ' + ln.reading.exchangedWith : ''), [ln.reading.tone === 'good' ? 'Friendly planets around Mercury: learning comes well.' : ln.reading.tone === 'bad' ? 'Unfriendly planets around Mercury: learning takes more effort.' : 'Mixed company around Mercury: learning comes with ups and downs.']);
    cl.appendChild(why(ln.reading.why, ln.source, '/jyotish/nadi.html')); g.appendChild(cl);
    var now = Date.now(), soon = events.filter(function (e) { return e.end > now && e.start < now + 12 * 365.25 * 864e5; });
    var ul = h('ul', 'pe-transit');
    soon.forEach(function (e) { var li = h('li', e.tone > 0 ? 'good' : e.tone < 0 ? 'mixed' : ''); li.appendChild(h('b', null, monthYear(Math.max(e.start, now)) + ' – ' + monthYear(e.end) + ' · age ' + Math.floor(e.age) + (Math.floor(e.endAge) > Math.floor(e.age) ? '–' + Math.floor(e.endAge) : ''))); li.appendChild(h('span', null, e.by + ' reaches ' + e.planet + ' (' + C.SIGNS[e.sign] + '): ' + e.text)); ul.appendChild(li); });
    var ct = item('', 'When Jupiter and Saturn reach your planets', 'The next twelve years', [soon.length ? ul : 'No contact in the next twelve years.']);
    ct.appendChild(why([RULES.nadi.jupiter_rule, RULES.nadi.saturn_rule].concat(D.strict ? ['Only rules stated in R.G. Rao\'s own books are used: Saturn is timed by its transit over a natal planet.'] : []), 'Bhrigu Nandi Nadi (R.G. Rao)', '/jyotish/nadi.html'));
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
      var L = state.lang, html = '<p class="pe-sky-title"><b></b><span class="notranslate" translate="no"></span></p><div class="pe-sky-band notranslate" translate="no" role="img"><div class="pe-sky-lanes">';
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
      // direction by a central difference of an hour each side (a one-day forward step misreads planets near a station)
      var T = window.Astronomy, prev = C.siderealPositions(T.MakeTime(new Date(now.getTime() - 36e5))).lon, next = C.siderealPositions(T.MakeTime(new Date(now.getTime() + 36e5))).lon, retro = {};
      SKY_ORDER.forEach(function (n) { retro[n] = n === 'Rahu' || n === 'Ketu' || (n !== 'Sun' && n !== 'Moon' && ((next[n] - prev[n] + 540) % 360 - 180) < 0); });
      drawSky(lon, 'The sky now', now.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) + ' · the nine grahas on the sidereal zodiac', retro);
    } catch (e) { /* the band is decoration; the engine works without it */ }
  }
  function skyBirth() {
    var lon = {}, retro = {}; state.chart.planets.forEach(function (p) { lon[p.name] = p.lon; retro[p.name] = p.retrograde; });
    drawSky(lon, 'The sky at your birth', new Date(state.chart.utcMs).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) + ' · the nine grahas on the sidereal zodiac', retro);
  }

  function alsoSay() {
    var box = $('pe-also'), btn = $('pe-also-open');
    if (!box.hidden) { box.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.textContent = 'Show what the texts also say'; return; }
    function draw(d) {
      box.innerHTML = '';
      d.books.forEach(function (b) {
        var det = h('details', 'pe-method'), sum = h('summary', null, b.title); det.appendChild(sum);
        if (b.source) det.appendChild(h('p', 'pe-rd-note', 'Source: ' + b.source + '.'));
        b.sections.forEach(function (sc) {
          det.appendChild(h('p', null, sc.name.charAt(0).toUpperCase() + sc.name.slice(1)));
          var ul = h('ul'); sc.lines.forEach(function (l) { ul.appendChild(h('li', null, l)); }); det.appendChild(ul);
        });
        box.appendChild(det);
      });
      box.hidden = false; btn.setAttribute('aria-expanded', 'true'); btn.textContent = 'Hide what the texts also say';
    }
    if (state.also) return draw(state.also);
    btn.disabled = true;
    fetch('/prophecy/data/texts_also_say.json').then(function (r) { return r.json(); }).then(function (d) { state.also = d; btn.disabled = false; draw(d); },
      function () { btn.disabled = false; box.innerHTML = ''; box.appendChild(h('p', 'pe-rd-note', 'This part could not be loaded. Please check your connection and try again.')); box.hidden = false; });
  }
  /* ---------- Wiring ---------- */
  function showReading(v) {
    v = gate(v);
    var res = compute(v);
    $('pe-hero').hidden = true; $('pe-form-wrap').hidden = true; $('pe-saved').hidden = true; $('pe-result').hidden = false;
    render(v, res); lastW = $('pe-chart').clientWidth; skyBirth();
    window.scrollTo({ top: 0 });
  }

  /* ---------- Saved on this phone, locked with the visitor's passcode (prophecy/js/vault.js) ---------- */
  var SAVE_FIELDS = ['name', 'date', 'time', 'acc', 'place', 'gender', 'status', 'level', 'remedies', 'understand', 'adult', 'candidOk', 'explicitOk', 'clock', 'ghatikas', 'palas', 'kids', 'ownhome', 'workfield', 'livabroad'];
  function pick(v) { var o = {}; SAVE_FIELDS.forEach(function (k) { o[k] = v[k]; }); return o; }
  function setRadio(name, val) { var r = document.querySelector('input[name="' + name + '"][value="' + val + '"]'); if (r) { r.checked = true; r.dispatchEvent(new Event('change')); } }
  function fillForm(v) {
    $('f-name').value = v.name || ''; $('f-date').value = v.date; $('f-time').value = v.time;
    setRadio('acc', v.acc); setRadio('gender', v.gender); setRadio('status', v.status); setRadio('level', v.level);
    setRadio('kids', v.kids || 'unsaid'); setRadio('ownhome', v.ownhome || 'unsaid'); setRadio('livabroad', v.livabroad || 'unsaid');
    fillWorkFields(); $('f-workfield').value = v.workfield || 'unsaid'; if (!$('f-workfield').value) $('f-workfield').value = 'unsaid'; pastPanel();
    $('f-remedies').checked = !!v.remedies; $('f-understand').checked = !!v.understand; $('f-adult').checked = !!v.adult;
    $('f-candid-ok').checked = !!v.candidOk; $('f-explicit-ok').checked = !!v.explicitOk; levelPanels();
    $('f-clock').value = v.clock || 'auto'; $('f-ghati').value = v.ghatikas == null ? '' : v.ghatikas; $('f-pala').value = v.palas || 0;
    if (v.place && v.place.manual) {
      state.place = null; $('pe-manual').open = true; $('f-lat').value = v.place.lat; $('f-lon').value = v.place.lon; $('f-tz').value = v.place.tz; $('f-place').value = '';
    } else if (v.place) {
      $('pe-manual').open = false; state.place = v.place; $('f-place').value = placeLabel(v.place); $('pe-placeinfo').textContent = coords(v.place.lat, v.place.lon) + ' · time zone ' + v.place.tz;
    }
    updateClockRow();
  }
  function when(ms) { return new Date(ms).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }); }
  function savedMsg(t) { var m = $('pe-saved-msg'); m.textContent = t || ''; m.hidden = !t; }
  function savedRender() {
    var V = window.OOWVault, box = $('pe-saved'), ul = $('pe-saved-list');
    if (!V || !V.available()) { box.hidden = true; return; }
    var all = V.list(); ul.innerHTML = ''; savedMsg('');
    box.hidden = !all.length || !$('pe-result').hidden;
    all.forEach(function (e, i) {
      var li = h('li', 'pe-saved-item'), lab = h('label', null, 'Saved reading ' + (i + 1) + ' · saved ' + when(e.savedAt));
      var inp = h('input'); inp.type = 'password'; inp.autocomplete = 'current-password'; inp.placeholder = 'Passcode'; inp.id = 'pe-open-' + e.id; lab.setAttribute('for', inp.id);
      var go = h('button', 'pe-btn', 'Open'); go.type = 'button';
      var del = h('button', 'pe-btn ghost', 'Delete'); del.type = 'button';
      function openIt() {
        if (!inp.value) { savedMsg('Please type the passcode for this reading.'); inp.focus(); return; }
        go.disabled = true; savedMsg('');
        V.open(e.id, inp.value).then(function (v) { inp.value = ''; go.disabled = false; fillForm(v); go1(); showReading(v); },
          function (err) { inp.value = ''; go.disabled = false; savedMsg(err.message); inp.focus(); });
      }
      go.addEventListener('click', openIt);
      inp.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); openIt(); } });
      del.addEventListener('click', function () { if (confirm('Delete this saved reading from this phone? This cannot be undone.')) { V.remove(e.id); savedRender(); } });
      li.appendChild(lab); var row = h('div', 'pe-saved-row'); row.appendChild(inp); row.appendChild(go); row.appendChild(del); li.appendChild(row); ul.appendChild(li);
    });
  }
  function go1() { go(1); }
  function saveSetup() {
    var V = window.OOWVault, panel = $('pe-save-panel'), btn = $('pe-save');
    if (!V || !V.available()) { btn.hidden = true; return; }
    function msg(t) { var m = $('pe-save-msg'); m.textContent = t || ''; m.hidden = !t; }
    function close() { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); $('pe-save-pass').value = ''; $('pe-save-pass2').value = ''; msg(''); }
    btn.addEventListener('click', function () { var open = panel.hidden; if (!open) return close(); panel.hidden = false; btn.setAttribute('aria-expanded', 'true'); $('pe-save-pass').focus(); });
    $('pe-save-cancel').addEventListener('click', close);
    $('pe-save-go').addEventListener('click', function () {
      var a = $('pe-save-pass').value, b = $('pe-save-pass2').value;
      if (a.length < V.MIN_PASS) return msg('Please choose a passcode of at least ' + V.MIN_PASS + ' characters.');
      if (a !== b) return msg('The two passcodes do not match.');
      if (!state.input) return msg('Make a reading first.');
      $('pe-save-go').disabled = true;
      V.save(pick(state.input), a).then(function () {
        $('pe-save-go').disabled = false; $('pe-save-pass').value = ''; $('pe-save-pass2').value = '';
        msg(''); panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.textContent = 'Saved on this phone ✓';
      }, function (err) { $('pe-save-go').disabled = false; msg(err.message); });
    });
    $('pe-saved-clear').addEventListener('click', function () { if (confirm('Delete every saved reading from this phone? This cannot be undone.')) { V.clear(); savedRender(); } });
    savedRender();
  }

  function start() {
    fillZones();
    var p1 = document.querySelector('[data-panel="1"]');
    ['input', 'change', 'click', 'toggle'].forEach(function (ev) { p1.addEventListener(ev, function () { setTimeout(updateClockRow, 0); }, true); });
    skyNow();
    $('f-place').addEventListener('focus', loadCities);
    $('f-place').addEventListener('input', function () {
      state.place = null; $('pe-placeinfo').textContent = '';
      var q = this.value, inp = this; loadCities().then(function () {
        var towns = searchCities(q); showResults(towns);
        if (towns.length < PL.SHOW) PL.villages(q).then(function (v) { if (inp.value === q && v.length) showResults(towns.concat(v).slice(0, PL.SHOW)); });
      });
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
      r.addEventListener('change', levelPanels);
    });
    fillWorkFields(); pastPanel(); $('f-date').addEventListener('change', pastPanel); $('f-date').addEventListener('input', pastPanel);
    $('pe-next').addEventListener('click', function () {
      var err = validate(state.step); if (err) return error(err);
      if (state.step < 3) return go(state.step + 1);
      var v = gate(readInput());
      pause(function () { showReading(v); });
    });
    $('pe-back').addEventListener('click', function () { go(state.step - 1); });
    $('pe-also-open').addEventListener('click', alsoSay);
    $('pe-edit').addEventListener('click', function () { skyNow(); $('pe-result').hidden = true; $('pe-hero').hidden = false; $('pe-form-wrap').hidden = false; $('pe-save').textContent = 'Save on this phone'; go(1); savedRender(); window.scrollTo({ top: 0 }); });
    setupPdf(); askSetup(); saveSetup();
    document.querySelectorAll('[data-style]').forEach(function (b) {
      b.addEventListener('click', function () { state.style = b.dataset.style; document.querySelectorAll('[data-style]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); drawChart(); drawVargas(); });
    });
    document.querySelectorAll('[data-plang]').forEach(function (b) {
      b.addEventListener('click', function () { state.lang = +b.dataset.plang; document.querySelectorAll('[data-plang]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); drawChart(); drawVargas(); drawPanchanga(); drawKeys(); drawPlanets(); drawDasha(); });
    });
    document.querySelectorAll('[data-faq]').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.dataset.faq;
        if (k === 'owl') { if (window.OwlGuide) window.OwlGuide.open(); return; }
        $('pe-owl-bubble').textContent = FAQ[k];
      });
    });
    var today = new Date(); $('f-date').max = today.toISOString().slice(0, 10);
    // The owl's tips while filling in the questionnaire
    var TIPS = {
      'f-name': 'Your name is optional; it only appears at the top of your own report, on this device.',
      'f-date': 'The date of birth as written on the birth record. The engine handles dates from 1800 to 2100 and the old time zones of each place; for India before 1948 it follows N.C. Lahiri\'s table of the clocks then in use.',
      'f-time': FAQ.time, 'f-place': FAQ.place,
      acc: 'Be honest about how sure you are of the time. If the Lagna could change within that range, the reading says so, and rules that need it are left out rather than guessed.',
      gender: 'A few classical rules depend on gender. Choose "another identity, or prefer not to say" and those rules are simply left out.',
      status: 'If you are married, the reading speaks of married life instead of when you might marry.',
      kids: 'If you have children, the reading leaves out the years for children. It never asks or predicts a child\'s sex.',
      ownhome: 'If you own your home, the reading leaves out when you might buy one. What the texts see for your home stays.',
      'f-workfield': 'Your field now is shown beside the fields the texts point to. It never moves a field up the list.',
      livabroad: 'Your answer is shown beside the texts\' verdict on living abroad, and the page says so if they differ.',
      level: FAQ.levels,
      'f-remedies': 'Tick this only if you want the traditional remedies: prayer, conduct and charity as the texts prescribe them. They are never a promise.',
      'f-understand': 'This is the honest frame of the whole reading: what the classical texts say, not a proven forecast.'
    };
    Object.keys(TIPS).forEach(function (k) {
      var els = document.getElementById(k) ? [document.getElementById(k)] : [].slice.call(document.querySelectorAll('input[name="' + k + '"]'));
      els.forEach(function (el) { el.addEventListener('focus', function () { $('pe-owl-bubble').textContent = TIPS[k]; }); el.addEventListener('change', function () { $('pe-owl-bubble').textContent = TIPS[k]; }); });
    });
    // "Ask the owl" beside each section of the reading
    [['rd-life', 'What are the life questions?'], ['rd-coming', 'What is shown in the next two years?'], ['rd-strength', 'What is SLOW?'], ['rd-time', 'What is a dasha?'],
     ['rd-low', 'What are the low periods that ask for care?'], ['rd-opp', 'What are the opportunity periods that open doors?'], ['rd-well', 'How should I read the health part?'],
     ['rd-areas', 'What is house by house?'], ['pe-kp-title', 'What is KP?'], ['pe-jm-title', 'What is Jaimini?'], ['pe-nd-title', 'What is Nadi?']].forEach(function (x) {
      var hd = document.getElementById(x[0]); if (!hd) return;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'pe-ask-owl'; b.textContent = '🦉 Ask the owl';
      b.setAttribute('aria-label', 'Ask the owl: ' + x[1]);
      b.addEventListener('click', function () { if (window.OwlGuide) window.OwlGuide.ask(x[1]); });
      hd.appendChild(b);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
