/* Falling notes: tap each lane when its note reaches the line, and the tune plays on a real recorded instrument. */
(function () {
  var K = Kids, svg = K.$("fn-board"), lanes = 4, NOTE = [60, 62, 64, 67], NAMES = ["Sa", "Re", "Ga", "Pa"], COL = ["#d9443a", "#e0b52e", "#3f8a1c", "#2a7fb0"];
  var TUNES = [["Easy", [0, 1, 2, 0, 0, 1, 2, 0, 2, 3, 2, 3, 2, 1, 0, 1, 2, 3, 2, 1, 0]], ["Faster", [0, 2, 1, 3, 2, 0, 3, 1, 0, 1, 2, 3, 3, 2, 1, 0, 2, 2, 3, 3, 1, 1, 0, 0, 2, 3, 1, 0]]];
  var notes = [], run = false, raf, t0 = 0, speed = 0.33, hits = 0, misses = 0, level = 0, lastT = 0;
  function start() { var tune = TUNES[level][1], gap = level ? 520 : 700; notes = tune.map(function (l, i) { return { l: l, at: i * gap + 1200, done: false }; }); hits = 0; misses = 0; run = true; t0 = performance.now(); K.stars(0); K.$("fn-go").hidden = true; K.loadInst("marimba"); raf = requestAnimationFrame(frame); K.msg("Tap each lane as its note reaches the line!"); }
  function frame(now) { if (!run) return; var t = now - t0; draw(t);
    notes.forEach(function (n) { if (!n.done && t - n.at > 260) { n.done = true; n.miss = true; misses++; } });
    if (notes.every(function (n) { return n.done; })) { run = false; var pc = Math.round(hits / notes.length * 100); K.msg("You played " + hits + " of " + notes.length + " notes (" + pc + "%)."); K.stars(pc >= 90 ? 3 : pc >= 70 ? 2 : pc >= 40 ? 1 : 0); if (pc >= 70) K.cheer(); K.best("falling-notes", pc); K.$("fn-go").hidden = false; draw(t); return; }
    raf = requestAnimationFrame(frame); }
  function y(n, t) { return 470 - (n.at - t) * speed; }
  function draw(t) { svg.innerHTML = ""; K.svg("rect", { x: 0, y: 0, width: 400, height: 560, rx: 18, fill: "#1f1a2e" }, svg);
    for (var l = 0; l < lanes; l++) { K.svg("rect", { x: l * 100 + 4, y: 0, width: 92, height: 560, fill: "rgba(255,255,255,.04)" }, svg); var b = K.svg("rect", { x: l * 100 + 8, y: 470, width: 84, height: 70, rx: 14, fill: COL[l], opacity: 0.85, "data-l": l }, svg); K.svg("text", { x: l * 100 + 50, y: 515, "text-anchor": "middle", fill: "#fff", "font-size": 22, "font-weight": 700, "pointer-events": "none" }, svg, NAMES[l]); }
    K.svg("line", { x1: 0, y1: 470, x2: 400, y2: 470, stroke: "#fff", "stroke-width": 3 }, svg);
    notes.forEach(function (n) { if (n.done && !n.miss) return; var yy = y(n, t); if (yy < -40 || yy > 560) return; K.svg("circle", { cx: n.l * 100 + 50, cy: yy, r: 28, fill: n.miss ? "#555" : COL[n.l], stroke: "#fff", "stroke-width": 3 }, svg); }); }
  function tap(l) { if (!run) { K.playInst("marimba", NOTE[l], 0.9, 0.5); return; } var t = performance.now() - t0, best = null;
    notes.forEach(function (n) { if (!n.done && n.l === l && Math.abs(n.at - t) < 260 && (!best || Math.abs(n.at - t) < Math.abs(best.at - t))) best = n; });
    if (best) { best.done = true; hits++; K.playInst("marimba", NOTE[l], 0.9, 0.5); } else K.tone(140, 0.08, "square", 0.05); }
  svg.addEventListener("pointerdown", function (e) { e.preventDefault(); var r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 400; tap(Math.max(0, Math.min(3, Math.floor(x / 100)))); });
  document.addEventListener("keydown", function (e) { var k = "dfjk".indexOf(e.key); if (k >= 0 && !e.repeat) { e.preventDefault(); tap(k); } });
  [].forEach.call(document.querySelectorAll("[data-level]"), function (b) { b.addEventListener("click", function () { level = +b.dataset.level; [].forEach.call(document.querySelectorAll("[data-level]"), function (x) { x.setAttribute("aria-pressed", String(x === b)); }); }); });
  K.$("fn-go").addEventListener("click", start); K.muteButton(K.$("fn-tools")); draw(0); K.msg("Press Start. On a computer you can use the keys D F J K.");
})();
