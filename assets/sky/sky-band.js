/* oceanofwisdom.site: "The sky now" band, shared by the Astrology Engine and the home page.
   The nine grahas stand over the twelve sidereal signs, each painted body circling and turning
   (clockwise in direct motion, anticlockwise when retrograde; Rahu and Ketu always).
   Positions come from the engine's own calculation core (prophecy/js/calc.js, Lahiri ayanamsa). */
(function (root) {
  'use strict';
  var ORDER = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
  var SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function dm(x) { var d = Math.floor(x), m = Math.floor((x - d) * 60); return d + '°' + (m < 10 ? '0' : '') + m + '′'; }
  /* opts: lon {name: degrees}, retro {name: bool}, title, when,
     signs (12 labels, optional), planetName(name) and signName(i) for titles (optional) */
  function render(el, o) {
    var signs = o.signs || SIGNS, pn = o.planetName || function (n) { return n; }, sn = o.signName || function (i) { return SIGNS[i]; };
    var pts = ORDER.map(function (n) { return { n: n, x: o.lon[n] / 360 * 100 }; }).sort(function (a, b) { return a.x - b.x; });
    // Planets close together stack upwards in up to four lanes; a fifth or more steps a little to the side.
    var laneEnd = [-99, -99, -99, -99];
    pts.forEach(function (p) {
      var lane = 0; while (lane < 4 && p.x - laneEnd[lane] < 3.2) lane++;
      if (lane === 4) { p.x += 1.6; lane = 0; while (lane < 3 && p.x - laneEnd[lane] < 1.5) lane++; }
      laneEnd[lane] = p.x; p.lane = lane;
    });
    var html = '<p class="pe-sky-title"><b></b><span class="notranslate" translate="no"></span></p><div class="pe-sky-band notranslate" translate="no" role="img"><div class="pe-sky-lanes">';
    pts.forEach(function (p) {
      html += '<span class="pe-sky-pl lane' + p.lane + '" style="left:' + p.x.toFixed(2) + '%" title="' + esc(pn(p.n) + ' · ' + sn(Math.floor(o.lon[p.n] / 30)) + ' ' + dm(o.lon[p.n] % 30)) + '">' +
        '<span class="pl-orbit' + (o.retro[p.n] ? ' pl-retro' : '') + '"><span class="pl-counter"><span class="pl pl-' + p.n.toLowerCase() + '"></span></span></span></span>';
    });
    html += '</div><div class="pe-sky-signs">';
    for (var i = 0; i < 12; i++) html += '<span><b>' + esc(signs[i]) + '</b><i>' + esc(String(signs[i]).slice(0, 3)) + '</i></span>';
    html += '</div></div>';
    el.innerHTML = html;
    el.querySelector('.pe-sky-title b').textContent = o.title;
    el.querySelector('.pe-sky-title span').textContent = o.when;
    el.querySelector('.pe-sky-band').setAttribute('aria-label', o.title + ', ' + o.when + ': ' + ORDER.map(function (n) { return pn(n) + ' in ' + sn(Math.floor(o.lon[n] / 30)); }).join(', '));
  }
  /* Today's positions and motion, from the calculation core. Direction by a central difference of an hour
     each side (a one-day forward step misreads planets near a station). */
  function now(C, T) {
    var d = new Date(), lon = C.siderealPositions(T.MakeTime(d)).lon,
      prev = C.siderealPositions(T.MakeTime(new Date(d.getTime() - 36e5))).lon,
      next = C.siderealPositions(T.MakeTime(new Date(d.getTime() + 36e5))).lon, retro = {};
    ORDER.forEach(function (n) { retro[n] = n === 'Rahu' || n === 'Ketu' || (n !== 'Sun' && n !== 'Moon' && ((next[n] - prev[n] + 540) % 360 - 180) < 0); });
    return { date: d, lon: lon, retro: retro };
  }
  root.OOWSkyBand = { ORDER: ORDER, render: render, now: now };
})(typeof self !== 'undefined' ? self : globalThis);
