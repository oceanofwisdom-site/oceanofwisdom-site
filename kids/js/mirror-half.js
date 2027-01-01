/* Mirror Half: colour the right half so that it is the mirror image of the left half. */
(function () {
  var K = Kids, box = K.$("mh-box"), N = 6, level = 0, left = [], mine = [], col = "#e74c3c", PAL = ["#e74c3c", "#2e86de", "#f1c40f"];
  function make() {
    var cells = level < 3 ? 5 + level * 2 : 9 + level, colours = level < 4 ? 1 : 2;
    left = []; mine = []; for (var r = 0; r < N; r++) { left.push([0, 0, 0]); mine.push([0, 0, 0]); }
    var placed = 0; while (placed < Math.min(cells, 16)) { var r2 = K.rint(0, N - 1), c = K.rint(0, 2); if (!left[r2][c]) { left[r2][c] = K.rint(1, colours); placed++; } }
    draw(); K.msg("Level " + (level + 1) + ": colour the right side so it is a mirror of the left side.");
  }
  function draw() {
    box.innerHTML = "";
    var pal = K.el("div", { class: "kg-row" }, box);
    PAL.slice(0, level < 4 ? 1 : 2).forEach(function (p, i) { var b = K.el("button", { type: "button", class: "kg-swatch" + (col === p ? " on" : ""), "aria-label": "colour " + (i + 1) }, pal); b.style.background = p; b.addEventListener("click", function () { col = p; draw(); }); });
    var g = K.el("div", { class: "mh-grid" }, box);
    for (var r = 0; r < N; r++) for (var c = 0; c < 6; c++) (function (r, c) {
      var isL = c < 3, v = isL ? left[r][c] : mine[r][c - 3], b = K.el("button", { type: "button", class: "mh-cell" + (isL ? " fixed" : "") + (c === 3 ? " edge" : "") }, g);
      if (v) b.style.background = PAL[v - 1];
      b.setAttribute("aria-label", (isL ? "left " : "right ") + (r + 1) + "," + (c + 1) + (v ? " coloured" : " empty"));
      if (!isL) b.addEventListener("click", function () { var k = PAL.indexOf(col) + 1; mine[r][c - 3] = mine[r][c - 3] === k ? 0 : k; K.click(); draw(); });
    })(r, c);
    var row = K.el("p", { class: "kg-row" }, box), chk = K.el("button", { type: "button", class: "kids-btn" }, row, "✔ Check");
    chk.addEventListener("click", check);
  }
  function check() {
    var wrong = 0; for (var r = 0; r < N; r++) for (var c = 0; c < 3; c++) if ((mine[r][2 - c] || 0) !== (left[r][c] || 0)) wrong++;
    if (!wrong) { K.good(); K.stars(Math.min(3, Math.floor(level / 2) + 1)); if (level % 2) K.cheer(); level = Math.min(level + 1, 9); K.msg("A perfect mirror! 🪞 Here comes the next one…"); setTimeout(make, 1400); }
    else { K.bad(); K.msg(wrong + (wrong === 1 ? " square is" : " squares are") + " not right yet. Remember: the square next to the middle line on the left matches the one next to it on the right."); }
  }
  K.$("mh-new").addEventListener("click", function () { level = 0; make(); });
  make(); K.muteButton(K.$("mh-tools"));
})();
