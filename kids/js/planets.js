/* Kids' Corner: planets. Every planet is drawn in its own colours (the sizes in the pictures are not to scale). */
(function () {
  var K = Kids;
  var P = [["Mercury", "☿"], ["Venus", "♀"], ["Earth", "🌍"], ["Mars", "♂"], ["Jupiter", "♃"], ["Saturn", "♄"], ["Uranus", "⛢"], ["Neptune", "♆"]];
  var FACTS = [["Which planet is closest to the Sun?", "Mercury"], ["Which planet do we live on?", "Earth"], ["Which planet is called the Red Planet?", "Mars"], ["Which is the biggest planet?", "Jupiter"],
    ["Which planet is the hottest, because its very thick air traps the heat?", "Venus"], ["Which planet is farthest from the Sun?", "Neptune"], ["Which planet has the biggest, brightest rings?", "Saturn"], ["Which planet spins lying on its side?", "Uranus"]];
  var names = P.map(function (p) { return p[0]; });
  var LOOK = { Mercury: ["#bdb6ae", "#7d746b"], Venus: ["#f3d9a4", "#c99a4e"], Earth: ["#4aa3ff", "#1d5fb3"], Mars: ["#e0683c", "#9c3215"], Jupiter: ["#e9c9a0", "#a87543"],
    Saturn: ["#f1d99a", "#b78e44"], Uranus: ["#a6ecef", "#4fb3bd"], Neptune: ["#5b7cf0", "#243a9e"] };
  var uid = 0;
  function planet(svg, name, cx, cy, r) {             // a planet with shading, and its own marks: stripes, rings, land
    var id = "pg" + (uid++), c = LOOK[name], defs = K.svg("defs", {}, svg), gr = K.svg("radialGradient", { id: id, cx: "35%", cy: "35%", r: "70%" }, defs);
    K.svg("stop", { offset: "0%", "stop-color": "#fff", "stop-opacity": 0.55 }, gr); K.svg("stop", { offset: "25%", "stop-color": c[0] }, gr); K.svg("stop", { offset: "100%", "stop-color": c[1] }, gr);
    if (name === "Saturn") K.svg("ellipse", { cx: cx, cy: cy, rx: r * 1.9, ry: r * 0.5, fill: "none", stroke: "#d8c089", "stroke-width": r * 0.22, opacity: 0.9 }, svg);
    if (name === "Uranus") K.svg("ellipse", { cx: cx, cy: cy, rx: r * 0.35, ry: r * 1.6, fill: "none", stroke: "#cdf3f5", "stroke-width": r * 0.1, opacity: 0.9 }, svg);
    K.svg("circle", { cx: cx, cy: cy, r: r, fill: "url(#" + id + ")" }, svg);
    if (name === "Jupiter") { [-0.45, -0.15, 0.2, 0.5].forEach(function (k, i) { K.svg("rect", { x: cx - r, y: cy + k * r - r * 0.07, width: 2 * r, height: r * (i % 2 ? 0.1 : 0.16), fill: "#b5753f", opacity: 0.55 }, svg); }); K.svg("ellipse", { cx: cx + r * 0.35, cy: cy + r * 0.3, rx: r * 0.22, ry: r * 0.13, fill: "#c0392b", opacity: 0.8 }, svg); }
    if (name === "Earth") { K.svg("path", { d: "M" + (cx - r * 0.5) + " " + (cy - r * 0.4) + " q" + r * 0.3 + " " + -r * 0.3 + " " + r * 0.6 + " 0 q" + r * 0.1 + " " + r * 0.4 + " " + -r * 0.3 + " " + r * 0.5 + " q" + -r * 0.4 + " " + r * 0.1 + " " + -r * 0.3 + " " + -r * 0.5 + "z", fill: "#3fae49" }, svg);
      K.svg("path", { d: "M" + (cx + r * 0.1) + " " + (cy + r * 0.2) + " q" + r * 0.4 + " " + -r * 0.1 + " " + r * 0.5 + " " + r * 0.3 + " q" + -r * 0.1 + " " + r * 0.3 + " " + -r * 0.4 + " " + r * 0.2 + "z", fill: "#3fae49" }, svg); }
    if (name === "Saturn") K.svg("path", { d: "M" + (cx - r * 1.9) + " " + cy + " a" + r * 1.9 + " " + r * 0.5 + " 0 0 0 " + r * 3.8 + " 0", fill: "none", stroke: "#d8c089", "stroke-width": r * 0.22, opacity: 0.9 }, svg);
    if (name === "Mars") K.svg("circle", { cx: cx - r * 0.3, cy: cy + r * 0.2, r: r * 0.18, fill: "#8e2b10", opacity: 0.5 }, svg);
  }
  function pic(name) { return function (box) { var s = K.svg("svg", { viewBox: "0 0 90 64" }, box); planet(s, name, 45, 32, name === "Saturn" ? 17 : name === "Uranus" ? 20 : 25); }; }
  function strip(upto) {                                // the Sun and the planets in order, up to the one asked about
    return function (box) { var s = K.svg("svg", { viewBox: "0 0 560 120", class: "kg-scene", role: "img", "aria-label": "The Sun and the planets in order" }, box);
      K.svg("rect", { x: 0, y: 0, width: 560, height: 120, rx: 14, fill: "#0d1b3e" }, s); for (var i = 0; i < 40; i++) K.svg("circle", { cx: K.rint(0, 560), cy: K.rint(0, 120), r: Math.random() * 1.3, fill: "#fff", opacity: 0.8 }, s);
      K.svg("circle", { cx: -20, cy: 60, r: 70, fill: "#ffcc33" }, s);
      names.forEach(function (n, k) { var x = 80 + k * 60, r = { Jupiter: 20, Saturn: 16, Uranus: 12, Neptune: 12 }[n] || 9;
        if (upto == null || k <= upto) { planet(s, n, x, 60, r); K.svg("text", { x: x, y: 108, "text-anchor": "middle", fill: "#fff", "font-size": 11 }, s, n); }
        else if (k === upto + 1) { K.svg("circle", { cx: x, cy: 60, r: 14, fill: "none", stroke: "#ffd23f", "stroke-width": 3, "stroke-dasharray": "4 4" }, s); K.svg("text", { x: x, y: 66, "text-anchor": "middle", fill: "#ffd23f", "font-size": 18, "font-weight": 800 }, s, "?"); } });
      K.svg("text", { x: 552, y: 16, "text-anchor": "end", fill: "#9fb3d9", "font-size": 10 }, s, "not to scale"); };
  }
  K.quiz({ box: "pn-quiz", rounds: 10, make: function (r) {
    if (r % 2 === 0) { var f = K.pick(FACTS, 1)[0], others = K.shuffle(names.filter(function (n) { return n !== f[1]; })).slice(0, 3);
      return { prompt: f[0], answer: f[1], choices: K.shuffle([f[1]].concat(others)).map(function (n) { return { label: n, value: n, pic: pic(n) }; }), explain: "It is " + f[1] + "." }; }
    var i = K.rint(0, 6), ans = names[i + 1];
    return { prompt: "Counting out from the Sun, which planet comes after " + names[i] + "?", answer: ans, extra: strip(i),
      choices: K.shuffle([ans].concat(K.shuffle(names.filter(function (n) { return n !== ans && n !== names[i]; })).slice(0, 3))).map(function (n) { return { label: n, value: n, pic: pic(n) }; }),
      explain: "The order is " + names.join(", ") + "." };
  } });
  K.muteButton(K.$("pn-tools"));
})();
