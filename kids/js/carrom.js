/* Carrom: slide the striker, aim, and flick it to knock the coins into the four corner pockets. Ten strikes. */
(function () {
  var K = Kids, C = K.canvas("cr2-c", 560, 560), g = C.g, coins, st, aimA = -Math.PI / 2, power = 0, mode = "place", shots = 0, potted = 0, R = 13, SR = 18, POCK = [[40, 40], [520, 40], [40, 520], [520, 520]];
  function rack() { coins = []; var cols = ["#f3e6c8", "#2b1d14"]; coins.push({ x: 280, y: 280, vx: 0, vy: 0, r: R, c: "#d0213a", in: false });
    for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; coins.push({ x: 280 + Math.cos(a) * 27, y: 280 + Math.sin(a) * 27, vx: 0, vy: 0, r: R, c: cols[i % 2], in: false }); }
    for (i = 0; i < 12; i++) { a = i * Math.PI / 6 + Math.PI / 12; coins.push({ x: 280 + Math.cos(a) * 54, y: 280 + Math.sin(a) * 54, vx: 0, vy: 0, r: R, c: cols[(i + 1) % 2], in: false }); } }
  function newStriker() { st = { x: 280, y: 470, vx: 0, vy: 0, r: SR, c: "#e8d9b0", in: false }; mode = "place"; }
  function moving() { return [st].concat(coins).some(function (o) { return !o.in && Math.hypot(o.vx, o.vy) > 8; }); }
  K.loop(function (dt) { if (mode === "roll") { for (var k = 0; k < 4; k++) step(dt / 4); if (!moving()) { [st].concat(coins).forEach(function (o) { o.vx = o.vy = 0; }); shots++; var left = coins.filter(function (c) { return !c.in; }).length;
        K.msg("Coins pocketed: " + potted + ". Strikes left: " + (10 - shots) + "."); if (shots >= 10 || !left) end(); else newStriker(); } }
    if (mode === "power") { power += dt * 1.2; if (power > 2) power = 0; }
    g.fillStyle = "#6b3f16"; g.fillRect(0, 0, 560, 560); g.fillStyle = "#f2d79b"; g.fillRect(24, 24, 512, 512);
    POCK.forEach(function (p) { g.fillStyle = "#1a1008"; g.beginPath(); g.arc(p[0], p[1], 24, 0, 7); g.fill(); });
    g.strokeStyle = "#8a5a1a"; g.lineWidth = 2; g.beginPath(); g.arc(280, 280, 70, 0, 7); g.stroke(); g.strokeRect(110, 448, 340, 44); g.strokeRect(110, 68, 340, 44);
    coins.forEach(function (c) { if (c.in) return; g.fillStyle = c.c; g.beginPath(); g.arc(c.x, c.y, c.r, 0, 7); g.fill(); g.strokeStyle = "rgba(0,0,0,.35)"; g.lineWidth = 2; g.stroke(); });
    if (!st.in) { g.fillStyle = st.c; g.beginPath(); g.arc(st.x, st.y, st.r, 0, 7); g.fill(); g.strokeStyle = "#5a3a1a"; g.lineWidth = 3; g.stroke(); }
    if (mode === "aim" || mode === "power") { g.strokeStyle = "rgba(208,33,58,.8)"; g.lineWidth = 3; g.setLineDash([8, 6]); g.beginPath(); g.moveTo(st.x, st.y); g.lineTo(st.x + Math.cos(aimA) * 160, st.y + Math.sin(aimA) * 160); g.stroke(); g.setLineDash([]); }
    if (mode === "power") { var p = power > 1 ? 2 - power : power; g.fillStyle = "rgba(0,0,0,.4)"; g.fillRect(40, 540, 200, 12); g.fillStyle = "#ff8a3d"; g.fillRect(40, 540, p * 200, 12); }
    K.text(g, "Pocketed " + potted + " · strikes " + (10 - shots), 540, 18, 15, "#fff", "right"); });
  function step(dt) { var all = [st].concat(coins).filter(function (o) { return !o.in; });
    all.forEach(function (o) { o.x += o.vx * dt; o.y += o.vy * dt; o.vx *= Math.pow(0.3, dt); o.vy *= Math.pow(0.3, dt);
      if (o.x < 24 + o.r) { o.x = 24 + o.r; o.vx = Math.abs(o.vx) * 0.8; } if (o.x > 536 - o.r) { o.x = 536 - o.r; o.vx = -Math.abs(o.vx) * 0.8; } if (o.y < 24 + o.r) { o.y = 24 + o.r; o.vy = Math.abs(o.vy) * 0.8; } if (o.y > 536 - o.r) { o.y = 536 - o.r; o.vy = -Math.abs(o.vy) * 0.8; }
      POCK.forEach(function (p) { if (Math.hypot(o.x - p[0], o.y - p[1]) < 24) { o.in = true; o.vx = o.vy = 0; if (o !== st) { potted++; K.good(); } else K.bad(); } }); });
    for (var i = 0; i < all.length; i++) for (var j = i + 1; j < all.length; j++) { var a = all[i], b = all[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), m = a.r + b.r; if (d > 0 && d < m) { var nx = dx / d, ny = dy / d, ov = (m - d) / 2; a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov;
        var ma = a.r * a.r, mb = b.r * b.r, va = a.vx * nx + a.vy * ny, vb = b.vx * nx + b.vy * ny, pa = (va * (ma - mb) + 2 * mb * vb) / (ma + mb), pb = (vb * (mb - ma) + 2 * ma * va) / (ma + mb); a.vx += (pa - va) * nx; a.vy += (pa - va) * ny; b.vx += (pb - vb) * nx; b.vy += (pb - vb) * ny; } } }
  function tap(e) { var p = C.pos(e); if (mode === "place") { st.x = Math.max(128, Math.min(432, p.x)); if (p.y < 440) { mode = "aim"; aimA = Math.atan2(p.y - st.y, p.x - st.x); K.msg("Aim set. Tap again to start the power bar, and once more to strike!"); } else K.msg("Slide the striker along its line, then tap the board where you want to aim."); return; }
    if (mode === "aim") { aimA = Math.atan2(p.y - st.y, p.x - st.x); mode = "power"; power = 0; return; }
    if (mode === "power") { var pw = power > 1 ? 2 - power : power, sp = 250 + pw * 900; st.vx = Math.cos(aimA) * sp; st.vy = Math.sin(aimA) * sp; mode = "roll"; K.tone(300, 0.06, "triangle"); } }
  C.cv.addEventListener("pointerdown", function (e) { e.preventDefault(); if (mode !== "over" && mode !== "roll") tap(e); });
  C.cv.addEventListener("pointermove", function (e) { if (mode === "aim") { var p = C.pos(e); aimA = Math.atan2(p.y - st.y, p.x - st.x); } else if (mode === "place" && e.buttons) st.x = Math.max(128, Math.min(432, C.pos(e).x)); });
  function end() { mode = "over"; var best = K.best("carrom", potted); K.msg("You pocketed " + potted + " coins in " + shots + " strikes! Best: " + best + "."); K.stars(potted >= 8 ? 3 : potted >= 4 ? 2 : potted >= 1 ? 1 : 0); if (potted >= 4) K.cheer(); K.$("cr2-go").hidden = false; }
  K.$("cr2-go").addEventListener("click", function () { shots = 0; potted = 0; rack(); newStriker(); K.stars(0); K.$("cr2-go").hidden = true; K.msg("Slide the striker along the bottom line, then tap where to aim."); });
  rack(); newStriker(); mode = "over"; K.muteButton(K.$("cr2-tools")); K.msg("Press Start to play carrom.");
})();
