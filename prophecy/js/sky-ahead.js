/* oceanofwisdom.site · the sky ahead.
 * The slow sky changes that Jyotish watches most closely, computed in the visitor's browser (and in Node for tests):
 * Jupiter, Saturn and Rahu–Ketu changing sidereal (Lahiri) sign, and the coming eclipses with whether they can be
 * seen from India. Uses the Astrology Engine's own calculation core (calc.js), so the dates agree with the engine.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    var A; try { A = require('astronomy-engine'); } catch (e) { A = require('../../assets/sky/astronomy.browser.min.js'); }
    module.exports = factory(A, require('./calc.js'));
  } else root.OOWSkyAhead = factory(root.Astronomy, root.OOWCalc);
})(typeof self !== 'undefined' ? self : this, function (A, C) {
  'use strict';
  var DAY = 86400000;
  // Ujjain, the classical prime meridian of Indian astronomy, stands in for "from India".
  var INDIA = new A.Observer(23.18, 75.77, 490);

  function lonOf(body, ms) { return C.siderealPositions(A.MakeTime(new Date(ms))).lon[body]; }
  function signOf(body, ms) { return Math.floor(lonOf(body, ms) / 30); }

  // Every sign change of one body between two dates, refined to the minute. Retrograde re-entries are kept and marked.
  function ingresses(body, fromMs, toMs) {
    var out = [], step = body === 'Rahu' ? 4 * DAY : DAY;
    var t = fromMs, s = signOf(body, t);
    while (t < toMs) {
      var t2 = Math.min(t + step, toMs), s2 = signOf(body, t2);
      if (s2 !== s) {
        var lo = t, hi = t2;
        while (hi - lo > 60000) { var mid = (lo + hi) / 2; if (signOf(body, mid) === s) lo = mid; else hi = mid; }
        var backward = ((s2 - s + 12) % 12) === 11;
        out.push({ body: body, at: hi, from: s, to: s2, fromName: C.SIGNS[s], toName: C.SIGNS[s2],
          backward: body !== 'Rahu' && backward });
        s = s2;
      }
      t = t2;
    }
    return out;
  }

  function moonAltitude(ms) {
    var t = A.MakeTime(new Date(ms));
    var eq = A.Equator('Moon', t, INDIA, true, true);
    return A.Horizon(t, INDIA, eq.ra, eq.dec, 'normal').altitude;
  }

  function eclipses(fromMs, toMs) {
    var out = [], e;
    e = A.SearchLunarEclipse(new Date(fromMs));
    while (e && e.peak.date.getTime() < toMs) {
      var pk = e.peak.date.getTime(), half = (e.sd_partial || e.sd_penum || 0) * 60000;
      var seen = [pk - half, pk, pk + half].some(function (x) { return moonAltitude(x) > 0; });
      out.push({ kind: 'lunar', type: e.kind, at: pk, india: seen });
      e = A.NextLunarEclipse(e.peak);
    }
    e = A.SearchGlobalSolarEclipse(new Date(fromMs));
    while (e && e.peak.date.getTime() < toMs) {
      var p = e.peak.date.getTime(), local = A.SearchLocalSolarEclipse(new Date(p - 2 * DAY), INDIA);
      var india = !!local && Math.abs(local.peak.time.date.getTime() - p) < DAY &&
        [local.partial_begin, local.peak, local.partial_end].some(function (x) { return x && x.altitude > 0; });
      out.push({ kind: 'solar', type: e.kind, at: p, india: india, indiaType: india ? local.kind : null });
      e = A.NextGlobalSolarEclipse(e.peak);
    }
    return out.sort(function (a, b) { return a.at - b.at; });
  }

  // Everything in one list, in date order. Ketu always moves with Rahu, six signs apart.
  function ahead(fromMs, months) {
    var toMs = fromMs + months * 30.44 * DAY;
    var list = [];
    ['Jupiter', 'Saturn', 'Rahu'].forEach(function (b) {
      ingresses(b, fromMs, toMs).forEach(function (x) {
        if (b === 'Rahu') { x.ketuTo = (x.to + 6) % 12; x.ketuToName = C.SIGNS[x.ketuTo]; }
        x.kind = 'ingress'; list.push(x);
      });
    });
    return list.concat(eclipses(fromMs, toMs)).sort(function (a, b) { return a.at - b.at; });
  }

  return { ahead: ahead, ingresses: ingresses, eclipses: eclipses, signOf: signOf };
});
