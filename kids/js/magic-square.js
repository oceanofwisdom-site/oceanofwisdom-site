/* Magic square: put the numbers 1 to 9 in the grid so every row, column and diagonal adds up to 15. */
(function () {
  var K = Kids, box = K.$("msq-grid"), pad = K.$("msq-pad"), SOL = [[2, 7, 6, 9, 5, 1, 4, 3, 8]], cells, fixed, sel = -1, given = 4;
  function variants() { var b = [2, 7, 6, 9, 5, 1, 4, 3, 8], out = [], rot = function (a) { return [a[6], a[3], a[0], a[7], a[4], a[1], a[8], a[5], a[2]]; }, flip = function (a) { return [a[2], a[1], a[0], a[5], a[4], a[3], a[8], a[7], a[6]]; };
    for (var i = 0; i < 4; i++) { out.push(b.slice()); out.push(flip(b)); b = rot(b); } return out; }
  function start() { var s = K.pick(variants(), 1)[0]; cells = s.map(function () { return 0; }); fixed = {}; K.shuffle([0, 1, 2, 3, 5, 6, 7, 8]).slice(0, given).forEach(function (i) { cells[i] = s[i]; fixed[i] = 1; }); sel = -1; K.stars(0); draw(); K.msg("Tap an empty square, then a number. Every line must add up to 15."); }
  var LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  function draw() { box.innerHTML = ""; box.style.gridTemplateColumns = "repeat(3,minmax(0,1fr))";
    cells.forEach(function (v, i) { var b = K.el("button", { type: "button", class: "kg-cell" + (fixed[i] ? " fixed" : "") + (i === sel ? " down" : ""), "aria-label": "Square " + (i + 1) + (v ? ": " + v : ", empty") }, box, v ? String(v) : ""); b.addEventListener("click", function () { if (fixed[i]) return; sel = i; draw(); }); });
    var sums = K.$("msq-sums"); sums.textContent = "Rows: " + [0, 1, 2].map(function (r) { return LINES[r].reduce(function (a, i) { return a + cells[i]; }, 0); }).join(", ") + " · Columns: " + [3, 4, 5].map(function (r) { return LINES[r].reduce(function (a, i) { return a + cells[i]; }, 0); }).join(", "); }
  for (var n = 1; n <= 9; n++) (function (n) { var b = K.el("button", { type: "button", class: "kg-choice" }, pad, String(n)); b.addEventListener("click", function () { if (sel < 0) { K.msg("First tap an empty square."); return; } var at = cells.indexOf(n); if (at >= 0 && at !== sel && fixed[at]) { K.msg(n + " is already used."); K.bad(); return; } if (at >= 0 && at !== sel) cells[at] = 0; cells[sel] = n; K.click(); draw(); check(); }); })(n);
  K.el("button", { type: "button", class: "kg-choice" }, pad, "⌫").addEventListener("click", function () { if (sel >= 0 && !fixed[sel]) { cells[sel] = 0; draw(); } });
  function check() { if (cells.indexOf(0) >= 0) return; var ok = LINES.every(function (l) { return l.reduce(function (a, i) { return a + cells[i]; }, 0) === 15; });
    if (ok) { K.msg("Magic! Every row, column and diagonal makes 15. 🎉"); K.stars(given >= 4 ? 2 : 3); K.cheer(); } else { K.msg("Not quite: some lines do not make 15 yet. Swap some numbers."); } }
  [].forEach.call(document.querySelectorAll("[data-level]"), function (b) { b.addEventListener("click", function () { given = +b.dataset.level; [].forEach.call(document.querySelectorAll("[data-level]"), function (x) { x.setAttribute("aria-pressed", String(x === b)); }); start(); }); });
  K.$("msq-new").addEventListener("click", start); K.muteButton(K.$("msq-tools")); start();
})();
