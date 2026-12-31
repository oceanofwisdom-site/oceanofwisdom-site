/* Kite flying: steer your kite through the sky to catch the stars and keep away from the birds. */
(function () {
  var K = Kids, C = K.canvas("kf-c", 640, 460), g = C.g, kite, tx, ty, stars, birds, run = false, time = 0, got = 0, hits = 0, t = 0;
  function reset() { kite = { x: 320, y: 200 }; tx = 320; ty = 200; stars = []; birds = []; time = 45; got = 0; hits = 0; }
  K.loop(function (dt) { t += dt; if (run) { time -= dt; var wind = Math.sin(t * 0.7) * 30; kite.x += (tx + wind - kite.x) * Math.min(1, dt * 3); kite.y += (ty - kite.y) * Math.min(1, dt * 3); kite.x = Math.max(30, Math.min(610, kite.x)); kite.y = Math.max(30, Math.min(360, kite.y));
      if (Math.random() < dt * 1.4) stars.push({ x: 660, y: 40 + Math.random() * 320, v: 90 + Math.random() * 60 }); if (Math.random() < dt * (0.5 + (45 - time) / 60)) birds.push({ x: 660, y: 40 + Math.random() * 320, v: 140 + Math.random() * 80 });
      stars.forEach(function (s) { s.x -= s.v * dt; if (!s.got && Math.hypot(s.x - kite.x, s.y - kite.y) < 34) { s.got = true; got++; K.tone(900, 0.06); } });
      birds.forEach(function (b) { b.x -= b.v * dt; if (!b.hit && Math.hypot(b.x - kite.x, b.y - kite.y) < 30) { b.hit = true; hits++; got = Math.max(0, got - 2); K.bad(); } });
      stars = stars.filter(function (s) { return s.x > -30 && !s.got; }); birds = birds.filter(function (b) { return b.x > -30; });
      if (time <= 0) { run = false; var best = K.best("kite-flying", got); K.msg("Time's up! You caught " + got + " stars. Best: " + best + "."); K.stars(got >= 25 ? 3 : got >= 15 ? 2 : got >= 5 ? 1 : 0); if (got >= 15) K.cheer(); K.$("kf-go").hidden = false; } }
    var sky = g.createLinearGradient(0, 0, 0, 460); sky.addColorStop(0, "#6ec3f0"); sky.addColorStop(1, "#d8f1ff"); g.fillStyle = sky; g.fillRect(0, 0, 640, 460);
    g.fillStyle = "#e9e4d8"; g.fillRect(0, 400, 640, 60); g.fillStyle = "#c0392b"; for (var i = 0; i < 8; i++) g.fillRect(i * 85, 380, 60, 30);
    g.strokeStyle = "rgba(60,40,20,.6)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(kite.x, kite.y + 30); g.quadraticCurveTo(kite.x - 40, 330, 320, 455); g.stroke();
    g.save(); g.translate(kite.x, kite.y); g.rotate(Math.sin(t * 2) * 0.15); g.fillStyle = "#e0802e"; g.beginPath(); g.moveTo(0, -32); g.lineTo(24, 0); g.lineTo(0, 32); g.lineTo(-24, 0); g.closePath(); g.fill(); g.strokeStyle = "#8a4a1a"; g.lineWidth = 2; g.stroke(); g.beginPath(); g.moveTo(0, -32); g.lineTo(0, 32); g.moveTo(-24, 0); g.lineTo(24, 0); g.stroke(); g.restore();
    stars.forEach(function (s) { g.font = "30px serif"; g.textAlign = "center"; g.fillText("⭐", s.x, s.y + 10); }); birds.forEach(function (b) { g.font = "32px serif"; g.fillText("🐦", b.x, b.y + 10); });
    K.text(g, "Stars " + got + " · " + Math.max(0, Math.ceil(time)) + " s", 620, 30, 20, "#1d3557", "right"); });
  function steer(e) { var p = C.pos(e); tx = p.x; ty = p.y; }
  C.cv.addEventListener("pointerdown", function (e) { e.preventDefault(); steer(e); }); C.cv.addEventListener("pointermove", function (e) { if (e.buttons || e.pointerType === "mouse") steer(e); });
  document.addEventListener("keydown", function (e) { var d = { ArrowUp: [0, -50], ArrowDown: [0, 50], ArrowLeft: [-50, 0], ArrowRight: [50, 0] }[e.key]; if (d) { e.preventDefault(); tx = kite.x + d[0]; ty = kite.y + d[1]; } });
  K.$("kf-go").addEventListener("click", function () { reset(); run = true; K.stars(0); K.$("kf-go").hidden = true; K.msg("Move the kite with your finger, the mouse or the arrow keys. Catch stars, dodge birds!"); });
  reset(); K.muteButton(K.$("kf-tools")); K.msg("Press Start to fly your kite.");
})();
