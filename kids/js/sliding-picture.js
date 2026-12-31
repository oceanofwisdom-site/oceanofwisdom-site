/* Sliding picture: slide the tiles to put the picture back together. The picture (a peacock by a lotus pond) is drawn by this page. */
(function () {
  var K = Kids, svg = K.$("sp-board"), n = 3, t, moves, done;
  function picture(g) {
    K.svg("rect", { x: 0, y: 0, width: 600, height: 600, fill: "#bfe3f2" }, g); K.svg("circle", { cx: 480, cy: 110, r: 60, fill: "#ffd45c" }, g);
    K.svg("rect", { x: 0, y: 420, width: 600, height: 180, fill: "#3f8ab8" }, g);
    [[110, 480], [230, 520], [420, 500]].forEach(function (p) { K.svg("ellipse", { cx: p[0], cy: p[1], rx: 60, ry: 18, fill: "#3f8a1c" }, g); for (var k = 0; k < 6; k++) K.svg("ellipse", { cx: p[0] + (k - 2.5) * 9, cy: p[1] - 22, rx: 9, ry: 24, fill: "#f08cb4", transform: "rotate(" + ((k - 2.5) * 14) + " " + (p[0] + (k - 2.5) * 9) + " " + (p[1] - 22) + ")" }, g); });
    for (var a = -70; a <= 70; a += 10) { var x = 300 + Math.sin(a * Math.PI / 180) * 230, y = 330 - Math.cos(a * Math.PI / 180) * 230; K.svg("line", { x1: 300, y1: 330, x2: x, y2: y, stroke: "#1f7a5a", "stroke-width": 6 }, g); K.svg("circle", { cx: x, cy: y, r: 22, fill: "#2a9d8f" }, g); K.svg("circle", { cx: x, cy: y, r: 13, fill: "#f2c230" }, g); K.svg("circle", { cx: x, cy: y, r: 7, fill: "#1f3a8a" }, g); }
    K.svg("ellipse", { cx: 300, cy: 340, rx: 46, ry: 70, fill: "#1f4fa8" }, g); K.svg("circle", { cx: 300, cy: 250, r: 30, fill: "#1f4fa8" }, g);
    K.svg("circle", { cx: 310, cy: 244, r: 6, fill: "#fff" }, g); K.svg("circle", { cx: 311, cy: 244, r: 3, fill: "#000" }, g); K.svg("path", { d: "M326 252 L346 258 L326 262 Z", fill: "#e0a92e" }, g);
    [0, 1, 2].forEach(function (k) { K.svg("line", { x1: 300, y1: 222, x2: 288 + k * 12, y2: 196, stroke: "#1f4fa8", "stroke-width": 3 }, g); K.svg("circle", { cx: 288 + k * 12, cy: 194, r: 5, fill: "#2a9d8f" }, g); });
    K.svg("line", { x1: 290, y1: 405, x2: 280, y2: 440, stroke: "#8a5a1a", "stroke-width": 6 }, g); K.svg("line", { x1: 310, y1: 405, x2: 320, y2: 440, stroke: "#8a5a1a", "stroke-width": 6 }, g);
  }
  function draw() {
    svg.innerHTML = ""; var s = 600 / n, defs = K.svg("defs", {}, svg), pic = K.svg("g", { id: "sp-pic" }, defs); picture(pic);
    t.forEach(function (v, i) { if (v === n * n - 1 && !done) return; var r = Math.floor(i / n), c = i % n, vr = Math.floor(v / n), vc = v % n;
      var g = K.svg("g", { role: "button", tabindex: 0, "aria-label": "Tile " + (v + 1), "data-i": i }, svg), cp = K.svg("clipPath", { id: "sp-c" + i }, defs);
      K.svg("rect", { x: c * s, y: r * s, width: s, height: s }, cp);
      var u = K.svg("use", { href: "#sp-pic", "clip-path": "url(#sp-c" + i + ")", transform: "translate(" + ((c - vc) * s) + " " + ((r - vr) * s) + ")" }, g);
      u.setAttribute("clip-path", "url(#sp-c" + i + ")"); u.removeAttribute("clip-path"); K.svg("rect", { x: c * s, y: r * s, width: s, height: s, fill: "none", stroke: "#fff8e6", "stroke-width": done ? 0 : 4 }, g);
      g.setAttribute("clip-path", "url(#sp-c" + i + ")"); g.style.cursor = "pointer"; g.addEventListener("click", function () { tap(+this.getAttribute("data-i")); });
      g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(+this.getAttribute("data-i")); } }); });
    K.$("sp-info").textContent = "Moves: " + moves;
  }
  function tap(i) { if (done) return; var e = t.indexOf(n * n - 1), r = Math.floor(i / n), c = i % n, er = Math.floor(e / n), ec = e % n;
    if (Math.abs(r - er) + Math.abs(c - ec) !== 1) { K.msg("Tap a tile next to the empty space."); return; }
    t[e] = t[i]; t[i] = n * n - 1; moves++; K.click();
    if (t.every(function (v, k) { return v === k; })) { done = true; K.msg("You put the picture back together in " + moves + " moves!"); K.cheer(); K.stars(3); } else K.msg("Keep sliding!"); draw(); }
  function start() { t = []; for (var i = 0; i < n * n; i++) t.push(i); done = false; moves = 0; var e = n * n - 1;
    for (var k = 0; k < 60 * n; k++) { var r = Math.floor(e / n), c = e % n, o = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(function (p) { return p[0] >= 0 && p[0] < n && p[1] >= 0 && p[1] < n; }), p = o[K.rint(0, o.length - 1)], j = p[0] * n + p[1]; t[e] = t[j]; t[j] = n * n - 1; e = j; }
    K.stars(0); draw(); K.msg("Tap a tile next to the empty space to slide it."); }
  [].forEach.call(document.querySelectorAll("[data-n]"), function (x) { x.addEventListener("click", function () { n = +x.getAttribute("data-n"); [].forEach.call(document.querySelectorAll("[data-n]"), function (y) { y.setAttribute("aria-pressed", String(y === x)); }); start(); }); });
  K.$("sp-new").addEventListener("click", start); K.$("sp-peek").addEventListener("click", function () { var was = done; done = true; draw(); setTimeout(function () { done = was; draw(); }, 1500); });
  K.muteButton(K.$("sp-tools")); start();
})();
