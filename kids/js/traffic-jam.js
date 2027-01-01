/* Traffic Jam: slide the cars and lorries up and down or left and right to let the red car drive out of the gate. */
(function () {
  var K = Kids, svg = K.$("tj-svg"), N = 6, S = 60, cars = [], moves = 0, won = false, level = 0;
  var COLS = ["#2e86de", "#27ae60", "#f1c40f", "#8e44ad", "#e67e22", "#16a085", "#fd79a8", "#636e72", "#00b894", "#6c5ce7"];
  function occ(skip) { var g = []; for (var i = 0; i < N * N; i++) g.push(-1); cars.forEach(function (c, k) { if (k === skip) return; for (var j = 0; j < c.len; j++) g[(c.r + (c.h ? 0 : j)) * N + c.c + (c.h ? j : 0)] = k; }); return g; }
  function canPlace(c, g) { for (var j = 0; j < c.len; j++) { var r = c.r + (c.h ? 0 : j), cc = c.c + (c.h ? j : 0); if (r < 0 || cc < 0 || r >= N || cc >= N || g[r * N + cc] >= 0) return false; } return true; }
  function make() {
    for (var tries = 0; tries < 200; tries++) {
      cars = [{ r: 2, c: 4, len: 2, h: true, red: true }]; var want = 7 + Math.min(level, 4);
      for (var t = 0; t < 300 && cars.length < want; t++) { var h = Math.random() < 0.5, len = Math.random() < 0.7 ? 2 : 3, c = { r: K.rint(0, N - 1), c: K.rint(0, N - 1), len: len, h: h }; if (h && c.r === 2) continue; if (canPlace(c, occ(-1))) cars.push(c); }
      // mix it up with many random moves backwards from the finish: every puzzle made this way can be solved
      for (var m = 0; m < 400; m++) { var k = K.rint(0, cars.length - 1), d = Math.random() < 0.5 ? -1 : 1, cc = cars[k], nc = { r: cc.r + (cc.h ? 0 : d), c: cc.c + (cc.h ? d : 0), len: cc.len, h: cc.h }; if (canPlace(nc, occ(k))) { cc.r = nc.r; cc.c = nc.c; } }
      var red = cars[0], g = occ(0), blocked = 0; for (var x = red.c + 2; x < N; x++) if (g[2 * N + x] >= 0) blocked++;
      if (red.c <= 2 && blocked >= Math.min(2, 1 + Math.floor(level / 2))) break;
    }
    moves = 0; won = false; draw(); K.msg("Puzzle " + (level + 1) + ": slide the cars so the red car can drive out of the gate on the right.");
  }
  function draw() {
    svg.innerHTML = "";
    K.svg("rect", { x: 0, y: 0, width: N * S + 20, height: N * S + 20, rx: 14, fill: "#555e66" }, svg);
    for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) K.svg("rect", { x: 10 + c * S + 2, y: 10 + r * S + 2, width: S - 4, height: S - 4, rx: 6, fill: "#7b858e" }, svg);
    K.svg("rect", { x: N * S + 10, y: 10 + 2 * S + 6, width: 12, height: S - 12, fill: "#ffd23f" }, svg);
    cars.forEach(function (c, k) {
      var x = 10 + c.c * S + 5, y = 10 + c.r * S + 5, w = (c.h ? c.len * S : S) - 10, h = (c.h ? S : c.len * S) - 10, gr = K.svg("g", { "data-k": k, style: "cursor:grab", role: "button", tabindex: 0, "aria-label": c.red ? "the red car" : "a " + (c.len === 3 ? "lorry" : "car") }, svg);
      K.svg("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: c.red ? "#e74c3c" : COLS[k % COLS.length], stroke: "rgba(0,0,0,.35)", "stroke-width": 3 }, gr);
      K.svg("rect", { x: x + (c.h ? w * 0.6 : 8), y: y + (c.h ? 8 : h * 0.6), width: c.h ? w * 0.22 : w - 16, height: c.h ? h - 16 : h * 0.22, rx: 5, fill: "rgba(255,255,255,.55)" }, gr);
      K.svg("text", { x: x + w / 2, y: y + h / 2 + 10, "text-anchor": "middle", "font-size": 28 }, gr, c.red ? "🚗" : c.len === 3 ? "🚚" : "");
      gr.addEventListener("pointerdown", function (e) { start(e, k); });
      gr.addEventListener("keydown", function (e) { var d = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key]; if (d) { e.preventDefault(); step(k, d); } });
    });
  }
  var drag = null;
  function pt(e) { var r = svg.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * (N * S + 20), y: (e.clientY - r.top) / r.height * (N * S + 20) }; }
  function start(e, k) { if (won) return; e.preventDefault(); drag = { k: k, p: pt(e), moved: 0 }; svg.setPointerCapture && svg.setPointerCapture(e.pointerId); }
  svg.addEventListener("pointermove", function (e) { if (!drag) return; var p = pt(e), c = cars[drag.k], d = c.h ? p.x - drag.p.x : p.y - drag.p.y;
    while (d > S * 0.55) { if (!step(drag.k, 1, true)) break; drag.p = c.h ? { x: drag.p.x + S, y: drag.p.y } : { x: drag.p.x, y: drag.p.y + S }; d -= S; }
    while (d < -S * 0.55) { if (!step(drag.k, -1, true)) break; drag.p = c.h ? { x: drag.p.x - S, y: drag.p.y } : { x: drag.p.x, y: drag.p.y - S }; d += S; } });
  window.addEventListener("pointerup", function () { if (drag && drag.moved) { moves++; K.msg("Moves: " + moves); } drag = null; check(); });
  function step(k, d, dragging) {
    var c = cars[k], nc = { r: c.r + (c.h ? 0 : d), c: c.c + (c.h ? d : 0), len: c.len, h: c.h };
    if (!canPlace(nc, occ(k))) return false; c.r = nc.r; c.c = nc.c; K.tone(300 + k * 30, 0.04, "triangle", 0.05); if (dragging) drag.moved++; else { moves++; check(); } draw();
    if (!dragging) { var el = svg.querySelector('g[data-k="' + k + '"]'); if (el) el.focus(); }   // keep the keyboard on the same car
    return true;
  }
  function check() { var red = cars[0]; if (!won && red.c + red.len === N) { won = true; K.stars(moves <= 15 ? 3 : moves <= 30 ? 2 : 1); K.cheer(); K.msg("The red car is out in " + moves + " moves! 🚗💨 Next puzzle coming…"); level++; setTimeout(make, 1800); } }
  K.$("tj-new").addEventListener("click", make);
  make(); K.muteButton(K.$("tj-tools"));
})();
