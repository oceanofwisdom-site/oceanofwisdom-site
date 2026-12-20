/* oceanofwisdom.site · "Aryabhata 2026": the classical Indian way of computing the sky, recalibrated to today.
   Shared by the fitting script (scripts/aryabhata2026_fit.js) and the browser (calendar and Astrology Engine).

   Structure, as in Aryabhata and the Surya Siddhanta:
     1. mean motion: each graha moves uniformly from an epoch (madhyama);
     2. manda correction: the graha's own unevenness (its "epicycle"), here computed exactly from the orbit's
        eccentricity instead of by the text's sine rule;
     3. shighra correction: for the five star-planets, the step from the Sun-centred to the Earth-centred view,
        here using the true distances (manda karna) of both the planet and the Earth;
   plus "bija" corrections, the small terms Indian astronomers themselves added when a text drifted from the sky:
     - for the Moon, Manjula's correction (932 CE; the evection of Western astronomy) and the further terms of
       modern lunar theory;
     - for Jupiter and Saturn, their long mutual "great inequality";
     - the reduction to the ecliptic for the planets' tilted orbits, light-time and aberration.
   Every number in PARAMS (in the browser file) was fitted by least squares to the modern sky (the engine's own
   Lahiri positions, 1600-3026 CE); the fit and its error report are produced by scripts/aryabhata2026_fit.js.
   Frame: sidereal, Lahiri (Chitra-paksha), so results compare directly with the engine. Time t: days from J2000.0. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Aryabhata2026 = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var D2R = Math.PI / 180, R2D = 180 / Math.PI;
  function n360(x) { return ((x % 360) + 360) % 360; }

  // The Moon's periodic terms: [D, M(sun), M'(moon), F] multipliers. Fitted amplitudes live in params.moon.amp.
  var MOON_TERMS = [[0,0,1,0],[2,0,-1,0],[2,0,0,0],[0,0,2,0],[0,1,0,0],[0,0,0,2],[2,0,-2,0],[2,-1,-1,0],[2,0,1,0],[2,-1,0,0],
    [0,1,-1,0],[1,0,0,0],[0,1,1,0],[2,0,0,-2],[0,0,1,2],[0,0,1,-2],[4,0,-1,0],[0,0,3,0],[4,0,-2,0],[2,1,-1,0],[2,1,0,0],
    [1,0,-1,0],[1,1,0,0],[2,-1,1,0],[2,0,2,0],[4,0,0,0],[2,0,-3,0],[0,1,-2,0],[2,0,-1,2],[2,-1,-2,0],[1,0,1,0],[2,-2,0,0],
    [0,1,2,0],[0,2,0,0],[2,-2,-1,0],[2,0,1,-2],[2,0,0,2],[4,-1,-1,0],[0,0,2,2],[3,0,-1,0]];

  function kepler(M, e) { var E = M; for (var i = 0; i < 12; i++) E = E - (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); return E; }

  function sun(t, P) {
    var s = P.sun, M = (s.M0 + s.nM * t) * D2R, e = s.e0 + s.e1 * t / 36525;
    var E = kepler(M, e), nu = 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(E / 2), Math.sqrt(1 - e) * Math.cos(E / 2));
    var mean = s.L0 + s.n * t + s.q * t * t / 1e8;
    return { lon: n360(mean + (nu - M) * R2D), r: s.a * (1 - e * Math.cos(E)), mean: n360(mean), M: M };
  }

  // A planet's Sun-centred position: mean longitude, manda (Kepler) correction, then its tilted orbit.
  function helio(t, p, extra) {
    var mean = p.L0 + p.n * t + (p.q || 0) * t * t / 1e8 + (extra || 0), peri = p.w0 + p.w1 * t / 36525, M = (mean - peri) * D2R, e = p.e + (p.e1 || 0) * t / 36525;
    var E = kepler(M, e), nu = 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(E / 2), Math.sqrt(1 - e) * Math.cos(E / 2));
    var nd = p.node + (p.node1 || 0) * t / 36525, r = p.a * (1 - e * Math.cos(E)), u = (peri + nu * R2D - nd) * D2R, i = p.i * D2R, O = nd * D2R;
    return { x: r * (Math.cos(u) * Math.cos(O) - Math.sin(u) * Math.cos(i) * Math.sin(O)),
             y: r * (Math.cos(u) * Math.sin(O) + Math.sin(u) * Math.cos(i) * Math.cos(O)),
             z: r * Math.sin(u) * Math.sin(i), mean: n360(mean) };
  }

  function greatInequality(t, P) {   // Jupiter and Saturn pull on each other with a period of about 900 years
    var g = P.gi; if (!g) return { J: 0, S: 0 };
    var lj = P.Jupiter.L0 + P.Jupiter.n * t, ls = P.Saturn.L0 + P.Saturn.n * t, a = (2 * lj - 5 * ls) * D2R, b = (lj - 2 * ls) * D2R;
    return { J: g.ja * Math.sin(a) + g.jb * Math.cos(a) + g.jc * Math.sin(b) + g.jd * Math.cos(b),
             S: g.sa * Math.sin(a) + g.sb * Math.cos(a) + g.sc * Math.sin(b) + g.sd * Math.cos(b) };
  }

  // Further terms of the same kind as the great inequality: periodic pulls between the planets, each a whole-number mix
  // of mean longitudes with fitted sine and cosine amplitudes, held in P.pert[name] = [[kJ, kS, s, c, kU, kE, kMa, kV], ...]
  // (J Jupiter, S Saturn, U Uranus, E the Earth, Ma Mars, V Venus; numbers left out count as zero).
  // Uranus was unknown to Aryabhata; its mean longitude (sidereal, fixed J2000 elements, not fitted) enters only because
  // Saturn and Uranus are close to a 1:3 ratio of periods, which leaves a slow swing of a few arc-minutes over some 560 years.
  function mutual(name, t, P) {
    var list = P.pert && P.pert[name]; if (!list) return 0;
    var L = [P.Jupiter.L0 + P.Jupiter.n * t, P.Saturn.L0 + P.Saturn.n * t, 0, 0, 289.381013 + 0.01169295 * t,
             P.sun.L0 + 180 + P.sun.n * t, P.Mars.L0 + P.Mars.n * t, P.Venus.L0 + P.Venus.n * t], sum = 0;
    for (var k = 0; k < list.length; k++) {
      var q = list[k], a = q[0] * L[0] + q[1] * L[1];
      for (var j = 4; j < q.length; j++) a += (q[j] || 0) * L[j];
      a *= D2R; sum += q[2] * Math.sin(a) + q[3] * Math.cos(a);
    }
    return sum;
  }

  function planet(name, t, P, S) {
    S = S || sun(t, P);
    var gi = greatInequality(t, P), extra = (name === 'Jupiter' ? gi.J : name === 'Saturn' ? gi.S : 0) + mutual(name, t, P);
    var ex = -S.r * Math.cos(S.lon * D2R), ey = -S.r * Math.sin(S.lon * D2R);   // the Earth, seen from the Sun
    var h = helio(t, P[name], extra), dx = h.x - ex, dy = h.y - ey, dz = h.z, dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
    h = helio(t - dist * 0.0057755, P[name], extra);                         // light-time: where it was when the light left
    dx = h.x - ex; dy = h.y - ey;
    var lon = Math.atan2(dy, dx) * R2D;
    lon += -0.005693 * Math.cos((S.lon - lon) * D2R);                        // aberration
    return { lon: n360(lon), mean: h.mean, helio: n360(Math.atan2(h.y, h.x) * R2D) };
  }

  function moon(t, P, S) {
    var m = P.moon; S = S || sun(t, P);
    var Lm = m.L0 + m.n * t + m.q * t * t / 1e8, D = (m.D0 + m.nD * t) * D2R, Ms = S.M, Mm = (m.Mm0 + m.nMm * t) * D2R, F = (m.F0 + m.nF * t) * D2R;
    var lon = Lm;
    for (var k = 0; k < MOON_TERMS.length; k++) { var c = MOON_TERMS[k]; lon += m.amp[k] * Math.sin(c[0] * D + c[1] * Ms + c[2] * Mm + c[3] * F); }
    return { lon: n360(lon), mean: n360(Lm) };
  }

  function node(t, P) { var r = P.node; return n360(r.L0 + r.n * t + r.q * t * t / 1e8); }

  function positions(jd, P) {
    var t = jd - 2451545.0, S = sun(t, P), out = { Sun: S.lon, Moon: moon(t, P, S).lon };
    ['Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'].forEach(function (g) { out[g] = planet(g, t, P, S).lon; });
    out.Rahu = node(t, P); out.Ketu = n360(out.Rahu + 180);
    return out;
  }

  return { MOON_TERMS: MOON_TERMS, sun: sun, moon: moon, planet: planet, node: node, positions: positions, n360: n360 };
});
