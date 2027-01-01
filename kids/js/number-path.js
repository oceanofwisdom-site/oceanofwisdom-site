/* Number Path: fill the grid so the numbers go 1, 2, 3 … with each number in a square touching the one before it (up, down, left or right). */
(function () {
  var K = Kids, box = K.$("nh-box"), N = 4, sol = [], given = [], mine = [], sel = -1;
  function nbrs(i) { var r = Math.floor(i / N), c = i % N, out = []; if (r > 0) out.push(i - N); if (r < N - 1) out.push(i + N); if (c > 0) out.push(i - 1); if (c < N - 1) out.push(i + 1); return out; }
  function hamilton() {                                  // a path through every square (found by trying, with the "fewest ways out first" rule)
    for (var t = 0; t < 200; t++) {
      var seen = {}, path = [K.rint(0, N * N - 1)]; seen[path[0]] = 1;
      while (path.length < N * N) {
        var nb = nbrs(path[path.length - 1]).filter(function (x) { return !seen[x]; }); if (!nb.length) break;
        nb = K.shuffle(nb).sort(function (a, b) { return nbrs(a).filter(function (x) { return !seen[x]; }).length - nbrs(b).filter(function (x) { return !seen[x]; }).length; });
        path.push(nb[0]); seen[nb[0]] = 1;
      }
      if (path.length === N * N) return path;
    }
    var snake = []; for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) snake.push(r * N + (r % 2 ? N - 1 - c : c));   // a safe fallback: a snake path
    return snake;
  }
  function make() {
    var p = hamilton(); sol = []; p.forEach(function (cell, k) { sol[cell] = k + 1; });
    var showN = N === 4 ? 7 : 11; given = []; for (var i = 0; i < N * N; i++) given[i] = false;
    given[p[0]] = true; given[p[p.length - 1]] = true; K.pick(p.slice(1, -1), showN - 2).forEach(function (c) { given[c] = true; });
    mine = sol.map(function (v, i) { return given[i] ? v : 0; }); sel = -1; draw();
    K.msg("Fill in the missing numbers. Each number must touch the one before it: up, down, left or right.");
  }
  function draw() {
    box.innerHTML = ""; var g = K.el("div", { class: "nh-grid" }, box); g.style.gridTemplateColumns = "repeat(" + N + ",1fr)";
    mine.forEach(function (v, i) { var b = K.el("button", { type: "button", class: "kg-cell nh-cell" + (given[i] ? " fixed" : "") + (sel === i ? " down" : "") }, g, v ? String(v) : "");
      b.setAttribute("aria-label", v ? "number " + v : "empty square"); b.addEventListener("click", function () { if (given[i]) return; sel = i; K.click(); draw(); }); });
    var pad = K.el("div", { class: "np-pad" }, box);
    for (var n = 1; n <= N * N; n++) (function (n) { if (mine.indexOf(n) >= 0 && (sel < 0 || mine[sel] !== n)) return; var b = K.el("button", { type: "button", class: "kids-chip" }, pad, String(n)); b.addEventListener("click", function () { put(n); }); })(n);
    var er = K.el("button", { type: "button", class: "kids-chip" }, pad, "⌫"); er.addEventListener("click", function () { if (sel >= 0) { mine[sel] = 0; draw(); } });
  }
  function put(n) {
    if (sel < 0) { K.msg("First tap an empty square."); return; }
    var old = mine.indexOf(n); if (old >= 0 && old !== sel) mine[old] = 0; mine[sel] = n; K.click(); sel = -1; draw();
    if (mine.every(function (v) { return v > 0; })) check();
  }
  function check() {
    var at = []; mine.forEach(function (v, i) { at[v] = i; });
    for (var k = 1; k < N * N; k++) if (nbrs(at[k]).indexOf(at[k + 1]) < 0) { K.bad(); K.msg(k + " and " + (k + 1) + " do not touch. Try moving one of them."); return; }
    K.stars(N === 4 ? 2 : 3); K.cheer(); K.msg("A perfect path from 1 to " + N * N + "! 🎉 " + (N === 4 ? "Try the 5 × 5 grid." : ""));
  }
  [].forEach.call(document.querySelectorAll("[data-nh]"), function (b) { b.addEventListener("click", function () { N = +b.dataset.nh; [].forEach.call(document.querySelectorAll("[data-nh]"), function (x) { x.setAttribute("aria-pressed", String(x === b)); }); make(); }); });
  K.$("nh-new").addEventListener("click", make);
  make(); K.muteButton(K.$("nh-tools"));
})();
