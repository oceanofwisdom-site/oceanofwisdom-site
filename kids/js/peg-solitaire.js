/* Peg solitaire: jump one peg over another into an empty hole, and the jumped peg comes off. Try to leave just one peg. */
(function () {
  var K = Kids, svg = K.$("ps-board"), B, sel = null, moves;
  function onBoard(r, c) { return r >= 0 && r < 7 && c >= 0 && c < 7 && !((r < 2 || r > 4) && (c < 2 || c > 4)); }
  function start() { B = []; for (var r = 0; r < 7; r++) { B.push([]); for (var c = 0; c < 7; c++) B[r].push(onBoard(r, c) ? 1 : -1); } B[3][3] = 0; sel = null; moves = 0; K.stars(0); draw(); K.msg("Tap a peg, then tap the empty hole two places away. The peg in between comes off."); }
  function jumps(r, c) { var out = []; [[0, 2], [0, -2], [2, 0], [-2, 0]].forEach(function (d) { var r2 = r + d[0], c2 = c + d[1], rm = r + d[0] / 2, cm = c + d[1] / 2; if (onBoard(r2, c2) && B[r2][c2] === 0 && B[rm][cm] === 1) out.push([r2, c2, rm, cm]); }); return out; }
  function any() { for (var r = 0; r < 7; r++) for (var c = 0; c < 7; c++) if (B[r][c] === 1 && jumps(r, c).length) return true; return false; }
  function left() { var n = 0; B.forEach(function (row) { row.forEach(function (v) { if (v === 1) n++; }); }); return n; }
  function draw() { svg.innerHTML = ""; var S = 80; K.svg("circle", { cx: 280, cy: 280, r: 275, fill: "#b8793c" }, svg); var tg = sel ? jumps(sel[0], sel[1]) : [];
    for (var r = 0; r < 7; r++) for (var c = 0; c < 7; c++) { if (B[r][c] < 0) continue; var x = 40 + c * S, y = 40 + r * S, g = K.svg("g", { role: "button", tabindex: 0, "data-r": r, "data-c": c, "aria-label": "Hole " + (r * 7 + c + 1) + (B[r][c] ? ", peg" : ", empty") }, svg);
      K.svg("circle", { cx: x, cy: y, r: 26, fill: tg.some(function (t) { return t[0] === r && t[1] === c; }) ? "#9ccc3a" : "#6b3f16" }, g);
      if (B[r][c]) K.svg("circle", { cx: x, cy: y - 3, r: 22, fill: sel && sel[0] === r && sel[1] === c ? "#f2c12e" : "#d9443a", stroke: "#7a1a14", "stroke-width": 3 }, g);
      g.style.cursor = "pointer"; g.addEventListener("click", function () { tap(+this.dataset.r, +this.dataset.c); }); g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(+this.dataset.r, +this.dataset.c); } }); } }
  function tap(r, c) { if (B[r][c] === 1) { sel = [r, c]; K.click(); draw(); return; } if (!sel) return; var j = jumps(sel[0], sel[1]).filter(function (t) { return t[0] === r && t[1] === c; })[0];
    if (!j) { K.msg("A peg can only jump over one peg, into an empty hole, along a line."); return; } B[sel[0]][sel[1]] = 0; B[j[2]][j[3]] = 0; B[r][c] = 1; sel = null; moves++; K.click(); draw();
    var n = left(); if (!any()) { K.msg(n === 1 ? "Only one peg left: you solved it! 🏆" : "No more jumps. You left " + n + " pegs. Can you leave fewer?"); K.stars(n === 1 ? 3 : n <= 3 ? 2 : n <= 6 ? 1 : 0); if (n <= 3) K.cheer(); K.best("peg-solitaire", n, true); } else K.msg(n + " pegs left."); }
  K.$("ps-new").addEventListener("click", start); K.muteButton(K.$("ps-tools")); start();
})();
