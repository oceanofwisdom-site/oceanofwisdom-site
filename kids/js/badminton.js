/* Badminton: move your player under the shuttle and it is hit back over the net. First to 7 points wins. */
(function () {
  var K = Kids, C = K.canvas("bd-c", 640, 400), g = C.g, me = 160, cpu = 480, sh, you = 0, them = 0, run = false, wait = 0, tx = 160;
  function serve(toCpu) { sh = { x: toCpu ? me : cpu, y: 220, vx: toCpu ? 300 : -300, vy: -520, live: true }; }
  K.loop(function (dt) { if (run) { me += Math.max(-300 * dt, Math.min(300 * dt, tx - me)); me = Math.max(40, Math.min(300, me));
      if (!sh) { wait -= dt; if (wait <= 0) serve(Math.random() < 0.5); }
      else { sh.vy += 520 * dt; sh.vx *= Math.pow(0.85, dt); sh.x += sh.vx * dt; sh.y += sh.vy * dt;
        var aimC = sh.vx > 0 ? sh.x + sh.vx * 0.6 : 480; cpu += Math.max(-260 * dt, Math.min(260 * dt, Math.max(360, Math.min(600, aimC)) - cpu));
        if (sh.y > 250 && sh.y < 300 && sh.vy > 0) { if (sh.x < 320 && Math.abs(sh.x - me) < 50) { sh.vx = 260 + Math.random() * 120; sh.vy = -520 - Math.random() * 80; K.tone(700, 0.04, "square", 0.05); } else if (sh.x > 320 && Math.abs(sh.x - cpu) < 46 && Math.random() > 0.08) { sh.vx = -(260 + Math.random() * 140); sh.vy = -520 - Math.random() * 80; K.tone(600, 0.04, "square", 0.05); } }
        if (sh.x > 312 && sh.x < 328 && sh.y > 250) sh.vx = -sh.vx * 0.3;
        if (sh.y > 360) { if (sh.x < 320) them++; else you++; (sh.x < 320 ? K.bad : K.good)(); sh = null; wait = 1; K.msg("You " + you + " – " + them + " Computer");
          if (you >= 7 || them >= 7) { run = false; var w = you > them; K.msg(w ? "You win " + you + "–" + them + "! 🏸" : "The computer wins " + them + "–" + you + ". Try again!"); if (w) { K.stars(you - them >= 4 ? 3 : 2); K.cheer(); } K.$("bd-go").hidden = false; } } } }
    g.fillStyle = "#2e7d4f"; g.fillRect(0, 0, 640, 400); g.fillStyle = "#3a9a62"; g.fillRect(0, 300, 640, 100); g.strokeStyle = "#fff"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 360); g.lineTo(640, 360); g.stroke();
    g.fillStyle = "#eee"; g.fillRect(318, 250, 4, 110); g.strokeStyle = "rgba(255,255,255,.7)"; for (var i = 0; i < 6; i++) { g.beginPath(); g.moveTo(300, 252 + i * 8); g.lineTo(340, 252 + i * 8); g.stroke(); }
    g.font = "54px serif"; g.textAlign = "center"; g.fillText("🧍", me, 352); g.fillText("🧍🏽", cpu, 352); g.strokeStyle = "#ffd23f"; g.lineWidth = 4; g.beginPath(); g.arc(me + 22, 290, 14, 0, 7); g.stroke(); g.beginPath(); g.arc(cpu - 22, 290, 14, 0, 7); g.stroke();
    if (sh) { g.fillStyle = "#fff"; g.beginPath(); g.arc(sh.x, sh.y, 7, 0, 7); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 2; g.beginPath(); g.moveTo(sh.x - 8, sh.y - 12); g.lineTo(sh.x, sh.y); g.lineTo(sh.x + 8, sh.y - 12); g.stroke(); }
    K.text(g, "You " + you + " – " + them + " Computer", 320, 40, 22); });
  C.cv.addEventListener("pointerdown", function (e) { tx = C.pos(e).x; }); C.cv.addEventListener("pointermove", function (e) { if (e.buttons || e.pointerType === "mouse") tx = C.pos(e).x; });
  document.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") { tx = me - 60; e.preventDefault(); } if (e.key === "ArrowRight") { tx = me + 60; e.preventDefault(); } });
  K.$("bd-l").addEventListener("pointerdown", function (e) { e.preventDefault(); tx = me - 80; }); K.$("bd-r").addEventListener("pointerdown", function (e) { e.preventDefault(); tx = me + 80; });
  K.$("bd-go").addEventListener("click", function () { you = 0; them = 0; sh = null; wait = 0.6; run = true; K.stars(0); K.$("bd-go").hidden = true; K.msg("Move under the shuttle to hit it back!"); });
  K.muteButton(K.$("bd-tools")); K.msg("Press Start, then move left and right under the shuttle.");
})();
