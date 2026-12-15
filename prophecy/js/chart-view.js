/* oceanofwisdom.site · Astrology Engine · birth chart drawing in three styles (South, North and East Indian).
   Geometry is laid out on a 480-unit square and placed in percentages, so the chart scales to any width.
   Planet bodies and their gentle orbits come from /assets/sky/planets.css. */
(function (root) {
  'use strict';
  var N = root.OOWNames;
  var SOUTH = [[1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [3, 3], [2, 3], [1, 3], [0, 3], [0, 2], [0, 1], [0, 0]]; // [col,row] per sign
  var NORTH_H = [[240, 120], [120, 40], [40, 120], [120, 240], [40, 360], [120, 440], [240, 360], [360, 440], [440, 360], [360, 240], [440, 120], [360, 40]];
  var NORTH_N = [[240, 206], [120, 98], [98, 120], [206, 240], [98, 360], [120, 382], [240, 274], [360, 382], [382, 360], [274, 240], [382, 120], [360, 98]];
  var NORTH_POLY = ['120,120 240,0 360,120 240,240', '0,0 240,0 120,120', '0,0 120,120 0,240', '0,240 120,120 240,240 120,360', '0,240 120,360 0,480',
    '0,480 120,360 240,480', '120,360 240,240 360,360 240,480', '240,480 360,360 480,480', '480,480 360,360 480,240', '240,240 360,120 480,240 360,360',
    '480,240 360,120 480,0', '480,0 360,120 240,0'];
  var EAST = [[240, 80], [107, 53], [53, 107], [80, 240], [53, 373], [107, 427], [240, 400], [373, 427], [427, 373], [400, 240], [427, 107], [373, 53]];
  var EAST_POLY = ['160,0 320,0 320,160 160,160', '0,0 160,0 160,160', '0,0 160,160 0,160', '0,160 160,160 160,320 0,320', '0,320 160,320 0,480',
    '160,320 160,480 0,480', '160,320 320,320 320,480 160,480', '320,320 320,480 480,480', '320,320 480,320 480,480', '320,160 480,160 480,320 320,320',
    '480,0 480,160 320,160', '320,0 480,0 320,160'];
  var SIZE = { Sun: 34, Moon: 20, Mars: 23, Mercury: 21, Jupiter: 30, Venus: 26, Saturn: 20, Rahu: 32, Ketu: 32 }; // body sizes in planets.css

  function pct(v) { return (v / 480 * 100).toFixed(3) + '%'; }
  function el(tag, cls, css) { var e = document.createElement(tag); if (cls) e.className = cls; if (css) e.style.cssText = css; return e; }

  function frameSvg(style, lagnaSign) {
    var g = '<g stroke="#9a7a1c" stroke-width="1.6" fill="none">', lag = '';
    if (style === 'south') {
      var c = SOUTH[lagnaSign];
      lag = '<rect class="pe-lag" x="' + (c[0] * 120 + 2) + '" y="' + (c[1] * 120 + 2) + '" width="116" height="116"/>';
      g += '<rect x="1" y="1" width="478" height="478"/><path d="M120 0V480M360 0V480M0 120H480M0 360H480"/><rect x="120" y="120" width="240" height="240" fill="#fbf7ec"/></g>';
    } else if (style === 'north') {
      lag = '<polygon class="pe-lag" points="' + NORTH_POLY[0] + '"/>';
      g += '<rect x="1" y="1" width="478" height="478"/><path d="M0 0L480 480M480 0L0 480M240 0L480 240L240 480L0 240Z"/></g>';
    } else {
      lag = '<polygon class="pe-lag" points="' + EAST_POLY[lagnaSign] + '"/>';
      g += '<rect x="1" y="1" width="478" height="478"/><path d="M160 0V480M320 0V480M0 160H480M0 320H480M0 0L160 160M480 0L320 160M0 480L160 320M480 480L320 320"/><rect x="160" y="160" width="160" height="160" fill="#fbf7ec"/></g>';
    }
    return '<svg viewBox="0 0 480 480" aria-hidden="true" class="pe-chart-svg">' + lag + g + '</svg>';
  }

  function render(host, chart, style, L) {
    var lag = chart.ascendant.sign;
    var house = function (s) { return ((s - lag + 12) % 12) + 1; };
    host.innerHTML = '';
    // planet bodies keep their size in chart units, so the layout holds on a phone
    var scale = Math.max(0.58, Math.min(1.1, (host.clientWidth || 500) / 500));
    var box = el('div', 'pe-chart-box');
    box.setAttribute('role', 'img');
    box.setAttribute('aria-label', describe(chart, L));
    box.innerHTML = frameSvg(style, lag);
    // centre caption
    if (style !== 'north') {
      var cap = el('div', 'pe-chart-cap', 'left:50%;top:50%');
      cap.innerHTML = '<b>' + ({ south: 'Rasi', east: 'Rasi' }[style]) + '</b><span>' + ({ south: 'South Indian', east: 'East Indian' }[style]) + '</span>';
      box.appendChild(cap);
    }
    // signs, house numbers and the Lagna label
    for (var s = 0; s < 12; s++) {
      var h = house(s);
      if (style === 'south') {
        var c = SOUTH[s];
        box.appendChild(mark('pe-sign', N.signs[s][L], c[0] * 120 + 8, c[1] * 120 + 6, false));
        box.appendChild(mark('pe-badge', String(h), c[0] * 120 + 104, c[1] * 120 + 16, true));
      } else if (style === 'north') {
        var q = NORTH_N[h - 1];
        box.appendChild(mark('pe-badge pe-badge-sign', String(s + 1), q[0], q[1], true));
      } else {
        var e = EAST[s], mid = s % 3 === 0;
        box.appendChild(mark('pe-badge', String(h), e[0], e[1] - (mid ? 60 : 32), true));
        if (mid) box.appendChild(mark('pe-sign pe-center-x', N.signs[s][L], e[0], e[1] + 52, false));
      }
    }
    var lp = style === 'south' ? [SOUTH[lag][0] * 120 + 60, SOUTH[lag][1] * 120 + 98] : style === 'north' ? [240, 168] : [EAST[lag][0], EAST[lag][1] + (lag % 3 === 0 ? -22 : 22)];
    box.appendChild(mark('pe-lagna-label', N.lagna[L], lp[0], lp[1], true));
    // planets, grouped by sign, fitted inside their house shape and clear of the labels
    var groups = {};
    chart.planets.forEach(function (p) { (groups[p.sign] = groups[p.sign] || []).push(p); });
    Object.keys(groups).forEach(function (sk) {
      var sgn = +sk, g = groups[sk], h = house(sgn), poly, obs = [];
      if (style === 'south') {
        var c = SOUTH[sgn], x = c[0] * 120, y = c[1] * 120;
        poly = [[x, y], [x + 120, y], [x + 120, y + 120], [x, y + 120]];
        obs.push([x + 22, y + 14, 14], [x + 48, y + 14, 14], [x + 104, y + 16, 16]);
        if (sgn === lag) obs.push([x + 42, y + 98, 14], [x + 78, y + 98, 14]);
      } else if (style === 'north') {
        poly = parsePoly(NORTH_POLY[h - 1]);
        var q = NORTH_N[h - 1]; obs.push([q[0], q[1], 16]);
        if (h === 1) obs.push([220, 168, 14], [260, 168, 14]);
      } else {
        var e = EAST[sgn], mid = sgn % 3 === 0;
        poly = parsePoly(EAST_POLY[sgn]);
        obs.push([e[0], e[1] - (mid ? 60 : 32), 16]);
        if (mid) obs.push([e[0] - 26, e[1] + 60, 10], [e[0], e[1] + 60, 10], [e[0] + 26, e[1] + 60, 10]);
        if (sgn === lag) { var ly = e[1] + (mid ? -22 : 22); obs.push([e[0] - 16, ly, 14], [e[0] + 16, ly, 14]); }
      }
      g.sort(function (a, b) { return (a.name === 'Saturn') - (b.name === 'Saturn'); });
      var spots = fit(poly, obs, g.length);
      g.forEach(function (p, i) { box.appendChild(planet(p, spots[i][0], spots[i][1], L, scale * spots[i][2], spots[i][2] < 0.8)); });
    });
    host.appendChild(box);
  }

  function parsePoly(str) { return str.split(' ').map(function (pt) { return pt.split(',').map(Number); }); }
  function inside(poly, x, y) {
    var c = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var a = poly[i], b = poly[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function edgeDist(poly, x, y) {
    var m = 1e9;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var a = poly[j], b = poly[i], dx = b[0] - a[0], dy = b[1] - a[1], t = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy);
      t = Math.max(0, Math.min(1, t));
      m = Math.min(m, Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy));
    }
    return m;
  }
  // A spot holds a planet body (radius about 14 units) with its short name below it.
  function spotOk(poly, obs, x, y, sc) {
    var br = 18 * sc, ly = y + 21 * sc + 4, lr = 9;
    if (!inside(poly, x, y) || edgeDist(poly, x, y) < br) return false;
    if (!inside(poly, x, ly) || edgeDist(poly, x, ly) < lr) return false;
    for (var k = 0; k < obs.length; k++) {
      var o = obs[k];
      if (Math.hypot(x - o[0], y - o[1]) < br + o[2] || Math.hypot(x - o[0], ly - o[1]) < lr + o[2]) return false;
    }
    return true;
  }
  function patterns(n, sc) {
    var dx = 41 * sc, dy = 30 * sc + 18, out = [];
    function grid(cols) {
      var pts = [], rows = Math.ceil(n / cols);
      for (var i = 0; i < n; i++) {
        var r = Math.floor(i / cols), inRow = Math.min(cols, n - r * cols), cI = i % cols;
        pts.push([(cI - (inRow - 1) / 2) * dx, (r - (rows - 1) / 2) * dy]);
      }
      return pts;
    }
    var seen = {};
    [n, Math.ceil(n / 2), Math.ceil(n / 3), 2, 1].forEach(function (c) { if (c >= 1 && c <= n && !seen[c]) { seen[c] = 1; out.push(grid(c)); } });
    return out;
  }
  function fit(poly, obs, n) {
    var cx = 0, cy = 0, minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
    poly.forEach(function (p) { cx += p[0]; cy += p[1]; minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); });
    cx /= poly.length; cy /= poly.length; cy -= 8;
    var scales = [1, 0.9, 0.8, 0.7, 0.62, 0.55, 0.48];
    for (var si = 0; si < scales.length; si++) {
      var pats = patterns(n, scales[si]);
      for (var pi = 0; pi < pats.length; pi++) {
        var best = null, bestD = 1e9, pat = pats[pi];
        for (var x = minX; x <= maxX; x += 3) {
          for (var y = minY; y <= maxY; y += 3) {
            var d = Math.hypot(x - cx, y - cy);
            if (d >= bestD) continue;
            var ok = true;
            for (var k = 0; k < pat.length && ok; k++) ok = spotOk(poly, obs, x + pat[k][0], y + pat[k][1], scales[si]);
            if (ok) { best = [x, y]; bestD = d; }
          }
        }
        if (best) return pat.map(function (o) { return [best[0] + o[0], best[1] + o[1], scales[si]]; });
      }
    }
    return patterns(n, 0.55)[0].map(function (o) { return [cx + o[0], cy + o[1], 0.55]; });
  }

  function mark(cls, text, x, y, centred) {
    var m = el('span', cls, 'left:' + pct(x) + ';top:' + pct(y) + (centred ? ';transform:translate(-50%,-50%)' : ''));
    m.textContent = text; return m;
  }

  function planet(p, x, y, L, scale, small) {
    var w = el('span', 'pe-planet', 'left:' + pct(x) + ';top:' + pct(y));
    var sz = el('span', 'pe-scale', 'transform:scale(' + scale.toFixed(3) + ')');
    var tip = N.planets[p.name][0] + ' · ' + N.signs[p.sign][0] + (p.deg == null ? '' : ' ' + dm(p.deg)) + (p.retrograde ? ' · retrograde' : '');
    w.title = tip;
    var orbit = el('span', 'pl-orbit' + (p.retrograde ? ' pl-retro' : '')); // clockwise when direct, anticlockwise when retrograde
    var counter = el('span', 'pl-counter');
    var body = el('span', 'pl pl-' + p.name.toLowerCase());
    body.setAttribute('aria-hidden', 'true');
    counter.appendChild(body); orbit.appendChild(counter); sz.appendChild(orbit); w.appendChild(sz);
    var lab = el('span', 'pe-planet-label' + (small ? ' sm' : '')); lab.textContent = N.abbr[p.name][L] + (p.retrograde && p.name !== 'Rahu' && p.name !== 'Ketu' ? 'ᴿ' : '');
    lab.style.top = (Math.max(SIZE[p.name], 18) * scale / 2 + 2) + 'px';
    w.appendChild(lab);
    return w;
  }

  function dm(deg) { var d = Math.floor(deg), m = Math.floor((deg - d) * 60); return d + '°' + (m < 10 ? '0' : '') + m + '′'; }

  function describe(chart, L) {
    return (chart.label ? 'Divisional chart ' + chart.label : 'Birth chart') + '. Lagna ' + N.signs[chart.ascendant.sign][0] + '. ' + chart.planets.map(function (p) {
      return N.planets[p.name][0] + ' in ' + N.signs[p.sign][0] + ', house ' + p.house;
    }).join('; ') + '.';
  }

  root.OOWChartView = { render: render, dm: dm };
})(typeof self !== 'undefined' ? self : this);
