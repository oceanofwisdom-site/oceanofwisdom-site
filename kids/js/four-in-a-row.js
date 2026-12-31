/* Four in a row: drop discs into the columns; four of yours in a line (across, up or slanting) wins. */
(function () {
  var K = Kids, svg = K.$("fr-board"), R = 6, C = 7, g, over, busy;
  function drop(s, c, p) { for (var r = R - 1; r >= 0; r--) if (!s[r][c]) { s[r][c] = p; return r; } return -1; }
  function wins(s, p) { var d = [[0, 1], [1, 0], [1, 1], [1, -1]]; for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) for (var k = 0; k < 4; k++) { var ok = true; for (var n = 0; n < 4; n++) { var rr = r + d[k][0] * n, cc = c + d[k][1] * n; if (rr < 0 || rr >= R || cc < 0 || cc >= C || s[rr][cc] !== p) { ok = false; break; } } if (ok) return true; } return false; }
  function full(s) { return s[0].every(function (v) { return v; }); }
  function draw() { svg.innerHTML = ""; K.svg("rect", { x: 0, y: 0, width: 700, height: 620, rx: 26, fill: "#2a6fb0" }, svg);
    for (var c = 0; c < C; c++) { var col = K.svg("g", { role: "button", tabindex: 0, "aria-label": "Column " + (c + 1), "data-c": c }, svg); K.svg("rect", { x: c * 100, y: 0, width: 100, height: 620, fill: "rgba(0,0,0,0)" }, col);
      for (var r = 0; r < R; r++) K.svg("circle", { cx: c * 100 + 50, cy: r * 100 + 60, r: 40, fill: g[r][c] === 1 ? "#e0443a" : g[r][c] === 2 ? "#f2c230" : "#fff8e6" }, col);
      col.style.cursor = "pointer"; col.addEventListener("click", function () { you(+this.getAttribute("data-c")); }); col.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); you(+this.getAttribute("data-c")); } }); } }
  function score(s) { var best = -1, bv = -1e9; for (var c = 0; c < C; c++) { if (s[0][c]) continue; var t = s.map(function (r) { return r.slice(); }); drop(t, c, 2); var v = Math.random() + (3 - Math.abs(3 - c));
      if (wins(t, 2)) v += 1000; var t2 = s.map(function (r) { return r.slice(); }); drop(t2, c, 1); if (wins(t2, 1)) v += 500;
      for (var c2 = 0; c2 < C; c2++) { if (t[0][c2]) continue; var t3 = t.map(function (r) { return r.slice(); }); drop(t3, c2, 1); if (wins(t3, 1)) v -= 300; }
      if (v > bv) { bv = v; best = c; } } return best; }
  function you(c) { if (over || busy || g[0][c]) return; drop(g, c, 1); K.click(); draw(); if (wins(g, 1)) { over = true; K.msg("Four in a row! You win!"); K.cheer(); K.stars(3); return; } if (full(g)) { over = true; K.msg("The board is full. A draw!"); return; }
    busy = true; K.msg("The computer is thinking…"); setTimeout(function () { drop(g, score(g), 2); busy = false; draw(); if (wins(g, 2)) { over = true; K.msg("The computer made four in a row. Try again!"); K.stars(0); return; } if (full(g)) { over = true; K.msg("A draw!"); return; } K.msg("Your turn: tap a column."); }, 500); }
  function start() { g = []; for (var r = 0; r < R; r++) g.push(new Array(C).fill(0)); over = false; busy = false; K.stars(0); draw(); K.msg("You are red. Tap a column to drop your disc."); }
  K.$("fr-new").addEventListener("click", start); K.muteButton(K.$("fr-tools")); start();
})();
