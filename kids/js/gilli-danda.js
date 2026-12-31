/* Gilli-danda: tap once to flip the gilli up, then tap again to hit it while it is high in the air. The higher it is when you hit, the further it flies. Three hits each turn. */
(function () {
  var K = Kids, C = K.canvas("gd-c", 640, 380), g = C.g, st = "wait", h = 0, vh = 0, x = 0, vx = 0, hits = 0, total = 0, best = 0, msg = "";
  function tap() { if (st === "wait" && hits < 3) { st = "up"; vh = 520; h = 0; K.tone(500, 0.05); return; }
    if (st === "up") { var power = Math.max(0, h) / 140; st = "fly"; vx = 140 + power * 520 * (0.85 + Math.random() * 0.3); x = 0; K.tone(240 + power * 400, 0.08, "triangle"); if (power < 0.25) { msg = "Too early: a short hit."; } else if (power > 0.85) msg = "What a hit! 💥"; else msg = "Good hit!"; } }
  K.loop(function (dt) { if (st === "up") { vh -= 1000 * dt; h += vh * dt; if (h <= 0) { st = "wait"; h = 0; msg = "Missed! Tap when it is high."; hits++; check(); } }
    if (st === "fly") { vx *= Math.pow(0.35, dt); x += vx * dt; if (vx < 15) { var m = Math.round(x / 10); total += m; hits++; best = Math.max(best, m); msg = m + " metres!" + (m > 55 ? " 🌟" : ""); st = "wait"; check(); } }
    g.fillStyle = "#9fd8f5"; g.fillRect(0, 0, 640, 380); g.fillStyle = "#c9a86d"; g.fillRect(0, 300, 640, 80);
    for (var m = 0; m <= 100; m += 20) { var mx = 90 + m * 5.2; g.fillStyle = "#8a5a1a"; g.fillRect(mx, 300, 2, 12); K.text(g, m + " m", mx, 330, 13, "#5a3a1a"); }
    g.font = "60px serif"; g.textAlign = "center"; g.fillText("🧒🏽", 60, 300); g.strokeStyle = "#8a5a1a"; g.lineWidth = 8; g.lineCap = "round"; g.beginPath(); g.moveTo(70, 270); g.lineTo(st === "fly" ? 125 : 105, st === "fly" ? 230 : 285); g.stroke();
    var gx = st === "fly" ? 95 + x / 10 * 5.2 : 95, gy = 296 - h * 0.9 - (st === "fly" ? Math.sin(Math.min(1, x / 300) * Math.PI) * 60 : 0); g.save(); g.translate(gx, gy); g.rotate(st === "up" || st === "fly" ? performance.now() / 80 : 0); g.fillStyle = "#b8793c"; g.fillRect(-14, -4, 28, 8); g.restore();
    K.text(g, "Hit " + Math.min(hits + 1, 3) + " of 3 · total " + total + " m", 620, 34, 18, "#1d3557", "right"); if (msg) K.text(g, msg, 320, 120, 30, "#d0213a"); });
  function check() { if (hits >= 3) { var b = K.best("gilli-danda", total); K.msg("Your three hits made " + total + " metres in all. Best: " + b + " m."); K.stars(total >= 150 ? 3 : total >= 90 ? 2 : total >= 40 ? 1 : 0); if (total >= 90) K.cheer(); K.$("gd-go").hidden = false; } else K.msg("Tap to flip the gilli up, then tap again to hit it!"); }
  C.cv.addEventListener("pointerdown", function (e) { e.preventDefault(); tap(); }); K.$("gd-hit").addEventListener("pointerdown", function (e) { e.preventDefault(); tap(); }); document.addEventListener("keydown", function (e) { if (e.key === " ") { e.preventDefault(); tap(); } });
  K.$("gd-go").addEventListener("click", function () { hits = 0; total = 0; msg = ""; st = "wait"; K.stars(0); K.$("gd-go").hidden = true; K.msg("Tap to flip the gilli up, then tap again to hit it high!"); });
  K.muteButton(K.$("gd-tools")); K.msg("Tap to flip the gilli up, then tap again to hit it while it is high in the air.");
})();
