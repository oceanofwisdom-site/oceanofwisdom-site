/* Kolam drawing: join the dots with lines. With mirror on, every line is repeated four ways round the centre, as many kolam are. */
(function () {
  var K = Kids, svg = K.$("kl-board"), n = 7, lines = [], from = null, mirror = 4, colour = "#ffffff";
  function xy(i) { return [60 + (i % n) * (480 / (n - 1)), 60 + Math.floor(i / n) * (480 / (n - 1))]; }
  function copies(a, b) { var out = [[a, b]], c = (n - 1) / 2; function rot(i) { var r = Math.floor(i / n), k = i % n; return (k) * n + (n - 1 - r); } function flip(i) { var r = Math.floor(i / n), k = i % n; return r * n + (n - 1 - k); }
    if (mirror >= 2) out.push([flip(a), flip(b)]); if (mirror >= 4) { var a1 = rot(a), b1 = rot(b), a2 = rot(a1), b2 = rot(b1), a3 = rot(a2), b3 = rot(b2); out = [[a, b], [a1, b1], [a2, b2], [a3, b3], [flip(a), flip(b)], [flip(a1), flip(b1)], [flip(a2), flip(b2)], [flip(a3), flip(b3)]]; } return out; }
  function draw() { svg.innerHTML = ""; K.svg("rect", { x: 0, y: 0, width: 600, height: 600, rx: 24, fill: "#3a2a1a" }, svg);
    lines.forEach(function (l) { var a = xy(l[0]), b = xy(l[1]); K.svg("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: l[2], "stroke-width": 7, "stroke-linecap": "round" }, svg); });
    for (var i = 0; i < n * n; i++) { var p = xy(i), g = K.svg("g", { role: "button", tabindex: 0, "aria-label": "Dot " + (i + 1), "data-i": i }, svg);
      K.svg("circle", { cx: p[0], cy: p[1], r: 22, fill: "rgba(0,0,0,0)" }, g); K.svg("circle", { cx: p[0], cy: p[1], r: from === i ? 11 : 6, fill: from === i ? "#ffd45c" : "#f5ead0" }, g);
      g.style.cursor = "pointer"; g.addEventListener("click", function () { tap(+this.getAttribute("data-i")); }); g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(+this.getAttribute("data-i")); } }); }
    K.msg(lines.length ? lines.length + " lines drawn. Keep going!" : "Tap a dot, then a dot next to it, to draw a line."); }
  function near(a, b) { var ra = Math.floor(a / n), ca = a % n, rb = Math.floor(b / n), cb = b % n; return a !== b && Math.abs(ra - rb) <= 1 && Math.abs(ca - cb) <= 1; }
  function tap(i) { if (from == null) { from = i; draw(); return; } if (!near(from, i)) { from = i; draw(); K.msg("Pick a dot right next to the yellow one."); return; }
    copies(from, i).forEach(function (c) { if (!lines.some(function (l) { return (l[0] === c[0] && l[1] === c[1]) || (l[0] === c[1] && l[1] === c[0]); })) lines.push([c[0], c[1], colour]); }); K.click(); from = i; draw(); }
  var pal = K.$("kl-pal"); ["#ffffff", "#ffd45c", "#e05a9c", "#5ad0e0", "#9be05a", "#e0802e"].forEach(function (c, k) { var b = K.el("button", { type: "button", class: "kids-chip", "aria-pressed": String(k === 0), "aria-label": "Colour " + (k + 1) }, pal, " "); b.style.background = c; b.style.width = "48px"; b.addEventListener("click", function () { colour = c; [].forEach.call(pal.children, function (y) { y.setAttribute("aria-pressed", String(y === b)); }); }); });
  [].forEach.call(document.querySelectorAll("[data-m]"), function (x) { x.addEventListener("click", function () { mirror = +x.getAttribute("data-m"); [].forEach.call(document.querySelectorAll("[data-m]"), function (y) { y.setAttribute("aria-pressed", String(y === x)); }); }); });
  K.$("kl-undo").addEventListener("click", function () { var k = mirror >= 4 ? 8 : mirror; lines.splice(Math.max(0, lines.length - k)); draw(); });
  K.$("kl-clear").addEventListener("click", function () { lines = []; from = null; draw(); });
  K.$("kl-save").addEventListener("click", function () { var x = new XMLSerializer().serializeToString(svg), img = new Image(), c = document.createElement("canvas"); c.width = c.height = 1200;
    img.onload = function () { c.getContext("2d").drawImage(img, 0, 0, 1200, 1200); c.toBlob(function (b) { var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "my-kolam.png"; a.click(); }); };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(x.indexOf("xmlns=") > 0 ? x : x.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"')); });
  K.muteButton(K.$("kl-tools")); draw();
})();
