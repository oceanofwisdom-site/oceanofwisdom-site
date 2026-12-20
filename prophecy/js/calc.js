/* oceanofwisdom.site · Astrology Engine · calculation core.
 * Runs in the visitor's browser (and in Node for tests). Nothing is sent anywhere.
 * Sidereal (Lahiri) positions of the nine grahas, the ascendant, whole-sign houses, panchanga,
 * Vimshottari dasha and basic planetary states. Formulas match our Python back-test harness, which was
 * validated against B.V. Raman's Standard Horoscope; the engine's tests compare the two.
 * Astronomy: by default the planets come from Aryabhata 2026 (prophecy/js/aryabhata2026.js, switch positions_by),
 * the classical method refitted to astronomy-engine (MIT, Don Cross): true ecliptic and equinox of date, apparent positions.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    var lib; try { lib = require('astronomy-engine'); } catch (e) { lib = require('../../assets/sky/astronomy.browser.min.js'); }
    module.exports = factory(lib);
  }
  else root.OOWCalc = factory(root.Astronomy);
})(typeof self !== 'undefined' ? self : this, function (A) {
  'use strict';

  var SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  var SIGN_LORD = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
  var GRAHAS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
  var DASHA_ORDER = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];
  var DASHA_YEARS = { Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17 };
  // A dasha year is a Savana year of 360 days of 30-day months: Lahiri, Advance Ephemeris (preface; Savana Calendar
  // pp. 97-99, made 'to facilitate fixing the date of ending of a dasa period which is based on the Savana year of
  // 360 days'), and the 12 x 30 arithmetic of BPHS 46.16 (Santhanam). Ages and calendar windows use 365.25 days.
  var YEAR_DAYS = 360, CIVIL_YEAR_DAYS = 365.25, DAY = 86400000, NAK = 360 / 27;
  var NAKS = ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha',
    'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula',
    'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'];
  // BPHS 3.49-54 (foundation.json): exaltation sign and degree; moolatrikona sign and degree range; own signs.
  // 3.51-54: the Moon's moolatrikona is Taurus after the first 3° (exaltation); Mercury's is Virgo 15°-20°.
  var EXALT = { Sun: [0, 10], Moon: [1, 3], Mars: [9, 28], Mercury: [5, 15], Jupiter: [3, 5], Venus: [11, 27], Saturn: [6, 20] };
  var MOOLA = { Sun: [4, 0, 20], Moon: [1, 3, 30], Mars: [0, 0, 12], Mercury: [5, 15, 20], Jupiter: [8, 0, 10], Venus: [6, 0, 15], Saturn: [10, 0, 20] };
  var OWN = { Sun: [4], Moon: [3], Mars: [0, 7], Mercury: [2, 5], Jupiter: [8, 11], Venus: [1, 6], Saturn: [9, 10] };
  // BPHS 47.34-39: Rahu exalted in Taurus, Ketu in Scorpio; moolatrikona Gemini and Sagittarius (added in the full
  // audit - it was missing); own signs Aquarius and Scorpio, or Virgo and Pisces in the view of 'some learned' (switch).
  var NODE_DIGNITY = { Rahu: { exalt: 1, debil: 7, mt: 2, own: [10] }, Ketu: { exalt: 7, debil: 1, mt: 8, own: [7] } };
  function nodeOwn(p) { return cfg('node_own_signs') === 'virgo_pisces' ? (p === 'Rahu' ? [5] : [11]) : NODE_DIGNITY[p].own; }
  // BPHS 3.55 natural relationships (foundation.json)
  var FRIENDS = { Sun: ['Moon', 'Mars', 'Jupiter'], Moon: ['Sun', 'Mercury'], Mars: ['Sun', 'Moon', 'Jupiter'], Mercury: ['Sun', 'Venus'],
    Jupiter: ['Sun', 'Moon', 'Mars'], Venus: ['Mercury', 'Saturn'], Saturn: ['Mercury', 'Venus'] };
  var ENEMIES = { Sun: ['Venus', 'Saturn'], Moon: [], Mars: ['Mercury'], Mercury: ['Moon'], Jupiter: ['Mercury', 'Venus'], Venus: ['Sun', 'Moon'], Saturn: ['Sun', 'Moon', 'Mars'] };
  // Combustion limits in degrees from the Sun (definitions.json; BPHS translator's table): [direct, retrograde]
  var COMBUST = { Moon: [12, 12], Mars: [17, 8], Mercury: [14, 12], Jupiter: [11, 11], Venus: [10, 8], Saturn: [16, 16] };

  function mod(a, n) { return ((a % n) + n) % n; }
  // The switches for the disputed choices (prophecy/js/config.js, generated from rules/decisions.json).
  function cfg(k) { var K = typeof module === 'object' && module.exports ? require('./config.js') : (typeof self !== 'undefined' ? self.OOWConfig : null); return K ? K.get(k) : undefined; }
  function istStart() { return cfg('ist_start') === '1906-07-01' ? 19060701 : 19060101; }
  function jdOf(time) { return time.ut + 2451545.0; }
  // Lahiri (Chitra-paksha) ayanamsa: 23°51′25.5″ at J2000, which reproduces the mean ayanamsa of Jan 0 tabulated in
  // Lahiri's Indian Ephemeris (Advance Ephemeris 1951-2050, p. 52) to 0.1′; the earlier 23.85306 ran 0.24′ low.
  function lahiri(jd) { var t = (jd - 2451545.0) / 36525.0; return 23.857092 + (5029.0966 * t + 1.11113 * t * t) / 3600.0; }
  // Nutation in longitude (degrees), its four largest terms (good to about 0.5"). Lahiri's nirayana longitudes are the
  // apparent longitudes minus the TRUE ayanamsa (mean + nutation): his Sun tables for 1991-94 (nutation +16") and
  // 2003-06 (-11") differ from apparent-minus-mean by the nutation itself (audit, slope 0.8, 4 standard errors).
  function nutationLon(jd) {
    var t = (jd - 2451545.0) / 36525.0, r = Math.PI / 180;
    var om = (125.04452 - 1934.136261 * t) * r, l = (280.4665 + 36000.7698 * t) * r, lp = (218.3165 + 481267.8813 * t) * r;
    return (-17.20 * Math.sin(om) - 1.32 * Math.sin(2 * l) - 0.23 * Math.sin(2 * lp) + 0.21 * Math.sin(2 * om)) / 3600;
  }
  function trueAyanamsa(jd) { return lahiri(jd) + nutationLon(jd); }
  function meanNode(jd) { var t = (jd - 2451545.0) / 36525.0; return mod(125.0445479 - 1934.1362891 * t + 0.0020754 * t * t, 360); }

  /* Tropical longitude of date (true ecliptic and equinox of date), apparent position. */
  function tropical(body, time) {
    var v = A.GeoVector(body, time, true);
    var r = A.RotateVector(A.Rotation_EQJ_ECT(time), v);
    return mod(A.SphereFromVector(r).lon, 360);
  }

  /* Ecliptic latitude of date (degrees, north positive): decides the winner of a planetary war (BPHS 79.9). */
  function eclipticLat(body, time) {
    var r = A.RotateVector(A.Rotation_EQJ_ECT(time), A.GeoVector(body, time, true));
    return A.SphereFromVector(r).lat;
  }

  /* True (osculating) ascending node of the Moon, tropical of date: the line where the Moon's instantaneous orbital
     plane (position x velocity, velocity by a two-hour central difference) crosses the ecliptic of date. */
  function trueNode(time) {
    var R = A.Rotation_EQJ_ECT(time), d = 1 / 24;
    var p = A.RotateVector(R, A.GeoMoon(time)), a = A.RotateVector(A.Rotation_EQJ_ECT(time.AddDays(-d)), A.GeoMoon(time.AddDays(-d))), b = A.RotateVector(A.Rotation_EQJ_ECT(time.AddDays(d)), A.GeoMoon(time.AddDays(d)));
    var v = { x: b.x - a.x, y: b.y - a.y, z: b.z - a.z };
    var hx = p.y * v.z - p.z * v.y, hy = p.z * v.x - p.x * v.z;
    return mod(Math.atan2(hx, -hy) * 180 / Math.PI, 360);
  }

  // Switch positions_by: 'aryabhata2026' (the owner's choice, 2026-12-19) or 'modern', the classical method refitted to modern astronomy
  // (prophecy/js/aryabhata2026.js, fitted 1600-3026 CE; largest differences about 4 arc-minutes).
  function aryabhata() {
    if (typeof module === 'object' && module.exports) { try { return { M: require('./aryabhata2026.js'), P: require('./aryabhata2026-params.js') }; } catch (e) { return null; } }
    return typeof self !== 'undefined' && self.Aryabhata2026 && self.Aryabhata2026Params ? { M: self.Aryabhata2026, P: self.Aryabhata2026Params } : null;
  }
  function usingAryabhata() { return cfg('positions_by') === 'aryabhata2026' && !!aryabhata(); }
  function siderealPositions(time) {
    var ay = trueAyanamsa(jdOf(time)), out = {};
    var ab = cfg('positions_by') === 'aryabhata2026' ? aryabhata() : null;
    if (ab) {
      var q = ab.M.positions(jdOf(time), ab.P.params);
      ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'].forEach(function (b) { out[b] = q[b]; });
    } else {
      ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'].forEach(function (b) { out[b] = mod(tropical(b, time) - ay, 360); });
    }
    // a mean node carries no nutation (mean ayanamsa); the true node is of date (true ayanamsa) - switch node_type
    out.Rahu = cfg('node_type') === 'true' ? mod(trueNode(time) - ay, 360) : (ab ? ab.M.node(jdOf(time) - 2451545.0, ab.P.params) : mod(meanNode(jdOf(time)) - lahiri(jdOf(time)), 360));
    out.Ketu = mod(out.Rahu + 180, 360);
    return { lon: out, ayanamsa: ay, by: ab ? 'aryabhata2026' : 'modern' };
  }

  function trueObliquity(time) { return A.e_tilt ? A.e_tilt(time).tobl : 23.4392911 - 0.0130042 * (jdOf(time) - 2451545.0) / 36525.0; }

  /* Sidereal ascendant; latitude north positive, longitude east positive (degrees). */
  function ascendant(time, lat, lon) {
    var ramc = (A.SiderealTime(time) * 15 + lon) * Math.PI / 180;
    // TRUE obliquity of date: the sidereal time is apparent, so the obliquity must carry nutation too (the mean
    // obliquity put the ascendant up to 1.6' off Swiss Ephemeris at latitude 65, audit 2).
    var eps = trueObliquity(time) * Math.PI / 180, phi = lat * Math.PI / 180;
    var asc = Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps))) * 180 / Math.PI;
    return mod(asc - trueAyanamsa(jdOf(time)), 360);
  }

  /* Offset (minutes) of an IANA time zone at a UTC instant, from the browser's own time-zone database. */
  function zoneOffsetMinutes(utcMs, tz) {
    var f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
    var p = {}; f.formatToParts(new Date(utcMs)).forEach(function (x) { p[x.type] = x.value; });
    var asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
    return (asUtc - Math.floor(utcMs / 1000) * 1000) / 60000;   // keeps the seconds of old local-mean-time offsets
  }
  /* Local wall-clock time in a zone -> UTC milliseconds. A fixed offset (minutes) may be given instead of a zone. */
  function localToUtc(y, m, d, hh, mi, tzOrOffset) {
    var naive = Date.UTC(y, m - 1, d, hh, mi, 0);
    if (typeof tzOrOffset === 'number') return naive - tzOrOffset * 60000;
    // In a clock change (calc.clockChange) the clock before the change is used: the first of a repeated hour, and the
    // old clock for an hour that was skipped.
    var before = zoneOffsetMinutes(naive - 864e5 / 2, tzOrOffset);
    if (before !== zoneOffsetMinutes(naive + 864e5 / 2, tzOrOffset) && clockChange(y, m, d, hh, mi, tzOrOffset)) return naive - before * 60000;
    var guess = naive - zoneOffsetMinutes(naive, tzOrOffset) * 60000;
    var off2 = zoneOffsetMinutes(guess, tzOrOffset);
    return naive - off2 * 60000;
  }

  /* Does a wall-clock time fall in a clock change? 'gap' = the time never existed (clocks went forward),
     'overlap' = it happened twice (clocks went back); null otherwise. */
  function clockChange(y, m, d, hh, mi, tz) {
    if (typeof tz !== 'string') return null;
    var naive = Date.UTC(y, m - 1, d, hh, mi, 0), o1 = zoneOffsetMinutes(naive - 864e5 / 2, tz), o2 = zoneOffsetMinutes(naive + 864e5 / 2, tz);
    if (o1 === o2) return null;
    var ok1 = zoneOffsetMinutes(naive - o1 * 60000, tz) === o1, ok2 = zoneOffsetMinutes(naive - o2 * 60000, tz) === o2;
    return ok1 && ok2 ? 'overlap' : !ok1 && !ok2 ? 'gap' : null;
  }

  /* The clock behind a birth time recorded in India. N.C. Lahiri, Tables of Ascendants, "Changes in the timings in India"
   * (p. v): each town kept its own local mean time until the present I.S.T. came in 1906; Calcutta and much of Bengal kept
   * Calcutta time to the end of September 1941; Bengal time (I.S.T. + 1 h) ran in Bengal 1.10.41-14.5.42 and 1.9.42-31.8.47,
   * in Assam 1.11.41-14.5.42 and in Bihar 1.12.41-14.5.42; all India was one hour ahead 1.9.42-14.10.45.
   * Old Railway time was the local time of Madras, 5 h 21 m ahead of G.M.T. Returns minutes east of Greenwich. */
  var IN_REGION = { 'West Bengal': 'bengal', Bihar: 'bihar', Jharkhand: 'bihar', Assam: 'assam', Meghalaya: 'assam', Mizoram: 'assam',
    Nagaland: 'assam', 'Arunachal Pradesh': 'assam' };            // the provinces of 1941 in today's states
  var CLOCKS = { ist: 330, madras: 321 + 10 / 60, calcutta: 353 + 20 / 60, bombay: 291 };
  // Bombay (Mumbai): Lahiri (p. v) says 'some big cities of other states' kept their local time to the end of September
  // 1941; for Bombay the owner's research adds that civil, hospital and municipal records of 1906-1941 were mostly in
  // Bombay time (4 h 51 m ahead of G.M.T.) and that both clocks ran until 1955. So the engine reads 1906 - Sept 1941
  // in Bombay time and, for 1941-1955, uses the official clock but reports the Lagna on both (app.js).
  var BOMBAY = { lat: 18.96, lon: 72.84, km: 30 };
  function nearBombay(lat, lon) {
    var dy = (lat - BOMBAY.lat) * 111, dx = (lon - BOMBAY.lon) * 111 * Math.cos(lat * Math.PI / 180);
    return Math.sqrt(dx * dx + dy * dy) <= BOMBAY.km;
  }
  function indiaRegion(state, lat, lon) { return lat != null && lon != null && nearBombay(lat, lon) ? 'bombay' : IN_REGION[state] || 'india'; }
  function lahiriIndiaOffset(y, m, d, lon, region) {
    var n = y * 10000 + m * 100 + d;
    if (n < istStart()) return lon * 4;
    if (region === 'bombay' && n <= 19410930 && cfg('bombay_time') !== false) return CLOCKS.bombay;
    if (region === 'bengal') return n < 19411001 ? CLOCKS.calcutta : n <= 19420514 ? 390 : n <= 19420831 ? 330 : n <= 19470831 ? 390 : 330;
    if (region === 'assam' && n >= 19411101 && n <= 19420514) return 390;
    if (region === 'bihar' && n >= 19411201 && n <= 19420514) return 390;
    return n >= 19420901 && n <= 19451014 ? 390 : 330;
  }
  /* Offset (minutes) to use for a birth, or null to use the time-zone database. input.clock: 'auto' (default), 'ist',
   * 'lmt' (local mean time of the birthplace), 'bombay' (Bombay time), 'madras' (old Railway time) or 'calcutta'. */
  function birthOffsetMinutes(input) {
    var c = input.clock;
    if (c === 'lmt') return input.lon * 4;
    if (CLOCKS[c] != null) return CLOCKS[c];
    if (input.tz === 'Asia/Kolkata') return lahiriIndiaOffset(input.y, input.m, input.d, input.lon, input.region || 'india');
    if ((input.tz === 'Asia/Karachi' || input.tz === 'Asia/Dhaka') && input.y * 10000 + input.m * 100 + input.d < istStart()) return input.lon * 4;
    return null;
  }

  function nakshatraOf(lon) { var i = Math.floor(lon / NAK); return { index: i, name: NAKS[i], pada: Math.floor((lon % NAK) / (NAK / 4)) + 1, lord: DASHA_ORDER[i % 9] }; }

  function dignity(p, lon) {
    var s = Math.floor(lon / 30), deg = lon % 30;
    if (NODE_DIGNITY[p]) { var nd = NODE_DIGNITY[p]; return s === nd.exalt ? 'exalted' : s === nd.debil ? 'debilitated' : s === nd.mt ? 'moolatrikona' : nodeOwn(p).indexOf(s) >= 0 ? 'own sign' : null; }
    var mt = MOOLA[p];
    // Where exaltation and moolatrikona share a sign (the Moon in Taurus, Mercury in Virgo), the sign is split by degree.
    if (EXALT[p][0] === s && (mt[0] !== s || deg < mt[1])) return 'exalted';
    if ((EXALT[p][0] + 6) % 12 === s) return 'debilitated';
    if (mt[0] === s && deg >= mt[1] && deg < mt[2]) return 'moolatrikona';
    if (OWN[p].indexOf(s) >= 0) return 'own sign';
    var lord = SIGN_LORD[s];
    if (FRIENDS[p].indexOf(lord) >= 0) return "friend's sign";
    if (ENEMIES[p].indexOf(lord) >= 0) return "enemy's sign";
    return "neutral's sign";
  }

  /* Sidereal Moon at an instant (ms). */
  function moonSid(ms) { var t = A.MakeTime(new Date(ms)); return mod(tropical('Moon', t) - trueAyanamsa(jdOf(t)), 360); }
  /* The instant the Moon crosses sidereal longitude `target`, searched between lo and hi (ms). */
  function moonCross(target, lo, hi) {
    for (var k = 0; k < 40; k++) {
      var mid = (lo + hi) / 2, d = mod(moonSid(mid) - target + 180, 360) - 180;
      if (d < 0) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }
  /* Part of the birth nakshatra already passed. BPHS 46.16 measures it by time (the engine's chosen method,
     timing.json balance_rule); 'arc' gives the modern degrees-based fraction. */
  function nakFraction(birthMs, moonLon, method) {
    var nak = Math.floor(moonLon / NAK);
    if (method === 'arc' || !A) return (moonLon % NAK) / NAK;
    var start = moonCross(nak * NAK, birthMs - 2 * DAY, birthMs), end = moonCross(mod((nak + 1) * NAK, 360), birthMs, birthMs + 2 * DAY);
    return Math.min(1, Math.max(0, (birthMs - start) / (end - start)));
  }

  function vimshottari(birthMs, moonLon, untilYears, method) {
    var nak = Math.floor(moonLon / NAK), frac = nakFraction(birthMs, moonLon, method);
    var first = DASHA_ORDER[nak % 9];
    var t = birthMs - frac * DASHA_YEARS[first] * YEAR_DAYS * DAY;
    var i = DASHA_ORDER.indexOf(first), out = [], end = birthMs + (untilYears || 120) * CIVIL_YEAR_DAYS * DAY;
    while (t < end) {
      var maha = DASHA_ORDER[i % 9], mdMs = DASHA_YEARS[maha] * YEAR_DAYS * DAY, j = DASHA_ORDER.indexOf(maha), at = t, subs = [];
      for (var k = 0; k < 9; k++) {
        var ant = DASHA_ORDER[(j + k) % 9], adMs = mdMs * DASHA_YEARS[ant] / 120;
        subs.push({ lord: ant, start: at, end: at + adMs }); at += adMs;
      }
      out.push({ lord: maha, start: t, end: t + mdMs, antar: subs });
      t += mdMs; i++;
    }
    return { firstLord: first, balanceYears: (1 - frac) * DASHA_YEARS[first], method: method === 'arc' ? 'arc' : 'time', periods: out };
  }

  /* Panchanga at a moment, for a place: weekday counted from local sunrise. */
  var TITHIS = ['Pratipada', 'Dvitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dvadashi', 'Trayodashi', 'Chaturdashi'];
  var YOGAS = ['Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma', 'Dhriti', 'Shula', 'Ganda', 'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyana', 'Parigha', 'Shiva', 'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti'];
  var KARANAS_MOVING = ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Garaja', 'Vanija', 'Vishti'];
  var LUNAR_MONTHS = ['Chaitra', 'Vaishakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadrapada', 'Ashvina', 'Kartika', 'Margashirsha', 'Pausha', 'Magha', 'Phalguna'];

  function karanaName(n) { // n = 0..59 half-tithis from the new moon
    if (n === 0) return 'Kimstughna';
    if (n >= 57) return ['Shakuni', 'Chatushpada', 'Naga'][n - 57];
    return KARANAS_MOVING[(n - 1) % 7];
  }

  function panchanga(utcMs, lat, lon, tz) {
    var time = A.MakeTime(new Date(utcMs)), P = siderealPositions(time).lon;
    var elong = mod(P.Moon - P.Sun, 360);
    var tithiNum = Math.floor(elong / 12) + 1;                 // 1..30
    var paksha = tithiNum <= 15 ? 'Shukla' : 'Krishna';
    var tIn = tithiNum <= 15 ? tithiNum : tithiNum - 15;
    var tithi = tithiNum === 15 ? 'Purnima' : tithiNum === 30 ? 'Amavasya' : TITHIS[tIn - 1];
    var yoga = YOGAS[Math.floor(mod(P.Sun + P.Moon, 360) / NAK)];
    var karana = karanaName(Math.floor(elong / 6));
    // weekday from sunrise to sunrise, at the birthplace
    var obs = new A.Observer(lat, lon, 0);
    var localMidnight = localToUtc.apply(null, ymdIn(utcMs, tz).concat([0, 0, tz]));
    var rise = sunrise(obs, localMidnight);
    var vdate = new Date(utcMs + (typeof tz === 'number' ? tz : zoneOffsetMinutes(utcMs, tz)) * 60000);
    var weekday = vdate.getUTCDay();
    var beforeSunrise = rise && utcMs < rise.date.getTime();
    if (beforeSunrise) weekday = (weekday + 6) % 7;
    // amanta lunar month: named from the Sun's sidereal sign at the new moon that began it
    var phase = A.MoonPhase(time);
    var approxNew = A.MakeTime(new Date(utcMs - (phase / 360) * 29.530588 * DAY - 2 * DAY));
    var nm = A.SearchMoonPhase(0, approxNew, 4);
    var sunAtNew = siderealPositions(nm).lon.Sun;
    var lunarIndex = (Math.floor(sunAtNew / 30) + 1) % 12;     // Pisces -> Chaitra
    // Adhika (extra) month: the next new moon also falls before the Sun changes sign, so two months begin in one solar
    // month; the first is adhika, the second the real one (Lahiri, Advance Ephemeris p. ix).
    var nextNm = A.SearchMoonPhase(0, nm.AddDays(1), 35), adhika = !!nextNm && Math.floor(siderealPositions(nextNm).lon.Sun / 30) === Math.floor(sunAtNew / 30);
    var solarSign = Math.floor(P.Sun / 30);
    var ymd = ymdIn(utcMs, tz), gy = ymd[0], gm = ymd[1];
    var shaka = (gm <= 2 || ((gm === 3 || gm === 4) && lunarIndex >= 10)) ? gy - 79 : gy - 78;
    var kollam = (gm > 8 || (gm === 8 && solarSign === 4)) ? gy - 824 : gy - 825;
    return {
      tithiNumber: tithiNum, elongation: elong, paksha: paksha, tithi: tithi, weekday: weekday, beforeSunrise: !!beforeSunrise,
      nakshatra: nakshatraOf(P.Moon), yoga: yoga, karana: karana,
      lunarMonth: LUNAR_MONTHS[lunarIndex], lunarMonthIndex: lunarIndex, adhika: adhika, solarSign: solarSign,
      shaka: shaka, vikram: shaka + 135, kollam: kollam, sunrise: rise ? rise.date.getTime() : null
    };
  }

  function ymdIn(utcMs, tz) {
    var d = new Date(utcMs + (typeof tz === 'number' ? tz : zoneOffsetMinutes(utcMs, tz)) * 60000);
    return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()];
  }

  /* Sunrise as the Indian ephemeris defines it: 'apparent noon minus half day', the half day from the Sun's
     declination (Lahiri, Advance Ephemeris p. 91) - the centre of the Sun on the true horizon, without refraction.
     It falls about 3-4 minutes after the astronomers' sunrise (upper limb, with refraction). */
  function sunrise(obs, fromMs) { return A.SearchAltitude('Sun', obs, +1, A.MakeTime(new Date(fromMs)), 1.2, 0); }

  /* A birth recorded as ghatikas and palas after local sunrise (1 ghatika = 24 minutes, 1 pala = 24 seconds): the
     'strict Indian usage' of Swamikannu Pillai, An Indian Ephemeris, ch. I sec. 22; Raman, 110-Year Ephemeris, p. vii
     (before 1906 'births used to be recorded in terms of ghatis ... from sunrise'). Sunrise as in sunrise() above. */
  function fromSunrise(input, zone) {
    var midnight = localToUtc(input.y, input.m, input.d, 0, 0, zone);
    var rise = sunrise(new A.Observer(input.lat, input.lon, 0), midnight);
    if (!rise) throw new Error('No sunrise at this place on this date (polar day or night): give the time on the clock instead.');
    return rise.date.getTime() + ((+input.ghatikas || 0) * 24 + (+input.palas || 0) * 0.4) * 60000;
  }

  /* The whole birth chart. input: {y,m,d,hh,mi, lat, lon, tz (IANA name) or offsetMinutes} */
  function chart(input) {
    var fixed = input.offsetMinutes != null ? input.offsetMinutes : birthOffsetMinutes(input);
    var zone = fixed != null ? fixed : input.tz;
    var utcMs = input.ghatikas != null ? fromSunrise(input, zone) : localToUtc(input.y, input.m, input.d, input.hh, input.mi, zone);
    utcMs += input.shiftMs || 0;
    var time = A.MakeTime(new Date(utcMs));
    var sp = siderealPositions(time), P = sp.lon;
    // Speed by a central difference over two hours: a one-day forward step called the wrong direction on 36 of 2022
    // test charts near a station (audit 2, Swiss Ephemeris); the central step agrees with its instantaneous speed.
    var H = DAY / 24, Pa = siderealPositions(A.MakeTime(new Date(utcMs - H))).lon, Pb = siderealPositions(A.MakeTime(new Date(utcMs + H))).lon;
    var asc = ascendant(time, input.lat, input.lon), lagna = Math.floor(asc / 30);
    var planets = GRAHAS.map(function (g) {
      var lon = P[g], s = Math.floor(lon / 30);
      var speed = (mod(Pb[g] - Pa[g] + 180, 360) - 180) * 12; // degrees per day
      var retro = g === 'Rahu' || g === 'Ketu' ? true : speed < 0;
      var combust = false;
      if (COMBUST[g]) { var dist = Math.abs(mod(lon - P.Sun + 180, 360) - 180); combust = dist <= COMBUST[g][retro ? 1 : 0]; }
      return { name: g, lon: lon, sign: s, signName: SIGNS[s], deg: lon % 30, house: mod(s - lagna, 12) + 1,
        nakshatra: nakshatraOf(lon), speed: speed, retrograde: retro && g !== 'Sun' && g !== 'Moon', combust: combust,
        latitude: g === 'Rahu' || g === 'Ketu' ? 0 : eclipticLat(g, time),
        dignity: dignity(g, lon), signLord: SIGN_LORD[s] };
    });
    return {
      utcMs: utcMs, offsetMinutes: fixed != null ? fixed : zoneOffsetMinutes(utcMs, input.tz), clockFixed: fixed != null,
      ayanamsa: sp.ayanamsa, positionsBy: sp.by, ascendant: { lon: asc, sign: lagna, signName: SIGNS[lagna], deg: asc % 30, nakshatra: nakshatraOf(asc), lord: SIGN_LORD[lagna] },
      planets: planets, dasha: vimshottari(utcMs, P.Moon, 120, input.dashaMethod || cfg('dasha_balance')),
      panchanga: panchanga(utcMs, input.lat, input.lon, zone)
    };
  }

  /* Sidereal longitudes of the nine grahas at an instant (ms). */
  /* Planetary war (BPHS 79.9): two or more of Mars, Mercury, Jupiter, Venus and Saturn within one degree. Venus wins
     wherever she is; otherwise the northern one (greater ecliptic latitude) wins and the southern is defeated. */
  function planetaryWars(planets) {
    var S = ['Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'], P = {}, out = [];
    planets.forEach(function (p) { P[p.name] = p; });
    for (var i = 0; i < S.length; i++) for (var j = i + 1; j < S.length; j++) {
      var a = P[S[i]], b = P[S[j]]; if (!a || !b) continue;
      if (Math.abs(mod(a.lon - b.lon + 180, 360) - 180) > 1) continue;
      var win = a.name === 'Venus' ? a : b.name === 'Venus' ? b : (a.latitude >= b.latitude ? a : b);
      out.push({ winner: win.name, loser: win === a ? b.name : a.name });
    }
    return out;
  }

  function positionsAt(ms) { return siderealPositions(A.MakeTime(new Date(ms))).lon; }

  /* Every change of the Moon's nakshatra between two instants, to the minute (a fast Moon can pass through a whole
     nakshatra in a day, so there may be two). Used when the birth time is not known. */
  function moonNakChanges(fromMs, toMs) {
    var nk = function (ms) { return Math.floor(positionsAt(ms).Moon / NAK); }, out = [], t = fromMs, a = nk(t);
    while (t < toMs) {
      var t2 = Math.min(t + 3600000, toMs), b = nk(t2);
      if (b !== a) {
        var lo = t, hi = t2;
        while (hi - lo > 60000) { var m = (lo + hi) / 2; if (nk(m) === a) lo = m; else hi = m; }
        out.push({ at: hi, from: NAKS[a], to: NAKS[b] }); a = b;
      }
      t = t2;
    }
    return out;
  }

  function currentPeriod(dasha, ms) {
    for (var i = 0; i < dasha.periods.length; i++) {
      var p = dasha.periods[i];
      if (ms >= p.start && ms < p.end) for (var k = 0; k < p.antar.length; k++) if (ms >= p.antar[k].start && ms < p.antar[k].end) return { maha: p, antar: p.antar[k] };
    }
    return null;
  }

  return { trueObliquity: trueObliquity, SIGNS: SIGNS, SIGN_LORD: SIGN_LORD, GRAHAS: GRAHAS, NAKS: NAKS, DASHA_ORDER: DASHA_ORDER, DASHA_YEARS: DASHA_YEARS, DASHA_YEAR_DAYS: YEAR_DAYS,
    COMBUST: COMBUST, usingAryabhata: usingAryabhata, lahiri: lahiri, trueAyanamsa: trueAyanamsa, siderealPositions: siderealPositions, trueNode: trueNode, positionsAt: positionsAt, planetaryWars: planetaryWars, eclipticLat: eclipticLat, moonNakChanges: moonNakChanges, ascendant: ascendant, localToUtc: localToUtc, zoneOffsetMinutes: zoneOffsetMinutes, birthOffsetMinutes: birthOffsetMinutes, clockChange: clockChange, indiaRegion: indiaRegion,
    nakshatraOf: nakshatraOf, dignity: dignity, EXALT: EXALT, MOOLA: MOOLA, OWN: OWN, FRIENDS: FRIENDS, ENEMIES: ENEMIES, NODE_DIGNITY: NODE_DIGNITY, vimshottari: vimshottari, panchanga: panchanga, chart: chart, currentPeriod: currentPeriod };
});
