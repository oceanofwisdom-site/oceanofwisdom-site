/* Kids' Corner: number line hop. */
(function () {
  var K = Kids;
  K.quiz({ box: "nl-quiz", rounds: 10, make: function (r) {
    var back = r >= 5 && Math.random() < 0.5, s = back ? K.rint(6, 20) : K.rint(0, 14), h = back ? K.rint(1, s) : K.rint(1, 20 - s), ans = back ? s - h : s + h, set = {};
    set[ans] = 1; while (Object.keys(set).length < 4) { var x = ans + K.rint(-3, 3); if (x >= 0 && x <= 20) set[x] = 1; }
    return { prompt: "The frog is on " + s + ". It hops " + (back ? "back " : "forward ") + h + ". Where does it land?", answer: ans,
      extra: function (box) { var svg = K.svg("svg", { viewBox: "0 0 640 110", class: "kg-line", role: "img", "aria-label": "A number line from 0 to 20 with the frog on " + s }, box);
        K.svg("line", { x1: 20, y1: 70, x2: 620, y2: 70, stroke: "#5a3a1a", "stroke-width": 4 }, svg);
        for (var i = 0; i <= 20; i++) { var x = 20 + i * 30; K.svg("line", { x1: x, y1: 62, x2: x, y2: 78, stroke: "#5a3a1a", "stroke-width": 2 }, svg); K.svg("text", { x: x, y: 100, "text-anchor": "middle", "font-size": 15, fill: "#3a2a08" }, svg, i); }
        K.svg("text", { x: 20 + s * 30, y: 52, "text-anchor": "middle", "font-size": 34 }, svg, "🐸"); },
      choices: K.shuffle(Object.keys(set).map(Number)).map(function (n) { return { label: String(n), value: n }; }),
      explain: s + (back ? " − " : " + ") + h + " = " + ans + "." };
  } });
  K.muteButton(K.$("nl-tools"));
})();
