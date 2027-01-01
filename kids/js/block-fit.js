/* Block Fit: put the shapes into the grid. Fill a whole row or column and it clears away! */
(function () {
  var K = Kids, box = K.$("bf-box"), N = 8, g = [], hand = [], sel = -1, score = 0, over = false;
  var SHAPES = [[[0, 0]], [[0, 0], [0, 1]], [[0, 0], [1, 0]], [[0, 0], [0, 1], [0, 2]], [[0, 0], [1, 0], [2, 0]], [[0, 0], [0, 1], [1, 0], [1, 1]], [[0, 0], [1, 0], [1, 1]], [[0, 1], [1, 0], [1, 1]],
    [[0, 0], [0, 1], [0, 2], [1, 1]], [[0, 0], [1, 0], [2, 0], [2, 1]], [[0, 0], [0, 1], [0, 2], [0, 3]], [[0, 0], [1, 0], [2, 0], [0, 1], [0, 2]], [[0, 0], [0, 1], [1, 1], [1, 2]]];
  var COLS = ["#e74c3c", "#3498db", "#f1c40f", "#2ecc71", "#9b59b6", "#e67e22", "#00b894", "#fd79a8"];
  function deal() { hand = [0, 1, 2].map(function () { return { s: SHAPES[K.rint(0, SHAPES.length - 1)], c: COLS[K.rint(0, COLS.length - 1)] }; }); }
  function fits(s, r, c) { return s.every(function (p) { var rr = r + p[0], cc = c + p[1]; return rr >= 0 && cc >= 0 && rr < N && cc < N && !g[rr * N + cc]; }); }
  function anyFit(s) { for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) if (fits(s, r, c)) return true; return false; }
  function reset() { g = []; for (var i = 0; i < N * N; i++) g.push(null); score = 0; over = false; sel = -1; deal(); draw(); K.stars(0); K.msg("Tap a shape below, then tap where its top-left square should go."); }
  function draw() {
    box.innerHTML = ""; K.el("div", { class: "du-score" }, box, "Score " + score + " · Best " + (K.best("block-fit", 0) || 0));
    var b = K.el("div", { class: "bf-board" }, box);
    g.forEach(function (v, i) { var c = K.el("button", { type: "button", class: "bf-cell" + (v ? " on" : "") }, b); if (v) c.style.background = v; c.setAttribute("aria-label", v ? "filled" : "empty square " + (Math.floor(i / N) + 1) + "," + (i % N + 1));
      c.addEventListener("click", function () { place(Math.floor(i / N), i % N); }); });
    var h = K.el("div", { class: "bf-hand" }, box);
    hand.forEach(function (p, k) { var w = K.el("button", { type: "button", class: "bf-piece" + (sel === k ? " on" : "") + (p ? "" : " used"), "aria-label": p ? "shape " + (k + 1) : "used" }, h); if (!p) return;
      var rows = 1 + Math.max.apply(null, p.s.map(function (q) { return q[0]; })), cols = 1 + Math.max.apply(null, p.s.map(function (q) { return q[1]; })), m = K.el("div", { class: "bf-mini" }, w); m.style.gridTemplateColumns = "repeat(" + cols + ",auto)";
      for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) { var on = p.s.some(function (q) { return q[0] === r && q[1] === c; }), d = K.el("span", {}, m); if (on) d.style.background = p.c; }
      w.addEventListener("click", function () { sel = k; K.click(); draw(); }); });
  }
  function place(r, c) {
    if (over) return; if (sel < 0 || !hand[sel]) { K.msg("First tap a shape below."); return; }
    var p = hand[sel]; if (!fits(p.s, r, c)) { K.bad(); K.msg("It does not fit there. Its top-left square goes where you tap."); return; }
    p.s.forEach(function (q) { g[(r + q[0]) * N + c + q[1]] = p.c; }); score += p.s.length; hand[sel] = null; sel = -1; K.click();
    var full = []; for (var i = 0; i < N; i++) { var row = true, col = true; for (var j = 0; j < N; j++) { if (!g[i * N + j]) row = false; if (!g[j * N + i]) col = false; } if (row) for (j = 0; j < N; j++) full.push(i * N + j); if (col) for (j = 0; j < N; j++) full.push(j * N + i); }
    if (full.length) { full.forEach(function (x) { g[x] = null; }); var lines = Math.round(full.length / N); score += lines * 10; K.cheer(); K.msg(lines > 1 ? lines + " lines at once! +" + lines * 10 : "A line cleared! +10"); }
    if (hand.every(function (x) { return !x; })) deal();
    K.best("block-fit", score); K.stars(score >= 200 ? 3 : score >= 100 ? 2 : score >= 40 ? 1 : 0); draw();
    if (!hand.some(function (x) { return x && anyFit(x.s); })) { over = true; K.msg("No shape fits any more. Final score: " + score + ". Press New game to play again."); }
  }
  K.$("bf-new").addEventListener("click", reset);
  reset(); K.muteButton(K.$("bf-tools"));
})();
