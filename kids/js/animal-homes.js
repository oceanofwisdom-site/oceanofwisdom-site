/* Kids' Corner: animal homes. Each home is drawn for this page. */
(function () {
  var K = Kids;
  var H = [["🐦", "bird", "nest"], ["🐝", "bee", "hive"], ["🕷️", "spider", "web"], ["🐇", "rabbit", "burrow"], ["🦁", "lion", "den"], ["🐎", "horse", "stable"], ["🐄", "cow", "shed"], ["🐕", "dog", "kennel"], ["🐜", "ant", "anthill"], ["🐟", "fish", "river or pond"], ["🐔", "hen", "coop"], ["🐖", "pig", "sty"]];
  var E = function (s, tag, a) { return K.svg(tag, a, s); };
  var DRAW = {   // little pictures on a 100 by 80 board
    nest: function (s) { E(s, "path", { d: "M14 44 Q50 86 86 44 Z", fill: "#8d5a2b" }); for (var i = 0; i < 6; i++) E(s, "path", { d: "M" + (16 + i * 12) + " 46 q8 10 14 0", stroke: "#5e3a17", "stroke-width": 2, fill: "none" }); [34, 50, 66].forEach(function (x) { E(s, "ellipse", { cx: x, cy: 40, rx: 8, ry: 10, fill: "#cfe8ff", stroke: "#8fb5d9" }); }); },
    hive: function (s) { [[30, 20], [24, 32], [20, 44], [24, 56]].forEach(function (p, i) { E(s, "rect", { x: p[0], y: p[1], width: 100 - 2 * p[0], height: 13, rx: 6, fill: i % 2 ? "#f5b82e" : "#e89c1a", stroke: "#a86b08" }); }); E(s, "ellipse", { cx: 50, cy: 62, rx: 6, ry: 5, fill: "#5e3a06" }); E(s, "line", { x1: 50, y1: 6, x2: 50, y2: 20, stroke: "#6d4c2f", "stroke-width": 3 }); },
    web: function (s) { for (var a = 0; a < 8; a++) { var t = a * Math.PI / 4; E(s, "line", { x1: 50, y1: 40, x2: 50 + 36 * Math.cos(t), y2: 40 + 36 * Math.sin(t), stroke: "#777", "stroke-width": 1.5 }); }
      [10, 20, 30].forEach(function (r) { var d = ""; for (var a = 0; a <= 8; a++) { var t = a * Math.PI / 4; d += (a ? "L" : "M") + (50 + r * Math.cos(t)) + " " + (40 + r * Math.sin(t)); } E(s, "path", { d: d, fill: "none", stroke: "#888", "stroke-width": 1.2 }); }); },
    burrow: function (s) { E(s, "rect", { x: 0, y: 48, width: 100, height: 32, fill: "#8d6e4a" }); E(s, "path", { d: "M8 50 Q50 14 92 50 Z", fill: "#6ab04c" }); E(s, "ellipse", { cx: 50, cy: 52, rx: 16, ry: 11, fill: "#3b2a1a" }); },
    den: function (s) { E(s, "path", { d: "M4 74 Q12 18 50 14 Q88 18 96 74 Z", fill: "#95a5a6" }); E(s, "path", { d: "M28 74 Q30 40 50 38 Q70 40 72 74 Z", fill: "#2d3436" }); E(s, "circle", { cx: 24, cy: 34, r: 4, fill: "#7f8c8d" }); E(s, "circle", { cx: 76, cy: 44, r: 5, fill: "#7f8c8d" }); },
    stable: function (s) { E(s, "path", { d: "M10 36 L50 10 L90 36 Z", fill: "#a93226" }); E(s, "rect", { x: 16, y: 36, width: 68, height: 40, fill: "#c0392b" }); E(s, "rect", { x: 38, y: 48, width: 24, height: 28, fill: "#f5e6c8" }); E(s, "line", { x1: 38, y1: 60, x2: 62, y2: 60, stroke: "#8e2a1f", "stroke-width": 3 }); E(s, "path", { d: "M38 48 L62 60 M62 48 L38 60", stroke: "#8e2a1f", "stroke-width": 2 }); },
    shed: function (s) { E(s, "path", { d: "M8 34 L92 22 L92 30 L8 42 Z", fill: "#7f5539" }); E(s, "rect", { x: 14, y: 38, width: 72, height: 38, fill: "#b08968" }); for (var x = 22; x < 86; x += 10) E(s, "line", { x1: x, y1: 38, x2: x, y2: 76, stroke: "#8a6a4c", "stroke-width": 1.5 }); E(s, "rect", { x: 40, y: 50, width: 20, height: 26, fill: "#5e3c26" }); },
    kennel: function (s) { E(s, "path", { d: "M14 40 L50 14 L86 40 Z", fill: "#d35400" }); E(s, "rect", { x: 20, y: 40, width: 60, height: 36, fill: "#f39c12" }); E(s, "path", { d: "M38 76 L38 58 Q50 44 62 58 L62 76 Z", fill: "#3b2a1a" }); },
    anthill: function (s) { E(s, "path", { d: "M6 76 Q30 20 50 16 Q70 20 94 76 Z", fill: "#a0722a" }); E(s, "ellipse", { cx: 50, cy: 20, rx: 5, ry: 3, fill: "#3b2a1a" }); for (var i = 0; i < 14; i++) E(s, "circle", { cx: 20 + Math.random() * 60, cy: 40 + Math.random() * 32, r: 1.6, fill: "#6b4a18" }); },
    "river or pond": function (s) { E(s, "ellipse", { cx: 50, cy: 50, rx: 44, ry: 22, fill: "#3498db" }); [40, 52, 60].forEach(function (y, i) { E(s, "path", { d: "M" + (24 + i * 6) + " " + y + " q6 -5 12 0 t12 0", stroke: "#d6eaf8", "stroke-width": 2, fill: "none" }); }); [12, 88].forEach(function (x) { E(s, "path", { d: "M" + x + " 52 v-30 M" + (x + 4) + " 52 v-24", stroke: "#27ae60", "stroke-width": 3 }); }); },
    coop: function (s) { E(s, "path", { d: "M18 36 L50 16 L82 36 Z", fill: "#7d5a3c" }); E(s, "rect", { x: 24, y: 36, width: 52, height: 26, fill: "#d9a441" }); E(s, "rect", { x: 44, y: 44, width: 12, height: 14, fill: "#3b2a1a" }); E(s, "path", { d: "M30 62 v14 M70 62 v14", stroke: "#5e3c26", "stroke-width": 4 }); E(s, "path", { d: "M50 58 L70 76", stroke: "#8a6a4c", "stroke-width": 4 }); },
    sty: function (s) { E(s, "ellipse", { cx: 50, cy: 64, rx: 38, ry: 10, fill: "#7a5230" }); for (var x = 10; x <= 90; x += 16) E(s, "rect", { x: x, y: 26, width: 6, height: 44, fill: "#b08968" }); [34, 50].forEach(function (y) { E(s, "rect", { x: 8, y: y, width: 86, height: 5, fill: "#9c7656" }); }); }
  };
  function pic(home) { return function (box) { var s = K.svg("svg", { viewBox: "0 0 100 80" }, box); DRAW[home](s); }; }
  K.quiz({ box: "ah-quiz", rounds: 10, make: function () {
    var ch = K.shuffle(H.slice()).slice(0, 4), a = ch[0];
    return { prompt: "Where does a " + a[1] + " " + a[0] + " live?", answer: a[2], choices: K.shuffle(ch).map(function (x) { return { label: x[2], value: x[2], pic: pic(x[2]) }; }), explain: "A " + a[1] + " lives in a " + a[2] + "." };
  } });
  K.muteButton(K.$("ah-tools"));
})();
