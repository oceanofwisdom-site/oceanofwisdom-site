/* Archery: the sight swings gently. Watch the wind, and tap to shoot when the sight is on the gold. Ten arrows. */
(function () {
  var K = Kids, C = K.canvas("ar-c", 600, 460), g = C.g, t = 0, arrows = [], score = 0, left = 10, wind = 0, flying = null, run = false;
  function newWind() { wind = Math.round((Math.random() * 2 - 1) * 10) / 10; }
  function aim() { return { x: 300 + Math.sin(t * 1.3) * 120 + Math.sin(t * 3.1) * 25, y: 220 + Math.cos(t * 1.7) * 90 }; }
  function ring(x, y) { var d = Math.hypot(x - 300, y - 220); return d < 18 ? 10 : d < 36 ? 9 : d < 54 ? 8 : d < 72 ? 7 : d < 90 ? 6 : d < 108 ? 5 : d < 126 ? 4 : d < 144 ? 3 : d < 162 ? 2 : d < 180 ? 1 : 0; }
  function shoot() { if (!run || flying || left <= 0) return; var a = aim(); flying = { x: a.x + wind * 40, y: a.y + 6, t: 0 }; K.tone(900, 0.06, "triangle", 0.08); }
  K.loop(function (dt) { t += dt * (run ? 1 : 0.4); if (flying) { flying.t += dt; if (flying.t > 0.35) { var s = ring(flying.x, flying.y); arrows.push([flying.x, flying.y]); score += s; left--; flying = null; K.tone(s >= 9 ? 880 : 300, 0.1);
      K.msg(s ? s + " points! " + (s === 10 ? "Bullseye! 🎯 " : "") + left + " arrows left." : "Missed the target! " + left + " arrows left."); newWind();
      if (!left) { run = false; var best = K.best("archery", score); K.msg("Finished: " + score + " points from 10 arrows. Best: " + best + "."); K.stars(score >= 80 ? 3 : score >= 55 ? 2 : score >= 30 ? 1 : 0); if (score >= 55) K.cheer(); K.$("ar-go").hidden = false; } } }
    g.fillStyle = "#9fd8f5"; g.fillRect(0, 0, 600, 460); g.fillStyle = "#6fbf4a"; g.fillRect(0, 380, 600, 80);
    var cols = ["#fff", "#fff", "#222", "#222", "#2a7fb0", "#2a7fb0", "#d0213a", "#d0213a", "#f2c12e", "#f2c12e"];
    for (var i = 0; i < 10; i++) { g.fillStyle = cols[i]; g.beginPath(); g.arc(300, 220, 180 - i * 18, 0, 7); g.fill(); g.strokeStyle = "#555"; g.lineWidth = 1; g.stroke(); }
    arrows.forEach(function (a) { g.fillStyle = "#3a2a08"; g.beginPath(); g.arc(a[0], a[1], 5, 0, 7); g.fill(); });
    var a = aim(); if (run && !flying) { g.strokeStyle = "#111"; g.lineWidth = 3; g.beginPath(); g.arc(a.x, a.y, 16, 0, 7); g.moveTo(a.x - 26, a.y); g.lineTo(a.x + 26, a.y); g.moveTo(a.x, a.y - 26); g.lineTo(a.x, a.y + 26); g.stroke(); }
    if (flying) { g.fillStyle = "#3a2a08"; var k = flying.t / 0.35; g.beginPath(); g.arc(flying.x, flying.y, 5 + 20 * (1 - k), 0, 7); g.fill(); }
    K.text(g, "Wind " + (wind === 0 ? "none" : (wind > 0 ? "→ " : "← ") + Math.abs(wind)), 90, 30, 20, "#1d3557"); K.text(g, "Score " + score + " · arrows " + left, 470, 30, 20, "#1d3557"); });
  C.cv.addEventListener("pointerdown", function (e) { e.preventDefault(); shoot(); }); document.addEventListener("keydown", function (e) { if (e.key === " ") { e.preventDefault(); shoot(); } });
  K.$("ar-go").addEventListener("click", function () { arrows = []; score = 0; left = 10; newWind(); run = true; K.stars(0); K.$("ar-go").hidden = true; K.msg("Tap (or press Space) when the sight is on the gold. The wind pushes the arrow!"); });
  K.muteButton(K.$("ar-tools")); K.msg("Press Start to pick up your bow.");
})();
