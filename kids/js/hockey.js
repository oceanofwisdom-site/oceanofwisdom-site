/* Hockey dash: dribble the ball down the field past the defenders, then shoot into the goal.
   Move left and right with the buttons, the arrow keys or by dragging. */
(function () {
  var K = Kids, svg = K.$("hk-board"), lane, defs, dist, goals, tries, run = false, raf, last = 0, speed, shooting;
  var LX = [150, 300, 450];
  function draw() {
    svg.innerHTML = ""; K.svg("rect", { x: 0, y: 0, width: 600, height: 500, rx: 20, fill: "#2e7fbf" }, svg);
    for (var i = 0; i < 6; i++) K.svg("line", { x1: 40, y1: ((i * 100 + dist * 0.5) % 600) - 50, x2: 560, y2: ((i * 100 + dist * 0.5) % 600) - 50, stroke: "rgba(255,255,255,.25)", "stroke-width": 3 }, svg);
    var gy = 1400 - dist; if (gy > -80) { K.svg("rect", { x: 220, y: gy - 40, width: 160, height: 40, fill: "#fff", stroke: "#333", "stroke-width": 3 }, svg); K.svg("text", { x: 300, y: gy - 50, "text-anchor": "middle", "font-size": 22, fill: "#fff", "font-weight": 700 }, svg, "GOAL"); }
    defs.forEach(function (d) { var y = d.y - dist; if (y > -60 && y < 560) K.svg("text", { x: LX[d.lane], y: y, "text-anchor": "middle", "font-size": 52 }, svg, "🧍"); });
    K.svg("text", { x: LX[lane], y: 450, "text-anchor": "middle", "font-size": 56 }, svg, "🏑"); K.svg("circle", { cx: LX[lane] + 18, cy: 410, r: 9, fill: "#fff" }, svg);
    K.svg("text", { x: 20, y: 34, "font-size": 22, "font-weight": 700, fill: "#fff" }, svg, "Goals " + goals + " of " + tries);
  }
  function frame(t) { if (!run) return; var dt = Math.min(40, t - (last || t)); last = t; dist += speed * dt;
    var hitD = defs.some(function (d) { var y = d.y - dist; return d.lane === lane && y > 400 && y < 470; });
    if (hitD) { run = false; tries++; K.bad(); K.msg("A defender took the ball! Try again."); draw(); next(); return; }
    if (1400 - dist >= 440 && 1400 - dist < 470) { run = false; tries++; var ok = lane === 1 || Math.random() < 0.35; if (ok) { goals++; K.good(); K.msg("GOAL! 🏑"); } else { K.bad(); K.msg("Wide of the goal! Stay in the middle for the shot."); } draw(); next(); return; }
    draw(); raf = requestAnimationFrame(frame); }
  function next() { if (tries >= 5) { var best = K.best("hockey", goals); K.msg("Full time: " + goals + " goals from 5 runs. Best: " + best + "."); K.stars(goals >= 4 ? 3 : goals >= 2 ? 2 : goals ? 1 : 0); if (goals >= 3) K.cheer(); K.$("hk-go").hidden = false; return; } setTimeout(startRun, 1200); }
  function startRun() { dist = 0; lane = 1; speed = 0.22 + tries * 0.03; defs = []; for (var y = 650; y < 1300; y += K.rint(150, 230)) defs.push({ y: y, lane: K.rint(0, 2) }); run = true; last = 0; draw(); raf = requestAnimationFrame(frame); }
  function move(d) { lane = Math.max(0, Math.min(2, lane + d)); K.click(); if (!run) draw(); }
  K.$("hk-left").addEventListener("click", function () { move(-1); }); K.$("hk-right").addEventListener("click", function () { move(1); });
  document.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") { e.preventDefault(); move(-1); } if (e.key === "ArrowRight") { e.preventDefault(); move(1); } });
  svg.addEventListener("pointerdown", function (e) { var r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 600; lane = x < 225 ? 0 : x < 375 ? 1 : 2; if (!run) draw(); });
  K.$("hk-go").addEventListener("click", function () { goals = 0; tries = 0; K.stars(0); K.$("hk-go").hidden = true; K.msg("Dodge the defenders and reach the goal!"); startRun(); });
  K.muteButton(K.$("hk-tools")); lane = 1; defs = []; dist = 0; goals = 0; tries = 0; draw(); K.msg("Press Start, then dodge the defenders.");
})();
