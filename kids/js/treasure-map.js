/* Treasure Map: follow the clues (so many squares right, left, up or down) from the start to find the buried treasure. */
(function () {
  var K = Kids, box = K.$("tm-box"), N = 7, round = 0, score = 0, cur = null;
  var LANDMARK = ["🌴", "⛺", "🗿", "🏕️", "🌋"], DEC = ["🌿", "🪨", "🌾", "🐚", "🦀"];
  function clue(r) {
    var steps = r < 3 ? 1 : r < 6 ? 2 : 3, pos, start, path;
    for (var t = 0; t < 200; t++) {
      start = [K.rint(0, N - 1), K.rint(0, N - 1)]; pos = start.slice(); path = []; var ok = true;
      for (var s = 0; s < steps; s++) { var d = K.pick([["right", 0, 1], ["left", 0, -1], ["up", -1, 0], ["down", 1, 0]], 1)[0], k = K.rint(1, 4), nr = pos[0] + d[1] * k, nc = pos[1] + d[2] * k;
        if (nr < 0 || nc < 0 || nr >= N || nc >= N) { ok = false; break; } path.push(k + " square" + (k > 1 ? "s" : "") + " " + d[0]); pos = [nr, nc]; }
      if (ok && (pos[0] !== start[0] || pos[1] !== start[1])) break;
    }
    return { start: start, end: pos, path: path, mark: K.pick(LANDMARK, 1)[0] };
  }
  function show() {
    if (round >= 10) { var st = score >= 9 ? 3 : score >= 7 ? 2 : score >= 5 ? 1 : 0; K.stars(st); if (st >= 2) K.cheer(); K.msg("You found " + score + " of 10 treasures! 🏴‍☠️ Press New map to play again."); box.innerHTML = ""; return; }
    cur = clue(round); box.innerHTML = "";
    K.el("div", { class: "tm-clue" }, box, "Start at the " + cur.mark + ". Go " + cur.path.join(", then ") + ". Where is the treasure?");
    var g = K.el("div", { class: "tm-map" }, box); g.style.gridTemplateColumns = "repeat(" + N + ",1fr)";
    var deco = {}; for (var i = 0; i < 6; i++) deco[K.rint(0, N * N - 1)] = K.pick(DEC, 1)[0];
    for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) (function (r, c) {
      var isStart = r === cur.start[0] && c === cur.start[1], b = K.el("button", { type: "button", class: "tm-sq" + (isStart ? " start" : "") }, g, isStart ? cur.mark : deco[r * N + c] || "");
      b.setAttribute("aria-label", "row " + (r + 1) + ", column " + (c + 1) + (isStart ? ", the start" : ""));
      b.addEventListener("click", function () {
        if (!cur) return; var right = r === cur.end[0] && c === cur.end[1];
        var t = g.children[cur.end[0] * N + cur.end[1]]; t.textContent = "💰"; t.classList.add("found");
        if (right) { score++; K.good(); K.msg("Treasure! 💰 " + score + " found."); } else { b.classList.add("bad"); K.bad(); K.msg("Not there: the treasure was where the 💰 is now."); }
        cur = null; round++; setTimeout(show, 1500);
      });
    })(r, c);
    K.msg("Map " + (round + 1) + " of 10. Up is towards the top of the map.");
  }
  K.$("tm-new").addEventListener("click", function () { round = 0; score = 0; K.stars(0); show(); });
  show(); K.muteButton(K.$("tm-tools"));
})();
