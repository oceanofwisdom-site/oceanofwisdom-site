/* Basketball hoops: pull back from the ball and let go to throw it at the hoop. Ten throws. */
(function () {
  var K = Kids, C = K.canvas("bh-c", 600, 520), g = C.g, ball, drag = null, shots = 0, score = 0, run = false, hoop = { x: 470, y: 180 }, msgT = 0, pop = "";
  function newBall() { ball = { x: 110, y: 420, vx: 0, vy: 0, fly: false, scored: false }; hoop.y = 150 + Math.random() * 90; hoop.x = 430 + Math.random() * 80; }
  K.loop(function (dt) { if (ball.fly) { ball.vy += 900 * dt; var px = ball.x, py = ball.y; ball.x += ball.vx * dt; ball.y += ball.vy * dt;
      if (!ball.scored && py < hoop.y && ball.y >= hoop.y && Math.abs(ball.x - hoop.x) < 26) { ball.scored = true; score++; pop = "SCORE! 🏀"; msgT = 1; K.good(); }
      if (Math.abs(ball.x - (hoop.x - 34)) < 12 && Math.abs(ball.y - hoop.y) < 12) ball.vx = -Math.abs(ball.vx) * 0.6;
      if (ball.x > hoop.x + 40 && ball.y < hoop.y + 120 && ball.y > hoop.y - 130 && ball.x < hoop.x + 60) ball.vx = -Math.abs(ball.vx) * 0.5;
      if (ball.y > 540 || ball.x > 640 || ball.x < -40) { shots++; if (!ball.scored) { pop = "Missed!"; msgT = 0.8; } K.msg("Score " + score + " from " + shots + " throws."); if (shots >= 10) end(); else newBall(); } }
    msgT -= dt; g.fillStyle = "#f6e3c0"; g.fillRect(0, 0, 600, 520); g.fillStyle = "#d9a066"; g.fillRect(0, 450, 600, 70);
    g.fillStyle = "#fff"; g.fillRect(hoop.x + 30, hoop.y - 110, 12, 290); g.fillStyle = "#fff"; g.strokeStyle = "#d0213a"; g.lineWidth = 4; g.fillRect(hoop.x + 4, hoop.y - 80, 40, 80); g.strokeRect(hoop.x + 4, hoop.y - 80, 40, 80);
    g.strokeStyle = "#e0602e"; g.lineWidth = 6; g.beginPath(); g.moveTo(hoop.x - 34, hoop.y); g.lineTo(hoop.x + 30, hoop.y); g.stroke(); g.strokeStyle = "#fff"; g.lineWidth = 2; for (var i = 0; i < 5; i++) { g.beginPath(); g.moveTo(hoop.x - 30 + i * 14, hoop.y); g.lineTo(hoop.x - 22 + i * 10, hoop.y + 40); g.stroke(); }
    if (drag) { g.strokeStyle = "rgba(0,0,0,.35)"; g.setLineDash([6, 6]); g.beginPath(); var vx = (ball.x - drag.x) * 4.2, vy = (ball.y - drag.y) * 4.2, x = ball.x, y = ball.y; g.moveTo(x, y); for (var k = 0; k < 30; k++) { x += vx * 0.03; vy += 900 * 0.03; y += vy * 0.03; g.lineTo(x, y); } g.stroke(); g.setLineDash([]); }
    g.fillStyle = "#e0782e"; g.beginPath(); g.arc(ball.x, ball.y, 20, 0, 7); g.fill(); g.strokeStyle = "#5a2a0a"; g.lineWidth = 2; g.beginPath(); g.arc(ball.x, ball.y, 20, 0, 7); g.moveTo(ball.x - 20, ball.y); g.lineTo(ball.x + 20, ball.y); g.stroke();
    K.text(g, "Baskets " + score + " · throws " + shots + "/10", 20, 34, 20, "#3a2a08", "left"); if (msgT > 0) K.text(g, pop, 300, 90, 44, pop === "Missed!" ? "#888" : "#d0213a"); });
  C.cv.addEventListener("pointerdown", function (e) { if (!run || ball.fly) return; var p = C.pos(e); if (Math.hypot(p.x - ball.x, p.y - ball.y) < 90) { drag = p; C.cv.setPointerCapture(e.pointerId); } });
  C.cv.addEventListener("pointermove", function (e) { if (drag) drag = C.pos(e); });
  C.cv.addEventListener("pointerup", function () { if (!drag) return; ball.vx = (ball.x - drag.x) * 4.2; ball.vy = (ball.y - drag.y) * 4.2; if (Math.hypot(ball.vx, ball.vy) > 80) { ball.fly = true; K.tone(220, 0.08); } drag = null; });
  function end() { run = false; var best = K.best("basketball-hoops", score); K.msg("You scored " + score + " baskets from 10 throws! Best: " + best + "."); K.stars(score >= 7 ? 3 : score >= 4 ? 2 : score >= 1 ? 1 : 0); if (score >= 4) K.cheer(); K.$("bh-go").hidden = false; }
  K.$("bh-go").addEventListener("click", function () { shots = 0; score = 0; run = true; newBall(); K.stars(0); K.$("bh-go").hidden = true; K.msg("Pull back from the ball, aim, and let go to throw!"); });
  newBall(); K.muteButton(K.$("bh-tools")); K.msg("Press Start. Then drag back from the ball and let go.");
})();
