/* Tennis rally: move your racket under the ball to hit it back. First to 5 points wins. */
(function () {
  var K = Kids, svg = K.$("tn-board"), px = 300, cx = 300, ball, you, cpu, run = false, raf, last = 0, serveWait = 0;
  function draw() {
    svg.innerHTML = ""; K.svg("rect", { x: 0, y: 0, width: 600, height: 600, rx: 20, fill: "#2f8a4a" }, svg);
    K.svg("rect", { x: 80, y: 40, width: 440, height: 520, fill: "#3f9f58", stroke: "#fff", "stroke-width": 5 }, svg);
    K.svg("line", { x1: 60, y1: 300, x2: 540, y2: 300, stroke: "#eee", "stroke-width": 6, "stroke-dasharray": "6 4" }, svg);
    K.svg("rect", { x: cx - 45, y: 70, width: 90, height: 14, rx: 7, fill: "#e0802e" }, svg);
    K.svg("rect", { x: px - 45, y: 516, width: 90, height: 14, rx: 7, fill: "#2a6fb0" }, svg);
    if (ball) K.svg("circle", { cx: ball.x, cy: ball.y, r: 11, fill: "#e8f04a", stroke: "#a8b020", "stroke-width": 2 }, svg);
    K.svg("text", { x: 20, y: 30, "font-size": 22, "font-weight": 700, fill: "#fff" }, svg, "You " + you + " – " + cpu + " Computer");
  }
  function serve(toYou) { ball = { x: 300, y: toYou ? 120 : 480, vx: (Math.random() - 0.5) * 0.5, vy: toYou ? 0.32 : -0.32 }; }
  function point(youWon) { if (youWon) { you++; K.good(); K.msg("Your point!"); } else { cpu++; K.bad(); K.msg("The computer's point."); } ball = null;
    if (you >= 5 || cpu >= 5) { run = false; var w = you > cpu; K.msg(w ? "Game, set and match! You win " + you + "–" + cpu + "! 🎾" : "The computer wins " + cpu + "–" + you + ". Try again!"); if (w) { K.cheer(); K.stars(you - cpu >= 3 ? 3 : 2); } K.$("tn-go").hidden = false; draw(); return; } serveWait = 900; }
  function frame(t) { if (!run) return; var dt = Math.min(40, t - (last || t)); last = t;
    if (!ball) { serveWait -= dt; if (serveWait <= 0) serve(Math.random() < 0.5); }
    else { ball.x += ball.vx * dt; ball.y += ball.vy * dt; if (ball.x < 95 || ball.x > 505) { ball.vx = -ball.vx; ball.x = Math.max(95, Math.min(505, ball.x)); }
      var target = ball.vy < 0 ? ball.x : 300; cx += Math.max(-0.3 * dt, Math.min(0.3 * dt, target - cx)) * 0.9;
      if (ball.vy > 0 && ball.y >= 505 && ball.y < 530) { if (Math.abs(ball.x - px) < 58) { ball.vy = -(Math.abs(ball.vy) + 0.015); ball.vx = (ball.x - px) / 140; K.tone(520, 0.05, "square", 0.06); } }
      if (ball.vy < 0 && ball.y <= 95 && ball.y > 70) { if (Math.abs(ball.x - cx) < 52 && Math.random() > 0.06) { ball.vy = Math.abs(ball.vy) + 0.01; ball.vx = (Math.random() - 0.5) * 0.7; K.tone(440, 0.05, "square", 0.05); } }
      if (ball.y > 600) point(false); else if (ball.y < 0) point(true); }
    draw(); raf = requestAnimationFrame(frame); }
  function moveTo(cxp) { var r = svg.getBoundingClientRect(); px = Math.max(100, Math.min(500, (cxp - r.left) / r.width * 600)); }
  svg.addEventListener("pointermove", function (e) { moveTo(e.clientX); }); svg.addEventListener("pointerdown", function (e) { moveTo(e.clientX); });
  svg.addEventListener("touchmove", function (e) { e.preventDefault(); moveTo(e.touches[0].clientX); }, { passive: false });
  document.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") { px = Math.max(100, px - 35); e.preventDefault(); } if (e.key === "ArrowRight") { px = Math.min(500, px + 35); e.preventDefault(); } });
  K.$("tn-left").addEventListener("click", function () { px = Math.max(100, px - 50); }); K.$("tn-right").addEventListener("click", function () { px = Math.min(500, px + 50); });
  K.$("tn-go").addEventListener("click", function () { you = 0; cpu = 0; ball = null; serveWait = 600; run = true; last = 0; K.stars(0); K.$("tn-go").hidden = true; K.msg("Move your blue racket under the ball!"); raf = requestAnimationFrame(frame); });
  K.muteButton(K.$("tn-tools")); you = 0; cpu = 0; draw(); K.msg("Press Start to play. Move the racket with your finger, the mouse or the arrow keys.");
})();
