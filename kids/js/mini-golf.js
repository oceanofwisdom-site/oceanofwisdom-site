/* Mini golf: pull back from the ball and let go to putt it into the hole. Three holes, in as few putts as you can. */
(function () {
  var K = Kids, C = K.canvas("mg-c", 600, 460), g = C.g, hole = 0, ball, drag = null, strokes = 0, total = 0, moving = false, done = false;
  var HOLES = [{ b: [100, 380], h: [500, 90], w: [[250, 150, 20, 220]] }, { b: [90, 90], h: [510, 380], w: [[200, 0, 20, 300], [380, 160, 20, 300]] }, { b: [300, 410], h: [300, 70], w: [[150, 220, 300, 20], [60, 120, 160, 20], [380, 120, 160, 20]] }];
  function load() { var H = HOLES[hole]; ball = { x: H.b[0], y: H.b[1], vx: 0, vy: 0 }; strokes = 0; moving = false; K.msg("Hole " + (hole + 1) + " of 3: pull back from the ball and let go to putt."); }
  K.loop(function (dt) { var H = HOLES[hole]; if (moving) { for (var k = 0; k < 4; k++) { var d = dt / 4; ball.x += ball.vx * d; ball.y += ball.vy * d; ball.vx *= Math.pow(0.45, d); ball.vy *= Math.pow(0.45, d);
        if (ball.x < 30) { ball.x = 30; ball.vx = Math.abs(ball.vx) * 0.8; } if (ball.x > 570) { ball.x = 570; ball.vx = -Math.abs(ball.vx) * 0.8; } if (ball.y < 30) { ball.y = 30; ball.vy = Math.abs(ball.vy) * 0.8; } if (ball.y > 430) { ball.y = 430; ball.vy = -Math.abs(ball.vy) * 0.8; }
        H.w.forEach(function (w) { if (ball.x > w[0] - 9 && ball.x < w[0] + w[2] + 9 && ball.y > w[1] - 9 && ball.y < w[1] + w[3] + 9) { var dl = ball.x - (w[0] - 9), dr = w[0] + w[2] + 9 - ball.x, du = ball.y - (w[1] - 9), dd = w[1] + w[3] + 9 - ball.y, m = Math.min(dl, dr, du, dd);
            if (m === dl) { ball.x = w[0] - 9; ball.vx = -Math.abs(ball.vx) * 0.8; } else if (m === dr) { ball.x = w[0] + w[2] + 9; ball.vx = Math.abs(ball.vx) * 0.8; } else if (m === du) { ball.y = w[1] - 9; ball.vy = -Math.abs(ball.vy) * 0.8; } else { ball.y = w[1] + w[3] + 9; ball.vy = Math.abs(ball.vy) * 0.8; } } });
        if (Math.hypot(ball.x - H.h[0], ball.y - H.h[1]) < 16 && Math.hypot(ball.vx, ball.vy) < 420) { moving = false; total += strokes; K.good(); K.msg("In the hole in " + strokes + " putt" + (strokes > 1 ? "s" : "") + "! ⛳");
          if (hole === 2) { done = true; var best = K.best("mini-golf", total, true); K.msg("All three holes in " + total + " putts! Best: " + best + "."); K.stars(total <= 6 ? 3 : total <= 10 ? 2 : 1); K.cheer(); K.$("mg-go").hidden = false; } else setTimeout(function () { hole++; load(); }, 1300); return; } }
      if (Math.hypot(ball.vx, ball.vy) < 6) { moving = false; ball.vx = ball.vy = 0; } }
    g.fillStyle = "#2e8b3d"; g.fillRect(0, 0, 600, 460); g.fillStyle = "#4caf50"; g.fillRect(20, 20, 560, 420); g.fillStyle = "#8a5a1a"; H.w.forEach(function (w) { g.fillRect(w[0], w[1], w[2], w[3]); });
    g.fillStyle = "#111"; g.beginPath(); g.arc(H.h[0], H.h[1], 14, 0, 7); g.fill(); g.strokeStyle = "#ddd"; g.lineWidth = 3; g.beginPath(); g.moveTo(H.h[0], H.h[1]); g.lineTo(H.h[0], H.h[1] - 50); g.stroke(); g.fillStyle = "#d0213a"; g.beginPath(); g.moveTo(H.h[0], H.h[1] - 50); g.lineTo(H.h[0] + 26, H.h[1] - 42); g.lineTo(H.h[0], H.h[1] - 34); g.fill();
    if (drag) { var dx = ball.x - drag.x, dy = ball.y - drag.y; g.strokeStyle = "rgba(255,255,255,.8)"; g.setLineDash([6, 6]); g.lineWidth = 3; g.beginPath(); g.moveTo(ball.x, ball.y); g.lineTo(ball.x + dx, ball.y + dy); g.stroke(); g.setLineDash([]); }
    if (!done || true) { g.fillStyle = "#fff"; g.beginPath(); g.arc(ball.x, ball.y, 9, 0, 7); g.fill(); g.strokeStyle = "#aaa"; g.lineWidth = 1; g.stroke(); }
    K.text(g, "Hole " + (hole + 1) + "/3 · putts " + strokes + " · total " + total, 580, 15, 14, "#fff", "right"); });
  C.cv.addEventListener("pointerdown", function (e) { if (moving || done) return; var p = C.pos(e); if (Math.hypot(p.x - ball.x, p.y - ball.y) < 90) { drag = p; C.cv.setPointerCapture(e.pointerId); } });
  C.cv.addEventListener("pointermove", function (e) { if (drag) drag = C.pos(e); });
  C.cv.addEventListener("pointerup", function () { if (!drag) return; var vx = (ball.x - drag.x) * 4, vy = (ball.y - drag.y) * 4, sp = Math.hypot(vx, vy); drag = null; if (sp < 40) return; if (sp > 900) { vx *= 900 / sp; vy *= 900 / sp; } ball.vx = vx; ball.vy = vy; moving = true; strokes++; K.tone(400, 0.05); });
  K.$("mg-go").addEventListener("click", function () { hole = 0; total = 0; done = false; K.stars(0); K.$("mg-go").hidden = true; load(); });
  load(); K.muteButton(K.$("mg-tools"));
})();
