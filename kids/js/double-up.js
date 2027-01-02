/* Double Up: slide all the tiles; two the same join into the next one. Chick, hen, peacock… how far can you grow? */
(function () {
  var K = Kids, box = K.$("du-box"), N = 4, g = [], score = 0, over = false;
  var FACES = ["", "🥚", "🐣", "🐥", "🐔", "🦆", "🦢", "🦩", "🦜", "🦚", "🦅", "🐉", "🌟"], COL = ["", "#fff3d6", "#ffe8a3", "#ffd86b", "#ffc24a", "#ffab40", "#ff8f5a", "#ff7675", "#fd79a8", "#a29bfe", "#74b9ff", "#55efc4", "#ffeaa7"];
  function empty() { var e = []; g.forEach(function (v, i) { if (!v) e.push(i); }); return e; }
  function add() { var e = empty(); if (e.length) g[K.pick(e, 1)[0]] = Math.random() < 0.85 ? 1 : 2; }
  function reset() { g = []; for (var i = 0; i < N * N; i++) g.push(0); score = 0; over = false; add(); add(); draw(); K.stars(0); K.msg("Swipe, or use the arrow buttons or keys. Two the same join up!"); }
  function draw(newAt) {
    box.innerHTML = ""; K.el("div", { class: "du-score" }, box, "Score " + score + " · Best " + (K.best("double-up", 0) || 0));
    var b = K.el("div", { class: "du-board" }, box);
    g.forEach(function (v, i) { var t = K.el("div", { class: "du-cell" + (v ? " on" : "") + (newAt && newAt.indexOf(i) >= 0 ? " pop" : "") }, b, v ? FACES[Math.min(v, 12)] : ""); if (v) t.style.background = COL[Math.min(v, 12)]; t.setAttribute("role", "img"); t.setAttribute("aria-label", v ? "level " + v : "empty"); });
    var ladderRow = K.el("div", { class: "du-ladder" }, box); FACES.slice(1, 11).forEach(function (f, i) { K.el("span", { class: maxv() > i ? "got" : "" }, ladderRow, f); });
  }
  function maxv() { return Math.max.apply(null, g); }
  function line(idx) { var row = idx.map(function (i) { return g[i]; }).filter(Boolean), out = [], merged = []; for (var i = 0; i < row.length; i++) { if (row[i] === row[i + 1]) { out.push(row[i] + 1); score += Math.pow(2, row[i] + 1); merged.push(out.length - 1); i++; } else out.push(row[i]); } while (out.length < N) out.push(0); return { v: out, m: merged }; }
  function move(dir) {
    if (over) return; var before = g.join(","), pops = [];
    for (var a = 0; a < N; a++) { var idx = []; for (var b = 0; b < N; b++) { var r = dir === "up" ? b : dir === "down" ? N - 1 - b : a, c = dir === "left" ? b : dir === "right" ? N - 1 - b : a; idx.push(r * N + c); }
      var res = line(idx); idx.forEach(function (i, k) { g[i] = res.v[k]; }); res.m.forEach(function (k) { pops.push(idx[k]); }); }
    if (g.join(",") === before) return;
    K.tone(pops.length ? 660 : 420, 0.06, "triangle", 0.06); add(); K.best("double-up", score); draw(pops);
    var mv = maxv(); K.stars(mv >= 9 ? 3 : mv >= 7 ? 2 : mv >= 5 ? 1 : 0);
    if (pops.length && mv >= 7 && g.filter(function (v) { return v === mv; }).length === 1 && pops.some(function (i) { return g[i] === mv; })) K.cheer();
    if (!empty().length && !canMove()) { over = true; K.msg("No more moves! Score " + score + ". Press New game to play again."); } else K.msg("Score " + score + ". Your best animal: " + FACES[mv]);
  }
  function canMove() { for (var i = 0; i < N * N; i++) { var r = Math.floor(i / N), c = i % N; if (c < N - 1 && g[i] === g[i + 1]) return true; if (r < N - 1 && g[i] === g[i + N]) return true; } return false; }
  document.addEventListener("keydown", function (e) { var d = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" }[e.key]; if (d && box.getBoundingClientRect().top < innerHeight) { e.preventDefault(); move(d); } });
  var t0 = null; box.addEventListener("pointerdown", function (e) { t0 = { x: e.clientX, y: e.clientY }; });
  box.addEventListener("pointerup", function (e) { if (!t0) return; var dx = e.clientX - t0.x, dy = e.clientY - t0.y; t0 = null; if (Math.max(Math.abs(dx), Math.abs(dy)) < 25) return; move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up")); });
  [].forEach.call(document.querySelectorAll("[data-du]"), function (b) { b.addEventListener("click", function () { move(b.dataset.du); }); });
  K.$("du-new").addEventListener("click", reset);
  reset(); K.muteButton(K.$("du-tools"));
})();
