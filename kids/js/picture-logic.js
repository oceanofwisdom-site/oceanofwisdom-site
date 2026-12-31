/* Picture logic: the numbers tell you how many squares to fill in each row and column. Fill the right squares to find the hidden picture. */
(function () {
  var K = Kids, svg = K.$("pl-board"), N = 5, sol, cur, PICS = {
    Heart: ["01010", "11111", "11111", "01110", "00100"], House: ["00100", "01110", "11111", "11011", "11011"], Cup: ["11110", "11111", "11110", "11110", "01100"],
    Tree: ["01110", "11111", "01110", "00100", "00100"], Boat: ["00100", "00110", "00100", "11111", "01110"], Star: ["00100", "11111", "01110", "01010", "10001"], Fish: ["01100", "11101", "11111", "11101", "01100"] };
  function clue(line) { var out = [], n = 0; line.forEach(function (v) { if (v) n++; else if (n) { out.push(n); n = 0; } }); if (n) out.push(n); return out.length ? out : [0]; }
  function start() { var name = K.pick(Object.keys(PICS), 1)[0]; sol = PICS[name].map(function (r) { return r.split("").map(Number); }); cur = sol.map(function (r) { return r.map(function () { return 0; }); }); start.name = name; K.stars(0); draw(); K.msg("Fill the squares so each row and column matches its numbers."); }
  function draw() { svg.innerHTML = ""; var S = 70, O = 110; K.svg("rect", { x: 0, y: 0, width: O + N * S + 10, height: O + N * S + 10, rx: 14, fill: "#fff8e6" }, svg);
    for (var r = 0; r < N; r++) K.svg("text", { x: O - 10, y: O + r * S + S / 2 + 8, "text-anchor": "end", "font-size": 24, "font-weight": 700, fill: "#3a2a08" }, svg, clue(sol[r]).join(" "));
    for (var c = 0; c < N; c++) clue(sol.map(function (row) { return row[c]; })).forEach(function (v, k, a) { K.svg("text", { x: O + c * S + S / 2, y: O - 10 - (a.length - 1 - k) * 26, "text-anchor": "middle", "font-size": 24, "font-weight": 700, fill: "#3a2a08" }, svg, v); });
    for (r = 0; r < N; r++) for (c = 0; c < N; c++) { var g = K.svg("rect", { x: O + c * S + 2, y: O + r * S + 2, width: S - 4, height: S - 4, rx: 8, fill: cur[r][c] === 1 ? "#2a7fb0" : "#ffffff", stroke: "#b8892a", "stroke-width": 2, role: "button", tabindex: 0, "aria-label": "Row " + (r + 1) + " column " + (c + 1) + (cur[r][c] ? ", filled" : ""), "data-r": r, "data-c": c }, svg);
      if (cur[r][c] === 2) K.svg("text", { x: O + c * S + S / 2, y: O + r * S + S / 2 + 10, "text-anchor": "middle", "font-size": 30, fill: "#c2412f", "pointer-events": "none" }, svg, "×");
      g.style.cursor = "pointer"; g.addEventListener("click", function () { tap(+this.dataset.r, +this.dataset.c); }); g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(+this.dataset.r, +this.dataset.c); } }); } }
  function tap(r, c) { cur[r][c] = (cur[r][c] + 1) % 3; K.click(); draw();
    var ok = sol.every(function (row, i) { return row.every(function (v, j) { return (cur[i][j] === 1) === !!v; }); });
    if (ok) { K.msg("You found the picture: a " + start.name.toLowerCase() + "! 🎉"); K.stars(3); K.cheer(); } }
  K.$("pl-new").addEventListener("click", start); K.muteButton(K.$("pl-tools")); start();
})();
