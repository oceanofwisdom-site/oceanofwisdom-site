/* Calf maze: help the calf find the way to the hay. A new maze every time, made by this page. */
(function () {
  var K = Kids, svg = K.$("mz-board"), n = 6, walls, at, steps, done, trail;
  function gen() {
    walls = []; for (var i = 0; i < n * n; i++) walls.push([true, true, true, true]); // top, right, bottom, left
    var seen = {}, stack = [0]; seen[0] = 1;
    while (stack.length) {
      var c = stack[stack.length - 1], r = Math.floor(c / n), k = c % n, opts = [];
      [[-1, 0, 0, 2], [0, 1, 1, 3], [1, 0, 2, 0], [0, -1, 3, 1]].forEach(function (d) { var rr = r + d[0], kk = k + d[1], j = rr * n + kk; if (rr >= 0 && rr < n && kk >= 0 && kk < n && !seen[j]) opts.push([j, d[2], d[3]]); });
      if (!opts.length) { stack.pop(); continue; }
      var o = opts[K.rint(0, opts.length - 1)]; walls[c][o[1]] = false; walls[o[0]][o[2]] = false; seen[o[0]] = 1; stack.push(o[0]);
    }
  }
  function draw() {
    var s = 560 / n; svg.innerHTML = ""; K.svg("rect", { x: 0, y: 0, width: 600, height: 600, rx: 20, fill: "#e8f3d6" }, svg);
    trail.forEach(function (c) { K.svg("rect", { x: 20 + (c % n) * s + s * 0.2, y: 20 + Math.floor(c / n) * s + s * 0.2, width: s * 0.6, height: s * 0.6, rx: s * 0.3, fill: "#fbe9a8" }, svg); });
    walls.forEach(function (w, c) { var x = 20 + (c % n) * s, y = 20 + Math.floor(c / n) * s, L = function (a, b, cc, d) { K.svg("line", { x1: a, y1: b, x2: cc, y2: d, stroke: "#5a3a1a", "stroke-width": 5, "stroke-linecap": "round" }, svg); };
      if (w[0]) L(x, y, x + s, y); if (w[1]) L(x + s, y, x + s, y + s); if (w[2]) L(x, y + s, x + s, y + s); if (w[3]) L(x, y, x, y + s); });
    var em = function (c, t) { K.svg("text", { x: 20 + (c % n) * s + s / 2, y: 20 + Math.floor(c / n) * s + s * 0.72, "text-anchor": "middle", "font-size": s * 0.62 }, svg, t); };
    em(n * n - 1, "🌾"); em(at, "🐮");
    K.$("mz-info").textContent = "Steps: " + steps;
  }
  function move(d) {
    if (done) return; var dir = { up: 0, right: 1, down: 2, left: 3 }[d], step = [-n, 1, n, -1][dir];
    if (walls[at][dir]) { K.tone(180, 0.08, "sine", 0.08); return; }
    at += step; steps++; trail.push(at); K.click(); draw();
    if (at === n * n - 1) { done = true; K.msg("The calf found the hay in " + steps + " steps! Yum!"); K.cheer(); K.stars(3); }
  }
  function start() { gen(); at = 0; steps = 0; done = false; trail = [0]; K.stars(0); draw(); K.msg("Use the arrow buttons, the arrow keys, or swipe on the maze."); }
  ["up", "down", "left", "right"].forEach(function (d) { K.$("mz-" + d).addEventListener("click", function () { move(d); }); });
  document.addEventListener("keydown", function (e) { var m = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" }[e.key]; if (m && document.activeElement && document.activeElement.tagName !== "INPUT") { e.preventDefault(); move(m); } });
  var sx = null, sy = null;
  svg.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  svg.addEventListener("touchend", function (e) { if (sx == null) return; var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) > 24) move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up")); sx = null; });
  [].forEach.call(document.querySelectorAll("[data-n]"), function (b) { b.addEventListener("click", function () { n = +b.getAttribute("data-n"); [].forEach.call(document.querySelectorAll("[data-n]"), function (x) { x.setAttribute("aria-pressed", String(x === b)); }); start(); }); });
  K.$("mz-new").addEventListener("click", start);
  K.muteButton(K.$("mz-tools"));
  start();
})();
