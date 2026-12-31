/* Kabaddi raid: cross into the other half, tag as many defenders as you can, and get back over the middle line before your breath runs out. */
(function () {
  var K = Kids, C = K.canvas("kb-c", 640, 420), g = C.g, me, defs, target = null, run = false, breath = 0, tagged, raids = 0, points = 0, phase = "home";
  function reset() { me = { x: 140, y: 210 }; defs = [0, 1, 2, 3, 4].map(function (i) { return { x: 480 + (i % 2) * 70, y: 70 + i * 70, tag: false, vx: 0, vy: 0 }; }); tagged = 0; phase = "home"; breath = 0; target = null; }
  K.loop(function (dt) { if (run) {
      if (target) { var dx = target.x - me.x, dy = target.y - me.y, d = Math.hypot(dx, dy); if (d > 4) { var sp = 230 * dt; me.x += dx / d * Math.min(sp, d); me.y += dy / d * Math.min(sp, d); } }
      me.x = Math.max(20, Math.min(620, me.x)); me.y = Math.max(30, Math.min(400, me.y));
      if (phase === "home" && me.x > 320) { phase = "raid"; breath = 6; K.msg("Kabaddi, kabaddi, kabaddi… Tag the defenders, then run back!"); }
      if (phase === "raid") { breath -= dt; var near = 0;
        defs.forEach(function (df) { var dx = me.x - df.x, dy = me.y - df.y, d = Math.hypot(dx, dy) || 1; if (d < 34 && !df.tag) { df.tag = true; tagged++; K.good(); }
          var chase = d < 150 ? 120 : 30; df.x += dx / d * chase * dt * (0.6 + Math.random() * 0.4); df.y += dy / d * chase * dt * (0.6 + Math.random() * 0.4); df.x = Math.max(335, Math.min(620, df.x)); df.y = Math.max(30, Math.min(400, df.y)); if (d < 30) near++; });
        if (near >= 2) end(false, "Two defenders held you. Out! The raid scores nothing."); else if (breath <= 0) end(false, "Out of breath before getting back! The raid scores nothing.");
        if (me.x < 320) end(true, tagged ? "Back safe! " + tagged + " point" + (tagged > 1 ? "s" : "") + " for tagging " + tagged + " defender" + (tagged > 1 ? "s" : "") + "." : "Back safe, but you tagged no one."); } }
    g.fillStyle = "#c88a4b"; g.fillRect(0, 0, 640, 420); g.strokeStyle = "#fff"; g.lineWidth = 4; g.strokeRect(10, 20, 620, 390); g.beginPath(); g.moveTo(320, 20); g.lineTo(320, 410); g.stroke(); g.setLineDash([8, 8]); g.beginPath(); g.moveTo(420, 20); g.lineTo(420, 410); g.stroke(); g.setLineDash([]);
    defs.forEach(function (df) { g.font = "40px serif"; g.textAlign = "center"; g.globalAlpha = df.tag ? 0.45 : 1; g.fillText("🧍🏾", df.x, df.y + 14); g.globalAlpha = 1; if (df.tag) K.text(g, "✓", df.x + 18, df.y - 14, 20, "#fff"); });
    g.font = "44px serif"; g.fillText("🏃🏽", me.x, me.y + 16);
    if (phase === "raid") { g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(20, 26, 200, 18); g.fillStyle = breath > 2 ? "#9ccc3a" : "#ff5252"; g.fillRect(20, 26, Math.max(0, breath / 6) * 200, 18); K.text(g, "Breath", 120, 41, 13, "#fff"); }
    K.text(g, "Points " + points + " · raid " + Math.min(raids + 1, 5) + " of 5", 620, 42, 17, "#fff", "right"); });
  function end(safe, text) { if (phase !== "raid") return; phase = "done"; raids++; if (safe) points += tagged; else K.bad(); K.msg(text);
    if (raids >= 5) { run = false; var best = K.best("kabaddi", points); K.msg(text + " Game over: " + points + " points from 5 raids. Best: " + best + "."); K.stars(points >= 8 ? 3 : points >= 4 ? 2 : points >= 1 ? 1 : 0); if (points >= 4) K.cheer(); K.$("kb-go").hidden = false; } else setTimeout(function () { reset(); K.msg("Raid " + (raids + 1) + ": cross the middle line when you are ready."); }, 1400); }
  function steer(e) { if (!run) return; target = C.pos(e); }
  C.cv.addEventListener("pointerdown", function (e) { e.preventDefault(); steer(e); C.cv.setPointerCapture(e.pointerId); }); C.cv.addEventListener("pointermove", function (e) { if (e.buttons) steer(e); });
  document.addEventListener("keydown", function (e) { var d = { ArrowUp: [0, -60], ArrowDown: [0, 60], ArrowLeft: [-60, 0], ArrowRight: [60, 0] }[e.key]; if (d && run) { e.preventDefault(); target = { x: me.x + d[0], y: me.y + d[1] }; } });
  K.$("kb-go").addEventListener("click", function () { raids = 0; points = 0; reset(); run = true; K.stars(0); K.$("kb-go").hidden = true; K.msg("Tap or drag where you want to run. Cross the middle line to start your raid!"); });
  reset(); K.muteButton(K.$("kb-tools")); K.msg("Press Start. Then tap or drag to run.");
})();
