/* Space maze: steer the rocket through a new maze every time to reach the planet. */
(function () {
  var K = Kids, svg = K.$("sz-board"), N = 7, walls, me, moves;
  function make() { walls = []; for (var r = 0; r < N; r++) { walls.push([]); for (var c = 0; c < N; c++) walls[r].push([1, 1, 1, 1]); }
    var seen = {}, st = [[0, 0]], D = [[-1, 0], [0, 1], [1, 0], [0, -1]]; seen["0,0"] = 1;
    while (st.length) { var p = st[st.length - 1], opts = D.map(function (d, i) { return [p[0] + d[0], p[1] + d[1], i]; }).filter(function (q) { return q[0] >= 0 && q[1] >= 0 && q[0] < N && q[1] < N && !seen[q[0] + "," + q[1]]; });
      if (!opts.length) { st.pop(); continue; } var n = K.pick(opts, 1)[0]; walls[p[0]][p[1]][n[2]] = 0; walls[n[0]][n[1]][(n[2] + 2) % 4] = 0; seen[n[0] + "," + n[1]] = 1; st.push([n[0], n[1]]); }
    me = [0, 0]; moves = 0; K.stars(0); draw(); K.msg("Steer the rocket to the planet with the arrows."); }
  function draw() { var S = 560 / N; svg.innerHTML = ""; K.svg("rect", { x: 0, y: 0, width: 600, height: 600, rx: 18, fill: "#141a33" }, svg);
    for (var i = 0; i < 40; i++) K.svg("circle", { cx: (i * 97) % 600, cy: (i * 53) % 600, r: (i % 3) + 0.8, fill: "#fff", opacity: 0.6 }, svg);
    for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) { var x = 20 + c * S, y = 20 + r * S, w = walls[r][c];
      [[w[0], x, y, x + S, y], [w[1], x + S, y, x + S, y + S], [w[2], x, y + S, x + S, y + S], [w[3], x, y, x, y + S]].forEach(function (l) { if (l[0]) K.svg("line", { x1: l[1], y1: l[2], x2: l[3], y2: l[4], stroke: "#7fd3e8", "stroke-width": 5, "stroke-linecap": "round" }, svg); }); }
    K.svg("text", { x: 20 + (N - 0.5) * S, y: 20 + (N - 0.5) * S + S * 0.22, "text-anchor": "middle", "font-size": S * 0.62 }, svg, "🪐");
    K.svg("text", { x: 20 + (me[1] + 0.5) * S, y: 20 + (me[0] + 0.5) * S + S * 0.22, "text-anchor": "middle", "font-size": S * 0.62 }, svg, "🚀"); }
  function go(d) { var D = [[-1, 0], [0, 1], [1, 0], [0, -1]][d]; if (walls[me[0]][me[1]][d]) { K.tone(140, 0.06, "square", 0.05); return; } me = [me[0] + D[0], me[1] + D[1]]; moves++; K.click(); draw();
    if (me[0] === N - 1 && me[1] === N - 1) { K.msg("You landed on the planet in " + moves + " moves! 🎉"); K.stars(3); K.cheer(); setTimeout(function () { N = Math.min(12, N + 1); make(); }, 1800); } }
  document.addEventListener("keydown", function (e) { var d = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 }[e.key]; if (d != null) { e.preventDefault(); go(d); } });
  [["sz-up", 0], ["sz-right", 1], ["sz-down", 2], ["sz-left", 3]].forEach(function (b) { K.$(b[0]).addEventListener("click", function () { go(b[1]); }); });
  var sx = null; svg.addEventListener("pointerdown", function (e) { sx = [e.clientX, e.clientY]; }); svg.addEventListener("pointerup", function (e) { if (!sx) return; var dx = e.clientX - sx[0], dy = e.clientY - sx[1]; if (Math.max(Math.abs(dx), Math.abs(dy)) > 24) go(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0)); sx = null; });
  K.$("sz-new").addEventListener("click", function () { N = 7; make(); }); K.muteButton(K.$("sz-tools")); make();
})();
