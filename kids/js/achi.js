/* Achi: a three-in-a-row game from Ghana. Each player has four pieces: place them, then slide them along the lines. The first to make a row of three wins. */
(function () {
  var K = Kids, svg = K.$("ac-board"), P = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]], B, placed, turn, sel, over, busy;
  var ADJ = [[1, 3, 4], [0, 2, 4], [1, 5, 4], [0, 6, 4], [0, 1, 2, 3, 5, 6, 7, 8], [2, 8, 4], [3, 7, 4], [6, 8, 4], [5, 7, 4]];
  var LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  function start() { B = [0, 0, 0, 0, 0, 0, 0, 0, 0]; placed = [0, 0, 0]; turn = 1; sel = null; over = false; busy = false; K.stars(0); draw(); K.msg("You are gold. Place your four pieces, then slide them. Make a row of three!"); }
  function win(b, p) { return LINES.some(function (l) { return l.every(function (i) { return b[i] === p; }); }); }
  function moves(b, p, pl) { var out = []; if (pl[p] < 4) { b.forEach(function (v, i) { if (!v) out.push([-1, i]); }); return out; } b.forEach(function (v, i) { if (v === p) ADJ[i].forEach(function (j) { if (!b[j]) out.push([i, j]); }); }); return out; }
  function apply(b, m, p) { var n = b.slice(); if (m[0] >= 0) n[m[0]] = 0; n[m[1]] = p; return n; }
  function draw() { svg.innerHTML = ""; K.svg("rect", { x: 0, y: 0, width: 400, height: 400, rx: 18, fill: "#e8c27c" }, svg); var X = function (i) { return 60 + P[i][0] * 140; }, Y = function (i) { return 60 + P[i][1] * 140; };
    [[0, 2], [3, 5], [6, 8], [0, 6], [1, 7], [2, 8], [0, 8], [2, 6]].forEach(function (l) { K.svg("line", { x1: X(l[0]), y1: Y(l[0]), x2: X(l[1]), y2: Y(l[1]), stroke: "#6b3f16", "stroke-width": 6 }, svg); });
    var legal = moves(B, 1, placed).filter(function (m) { return placed[1] < 4 || (sel != null && m[0] === sel); });
    B.forEach(function (v, i) { var g = K.svg("g", { role: "button", tabindex: 0, "data-i": i, "aria-label": "Point " + (i + 1) + (v === 1 ? ", yours" : v === 2 ? ", computer's" : ", empty") }, svg);
      K.svg("circle", { cx: X(i), cy: Y(i), r: 34, fill: v === 1 ? "#f2c12e" : v === 2 ? "#2b1d14" : legal.some(function (m) { return m[1] === i; }) && turn === 1 ? "#cfe8a0" : "#f7e6c4", stroke: sel === i ? "#d0213a" : "#6b3f16", "stroke-width": sel === i ? 6 : 3 }, g);
      g.style.cursor = "pointer"; g.addEventListener("click", function () { tap(+this.dataset.i); }); g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(+this.dataset.i); } }); }); }
  function tap(i) { if (over || busy || turn !== 1) return; var ms = moves(B, 1, placed);
    if (placed[1] < 4) { if (B[i]) return; done([-1, i]); return; }
    if (B[i] === 1) { sel = i; draw(); K.msg("Now tap an empty point joined to it by a line."); return; }
    if (sel != null) { var m = ms.filter(function (x) { return x[0] === sel && x[1] === i; })[0]; if (m) { sel = null; done(m); } } }
  function done(m) { B = apply(B, m, 1); if (m[0] < 0) placed[1]++; K.click(); draw(); if (win(B, 1)) { over = true; K.msg("Three in a row! You win! 🏆"); K.stars(3); K.cheer(); return; }
    if (!moves(B, 2, placed).length) { over = true; K.msg("The computer cannot move. You win! 🏆"); K.stars(3); return; } busy = true; turn = 2; K.msg("The computer is thinking…"); setTimeout(cpu, 600); }
  function cpu() { var ms = moves(B, 2, placed), best = null;
    ms.forEach(function (m) { if (!best && win(apply(B, m, 2), 2)) best = m; });
    if (!best) ms.forEach(function (m) { if (best) return; var n = apply(B, m, 2), pl = placed.slice(); if (m[0] < 0) pl[2]++; if (!moves(n, 1, pl).some(function (x) { return win(apply(n, x, 1), 1); })) best = m; });
    if (!best) best = K.pick(ms, 1)[0]; B = apply(B, best, 2); if (best[0] < 0) placed[2]++; busy = false; turn = 1; draw();
    if (win(B, 2)) { over = true; K.msg("The computer made three in a row. Try again!"); return; } if (!moves(B, 1, placed).length) { over = true; K.msg("You cannot move, so the computer wins. Try again!"); return; }
    K.msg(placed[1] < 4 ? "Your turn: place a piece (" + (4 - placed[1]) + " left)." : "Your turn: tap one of your pieces, then where to slide it."); }
  K.$("ac-new").addEventListener("click", start); K.muteButton(K.$("ac-tools")); start();
})();
