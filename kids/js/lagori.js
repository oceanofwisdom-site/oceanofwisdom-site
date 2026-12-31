/* Lagori: throw the ball to knock down the pile of seven stones, then put the pile back together, biggest at the bottom, before the time runs out. */
(function () {
  var K = Kids, C = K.canvas("lg-c", 640, 420), g = C.g, stones, ball, drag = null, phase = "throw", timer = 0, built = 0, round = 0, score = 0, throws = 0, SIZES = [70, 62, 54, 46, 38, 30, 22];
  function pile() { stones = SIZES.map(function (w, i) { return { w: w, x: 470, y: 360 - i * 16, vx: 0, vy: 0, down: false, placed: true, i: i }; }); }
  function newBall() { ball = { x: 110, y: 330, vx: 0, vy: 0, fly: false }; }
  K.loop(function (dt) { if (ball.fly) { ball.vy += 800 * dt; ball.x += ball.vx * dt; ball.y += ball.vy * dt;
      stones.forEach(function (s) { if (!s.down && Math.abs(ball.x - s.x) < s.w / 2 + 12 && Math.abs(ball.y - s.y) < 18) { stones.forEach(function (t) { if (t.i >= s.i) { t.down = true; t.placed = false; t.vx = (Math.random() * 2 - 1) * 160 + ball.vx * 0.2; t.vy = -200 - Math.random() * 150; } }); K.tone(200, 0.12, "triangle"); } });
      if (ball.y > 440 || ball.x > 680) { ball.fly = false; throws++; var hit = stones.some(function (s) { return s.down; });
        if (hit) { phase = "build"; timer = 12; built = 0; K.msg("You knocked it down! Now tap the stones from biggest to smallest to build the pile again. Quick!"); }
        else if (throws >= 3) { K.msg("Three misses. Round over."); next(0); } else { K.msg("Missed! Try again (" + (3 - throws) + " throws left)."); newBall(); } } }
    stones.forEach(function (s) { if (s.down) { s.vy += 800 * dt; s.x += s.vx * dt; s.y += s.vy * dt; if (s.y > 395) { s.y = 395; s.vy = 0; s.vx *= 0.8; } s.x = Math.max(40, Math.min(610, s.x)); } });
    if (phase === "build") { timer -= dt; if (timer <= 0) { K.msg("Time's up! You built " + built + " of 7."); next(built); } }
    g.fillStyle = "#9fd8f5"; g.fillRect(0, 0, 640, 420); g.fillStyle = "#c9a86d"; g.fillRect(0, 370, 640, 50);
    stones.forEach(function (s) { g.fillStyle = s.placed ? "#8a8a8a" : "#a9a9a9"; g.strokeStyle = "#555"; g.lineWidth = 2; g.beginPath(); g.ellipse(s.x, s.y, s.w / 2, 8, 0, 0, 7); g.fill(); g.stroke(); if (phase === "build" && !s.placed && s.i === built) { g.strokeStyle = "#ffd23f"; g.lineWidth = 4; g.stroke(); } });
    if (drag) { g.strokeStyle = "rgba(0,0,0,.35)"; g.setLineDash([6, 6]); g.beginPath(); var vx = (ball.x - drag.x) * 4, vy = (ball.y - drag.y) * 4, x = ball.x, y = ball.y; g.moveTo(x, y); for (var k = 0; k < 30; k++) { x += vx * 0.03; vy += 800 * 0.03; y += vy * 0.03; g.lineTo(x, y); } g.stroke(); g.setLineDash([]); }
    g.fillStyle = "#e74c3c"; g.beginPath(); g.arc(ball.x, ball.y, 12, 0, 7); g.fill(); g.font = "50px serif"; g.textAlign = "center"; g.fillText("🧒🏾", 70, 370);
    if (phase === "build") K.text(g, Math.ceil(timer) + " s", 320, 60, 40, timer < 4 ? "#d0213a" : "#1d3557");
    K.text(g, "Score " + score + " · round " + Math.min(round + 1, 3) + " of 3", 620, 30, 17, "#1d3557", "right"); });
  function next(pts) { score += pts; round++; phase = "wait"; if (round >= 3) { var best = K.best("lagori", score); K.msg("Game over: " + score + " stones rebuilt in 3 rounds. Best: " + best + "."); K.stars(score >= 18 ? 3 : score >= 10 ? 2 : score >= 3 ? 1 : 0); if (score >= 10) K.cheer(); K.$("lg-go").hidden = false; return; }
    setTimeout(function () { pile(); newBall(); throws = 0; phase = "throw"; K.msg("Round " + (round + 1) + ": pull back from the ball and let go to throw."); }, 1500); }
  C.cv.addEventListener("pointerdown", function (e) { var p = C.pos(e);
    if (phase === "throw" && !ball.fly && Math.hypot(p.x - ball.x, p.y - ball.y) < 80) { drag = p; C.cv.setPointerCapture(e.pointerId); return; }
    if (phase === "build") { var s = stones.filter(function (t) { return !t.placed && Math.abs(p.x - t.x) < t.w / 2 + 10 && Math.abs(p.y - t.y) < 22; }).sort(function (a, b) { return a.i - b.i; })[0];
      if (!s) return; if (s.i !== built) { K.bad(); K.msg("Bigger stones first! Find the glowing one."); return; } s.placed = true; s.down = false; s.x = 470; s.y = 360 - s.i * 16; s.vx = s.vy = 0; built++; K.click();
      if (built === 7) { K.good(); K.msg("Lagori! You built the whole pile! 🎉"); next(7 + Math.ceil(timer / 3)); } } });
  C.cv.addEventListener("pointermove", function (e) { if (drag) drag = C.pos(e); });
  C.cv.addEventListener("pointerup", function () { if (!drag) return; ball.vx = (ball.x - drag.x) * 4; ball.vy = (ball.y - drag.y) * 4; if (Math.hypot(ball.vx, ball.vy) > 80) ball.fly = true; drag = null; });
  K.$("lg-go").addEventListener("click", function () { round = 0; score = 0; throws = 0; pile(); newBall(); phase = "throw"; K.stars(0); K.$("lg-go").hidden = true; K.msg("Pull back from the ball and let go to throw it at the pile!"); });
  pile(); newBall(); phase = "wait"; K.muteButton(K.$("lg-tools")); K.msg("Press Start to play Lagori.");
})();
