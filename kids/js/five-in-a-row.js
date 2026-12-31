/* Five in a row: take turns placing stones. The first to get five in a line, across, down or slanting, wins. */
(function () {
  var K = Kids, svg = K.$("fr-board"), N = 11, B, over, busy, mode = "cpu", turn;
  function start() { B = []; for (var i = 0; i < N * N; i++) B.push(0); over = false; busy = false; turn = 1; K.stars(0); draw(); K.msg(mode === "cpu" ? "You are the red stones. Tap a point to place one." : "Red goes first. Take turns placing stones."); }
  var D = [[0, 1], [1, 0], [1, 1], [1, -1]];
  function line(i, p) { var r = Math.floor(i / N), c = i % N; return D.some(function (d) { var n = 1; [1, -1].forEach(function (s) { for (var k = 1; k < 5; k++) { var rr = r + d[0] * k * s, cc = c + d[1] * k * s; if (rr < 0 || cc < 0 || rr >= N || cc >= N || B[rr * N + cc] !== p) break; n++; } }); return n >= 5; }); }
  function val(i, p) { var r = Math.floor(i / N), c = i % N, v = 0; D.forEach(function (d) { var n = 0, open = 0; [1, -1].forEach(function (s) { for (var k = 1; k < 5; k++) { var rr = r + d[0] * k * s, cc = c + d[1] * k * s; if (rr < 0 || cc < 0 || rr >= N || cc >= N) break; var q = B[rr * N + cc]; if (q === p) n++; else { if (!q) open++; break; } } }); v += [0, 4, 30, 200, 5000][Math.min(4, n)] * (open || 0.3); }); return v; }
  function cpu() { var best = -1, bv = -1; for (var i = 0; i < N * N; i++) { if (B[i]) continue; var v = val(i, 2) * 1.1 + val(i, 1) + Math.random(); if (v > bv) { bv = v; best = i; } } place(best); busy = false; }
  function place(i) { B[i] = turn; K.click(); if (line(i, turn)) { over = true; draw(); var red = turn === 1; K.msg(mode === "cpu" ? (red ? "Five in a row! You win! 🏆" : "The computer made five in a row. Try again!") : (red ? "Red" : "Blue") + " wins! 🏆"); if (red || mode !== "cpu") { K.stars(3); K.cheer(); } return; }
    if (B.indexOf(0) < 0) { over = true; K.msg("The board is full: it's a draw."); draw(); return; } turn = 3 - turn; draw();
    if (mode === "cpu" && turn === 2) { busy = true; K.msg("The computer is thinking…"); setTimeout(cpu, 400); } else K.msg(mode === "cpu" ? "Your turn." : (turn === 1 ? "Red" : "Blue") + "'s turn."); }
  function draw() { svg.innerHTML = ""; var S = 50, O = 25; K.svg("rect", { x: 0, y: 0, width: N * S, height: N * S, rx: 14, fill: "#e8c27c" }, svg);
    for (var k = 0; k < N; k++) { K.svg("line", { x1: O, y1: O + k * S, x2: O + (N - 1) * S, y2: O + k * S, stroke: "#8a5a1a", "stroke-width": 2 }, svg); K.svg("line", { x1: O + k * S, y1: O, x2: O + k * S, y2: O + (N - 1) * S, stroke: "#8a5a1a", "stroke-width": 2 }, svg); }
    B.forEach(function (v, i) { var x = O + (i % N) * S, y = O + Math.floor(i / N) * S, g = K.svg("g", { role: "button", tabindex: v ? -1 : 0, "aria-label": "Point " + (i + 1) + (v ? (v === 1 ? ", red" : ", blue") : ""), "data-i": i }, svg);
      K.svg("circle", { cx: x, cy: y, r: 22, fill: v ? (v === 1 ? "#d0213a" : "#1f5fd1") : "transparent", stroke: v ? "#2a1a08" : "none", "stroke-width": 2 }, g); g.style.cursor = v ? "default" : "pointer";
      g.addEventListener("click", function () { tap(+this.dataset.i); }); g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(+this.dataset.i); } }); }); }
  function tap(i) { if (over || busy || B[i] || (mode === "cpu" && turn !== 1)) return; place(i); }
  [].forEach.call(document.querySelectorAll("[data-mode]"), function (b) { b.addEventListener("click", function () { mode = b.dataset.mode; [].forEach.call(document.querySelectorAll("[data-mode]"), function (x) { x.setAttribute("aria-pressed", String(x === b)); }); start(); }); });
  K.$("fr-new").addEventListener("click", start); K.muteButton(K.$("fr-tools")); start();
})();
