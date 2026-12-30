/* Picture sudoku (4 by 4): every row, every column and every 2 by 2 box has each fruit once. */
(function () {
  var K = Kids, SYM = ["🥭", "🍌", "🍇", "🥥"], grid, sol, fixed, pick = 0, holes = 6;
  var BASE = [[0, 1, 2, 3], [2, 3, 0, 1], [1, 0, 3, 2], [3, 2, 1, 0]];
  function make() {
    var perm = K.shuffle([0, 1, 2, 3]), rows = K.shuffle([0, 1]).concat(K.shuffle([2, 3])), cols = K.shuffle([0, 1]).concat(K.shuffle([2, 3]));
    if (Math.random() < 0.5) rows = rows.slice(2).concat(rows.slice(0, 2)); if (Math.random() < 0.5) cols = cols.slice(2).concat(cols.slice(0, 2));
    sol = rows.map(function (r) { return cols.map(function (c) { return perm[BASE[r][c]]; }); });
    grid = sol.map(function (r) { return r.slice(); }); fixed = sol.map(function (r) { return r.map(function () { return true; }); });
    K.pick([].concat.apply([], [0, 1, 2, 3].map(function (r) { return [0, 1, 2, 3].map(function (c) { return [r, c]; }); })), holes).forEach(function (p) { grid[p[0]][p[1]] = -1; fixed[p[0]][p[1]] = false; });
  }
  function draw() {
    var box = K.$("ps-grid"); box.innerHTML = ""; box.className = "kg-grid"; box.style.gridTemplateColumns = "repeat(4,minmax(0,1fr))"; box.style.maxWidth = "420px";
    grid.forEach(function (row, r) { row.forEach(function (v, c) {
      var b = K.el("button", { type: "button", class: "kg-cell" + (fixed[r][c] ? " fixed" : ""), "aria-label": "Row " + (r + 1) + ", column " + (c + 1) + ": " + (v < 0 ? "empty" : SYM[v]) }, box, v < 0 ? "" : SYM[v]);
      b.style.marginRight = c === 1 ? ".5em" : ""; b.style.marginBottom = r === 1 ? ".5em" : "";
      if (!fixed[r][c]) b.addEventListener("click", function () { grid[r][c] = grid[r][c] === pick ? -1 : pick; K.click(); draw(); check(); });
    }); });
  }
  function check() {
    var full = grid.every(function (r) { return r.every(function (v) { return v >= 0; }); });
    if (!full) { K.msg("Pick a fruit below, then tap an empty square."); return; }
    var ok = grid.every(function (r, i) { return r.every(function (v, j) { return v === sol[i][j]; }); });
    if (ok) { K.msg("Solved! Every row, column and box has each fruit once."); K.cheer(); K.stars(3); }
    else K.msg("Almost! One fruit appears twice in a row, column or box. Can you find it?");
  }
  var pal = K.$("ps-pal");
  SYM.forEach(function (s, i) { var b = K.el("button", { type: "button", class: "kids-chip", "aria-pressed": String(i === 0), "aria-label": "Pick fruit " + (i + 1) }, pal, s); b.style.fontSize = "1.6em";
    b.addEventListener("click", function () { pick = i; [].forEach.call(pal.children, function (x) { x.setAttribute("aria-pressed", String(x === b)); }); }); });
  function start() { make(); K.stars(0); draw(); check(); }
  [].forEach.call(document.querySelectorAll("[data-holes]"), function (b) { b.addEventListener("click", function () { holes = +b.getAttribute("data-holes"); [].forEach.call(document.querySelectorAll("[data-holes]"), function (x) { x.setAttribute("aria-pressed", String(x === b)); }); start(); }); });
  K.$("ps-new").addEventListener("click", start);
  K.muteButton(K.$("ps-tools"));
  start();
})();
