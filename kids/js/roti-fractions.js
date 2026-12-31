/* Kids' Corner: roti fractions. */
(function () {
  var K = Kids;
  var F = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 4], [1, 6], [5, 6], [1, 8], [3, 8]];
  function name(f) { return f[0] + "/" + f[1]; }
  K.quiz({ box: "rf-quiz", rounds: 10, make: function () {
    var f = K.pick(F, 1)[0], others = K.shuffle(F.filter(function (x) { return name(x) !== name(f); })).slice(0, 3);
    return { prompt: "What part of the roti is coloured?", answer: name(f),
      extra: function (box) { var svg = K.svg("svg", { viewBox: "0 0 220 220", class: "kg-roti", role: "img", "aria-label": "A roti cut into " + f[1] + " equal parts, " + f[0] + " coloured" }, box);
        for (var i = 0; i < f[1]; i++) { var a0 = i / f[1] * 2 * Math.PI - Math.PI / 2, a1 = (i + 1) / f[1] * 2 * Math.PI - Math.PI / 2;
          var d = "M110 110 L" + (110 + 95 * Math.cos(a0)) + " " + (110 + 95 * Math.sin(a0)) + " A95 95 0 " + (a1 - a0 > Math.PI ? 1 : 0) + " 1 " + (110 + 95 * Math.cos(a1)) + " " + (110 + 95 * Math.sin(a1)) + " Z";
          K.svg("path", { d: d, fill: i < f[0] ? "#e0a03a" : "#f6e3b8", stroke: "#8a5a1a", "stroke-width": 3 }, svg); } },
      choices: K.shuffle([f].concat(others)).map(function (x) { return { label: name(x), value: name(x) }; }),
      explain: f[0] + " out of " + f[1] + " equal parts " + (f[0] === 1 ? "is" : "are") + " coloured: " + name(f) + "." };
  } });
  K.muteButton(K.$("rf-tools"));
})();
