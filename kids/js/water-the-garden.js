/* Water the garden: turn the pipes so the water can flow from the tap to the plant. Tap a pipe to turn it. */
(function () {
  var K = Kids, svg = K.$("wg-board"), N = 5, T, S = 100, moves;
  // a pipe is a set of open sides: 0 up, 1 right, 2 down, 3 left
  var DIRS = [[-1, 0], [0, 1], [1, 0], [0, -1]];
  function rot(sides, k) { return sides.map(function (s) { return (s + k) % 4; }); }
  function make() { // random path from the tap (top left, entering from the left) to the plant (bottom right, leaving to the right)
    var path, tries = 0;
    do { path = [[0, 0]]; var seen = { "0,0": 1 }; while (true) { var c = path[path.length - 1]; if (c[0] === N - 1 && c[1] === N - 1) break;
        var opts = DIRS.map(function (d, i) { return [c[0] + d[0], c[1] + d[1], i]; }).filter(function (p) { return p[0] >= 0 && p[1] >= 0 && p[0] < N && p[1] < N && !seen[p[0] + "," + p[1]]; });
        if (!opts.length) break; var n = K.pick(opts.sort(function (a, b) { return (b[0] + b[1]) - (a[0] + a[1]); }).slice(0, 2), 1)[0]; path.push([n[0], n[1]]); seen[n[0] + "," + n[1]] = 1; }
      tries++; } while (!(path[path.length - 1][0] === N - 1 && path[path.length - 1][1] === N - 1) && tries < 50);
    T = []; for (var r = 0; r < N; r++) { T.push([]); for (var c = 0; c < N; c++) { var k = K.rint(0, 3); T[r].push({ sides: K.pick([[0, 2], [0, 1], [0, 1, 2]], 1)[0], spin: k }); } }
    path.forEach(function (p, i) { var prev = i === 0 ? [0, -1] : path[i - 1], next = i === path.length - 1 ? [N - 1, N] : path[i + 1];
      var a = DIRS.findIndex(function (d) { return p[0] + d[0] === prev[0] && p[1] + d[1] === prev[1]; }), b = DIRS.findIndex(function (d) { return p[0] + d[0] === next[0] && p[1] + d[1] === next[1]; });
      T[p[0]][p[1]] = { sides: [a, b], spin: K.rint(1, 3) }; });
    moves = 0; K.stars(0); draw(); }
  function open(r, c) { return rot(T[r][c].sides, T[r][c].spin); }
  function flow() { var wet = {}, q = [[0, 0]]; if (open(0, 0).indexOf(3) < 0) return wet; wet["0,0"] = 1;
    while (q.length) { var p = q.shift(), o = open(p[0], p[1]); o.forEach(function (s) { var n = [p[0] + DIRS[s][0], p[1] + DIRS[s][1]]; if (n[0] < 0 || n[1] < 0 || n[0] >= N || n[1] >= N || wet[n[0] + "," + n[1]]) return; if (open(n[0], n[1]).indexOf((s + 2) % 4) >= 0) { wet[n[0] + "," + n[1]] = 1; q.push(n); } }); }
    return wet; }
  function draw() { svg.innerHTML = ""; var W = N * S + 120, wet = flow(), done = wet[(N - 1) + "," + (N - 1)] && open(N - 1, N - 1).indexOf(1) >= 0;
    svg.setAttribute("viewBox", "0 0 " + W + " " + (N * S + 20)); K.svg("rect", { x: 0, y: 0, width: W, height: N * S + 20, rx: 18, fill: "#a9dc8a" }, svg);
    K.svg("text", { x: 30, y: 72, "text-anchor": "middle", "font-size": 46 }, svg, "🚰"); K.svg("text", { x: W - 30, y: N * S - 22, "text-anchor": "middle", "font-size": 50 }, svg, done ? "🌻" : "🌱");
    for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) { var x = 60 + c * S, y = 10 + r * S, g = K.svg("g", { role: "button", tabindex: 0, "aria-label": "Pipe, row " + (r + 1) + " column " + (c + 1), "data-r": r, "data-c": c }, svg);
      K.svg("rect", { x: x + 3, y: y + 3, width: S - 6, height: S - 6, rx: 12, fill: "#c98f4b", stroke: "#8a5a1a", "stroke-width": 3 }, g);
      open(r, c).forEach(function (s) { var ex = x + S / 2 + DIRS[s][1] * S / 2, ey = y + S / 2 + DIRS[s][0] * S / 2; K.svg("line", { x1: x + S / 2, y1: y + S / 2, x2: ex, y2: ey, stroke: wet[r + "," + c] ? "#2a9df4" : "#e8e1d0", "stroke-width": 22, "stroke-linecap": "round" }, g); });
      K.svg("circle", { cx: x + S / 2, cy: y + S / 2, r: 13, fill: wet[r + "," + c] ? "#2a9df4" : "#e8e1d0" }, g);
      g.style.cursor = "pointer"; g.addEventListener("click", function () { turn(+this.dataset.r, +this.dataset.c); }); g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); turn(+this.dataset.r, +this.dataset.c); } }); }
    if (done) { K.msg("The water reaches the plant in " + moves + " turns! 🌻"); K.stars(moves <= N * 3 ? 3 : moves <= N * 5 ? 2 : 1); K.cheer(); } }
  function turn(r, c) { T[r][c].spin = (T[r][c].spin + 1) % 4; moves++; K.click(); draw(); }
  [].forEach.call(document.querySelectorAll("[data-size]"), function (b) { b.addEventListener("click", function () { N = +b.dataset.size; [].forEach.call(document.querySelectorAll("[data-size]"), function (x) { x.setAttribute("aria-pressed", String(x === b)); }); make(); }); });
  K.$("wg-new").addEventListener("click", make); K.muteButton(K.$("wg-tools")); make(); K.msg("Tap the pipes to turn them, so water flows from the tap to the plant.");
})();
