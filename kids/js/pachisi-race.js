/* Pachisi race: a simple race round the board inspired by Pachisi. Throw six cowrie shells and move as many squares as shells land mouth up. Bring both your pieces home first! */
(function () {
  var K = Kids, svg = K.$("pr-board"), L = 28, SAFE = [0, 7, 14, 21], pos, turn, busy, over, roll = 0;
  // positions: -1 = waiting at home, 0..L-1 on the track (counted from each player's own start), L = finished
  function start() { pos = { you: [-1, -1], cpu: [-1, -1] }; turn = "you"; busy = false; over = false; roll = 0; K.stars(0); draw(); K.msg("Press Throw the cowries. You are red and start at the bottom."); K.$("pr-throw").disabled = false; }
  function sq(who, p) { return (p + (who === "you" ? 0 : 14)) % L; }
  function xy(s) { var side = Math.floor(s / 7), k = s % 7, a = 60, b = 480; var t = k / 7; return side === 0 ? [a + (b - a) * t, b] : side === 1 ? [b, b - (b - a) * t] : side === 2 ? [b - (b - a) * t, a] : [a, a + (b - a) * t]; }
  function draw(cow) { svg.innerHTML = ""; K.svg("rect", { x: 0, y: 0, width: 540, height: 540, rx: 20, fill: "#f3d9a4" }, svg); K.svg("rect", { x: 110, y: 110, width: 320, height: 320, rx: 16, fill: "#c0392b", opacity: 0.85 }, svg);
    K.svg("text", { x: 270, y: 260, "text-anchor": "middle", "font-size": 30, "font-weight": 800, fill: "#fff" }, svg, "HOME");
    for (var s = 0; s < L; s++) { var p = xy(s); K.svg("rect", { x: p[0] - 26, y: p[1] - 26, width: 52, height: 52, rx: 8, fill: SAFE.indexOf(s) >= 0 ? "#2e8b57" : "#fff8e6", stroke: "#8a5a1a", "stroke-width": 2 }, svg); if (SAFE.indexOf(s) >= 0) K.svg("text", { x: p[0], y: p[1] + 8, "text-anchor": "middle", "font-size": 20, fill: "#fff" }, svg, "✿"); }
    ["you", "cpu"].forEach(function (who) { pos[who].forEach(function (p, k) { var c = who === "you" ? "#d0213a" : "#1f5fd1", x, y;
      if (p < 0) { x = who === "you" ? 230 + k * 40 : 270 + k * 40; y = who === "you" ? 330 : 190; x -= who === "cpu" ? 40 : 0; } else if (p >= L) { x = 240 + k * 60; y = 300 + (who === "you" ? 0 : -70); } else { var q = xy(sq(who, p)); x = q[0] + (k ? 9 : -9) + (who === "cpu" ? 0 : 0); y = q[1] + (who === "cpu" ? -9 : 9); }
      var g = K.svg("g", { role: "button", tabindex: who === "you" ? 0 : -1, "data-k": k, "aria-label": (who === "you" ? "Your" : "Computer's") + " piece " + (k + 1) }, svg);
      K.svg("circle", { cx: x, cy: y, r: 16, fill: c, stroke: "#fff", "stroke-width": 3 }, g); if (who === "you") { g.style.cursor = "pointer"; g.addEventListener("click", function () { move(+this.dataset.k); }); g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); move(+this.dataset.k); } }); } }); });
    if (cow) cow.forEach(function (up, i) { K.svg("text", { x: 190 + i * 32, y: 470 - 360 + 300, "text-anchor": "middle", "font-size": 26 }, svg, up ? "🐚" : "⚪"); }); }
  function throwIt() { var c = []; for (var i = 0; i < 6; i++) c.push(Math.random() < 0.5); var n = c.filter(Boolean).length; if (n === 0) n = 6; return [n, c]; }
  function canMove(who, k) { return pos[who][k] < L; }
  function step(who, k, n) { var p = pos[who][k]; p = p < 0 ? n - 1 : p + n; if (p >= L) p = L; pos[who][k] = p;
    if (p < L) { var s = sq(who, p), other = who === "you" ? "cpu" : "you"; if (SAFE.indexOf(s) < 0) pos[other].forEach(function (q, j) { if (q >= 0 && q < L && sq(other, q) === s) { pos[other][j] = -1; K.msg((who === "you" ? "You sent the computer's piece home! " : "The computer sent your piece home! ")); } }); }
    if (pos[who].every(function (q) { return q >= L; })) { over = true; draw(); var won = who === "you"; K.msg(won ? "Both your pieces are home! You win! 🏆" : "The computer got both pieces home first. Try again!"); if (won) { K.stars(3); K.cheer(); } K.$("pr-throw").disabled = true; return true; } return false; }
  K.$("pr-throw").addEventListener("click", function () { if (busy || over || turn !== "you" || roll) return; var t = throwIt(); roll = t[0]; K.tone(500, 0.08); draw(t[1]);
    K.msg(t[0] + " cowrie" + (t[0] > 1 ? "s" : "") + " landed mouth up" + (t[1].every(function (x) { return !x; }) ? " (none up counts as 6)" : "") + ". Tap the piece to move " + roll + " squares."); this.disabled = true;
    if (!canMove("you", 0) && !canMove("you", 1)) { roll = 0; cpuTurn(); } });
  function move(k) { if (!roll || turn !== "you" || over || !canMove("you", k)) return; var n = roll; roll = 0; K.click(); if (step("you", k, n)) return; draw(); cpuTurn(); }
  function cpuTurn() { turn = "cpu"; busy = true; setTimeout(function () { var t = throwIt(), opts = [0, 1].filter(function (k) { return canMove("cpu", k); }), k = opts.sort(function (a, b) { return pos.cpu[b] - pos.cpu[a]; })[Math.random() < 0.7 ? 0 : opts.length - 1];
      draw(t[1]); K.msg("The computer threw " + t[0] + "."); setTimeout(function () { if (k != null && step("cpu", k, t[0])) return; busy = false; turn = "you"; draw(); K.$("pr-throw").disabled = false; K.msg("Your turn: throw the cowries."); }, 700); }, 600); }
  K.$("pr-new").addEventListener("click", start); K.muteButton(K.$("pr-tools")); start();
})();
