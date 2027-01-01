/* Number Pyramid: each brick is the sum of the two bricks under it. Fill in the empty bricks. */
(function () {
  var K = Kids, box = K.$("np-box"), go = K.$("np-new"), rows = 3, grid = [], shown = [], sel = null, solved = 0;
  function make() {
    var base = []; for (var i = 0; i < rows; i++) base.push(K.rint(1, rows === 3 ? 6 : 5));
    grid = [base]; for (var r = 1; r < rows; r++) { var row = []; for (var j = 0; j < rows - r; j++) row.push(grid[r - 1][j] + grid[r - 1][j + 1]); grid.push(row); }
    // hide some bricks, keeping enough for one answer: the whole bottom row is enough, so hide some of it and some above
    shown = grid.map(function (row) { return row.map(function () { return true; }); });
    var cells = []; grid.forEach(function (row, r) { row.forEach(function (v, j) { cells.push([r, j]); }); });
    var hide = rows === 3 ? 3 : 5;
    for (var tries = 0; tries < 200 && hide > 0; tries++) {
      var c = cells[K.rint(0, cells.length - 1)]; if (!shown[c[0]][c[1]]) continue; shown[c[0]][c[1]] = false;
      if (solvable()) hide--; else shown[c[0]][c[1]] = true;
    }
    draw(); K.msg("Each brick is the two bricks under it added together. Tap an empty brick, then a number.");
  }
  function solvable() {                                  // can the hidden bricks be worked out one by one?
    var k = shown.map(function (r) { return r.slice(); }), changed = true;
    while (changed) { changed = false;
      for (var r = 1; r < rows; r++) for (var j = 0; j < rows - r; j++) {
        var a = k[r - 1][j], b = k[r - 1][j + 1], c = k[r][j];
        if (!c && a && b) { k[r][j] = true; changed = true; } else if (c && a && !b) { k[r - 1][j + 1] = true; changed = true; } else if (c && !a && b) { k[r - 1][j] = true; changed = true; }
      } }
    return k.every(function (row) { return row.every(Boolean); });
  }
  function draw() {
    box.innerHTML = ""; var pyr = K.el("div", { class: "np-pyr" }, box);
    for (var rr = rows - 1; rr >= 0; rr--) (function (r) {
      var row = K.el("div", { class: "np-row" }, pyr);
      grid[r].forEach(function (v, j) {
        var b = K.el("button", { type: "button", class: "kg-cell np-brick" + (shown[r][j] ? " fixed" : "") }, row, shown[r][j] ? String(v) : "");
        b.dataset.r = r; b.dataset.j = j; if (sel && sel[0] === r && sel[1] === j) b.classList.add("down");
        b.setAttribute("aria-label", shown[r][j] ? "brick " + v : "empty brick");
        b.addEventListener("click", function () { if (shown[r][j]) return; sel = [r, j]; K.click(); draw(); });
      });
    })(rr);
    var pad = K.el("div", { class: "np-pad" }, box), max = grid[rows - 1][0];
    var opts = []; for (var n = 1; n <= Math.max(12, Math.min(40, max)); n++) opts.push(n);
    opts.forEach(function (n) { var b = K.el("button", { type: "button", class: "kids-chip" }, pad, String(n)); b.addEventListener("click", function () { put(n); }); });
  }
  function put(n) {
    if (!sel) { K.msg("First tap an empty brick."); return; }
    var r = sel[0], j = sel[1];
    if (grid[r][j] === n) { shown[r][j] = true; sel = null; K.good(); }
    else { K.bad(); K.msg("Not " + n + ". Look at the bricks around it: each brick is the two under it added up."); return; }
    draw();
    if (shown.every(function (row) { return row.every(Boolean); })) { solved++; K.stars(Math.min(3, solved)); K.cheer(); K.msg("You built the pyramid! 🎉 " + (rows === 3 ? "Try 4 rows for a bigger one." : "")); }
    else K.msg("Yes! Keep going.");
  }
  [].forEach.call(document.querySelectorAll("[data-rows]"), function (b) { b.addEventListener("click", function () {
    rows = +b.dataset.rows; [].forEach.call(document.querySelectorAll("[data-rows]"), function (x) { x.setAttribute("aria-pressed", String(x === b)); }); sel = null; make(); }); });
  go.addEventListener("click", function () { sel = null; make(); });
  make(); K.muteButton(K.$("np-tools"));
})();
