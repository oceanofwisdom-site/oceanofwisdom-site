/* oceanofwisdom.site · Surya Siddhanta calculator.
   Computes the sky by the Surya Siddhanta's own rules, as translated by Ebenezer Burgess (1860), with no modern ephemeris:
   the ahargana (days since the start of the Kali Yuga), the text's revolutions of each graha in a mahayuga (1.29-34),
   the revolutions of the apsides and the Moon's node in a kalpa (1.41-44), and the manda and shighra corrections of
   chapter 2 with the text's own epicycles (2.34-38), applied in the text's four steps for the five star-planets (2.43-45).
   Simplified, and said so on the page: exact sines instead of the 24-step sine table of radius 3438, and no bija corrections.
   Works offline; written for this site. */
(function (root) {
  'use strict';
  var D = 1577917828;                       // civil (savana) days in a mahayuga (SS 1.37)
  var Y = 4320000;                          // solar years in a mahayuga (SS 1.15-17)
  var UJJAIN = 75.7683;                     // the text's prime meridian, through Lanka and Ujjain (SS 1.62)
  var KALI_JD = 588465.5 - UJJAIN / 360;    // midnight at Ujjain beginning 18 February 3102 BCE (Julian), start of the Kali Yuga
  var KALPA_AT_KALI = 0.45275;              // 1,955,880,000 of the kalpa's 4,320,000,000 years had passed when the Kali Yuga began (SS 1.21-24, 1.47)
  // Revolutions in a mahayuga (SS 1.29-34). Mercury and Venus: these are the revolutions of their shighra (conjunction);
  // their mean place is the mean Sun's. Rahu (the Moon's ascending node) moves backwards.
  var REV = { Sun: 4320000, Moon: 57753336, Mars: 2296832, Mercury: 17937060, Jupiter: 364220, Venus: 7022376, Saturn: 146568,
              MoonApsis: 488203, Rahu: 232238 };
  // Revolutions of the apsides in a kalpa (SS 1.41-44)
  var APSIS_KALPA = { Sun: 387, Mars: 204, Mercury: 368, Jupiter: 900, Venus: 535, Saturn: 39 };
  // Epicycles in degrees at the end of the even and the odd quadrants (SS 2.34-38): manda, and shighra for the star-planets
  var MANDA = { Sun: [14, 13 + 40 / 60], Moon: [32, 31 + 40 / 60], Mars: [75, 72], Mercury: [30, 28], Jupiter: [33, 32], Venus: [12, 11], Saturn: [49, 48] };
  var SHIGHRA = { Mars: [235, 232], Mercury: [133, 132], Jupiter: [70, 72], Venus: [262, 260], Saturn: [39, 40] };
  var R2D = 180 / Math.PI, D2R = Math.PI / 180;

  function n360(x) { return ((x % 360) + 360) % 360; }
  function frac(x) { return x - Math.floor(x); }
  function epicycle(pair, anomaly) { return pair[0] - (pair[0] - pair[1]) * Math.abs(Math.sin(anomaly * D2R)); }

  // The manda equation (SS 2.39): the arc whose sine is (epicycle / 360) x sine of the manda anomaly; subtracted when the
  // anomaly (planet minus apsis) is in the first half of the circle, added in the second.
  function mandaEq(lon, apsis, pair) {
    var k = n360(lon - apsis), p = epicycle(pair, k);
    return -Math.asin(p / 360 * Math.sin(k * D2R)) * R2D;
  }
  // The shighra equation (SS 2.40-42): with K the shighra anomaly (conjunction minus planet), the hypotenuse (karna) is
  // found from the epicycle, and the equation is the arc whose sine is (epicycle/360) x sin K, divided by the karna.
  function shighraEq(lon, conj, pair) {
    var k = n360(conj - lon), p = epicycle(pair, k) / 360, s = p * Math.sin(k * D2R), c = 1 + p * Math.cos(k * D2R);
    return Math.atan2(s, c) * R2D;
  }

  function means(jd) {
    var A = jd - KALI_JD, m = {};
    m.A = A;
    ['Sun', 'Moon', 'Mars', 'Jupiter', 'Saturn'].forEach(function (g) { m[g] = n360(REV[g] * A / D * 360); });
    m.MercuryConj = n360(REV.Mercury * A / D * 360);
    m.VenusConj = n360(REV.Venus * A / D * 360);
    m.Mercury = m.Sun; m.Venus = m.Sun;                 // their mean place is the mean Sun (SS 1.29-30)
    m.MoonApsis = n360((0.25 + REV.MoonApsis * A / D) * 360);    // 90 degrees when the Kali Yuga began
    m.Rahu = n360(-(0.5 + REV.Rahu * A / D) * 360);               // 180 degrees then, moving backwards
    m.apsis = {};
    for (var g in APSIS_KALPA) m.apsis[g] = n360((frac(APSIS_KALPA[g] * KALPA_AT_KALI) + APSIS_KALPA[g] * A / (D * 1000)) * 360);
    m.apsis.Moon = m.MoonApsis;
    return m;
  }

  // The four steps for a star-planet (SS 2.43-45): half the shighra equation on the mean planet; half the manda equation
  // (found from that) on the mean planet; the whole manda equation (found from that) on the original mean planet; then the
  // whole shighra equation (found from that result) gives the true planet.
  function starPlanet(g, m) {
    var mean = m[g], conj = g === 'Mercury' ? m.MercuryConj : g === 'Venus' ? m.VenusConj : m.Sun, ap = m.apsis[g];
    var s1 = n360(mean + shighraEq(mean, conj, SHIGHRA[g]) / 2);
    var s2 = n360(mean + mandaEq(s1, ap, MANDA[g]) / 2);
    var manda = n360(mean + mandaEq(s2, ap, MANDA[g]));
    var truth = n360(manda + shighraEq(manda, conj, SHIGHRA[g]));
    return { mean: mean, manda: manda, true: truth, apsis: ap, conj: conj };
  }

  function positions(jd) {
    var m = means(jd), out = { ahargana: m.A, grahas: {} };
    var sun = n360(m.Sun + mandaEq(m.Sun, m.apsis.Sun, MANDA.Sun));
    var moon = n360(m.Moon + mandaEq(m.Moon, m.MoonApsis, MANDA.Moon));
    out.grahas.Sun = { mean: m.Sun, manda: sun, true: sun, apsis: m.apsis.Sun };
    out.grahas.Moon = { mean: m.Moon, manda: moon, true: moon, apsis: m.MoonApsis };
    ['Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'].forEach(function (g) { out.grahas[g] = starPlanet(g, m); });
    out.grahas.Rahu = { mean: m.Rahu, true: m.Rahu };
    out.grahas.Ketu = { mean: n360(m.Rahu + 180), true: n360(m.Rahu + 180) };
    return out;
  }

  // Daily motion and retrograde motion, by the text's own positions a day apart
  function withMotion(jd) {
    var a = positions(jd - 0.5), b = positions(jd + 0.5), p = positions(jd);
    for (var g in p.grahas) {
      var d = ((b.grahas[g].true - a.grahas[g].true + 540) % 360) - 180;
      p.grahas[g].speed = d;
      p.grahas[g].retro = g === 'Rahu' || g === 'Ketu' ? true : d < 0;
    }
    return p;
  }

  // When the Moon-Sun distance, the Moon or the Sun+Moon sum reaches its next boundary, by the text's own motions
  function nextBoundary(jd, fn, step) {
    var v0 = fn(jd), target = (Math.floor(v0 / step) + 1) * step, lo = jd, hi = jd;
    for (var i = 0; i < 160; i++) { hi += 0.25; if (((fn(hi) - v0 + 360) % 360) >= target - v0) break; }
    for (var k = 0; k < 40; k++) { var mid = (lo + hi) / 2; if (((fn(mid) - v0 + 360) % 360) >= target - v0) hi = mid; else lo = mid; }
    return hi;
  }
  function elong(jd) { var p = positions(jd).grahas; return n360(p.Moon.true - p.Sun.true); }
  function moonLon(jd) { return positions(jd).grahas.Moon.true; }
  function yogaSum(jd) { var p = positions(jd).grahas; return n360(p.Sun.true + p.Moon.true); }
  function sunLon(jd) { return positions(jd).grahas.Sun.true; }

  function panchang(jd) {
    var p = positions(jd).grahas, e = n360(p.Moon.true - p.Sun.true);
    return {
      tithi: Math.floor(e / 12), tithiEnds: nextBoundary(jd, elong, 12),
      karana: Math.floor(e / 6), karanaEnds: nextBoundary(jd, elong, 6),
      nakshatra: Math.floor(p.Moon.true / (360 / 27)), nakshatraEnds: nextBoundary(jd, moonLon, 360 / 27),
      yoga: Math.floor(n360(p.Sun.true + p.Moon.true) / (360 / 27)), yogaEnds: nextBoundary(jd, yogaSum, 360 / 27),
      solarMonth: Math.floor(p.Sun.true / 30), sankranti: nextBoundary(jd, sunLon, 30)
    };
  }

  function eras(jd) {
    var A = jd - KALI_JD, yearLen = D / Y;            // the text's sidereal year: 365.258756 days
    var kaliYears = A / yearLen;
    return {
      ahargana: Math.floor(A), yearLength: yearLen, kaliYearsElapsed: kaliYears,
      kalpaYearsElapsed: KALPA_AT_KALI * 4320000000 + kaliYears,
      weekday: ((Math.floor(A) + 5) % 7 + 7) % 7      // the Kali Yuga began on a Friday (index 5, Sunday = 0)
    };
  }

  var api = { positions: positions, withMotion: withMotion, panchang: panchang, eras: eras, KALI_JD: KALI_JD, n360: n360 };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.SuryaSiddhanta = api;
})(typeof self !== 'undefined' ? self : this);
