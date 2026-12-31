/* Cricket batting: the bowler bowls; tap "Hit!" (or the space bar) when the ball reaches the bat.
   Good timing scores 4 or 6, fair timing 1 or 2, a miss on the stumps is out. Two overs, three wickets. */
(function () {
  var K = Kids, svg = K.$("cr-board"), runs, balls, wkts, ball = null, swing = 0, raf, last = 0, wait = 0, overText = "";
  function draw() {
    svg.innerHTML = "";
    K.svg("rect", { x: 0, y: 0, width: 600, height: 400, rx: 20, fill: "#6fbf4a" }, svg);
    K.svg("rect", { x: 230, y: 20, width: 140, height: 380, fill: "#d9c08a" }, svg);
    [[300, 40], [300, 360]].forEach(function (p) { for (var i = -1; i <= 1; i++) K.svg("rect", { x: p[0] + i * 10 - 2, y: p[1] - 18, width: 4, height: 28, fill: "#f3ead2", stroke: "#8a6a2a" }, svg); });
    K.svg("text", { x: 300, y: 80, "text-anchor": "middle", "font-size": 40 }, svg, "🏃");
    K.svg("text", { x: 300, y: 395, "text-anchor": "middle", "font-size": 46 }, svg, "🧍");
    var a = -30 + swing * 120; K.svg("rect", { x: 316, y: 330, width: 12, height: 60, rx: 5, fill: "#b8863a", transform: "rotate(" + a + " 322 380)" }, svg);
    if (ball) { K.svg("circle", { cx: ball.x, cy: ball.y, r: 9, fill: "#c0282d", stroke: "#fff", "stroke-width": 2 }, svg); }
    K.svg("text", { x: 20, y: 34, "font-size": 22, "font-weight": 700, fill: "#fff" }, svg, runs + "/" + wkts + "   Overs " + Math.floor(balls / 6) + "." + (balls % 6));
    if (overText) K.svg("text", { x: 300, y: 220, "text-anchor": "middle", "font-size": 44, "font-weight": 800, fill: "#fff", stroke: "#3a2a08", "stroke-width": 2 }, svg, overText);
  }
  function bowl() { if (balls >= 12 || wkts >= 3) return end(); overText = ""; var sp = 0.22 + Math.random() * 0.12 + balls * 0.006; ball = { x: 300 + K.rint(-25, 25), y: 90, vy: sp, vx: K.rint(-10, 10) / 1000, hit: false }; }
  function frame(t) { var dt = Math.min(40, t - (last || t)); last = t;
    if (swing > 0) swing = Math.max(0, swing - dt / 260);
    if (ball && !ball.hit) { ball.y += ball.vy * dt; ball.x += ball.vx * dt;
      if (ball.y > 395) { balls++; if (Math.abs(ball.x - 300) < 16) { wkts++; overText = "OUT! 🏏"; K.bad(); } else { overText = "Dot ball"; } ball = null; wait = 1100; } }
    else if (ball && ball.hit) { ball.x += ball.vx * dt; ball.y += ball.vy * dt; if (ball.y < -20 || ball.x < -20 || ball.x > 620) { ball = null; wait = 1100; } }
    else if (wait > 0) { wait -= dt; if (wait <= 0) bowl(); }
    draw(); if (balls < 12 && wkts < 3 || ball) raf = requestAnimationFrame(frame); else end();
  }
  function hit() {
    swing = 1; K.click(); if (!ball || ball.hit) return;
    var d = Math.abs(ball.y - 360); var r = d < 12 ? 6 : d < 24 ? 4 : d < 40 ? 2 : d < 60 ? 1 : -1;
    if (r < 0) return; runs += r; balls++; ball.hit = true; ball.vy = -0.5 - r * 0.05; ball.vx = (Math.random() - 0.5) * 0.8; overText = r === 6 ? "SIX! 🎉" : r === 4 ? "FOUR!" : r + (r === 1 ? " run" : " runs"); if (r >= 4) K.good(); else K.tone(500, 0.08, "triangle", 0.1);
  }
  function end() { cancelAnimationFrame(raf); ball = null; draw(); var best = K.best("cricket", runs); K.msg("Innings over: " + runs + " runs for " + wkts + " wickets in " + Math.floor(balls / 6) + "." + (balls % 6) + " overs. Best: " + best + "."); K.stars(runs >= 36 ? 3 : runs >= 20 ? 2 : runs >= 8 ? 1 : 0); if (runs >= 20) K.cheer(); K.$("cr-go").hidden = false; }
  function go() { runs = 0; balls = 0; wkts = 0; overText = ""; K.stars(0); K.$("cr-go").hidden = true; wait = 800; last = 0; K.msg("Watch the ball. Tap Hit! when it reaches your bat."); raf = requestAnimationFrame(frame); }
  K.$("cr-hit").addEventListener("pointerdown", function (e) { e.preventDefault(); hit(); });
  svg.addEventListener("pointerdown", function (e) { e.preventDefault(); hit(); });
  document.addEventListener("keydown", function (e) { if (e.key === " " || e.key === "Enter") { if (document.activeElement && document.activeElement.id === "cr-go") return; e.preventDefault(); hit(); } });
  K.$("cr-go").addEventListener("click", go); K.muteButton(K.$("cr-tools")); runs = 0; balls = 0; wkts = 0; draw(); K.msg("Press Start to face the bowler.");
})();
