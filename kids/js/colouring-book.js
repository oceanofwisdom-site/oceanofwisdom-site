/* Colouring book: pick a colour and tap the parts of the picture to fill them. */
(function () {
  var K = Kids, svg = K.$("cb-board"), col = "#d9443a", pic = 0;
  // each picture: a list of shapes [tag, attributes]; every shape starts white and can be coloured
  var PICS = [
    ["House and sun", [["rect", { x: 0, y: 420, width: 600, height: 180 }], ["circle", { cx: 500, cy: 100, r: 60 }], ["rect", { x: 150, y: 260, width: 300, height: 220 }], ["polygon", { points: "130,265 300,130 470,265" }], ["rect", { x: 265, y: 360, width: 70, height: 120 }], ["rect", { x: 180, y: 300, width: 60, height: 55 }], ["rect", { x: 360, y: 300, width: 60, height: 55 }], ["ellipse", { cx: 110, cy: 110, rx: 70, ry: 30 }], ["ellipse", { cx: 170, cy: 95, rx: 50, ry: 28 }]]],
    ["Fish in the sea", [["rect", { x: 0, y: 0, width: 600, height: 600 }], ["ellipse", { cx: 280, cy: 300, rx: 170, ry: 100 }], ["polygon", { points: "440,300 560,210 560,390" }], ["circle", { cx: 190, cy: 280, r: 18 }], ["polygon", { points: "260,205 320,140 350,215" }], ["polygon", { points: "270,395 330,460 350,385" }], ["path", { d: "M0 560 Q150 520 300 560 T600 560 V600 H0 Z" }], ["circle", { cx: 120, cy: 120, r: 20 }], ["circle", { cx: 90, cy: 170, r: 12 }]]],
    ["Flower", [["rect", { x: 0, y: 500, width: 600, height: 100 }], ["rect", { x: 290, y: 300, width: 20, height: 220 }], ["ellipse", { cx: 230, cy: 420, rx: 60, ry: 22, transform: "rotate(-25 230 420)" }], ["ellipse", { cx: 370, cy: 380, rx: 60, ry: 22, transform: "rotate(25 370 380)" }], ["circle", { cx: 300, cy: 160, r: 70 }], ["circle", { cx: 300, cy: 290, r: 70 }], ["circle", { cx: 235, cy: 225, r: 70 }], ["circle", { cx: 365, cy: 225, r: 70 }], ["circle", { cx: 300, cy: 225, r: 50 }]]],
    ["Kite", [["rect", { x: 0, y: 0, width: 600, height: 600 }], ["polygon", { points: "300,60 470,250 300,440 130,250" }], ["polygon", { points: "300,60 470,250 300,250" }], ["polygon", { points: "130,250 300,250 300,440" }], ["polygon", { points: "300,440 280,470 320,470" }], ["path", { d: "M300 470 Q260 520 300 560 Q340 600 300 600", fill: "none" }]]]
  ];
  function draw() {
    svg.innerHTML = ""; PICS[pic][1].forEach(function (s, i) { var a = {}; for (var k in s[1]) a[k] = s[1][k]; a.fill = a.fill === "none" ? "none" : "#ffffff"; a.stroke = "#2a1d00"; a["stroke-width"] = 5; a["stroke-linejoin"] = "round"; a.tabindex = 0; a.role = "button"; a["aria-label"] = "Part " + (i + 1);
      var el = K.svg(s[0], a, svg); el.style.cursor = "pointer"; function fill() { if (a.fill === "none") return; el.setAttribute("fill", col); K.click(); }
      el.addEventListener("click", fill); el.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fill(); } }); });
    K.msg(PICS[pic][0] + ": pick a colour, then tap a part of the picture.");
  }
  var COLS = ["#d9443a", "#e0802e", "#f2c12e", "#9ccc3a", "#3c831b", "#7fd3e8", "#2a7fb0", "#7a5ab0", "#e86aa8", "#8a5a1a", "#ffffff", "#222222"], pal = K.$("cb-colours");
  COLS.forEach(function (c, i) { var b = K.el("button", { type: "button", class: "kg-swatch", "aria-label": "Colour " + (i + 1), "aria-pressed": String(i === 0) }, pal); b.style.background = c;
    b.addEventListener("click", function () { col = c; [].forEach.call(pal.children, function (x) { x.setAttribute("aria-pressed", String(x === b)); }); }); });
  var pr = K.$("cb-pics"); PICS.forEach(function (p, i) { var b = K.el("button", { type: "button", class: "kids-chip", "aria-pressed": String(i === 0) }, pr, p[0]); b.addEventListener("click", function () { pic = i; [].forEach.call(pr.children, function (x) { x.setAttribute("aria-pressed", String(x === b)); }); draw(); }); });
  K.$("cb-clear").addEventListener("click", draw);
  K.muteButton(K.$("cb-tools")); draw();
})();
