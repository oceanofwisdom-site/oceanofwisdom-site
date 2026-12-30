/* Reversi: put a disc so that you trap a line of the computer's discs between yours; trapped discs turn over to your colour. */
(function () {
  var K = Kids, svg = K.$("rv-board"), N = 8, g, turn, over, busy, D = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
  function flips(s, r, c, p) { if (s[r][c]) return []; var all = [];
    D.forEach(function (d) { var rr = r + d[0], cc = c + d[1], line = []; while (rr >= 0 && rr < N && cc >= 0 && cc < N && s[rr][cc] === 3 - p) { line.push([rr, cc]); rr += d[0]; cc += d[1]; } if (line.length && rr >= 0 && rr < N && cc >= 0 && cc < N && s[rr][cc] === p) all = all.concat(line); }); return all; }
  function moves(s, p) { var m = []; for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) { var f = flips(s, r, c, p); if (f.length) m.push([r, c, f]); } return m; }
  function count(p) { var n = 0; g.forEach(function (row) { row.forEach(function (v) { if (v === p) n++; }); }); return n; }
  function draw() { svg.innerHTML = ""; K.svg("rect", { x: 0, y: 0, width: 640, height: 640, rx: 20, fill: "#2f7a3a" }, svg); var hint = turn === 1 ? moves(g, 1) : [];
    for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) { var cell = K.svg("g", { role: "button", tabindex: 0, "aria-label": "Row " + (r + 1) + " column " + (c + 1) + (g[r][c] === 1 ? ", yours" : g[r][c] === 2 ? ", computer's" : ""), "data-r": r, "data-c": c }, svg);
      K.svg("rect", { x: 20 + c * 75, y: 20 + r * 75, width: 75, height: 75, fill: "rgba(0,0,0,0)", stroke: "#1f5a28", "stroke-width": 2 }, cell);
      if (g[r][c]) K.svg("circle", { cx: 57 + c * 75, cy: 57 + r * 75, r: 30, fill: g[r][c] === 1 ? "#fff" : "#222" }, cell);
      else if (hint.some(function (m) { return m[0] === r && m[1] === c; })) K.svg("circle", { cx: 57 + c * 75, cy: 57 + r * 75, r: 8, fill: "rgba(255,255,255,.55)" }, cell);
      cell.style.cursor = "pointer"; cell.addEventListener("click", function () { you(+this.getAttribute("data-r"), +this.getAttribute("data-c")); }); }
    K.$("rv-info").textContent = "You (white): " + count(1) + " · Computer (black): " + count(2); }
  function finish() { over = true; var a = count(1), b = count(2); K.msg(a > b ? "You win, " + a + " to " + b + "!" : a < b ? "The computer wins, " + b + " to " + a + "." : "A draw!"); if (a > b) { K.cheer(); K.stars(3); } }
  function next() { if (!moves(g, 1).length && !moves(g, 2).length) return finish();
    if (turn === 1) { turn = 2; if (!moves(g, 2).length) { turn = 1; draw(); K.msg("The computer cannot move. Your turn again!"); return; } busy = true; draw(); K.msg("The computer is thinking…"); setTimeout(cpu, 600); }
    else { turn = 1; if (!moves(g, 1).length) { K.msg("You cannot move, so the computer goes again."); turn = 2; busy = true; setTimeout(cpu, 800); return; } draw(); K.msg("Your turn: the small dots show where you can go."); } }
  function cpu() { var ms = moves(g, 2), best = ms[0], bv = -1; ms.forEach(function (m) { var v = m[2].length + ((m[0] === 0 || m[0] === 7) && (m[1] === 0 || m[1] === 7) ? 10 : 0) + Math.random(); if (v > bv) { bv = v; best = m; } });
    g[best[0]][best[1]] = 2; best[2].forEach(function (f) { g[f[0]][f[1]] = 2; }); busy = false; next(); }
  function you(r, c) { if (over || busy || turn !== 1) return; var f = flips(g, r, c, 1); if (!f.length) { K.msg("You must trap at least one black disc. Try a square with a dot."); return; } g[r][c] = 1; f.forEach(function (x) { g[x[0]][x[1]] = 1; }); K.good(); next(); }
  function start() { g = []; for (var r = 0; r < N; r++) g.push(new Array(N).fill(0)); g[3][3] = g[4][4] = 1; g[3][4] = g[4][3] = 2; turn = 1; over = false; busy = false; K.stars(0); draw(); K.msg("You are white. The small dots show where you can go."); }
  K.$("rv-new").addEventListener("click", start); K.muteButton(K.$("rv-tools")); start();
})();
