/* Count the Cubes: how many building blocks are in the picture? Some are hidden under others. */
(function () {
  var K = Kids, COLS = ["#e74c3c", "#3498db", "#f1c40f", "#2ecc71", "#9b59b6", "#e67e22"];
  function shade(hex, f) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return "rgb(" + [r, g, b].map(function (v) { return Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f)); }).join(",") + ")"; }
  function cube(svg, x, y, s, col) {                    // an isometric cube with its top-left-front corner drawn from (x, y)
    var h = s * 0.5;
    K.svg("path", { d: "M" + x + " " + y + " l" + s + " " + -h + " l" + s + " " + h + " l" + -s + " " + h + " z", fill: shade(col, 0.35), stroke: "#3b2a10", "stroke-width": 1.5 }, svg);
    K.svg("path", { d: "M" + x + " " + y + " l" + s + " " + h + " v" + s + " l" + -s + " " + -h + " z", fill: col, stroke: "#3b2a10", "stroke-width": 1.5 }, svg);
    K.svg("path", { d: "M" + (x + s) + " " + (y + h) + " l" + s + " " + -h + " v" + s + " l" + -s + " " + h + " z", fill: shade(col, -0.3), stroke: "#3b2a10", "stroke-width": 1.5 }, svg);
  }
  K.quiz({ box: "cc-quiz", rounds: 10, make: function (r) {
    var rows = r < 3 ? 1 : 2, cols = r < 3 ? 3 : r < 7 ? 3 : 4, maxH = r < 3 ? 2 : 3, hs = [];
    for (var i = 0; i < rows; i++) { hs.push([]); for (var j = 0; j < cols; j++) hs[i].push(K.rint(i === 0 && rows > 1 ? 1 : 0, maxH)); }
    // the back row stands at least as high as the front cubes beside it, so the top of every tower can be seen
    if (rows > 1) for (var j2 = 0; j2 < cols; j2++) hs[1][j2] = Math.max(hs[1][j2], hs[0][j2], j2 + 1 < cols ? hs[0][j2 + 1] : 0, 1);
    var total = 0; hs.forEach(function (row) { row.forEach(function (v) { total += v; }); }); if (total === 0) { hs[0][0] = 2; total = 2; }
    var col = K.pick(COLS, 1)[0];
    var ch = [total]; while (ch.length < 4) { var w = total + K.rint(-3, 3); if (w > 0 && ch.indexOf(w) < 0) ch.push(w); }
    return { prompt: "How many cubes are there? (Count the ones hidden underneath too!)", answer: total,
      choices: K.shuffle(ch).map(function (v) { return { label: String(v), value: v }; }),
      extra: function (box) {
        var s = 44, svg = K.svg("svg", { viewBox: "0 0 360 340", role: "img", "aria-label": "A picture of stacked cubes", style: "width:100%;max-width:420px;display:block;margin:0 auto" }, box);
        for (var i = hs.length - 1; i >= 0; i--) for (var j = 0; j < cols; j++) for (var k = 0; k < hs[i][j]; k++) {
          cube(svg, 20 + j * s + i * s, 190 + j * s * 0.5 - i * s * 0.5 - k * s, s, col);      // one step right is (s, s/2), one step back is (s, -s/2), one level up is (0, -s)
        }
      },
      praise: "Yes! " + total + " cubes.", explain: "There are " + total + " cubes: count each tower from the bottom, even the cubes you cannot see." };
  } });
  K.muteButton(K.$("cc-tools"));
})();
