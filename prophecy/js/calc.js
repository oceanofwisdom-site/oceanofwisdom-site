/* Ocean of Wisdom · Prophecy Engine · calculation core.
 * Runs in the visitor's browser (and in Node for tests). Nothing is sent anywhere.
 * Sidereal (Lahiri) positions of the nine grahas, the ascendant, whole-sign houses, panchanga,
 * Vimshottari dasha and basic planetary states. Formulas match prophecy/backtest/chart.py, which was
 * validated against B.V. Raman's Standard Horoscope; prophecy/tests/engine_calc_test.js compares the two.
 * Astronomy: astronomy-engine (MIT, Don Cross), true ecliptic and equinox of date, apparent positions.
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
  var YEAR_DAYS = 365.25, DAY = 86400000, NAK = 360 / 27;
  var NAKS = ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha',
    'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula',
    'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'];
  // BPHS 3.49-54 (foundation.json): exaltation sign and degree; moolatrikona sign and degree range; own signs.
  var EXALT = { Sun: [0, 10], Moon: [1, 3], Mars: [9, 28], Mercury: [5, 15], Jupiter: [3, 5], Venus: [11, 27], Saturn: [6, 20] };
  var MOOLA = { Sun: [4, 0, 20], Moon: [1, 4, 30], Mars: [0, 0, 12], Mercury: [5, 16, 20], Jupiter: [8, 0, 10], Venus: [6, 0, 15], Saturn: [10, 0, 20] };
  var OWN = { Sun: [4], Moon: [3], Mars: [0, 7], Mercury: [2, 5], Jupiter: [8, 11], Venus: [1, 6], Saturn: [9, 10] };
  var NODE_DIGNITY = { Rahu: { exalt: 1, debil: 7, own: [10] }, Ketu: { exalt: 7, debil: 1, own: [7] } }; // BPHS 47.34-39
  // BPHS 3.55 natural relationships (foundation.json)
  var FRIENDS = { Sun: ['Moon', 'Mars', 'Jupiter'], Moon: ['Sun', 'Mercury'], Mars: ['Sun', 'Moon', 'Jupiter'], Mercury: ['Sun', 'Venus'],
    Jupiter: ['Sun', 'Moon', 'Mars'], Venus: ['Mercury', 'Saturn'], Saturn: ['Mercury', 'Venus'] };
  var ENEMIES = { Sun: ['Venus', 'Saturn'], Moon: [], Mars: ['Mercury'], Mercury: ['Moon'], Jupiter: ['Mercury', 'Venus'], Venus: ['Sun', 'Moon'], Saturn: ['Sun', 'Moon', 'Mars'] };
  // Combustion limits in degrees from the Sun (definitions.json; BPHS translator's table): [direct, retrograde]
  var COMBUST = { Moon: [12, 12], Mars: [17, 8], Mercury: [14, 12], Jupiter: [11, 11], Venus: [10, 8], Saturn: [16, 16] };

  function mod(a, n) { return ((a % n) + n) % n; }
  function jdOf(time) { return time.ut + 2451545.0; }
  function lahiri(jd) { var t = (jd - 2451545.0) / 36525.0; return 23.85306 + (5029.0966 * t + 1.11113 * t * t) / 3600.0; }
  function meanNode(jd) { var t = (jd - 2451545.0) / 36525.0; return mod(125.0445479 - 1934.1362891 * t + 0.0020754 * t * t, 360); }

  /* Tropical longitude of date (true ecliptic and equinox of date), apparent position. */
  function tropical(body, time) {
    var v = A.GeoVector(body, time, true);
    var r = A.RotateVector(A.Rotation_EQJ_ECT(time), v);
    return mod(A.SphereFromVector(r).lon, 360);
  }

  function siderealPositions(time) {
    var ay = lahiri(jdOf(time)), out = {};
    ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'].forEach(function (b) { out[b] = mod(tropical(b, time) - ay, 360); });
    out.Rahu = mod(meanNode(jdOf(time)) - ay, 360);
    out.Ketu = mod(out.Rahu + 180, 360);
    return { lon: out, ayanamsa: ay };
  }

  /* Sidereal ascendant; latitude north positive, longitude east positive (degrees). */
  function ascendant(time, lat, lon) {
    var ramc = (A.SiderealTime(time) * 15 + lon) * Math.PI / 180;
    var t = (jdOf(time) - 2451545.0) / 36525.0;
    var eps = (23.4392911 - 0.0130042 * t) * Math.PI / 180, phi = lat * Math.PI / 180;
    var asc = Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps))) * 180 / Math.PI;
    return mod(asc - lahiri(jdOf(time)), 360);
  }

  /* Offset (minutes) of an IANA time zone at a UTC instant, from the browser's own time-zone database. */
  function zoneOffsetMinutes(utcMs, tz) {
    var f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
    var p = {}; f.formatToParts(new Date(utcMs)).forEach(function (x) { p[x.type] = x.value; });
    var asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
    return Math.round((asUtc - utcMs) / 60000);
  }
  /* Local wall-clock time in a zone -> UTC milliseconds. A fixed offset (minutes) may be given instead of a zone. */
  function localToUtc(y, m, d, hh, mi, tzOrOffset) {
    var naive = Date.UTC(y, m - 1, d, hh, mi, 0);
    if (typeof tzOrOffset === 'number') return naive - tzOrOffset * 60000;
    var guess = naive - zoneOffsetMinutes(naive, tzOrOffset) * 60000;
    var off2 = zoneOffsetMinutes(guess, tzOrOffset);
    return naive - off2 * 60000;
  }

  function nakshatraOf(lon) { var i = Math.floor(lon / NAK); return { index: i, name: NAKS[i], pada: Math.floor((lon % NAK) / (NAK / 4)) + 1, lord: DASHA_ORDER[i % 9] }; }

  function dignity(p, lon) {
    var s = Math.floor(lon / 30), deg = lon % 30;
    if (NODE_DIGNITY[p]) { var nd = NODE_DIGNITY[p]; return s === nd.exalt ? 'exalted' : s === nd.debil ? 'debilitated' : nd.own.indexOf(s) >= 0 ? 'own sign' : null; }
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
  function moonSid(ms) { var t = A.MakeTime(new Date(ms)); return mod(tropical('Moon', t) - lahiri(jdOf(t)), 360); }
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
    var i = DASHA_ORDER.indexOf(first), out = [], end = birthMs + (untilYears || 120) * YEAR_DAYS * DAY;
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
    var rise = A.SearchRiseSet('Sun', obs, +1, A.MakeTime(new Date(localMidnight)), 1.2);
    var vdate = new Date(utcMs + zoneOffsetMinutes(utcMs, tz) * 60000);
    var weekday = vdate.getUTCDay();
    var beforeSunrise = rise && utcMs < rise.date.getTime();
    if (beforeSunrise) weekday = (weekday + 6) % 7;
    // amanta lunar month: named from the Sun's sidereal sign at the new moon that began it
    var phase = A.MoonPhase(time);
    var approxNew = A.MakeTime(new Date(utcMs - (phase / 360) * 29.530588 * DAY - 2 * DAY));
    var nm = A.SearchMoonPhase(0, approxNew, 4);
    var sunAtNew = siderealPositions(nm).lon.Sun;
    var lunarIndex = (Math.floor(sunAtNew / 30) + 1) % 12;     // Pisces -> Chaitra
    var solarSign = Math.floor(P.Sun / 30);
    var ymd = ymdIn(utcMs, tz), gy = ymd[0], gm = ymd[1];
    var shaka = (gm <= 2 || ((gm === 3 || gm === 4) && lunarIndex >= 10)) ? gy - 79 : gy - 78;
    var kollam = (gm > 8 || (gm === 8 && solarSign === 4)) ? gy - 824 : gy - 825;
    return {
      tithiNumber: tithiNum, elongation: elong, paksha: paksha, tithi: tithi, weekday: weekday, beforeSunrise: !!beforeSunrise,
      nakshatra: nakshatraOf(P.Moon), yoga: yoga, karana: karana,
      lunarMonth: LUNAR_MONTHS[lunarIndex], lunarMonthIndex: lunarIndex, solarSign: solarSign,
      shaka: shaka, vikram: shaka + 135, kollam: kollam, sunrise: rise ? rise.date.getTime() : null
    };
  }

  function ymdIn(utcMs, tz) {
    var d = new Date(utcMs + (typeof tz === 'number' ? tz : zoneOffsetMinutes(utcMs, tz)) * 60000);
    return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()];
  }

  /* The whole birth chart. input: {y,m,d,hh,mi, lat, lon, tz (IANA name) or offsetMinutes} */
  function chart(input) {
    var zone = input.offsetMinutes != null ? input.offsetMinutes : input.tz;
    var utcMs = localToUtc(input.y, input.m, input.d, input.hh, input.mi, zone);
    var time = A.MakeTime(new Date(utcMs));
    var sp = siderealPositions(time), P = sp.lon;
    var tNext = A.MakeTime(new Date(utcMs + DAY)), Pn = siderealPositions(tNext).lon;
    var asc = ascendant(time, input.lat, input.lon), lagna = Math.floor(asc / 30);
    var planets = GRAHAS.map(function (g) {
      var lon = P[g], s = Math.floor(lon / 30);
      var speed = mod(Pn[g] - lon + 180, 360) - 180;          // degrees per day
      var retro = g === 'Rahu' || g === 'Ketu' ? true : speed < 0;
      var combust = false;
      if (COMBUST[g]) { var dist = Math.abs(mod(lon - P.Sun + 180, 360) - 180); combust = dist <= COMBUST[g][retro ? 1 : 0]; }
      return { name: g, lon: lon, sign: s, signName: SIGNS[s], deg: lon % 30, house: mod(s - lagna, 12) + 1,
        nakshatra: nakshatraOf(lon), speed: speed, retrograde: retro && g !== 'Sun' && g !== 'Moon', combust: combust,
        dignity: dignity(g, lon), signLord: SIGN_LORD[s] };
    });
    return {
      utcMs: utcMs, offsetMinutes: input.offsetMinutes != null ? input.offsetMinutes : zoneOffsetMinutes(utcMs, input.tz),
      ayanamsa: sp.ayanamsa, ascendant: { lon: asc, sign: lagna, signName: SIGNS[lagna], deg: asc % 30, nakshatra: nakshatraOf(asc), lord: SIGN_LORD[lagna] },
      planets: planets, dasha: vimshottari(utcMs, P.Moon, 120, input.dashaMethod),
      panchanga: panchanga(utcMs, input.lat, input.lon, zone)
    };
  }

  function currentPeriod(dasha, ms) {
    for (var i = 0; i < dasha.periods.length; i++) {
      var p = dasha.periods[i];
      if (ms >= p.start && ms < p.end) for (var k = 0; k < p.antar.length; k++) if (ms >= p.antar[k].start && ms < p.antar[k].end) return { maha: p, antar: p.antar[k] };
    }
    return null;
  }

  return { SIGNS: SIGNS, SIGN_LORD: SIGN_LORD, GRAHAS: GRAHAS, NAKS: NAKS, DASHA_ORDER: DASHA_ORDER, DASHA_YEARS: DASHA_YEARS,
    lahiri: lahiri, siderealPositions: siderealPositions, ascendant: ascendant, localToUtc: localToUtc, zoneOffsetMinutes: zoneOffsetMinutes,
    nakshatraOf: nakshatraOf, dignity: dignity, EXALT: EXALT, MOOLA: MOOLA, OWN: OWN, FRIENDS: FRIENDS, ENEMIES: ENEMIES, NODE_DIGNITY: NODE_DIGNITY, vimshottari: vimshottari, panchanga: panchanga, chart: chart, currentPeriod: currentPeriod };
});
