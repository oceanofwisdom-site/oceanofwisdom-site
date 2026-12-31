/* Running race: tap the two buttons one after the other, as fast as you can, to run 100 metres against three computer runners. */
(function () {
  var K = Kids, C = K.canvas("rr-c", 640, 360), g = C.g, me, cpus, run = false, last = "", t0 = 0, done = false, place = 0, count = 0;
  function reset() { me = { x: 0, v: 0 }; cpus = [0, 1, 2].map(function (i) { return { x: 0, top: 6.2 + i * 0.45 + Math.random() * 0.5 }; }); done = false; place = 0; }
  function step(k) { if (!run || done) return; if (k === last) { me.v *= 0.85; return; } last = k; me.v = Math.min(10.5, me.v + 0.9); K.tone(k === "L" ? 300 : 340, 0.03, "square", 0.04); }
  K.loop(function (dt) { if (run && !done) { if (count > 0) { count -= dt; if (count <= 0) { t0 = performance.now(); K.tone(880, 0.3); K.msg("GO! Tap left, right, left, right…"); } }
      else { me.v = Math.max(0, me.v - dt * 4.2); me.x += me.v * dt; cpus.forEach(function (c) { c.x += c.top * dt * (0.92 + Math.random() * 0.16); });
        if (me.x >= 100) { done = true; run = false; place = 1 + cpus.filter(function (c) { return c.x >= 100; }).length; var tm = ((performance.now() - t0) / 1000).toFixed(2); var best = K.best("running-race", +tm, true);
          K.msg("You finished " + ["", "1st 🥇", "2nd 🥈", "3rd 🥉", "4th"][place] + " in " + tm + " seconds! Best: " + best + " s."); K.stars(place === 1 ? 3 : place === 2 ? 2 : 1); if (place === 1) K.cheer(); K.$("rr-go").hidden = false; }
        else if (cpus.every(function (c) { return c.x >= 100; })) { done = true; run = false; K.msg("The computer runners all finished first. Tap faster next time!"); K.$("rr-go").hidden = false; } } }
    g.fillStyle = "#c0392b"; g.fillRect(0, 0, 640, 360); for (var l = 0; l < 4; l++) { g.strokeStyle = "#fff"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 60 + l * 75); g.lineTo(640, 60 + l * 75); g.stroke(); }
    g.fillStyle = "#fff"; for (var i = 0; i < 12; i++) g.fillRect(590, 60 + i * 25, 10, 12.5 * ((i % 2) + 0.01)); K.text(g, "FINISH", 595, 50, 16);
    var runners = [me].concat(cpus); runners.forEach(function (r, i) { var x = 30 + Math.min(100, r.x) / 100 * 560, y = 60 + i * 75 + 50; g.font = "44px serif"; g.textAlign = "center"; g.save(); g.translate(x, y); g.scale(-1, 1); g.fillText(i === 0 ? "🏃" : "🏃🏽", 0, 0); g.restore(); K.text(g, i === 0 ? "YOU" : "CPU " + i, 22, y - 22, 13, i === 0 ? "#ffd23f" : "#fff", "left"); });
    if (run && count > 0) K.text(g, String(Math.ceil(count)), 320, 200, 90, "#ffd23f"); K.text(g, Math.min(100, me.x).toFixed(0) + " m", 600, 345, 18, "#fff", "right"); });
  ["rr-l", "rr-r"].forEach(function (id) { var b = K.$(id); b.addEventListener("pointerdown", function (e) { e.preventDefault(); step(id === "rr-l" ? "L" : "R"); }); });
  document.addEventListener("keydown", function (e) { if (e.repeat) return; if (e.key === "ArrowLeft" || e.key === "a") { e.preventDefault(); step("L"); } if (e.key === "ArrowRight" || e.key === "d") { e.preventDefault(); step("R"); } });
  K.$("rr-go").addEventListener("click", function () { reset(); run = true; count = 3; last = ""; K.stars(0); K.$("rr-go").hidden = true; K.msg("Get ready…"); });
  reset(); K.muteButton(K.$("rr-tools")); K.msg("Press Start. Then tap LEFT and RIGHT, one after the other, as fast as you can!");
})();
