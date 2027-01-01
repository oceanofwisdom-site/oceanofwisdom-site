/* Sharp Eyes: one tile is a slightly different colour. Find it! The grid grows and the difference shrinks. */
(function () {
  var K = Kids, box = K.$("se-box"), go = K.$("se-go"), level = 0, left = 0, timer = null, score = 0;
  function hsl(h, s, l) { return "hsl(" + h + "," + s + "%," + l + "%)"; }
  function round() {
    var n = Math.min(8, 2 + Math.floor(level / 2)), diff = Math.max(4, 26 - level * 1.6), h = K.rint(0, 359), s = K.rint(55, 85), l = K.rint(40, 62), odd = K.rint(0, n * n - 1), up = l < 52 ? 1 : -1;
    box.innerHTML = ""; K.el("div", { class: "du-score" }, box, "⏱ " + left + " s · Found " + score);
    var gr = K.el("div", { class: "se-grid" }, box); gr.style.gridTemplateColumns = "repeat(" + n + ",1fr)";
    for (var i = 0; i < n * n; i++) (function (i) { var b = K.el("button", { type: "button", class: "se-tile", "aria-label": "tile " + (i + 1) }, gr); b.style.background = i === odd ? hsl(h, s, l + up * diff) : hsl(h, s, l);
      b.addEventListener("click", function () { if (!timer) return; if (i === odd) { score++; level++; K.good(); round(); } else { K.bad(); left = Math.max(0, left - 3); b.classList.add("bad"); } }); })(i);
  }
  function tick() { left--; var sc = box.querySelector(".du-score"); if (sc) sc.textContent = "⏱ " + left + " s · Found " + score; if (left <= 0) end(); }
  function end() { clearInterval(timer); timer = null; var st = score >= 20 ? 3 : score >= 12 ? 2 : score >= 6 ? 1 : 0; K.stars(st); if (st >= 2) K.cheer(); var b = K.best("sharp-eyes", score); K.msg("Time's up! You found " + score + " odd tiles. Best: " + b + "."); go.hidden = false; go.textContent = "Play again"; }
  go.addEventListener("click", function () { go.hidden = true; level = 0; score = 0; left = 45; K.stars(0); round(); K.msg("Tap the tile that is a different colour. A wrong tap costs 3 seconds!"); timer = setInterval(tick, 1000); });
  K.msg("Press Start. You have 45 seconds to find as many odd tiles as you can."); K.muteButton(K.$("se-tools"));
})();
