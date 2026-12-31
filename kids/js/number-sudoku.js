/* Number sudoku: fill the grid so each row, each column and each box has every number once. 4 by 4 or 6 by 6. */
(function () {
  var K = Kids, box = K.$("nsu-grid"), pad = K.$("nsu-pad"), N = 4, sol, cur, fixed, sel = -1;
  function solved(n) { var br = n === 4 ? 2 : 2, bc = n === 4 ? 2 : 3, g = [];
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) g.push(((r % br) * bc + Math.floor(r / br) + c) % n + 1);
    var map = K.shuffle(Array.from({ length: n }, function (_, i) { return i + 1; })); g = g.map(function (v) { return map[v - 1]; });
    // shuffle rows inside bands and bands
    var rows = []; for (var b = 0; b < n / br; b++) { var band = K.shuffle(Array.from({ length: br }, function (_, i) { return b * br + i; })); rows.push(band); } rows = K.shuffle(rows).reduce(function (a, x) { return a.concat(x); }, []);
    var out = []; rows.forEach(function (r) { for (var c = 0; c < n; c++) out.push(g[r * n + c]); }); return out; }
  function start() { sol = solved(N); cur = sol.slice(); fixed = {}; var keep = N === 4 ? 7 : 18, idx = K.shuffle(sol.map(function (_, i) { return i; }));
    idx.forEach(function (i, k) { if (k < keep) fixed[i] = 1; else cur[i] = 0; }); sel = -1; K.stars(0); draw(); pads(); K.msg("Tap an empty square, then a number. No number twice in a row, a column or a box."); }
  function box_(i) { var r = Math.floor(i / N), c = i % N, bc = N === 4 ? 2 : 3; return Math.floor(r / 2) * (N / bc) + Math.floor(c / bc); }
  function clash(i) { var v = cur[i]; if (!v) return false; for (var j = 0; j < N * N; j++) if (j !== i && cur[j] === v && (Math.floor(j / N) === Math.floor(i / N) || j % N === i % N || box_(j) === box_(i))) return true; return false; }
  function draw() { box.innerHTML = ""; box.style.gridTemplateColumns = "repeat(" + N + ",minmax(0,1fr))"; box.className = "kg-grid nsu n" + N;
    cur.forEach(function (v, i) { var b = K.el("button", { type: "button", class: "kg-cell small" + (fixed[i] ? " fixed" : "") + (i === sel ? " down" : "") + (clash(i) && !fixed[i] ? " bad" : ""), "aria-label": "Row " + (Math.floor(i / N) + 1) + " column " + (i % N + 1) + (v ? ": " + v : ", empty") }, box, v ? String(v) : "");
      b.style.fontSize = "1.4em"; if (i % N === (N === 4 ? 1 : 2)) b.style.marginRight = "6px"; if (Math.floor(i / N) % 2 === 1 && Math.floor(i / N) < N - 1) b.style.marginBottom = "6px";
      b.addEventListener("click", function () { if (fixed[i]) return; sel = i; draw(); }); }); }
  function pads() { pad.innerHTML = ""; for (var n = 1; n <= N; n++) (function (n) { K.el("button", { type: "button", class: "kg-choice" }, pad, String(n)).addEventListener("click", function () { if (sel < 0) { K.msg("First tap an empty square."); return; } cur[sel] = n; K.click(); draw(); check(); }); })(n);
    K.el("button", { type: "button", class: "kg-choice" }, pad, "⌫").addEventListener("click", function () { if (sel >= 0) { cur[sel] = 0; draw(); } }); }
  function check() { if (cur.indexOf(0) >= 0) return; var ok = cur.every(function (_, i) { return !clash(i); }); if (ok) { K.msg("Solved! 🎉"); K.stars(3); K.cheer(); } else K.msg("Some numbers are twice in a line or a box (shown in red)."); }
  [].forEach.call(document.querySelectorAll("[data-size]"), function (b) { b.addEventListener("click", function () { N = +b.dataset.size; [].forEach.call(document.querySelectorAll("[data-size]"), function (x) { x.setAttribute("aria-pressed", String(x === b)); }); start(); }); });
  K.$("nsu-new").addEventListener("click", start); K.muteButton(K.$("nsu-tools")); start();
})();
