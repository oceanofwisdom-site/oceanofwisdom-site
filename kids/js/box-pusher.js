/* Box Pusher: push every box onto a gold spot. You can push a box, but you cannot pull it! Every level was checked by a solver. */
(function () {
  var K = Kids, box = K.$("bx-box"), LEVELS = [["########", "#      #", "# @$  .#", "#      #", "########"], ["#######", "#  .  #", "#     #", "# $   #", "#  @  #", "#######"], ["########", "#      #", "# $ $  #", "#@   ..#", "########"], ["#######", "#.   .#", "# $ $ #", "#  @  #", "#######"], ["########", "#  #   #", "# $  $ #", "#  ## .#", "#@   . #", "########"], ["#########", "#   #   #", "# $   $ #", "#  #@#  #", "# .   . #", "#########"], ["########", "#..    #", "#   #  #", "#  $$  #", "#   @  #", "########"], ["#########", "#.  #  .#", "#  $$$  #", "#   @   #", "#   .   #", "#########"]], FEWEST = [3, 6, 16, 11, 21, 14, 23, 32];
  var lv = 0, walls, goals, boxes, p, moves, hist, done;
  function load(i) { lv = i; walls = {}; goals = {}; boxes = {}; moves = 0; hist = []; done = false;
    LEVELS[i].forEach(function (row, r) { row.split("").forEach(function (ch, c) { var k = r + "," + c; if (ch === "#") walls[k] = 1; if (ch === "." || ch === "*") goals[k] = 1; if (ch === "$" || ch === "*") boxes[k] = 1; if (ch === "@") p = [r, c]; }); });
    draw(); K.msg("Level " + (i + 1) + " of " + LEVELS.length + ": push every box 📦 onto a gold spot. (Best possible: " + FEWEST[i] + " moves.)"); }
  function draw() {
    box.innerHTML = ""; var rows = LEVELS[lv].length, cols = LEVELS[lv][0].length, g = K.el("div", { class: "bx-grid" }, box); g.style.gridTemplateColumns = "repeat(" + cols + ",1fr)";
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) { var k = r + "," + c, cls = walls[k] ? "wall" : goals[k] ? "goal" : "floor", t = "";
      if (boxes[k]) { t = "📦"; cls += goals[k] ? " ok" : ""; } if (p[0] === r && p[1] === c) t = "🧒"; K.el("div", { class: "bx-sq " + cls }, g, t); }
    K.el("div", { class: "du-score" }, box, "Moves: " + moves);
  }
  function move(dr, dc) {
    if (done) return; var n = [p[0] + dr, p[1] + dc], nk = n[0] + "," + n[1];
    if (walls[nk]) return;
    if (boxes[nk]) { var b2 = (n[0] + dr) + "," + (n[1] + dc); if (walls[b2] || boxes[b2]) return; hist.push({ p: p.slice(), b: [nk, b2] }); delete boxes[nk]; boxes[b2] = 1; K.tone(300, 0.06, "square", 0.05); }
    else hist.push({ p: p.slice() });
    p = n; moves++; draw();
    if (Object.keys(boxes).every(function (k) { return goals[k]; })) { done = true; var st = moves <= FEWEST[lv] ? 3 : moves <= FEWEST[lv] * 1.6 ? 2 : 1; K.stars(st); K.cheer();
      K.msg("All boxes in place in " + moves + " moves! " + (lv + 1 < LEVELS.length ? "Next level coming…" : "You finished every level! 🏆")); if (lv + 1 < LEVELS.length) setTimeout(function () { load(lv + 1); }, 1800); }
  }
  function undo() { var h = hist.pop(); if (!h) return; p = h.p; if (h.b) { delete boxes[h.b[1]]; boxes[h.b[0]] = 1; } moves = Math.max(0, moves - 1); done = false; draw(); }
  var D = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] };
  [].forEach.call(document.querySelectorAll("[data-bx]"), function (b) { b.addEventListener("click", function () { var d = D[b.dataset.bx]; move(d[0], d[1]); }); });
  document.addEventListener("keydown", function (e) { var d = { ArrowUp: D.up, ArrowDown: D.down, ArrowLeft: D.left, ArrowRight: D.right }[e.key]; if (d && box.getBoundingClientRect().top < innerHeight) { e.preventDefault(); move(d[0], d[1]); } });
  var t0 = null; box.addEventListener("pointerdown", function (e) { t0 = { x: e.clientX, y: e.clientY }; });
  box.addEventListener("pointerup", function (e) { if (!t0) return; var dx = e.clientX - t0.x, dy = e.clientY - t0.y; t0 = null; if (Math.max(Math.abs(dx), Math.abs(dy)) < 25) return; var d = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? D.right : D.left) : (dy > 0 ? D.down : D.up); move(d[0], d[1]); });
  K.$("bx-undo").addEventListener("click", undo); K.$("bx-reset").addEventListener("click", function () { load(lv); });
  load(0); K.muteButton(K.$("bx-tools"));
})();
