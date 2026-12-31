/* Balance the scale: which number makes both sides weigh the same? */
(function () {
  var K = Kids;
  K.quiz({ box: "bs-quiz", rounds: 10, make: function (r) {
    var a = K.rint(1, r < 5 ? 9 : 15), b = K.rint(1, r < 5 ? 9 : 15), c = K.rint(1, a + b - 1), ans = a + b - c, set = {}; set[ans] = 1; while (Object.keys(set).length < 4) { var x = ans + K.rint(-3, 3); if (x > 0) set[x] = 1; }
    return { prompt: "Left side: " + a + " kg and " + b + " kg. Right side: " + c + " kg and ? What makes the scale balance?", answer: ans,
      extra: function (box) { var svg = K.svg("svg", { viewBox: "0 0 600 220", class: "kg-line", role: "img", "aria-label": "A balance scale" }, box);
        K.svg("polygon", { points: "300,80 270,210 330,210", fill: "#8a5a1a" }, svg); K.svg("rect", { x: 60, y: 72, width: 480, height: 12, rx: 6, fill: "#5a3a1a" }, svg);
        [[150, [a, b]], [450, [c, "?"]]].forEach(function (s) { K.svg("line", { x1: s[0], y1: 84, x2: s[0], y2: 120, stroke: "#5a3a1a", "stroke-width": 3 }, svg); K.svg("rect", { x: s[0] - 110, y: 120, width: 220, height: 14, rx: 7, fill: "#b8892a" }, svg);
          s[1].forEach(function (v, k) { var x = s[0] - 55 + k * 110; K.svg("rect", { x: x - 40, y: 60 - 0, width: 80, height: 58, rx: 10, fill: v === "?" ? "#fff" : "#2a7fb0", stroke: "#1d4f73", "stroke-width": 3, transform: "translate(0,2)" }, svg); K.svg("text", { x: x, y: 100, "text-anchor": "middle", "font-size": 26, "font-weight": 800, fill: v === "?" ? "#2a7fb0" : "#fff" }, svg, v === "?" ? "?" : v + " kg"); }); }); },
      choices: K.shuffle(Object.keys(set).map(Number)).map(function (v) { return { label: v + " kg", value: v }; }),
      explain: a + " + " + b + " = " + (a + b) + ", and " + c + " + " + ans + " = " + (a + b) + ". Both sides weigh the same." };
  } });
  K.muteButton(K.$("bs-tools"));
})();
