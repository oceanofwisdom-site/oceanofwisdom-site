/* Catch the mangoes: move the basket to catch falling mangoes. Miss three and the round ends. */
(function () {
  var K = Kids, svg = K.$("cm-board"), W = 600, H = 600, bx = 300, items = [], score, misses, run = false, last = 0, spawnT = 0, raf;
  var box = K.svg("g", {}, svg);
  function frame(t) { if (!run) return; var dt = Math.min(50, t - (last || t)); last = t; spawnT -= dt;
    if (spawnT <= 0) { items.push({ x: K.rint(40, W - 40), y: -30, v: 0.12 + score * 0.004 + Math.random() * 0.06, e: Math.random() < 0.85 ? "🥭" : "🍂" }); spawnT = Math.max(450, 1100 - score * 15); }
    items.forEach(function (it) { it.y += it.v * dt; });
    items = items.filter(function (it) { if (it.y > H - 80 && it.y < H - 30 && Math.abs(it.x - bx) < 70) { if (it.e === "🥭") { score++; K.tone(660 + score * 5, 0.06, "triangle", 0.12); } else { misses++; K.bad(); } return false; }
      if (it.y > H) { if (it.e === "🥭") { misses++; K.tone(200, 0.1, "sine", 0.08); } return false; } return true; });
    drawF(); if (misses >= 3) { stop(); return; } raf = requestAnimationFrame(frame); }
  function drawF() { box.innerHTML = ""; K.svg("rect", { x: 0, y: 0, width: W, height: H, rx: 20, fill: "#d8f0c8" }, box); K.svg("rect", { x: 0, y: 0, width: W, height: 70, fill: "#3f8a1c" }, box);
    items.forEach(function (it) { K.svg("text", { x: it.x, y: it.y, "text-anchor": "middle", "font-size": 44 }, box, it.e); });
    K.svg("text", { x: bx, y: H - 30, "text-anchor": "middle", "font-size": 80 }, box, "🧺");
    K.svg("text", { x: 20, y: 46, "font-size": 30, "font-weight": 700, fill: "#fff" }, box, "🥭 " + score + "   " + "❤️".repeat(3 - misses)); }
  function stop() { run = false; cancelAnimationFrame(raf); var best = K.best("mangoes", score); K.msg("You caught " + score + " mangoes! Best: " + best + ". Watch out for the dry leaves 🍂."); K.stars(score >= 40 ? 3 : score >= 20 ? 2 : score >= 5 ? 1 : 0); if (score >= 20) K.cheer(); K.$("cm-go").hidden = false; }
  function go() { items = []; score = 0; misses = 0; run = true; last = 0; spawnT = 0; K.stars(0); K.$("cm-go").hidden = true; K.msg("Catch the mangoes! Do not catch the dry leaves."); raf = requestAnimationFrame(frame); }
  function moveTo(cx) { var r = svg.getBoundingClientRect(); bx = Math.max(50, Math.min(W - 50, (cx - r.left) / r.width * W)); if (!run) drawF(); }
  svg.addEventListener("pointermove", function (e) { moveTo(e.clientX); }); svg.addEventListener("pointerdown", function (e) { moveTo(e.clientX); });
  svg.addEventListener("touchmove", function (e) { e.preventDefault(); moveTo(e.touches[0].clientX); }, { passive: false });
  document.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") { bx = Math.max(50, bx - 40); e.preventDefault(); } if (e.key === "ArrowRight") { bx = Math.min(W - 50, bx + 40); e.preventDefault(); } if (!run) drawF(); });
  K.$("cm-go").addEventListener("click", go); K.$("cm-left").addEventListener("click", function () { bx = Math.max(50, bx - 60); if (!run) drawF(); }); K.$("cm-right").addEventListener("click", function () { bx = Math.min(W - 50, bx + 60); if (!run) drawF(); });
  K.muteButton(K.$("cm-tools")); score = 0; misses = 0; drawF(); K.msg("Press Start, then move the basket with your finger, the mouse or the arrow keys.");
})();
