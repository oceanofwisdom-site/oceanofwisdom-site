/* Rangoli colouring: designs drawn by this page with mirror symmetry. Pick a colour, tap a shape to fill it.
   "Mirror" fills the matching shapes all the way round, as a rangoli is made. */
(function () {
  var K = Kids, svg = K.$("rg-board"), COLS = ["#d9443a", "#e0802e", "#f2c230", "#3c831b", "#2a9d8f", "#2a7fb0", "#7a5ab0", "#e05a9c", "#ffffff", "#7a4318"];
  var colour = COLS[0], mirror = true, design = 0;
  function petal(cx, cy, r1, r2, a, w) { var x1 = cx + Math.cos(a) * r1, y1 = cy + Math.sin(a) * r1, x2 = cx + Math.cos(a) * r2, y2 = cy + Math.sin(a) * r2, nx = Math.cos(a + Math.PI / 2) * w, ny = Math.sin(a + Math.PI / 2) * w, mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    return "M" + x1 + " " + y1 + " Q " + (mx + nx) + " " + (my + ny) + " " + x2 + " " + y2 + " Q " + (mx - nx) + " " + (my - ny) + " " + x1 + " " + y1 + " Z"; }
  var DESIGNS = [
    function (g) { ring(g, 0, 8, 40, 120, 26, 0); ring(g, 1, 8, 120, 200, 30, Math.PI / 8); ring(g, 2, 16, 200, 250, 14, 0); circ(g, 3, 40); },
    function (g) { ring(g, 0, 6, 30, 140, 40, 0); ring(g, 1, 12, 140, 210, 22, Math.PI / 12); ring(g, 2, 12, 210, 255, 16, 0); circ(g, 3, 30); dots(g, 4, 24, 270); },
    function (g) { ring(g, 0, 10, 35, 110, 20, 0); ring(g, 1, 10, 110, 175, 26, Math.PI / 10); ring(g, 2, 20, 175, 230, 12, 0); ring(g, 3, 10, 230, 268, 18, Math.PI / 10); circ(g, 4, 35); }
  ];
  function add(g, group, d, kind) {
    var e = K.svg(kind || "path", typeof d === "string" ? { d: d } : d, g);
    e.setAttribute("fill", "#fff8e6"); e.setAttribute("stroke", "#7a4318"); e.setAttribute("stroke-width", 2.5); e.setAttribute("data-g", group);
    e.setAttribute("tabindex", 0); e.setAttribute("role", "button"); e.setAttribute("aria-label", "Shape in ring " + (group + 1)); e.style.cursor = "pointer";
    e.addEventListener("click", function () { fill(e); }); e.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); fill(e); } });
    return e;
  }
  function ring(g, group, n, r1, r2, w, off) { for (var i = 0; i < n; i++) add(g, group, petal(300, 300, r1, r2, off + i * 2 * Math.PI / n, w)); }
  function circ(g, group, r) { add(g, group, { cx: 300, cy: 300, r: r }, "circle"); }
  function dots(g, group, n, r) { for (var i = 0; i < n; i++) { var a = i * 2 * Math.PI / n; add(g, group, { cx: 300 + Math.cos(a) * r, cy: 300 + Math.sin(a) * r, r: 9 }, "circle"); } }
  function fill(e) { K.click(); var list = mirror ? svg.querySelectorAll('[data-g="' + e.getAttribute("data-g") + '"]') : [e]; [].forEach.call(list, function (x) { x.setAttribute("fill", colour); }); check(); }
  function check() { var all = svg.querySelectorAll("[data-g]"), left = [].filter.call(all, function (x) { return x.getAttribute("fill") === "#fff8e6"; }).length; K.msg(left ? left + " shapes left to colour." : "Your rangoli is finished. Beautiful!"); if (!left) { K.cheer(); K.stars(3); } }
  function draw() { svg.innerHTML = ""; K.svg("rect", { x: 0, y: 0, width: 600, height: 600, rx: 24, fill: "#5a3a1a" }, svg); var g = K.svg("g", {}, svg); DESIGNS[design](g); K.stars(0); check(); }
  var pal = K.$("rg-pal");
  COLS.forEach(function (c, i) { var b = K.el("button", { type: "button", class: "kids-chip", "aria-label": "Colour " + (i + 1), "aria-pressed": String(i === 0) }, pal, " "); b.style.background = c; b.style.width = "48px";
    b.addEventListener("click", function () { colour = c; [].forEach.call(pal.children, function (x) { x.setAttribute("aria-pressed", String(x === b)); }); }); });
  K.$("rg-mirror").addEventListener("change", function () { mirror = this.checked; });
  K.$("rg-next").addEventListener("click", function () { design = (design + 1) % DESIGNS.length; draw(); });
  K.$("rg-clear").addEventListener("click", draw);
  K.$("rg-save").addEventListener("click", function () {
    var x = new XMLSerializer().serializeToString(svg), img = new Image(), c = document.createElement("canvas"); c.width = c.height = 1200;
    img.onload = function () { c.getContext("2d").drawImage(img, 0, 0, 1200, 1200); c.toBlob(function (b) { var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "my-rangoli.png"; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }); };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(x.indexOf("xmlns") > 0 ? x : x.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"'));
  });
  K.muteButton(K.$("rg-tools"));
  draw();
})();
