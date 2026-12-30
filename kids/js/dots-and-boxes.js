/* Dots and boxes: take turns joining two dots. Close the fourth side of a box to win it and go again. */
(function () {
  var K = Kids, svg = K.$("db-board"), B = 4, H, V, owner, score, turn, over, busy;
  function x(c) { return 60 + c * 120; }
  function sides(r, c) { return (H[r][c] ? 1 : 0) + (H[r + 1][c] ? 1 : 0) + (V[r][c] ? 1 : 0) + (V[r][c + 1] ? 1 : 0); }
  function draw() {
    svg.innerHTML = ""; K.svg("rect", { x: 0, y: 0, width: 600, height: 600, rx: 20, fill: "#fff3d6" }, svg);
    for (var r = 0; r < B; r++) for (var c = 0; c < B; c++) if (owner[r][c]) { K.svg("rect", { x: x(c) + 6, y: x(r) + 6, width: 108, height: 108, rx: 10, fill: owner[r][c] === 1 ? "#f7c9c0" : "#c4daf0" }, svg); K.svg("text", { x: x(c) + 60, y: x(r) + 76, "text-anchor": "middle", "font-size": 44 }, svg, owner[r][c] === 1 ? "😊" : "🤖"); }
    function line(kind, r, c, x1, y1, x2, y2) {
      var on = kind === "h" ? H[r][c] : V[r][c], g = K.svg("g", { role: "button", tabindex: on ? -1 : 0, "aria-label": (kind === "h" ? "Line across" : "Line down") + " at row " + (r + 1) + ", column " + (c + 1) + (on ? ", drawn" : "") }, svg);
      K.svg("rect", { x: Math.min(x1, x2) - 17, y: Math.min(y1, y2) - 17, width: Math.abs(x2 - x1) + 34, height: Math.abs(y2 - y1) + 34, rx: 14, fill: "rgba(0,0,0,0)" }, g);
      K.svg("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: on ? (on === 1 ? "#d9443a" : "#2a4f7a") : "#e3cfa0", "stroke-width": on ? 9 : 5, "stroke-linecap": "round", "stroke-dasharray": on ? "" : "4 10" }, g);
      if (!on) { g.style.cursor = "pointer"; g.addEventListener("click", function () { you(kind, r, c); }); g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); you(kind, r, c); } }); }
    }
    for (r = 0; r <= B; r++) for (c = 0; c < B; c++) line("h", r, c, x(c), x(r), x(c + 1), x(r));
    for (r = 0; r < B; r++) for (c = 0; c <= B; c++) line("v", r, c, x(c), x(r), x(c), x(r + 1));
    for (r = 0; r <= B; r++) for (c = 0; c <= B; c++) K.svg("circle", { cx: x(c), cy: x(r), r: 9, fill: "#5a3a1a" }, svg);
    K.$("db-info").textContent = "You: " + score[1] + " · Computer: " + score[2];
  }
  function put(kind, r, c, who) {
    (kind === "h" ? H : V)[r][c] = who; var got = 0;
    for (var rr = 0; rr < B; rr++) for (var cc = 0; cc < B; cc++) if (!owner[rr][cc] && sides(rr, cc) === 4) { owner[rr][cc] = who; score[who]++; got++; }
    return got;
  }
  function free() { var l = []; for (var r = 0; r <= B; r++) for (var c = 0; c < B; c++) if (!H[r][c]) l.push(["h", r, c]); for (r = 0; r < B; r++) for (c = 0; c <= B; c++) if (!V[r][c]) l.push(["v", r, c]); return l; }
  function finished() { if (score[1] + score[2] < B * B) return false; over = true; draw(); K.msg(score[1] > score[2] ? "You win, " + score[1] + " boxes to " + score[2] + "!" : score[1] < score[2] ? "The computer wins, " + score[2] + " to " + score[1] + ". Try again!" : "A draw!"); if (score[1] > score[2]) { K.cheer(); K.stars(3); } return true; }
  function you(kind, r, c) { if (over || busy || turn !== 1) return; K.click(); var got = put(kind, r, c, 1); draw(); if (finished()) return; if (got) { K.good(); K.msg("You closed a box! Go again."); return; } turn = 2; busy = true; K.msg("The computer is thinking…"); setTimeout(cpu, 600); }
  function cpu() {
    var l = free(), pickL = null;
    l.forEach(function (m) { if (pickL) return; var H2 = H.map(function (a) { return a.slice(); }), V2 = V.map(function (a) { return a.slice(); }); (m[0] === "h" ? H2 : V2)[m[1]][m[2]] = 2; for (var r = 0; r < B; r++) for (var c = 0; c < B; c++) if (!owner[r][c] && ((H2[r][c] ? 1 : 0) + (H2[r + 1][c] ? 1 : 0) + (V2[r][c] ? 1 : 0) + (V2[r][c + 1] ? 1 : 0)) === 4) pickL = m; });
    if (!pickL) { var safe = l.filter(function (m) { var H2 = H.map(function (a) { return a.slice(); }), V2 = V.map(function (a) { return a.slice(); }); (m[0] === "h" ? H2 : V2)[m[1]][m[2]] = 2; for (var r = 0; r < B; r++) for (var c = 0; c < B; c++) if (!owner[r][c] && ((H2[r][c] ? 1 : 0) + (H2[r + 1][c] ? 1 : 0) + (V2[r][c] ? 1 : 0) + (V2[r][c + 1] ? 1 : 0)) === 3) return false; return true; }); pickL = (safe.length ? safe : l)[K.rint(0, (safe.length ? safe : l).length - 1)]; }
    var got = put(pickL[0], pickL[1], pickL[2], 2); draw(); if (finished()) { busy = false; return; }
    if (got) { setTimeout(cpu, 600); return; }
    busy = false; turn = 1; K.msg("Your turn: tap between two dots to draw a line.");
  }
  function start() { H = []; V = []; owner = []; for (var r = 0; r <= B; r++) { H.push(new Array(B).fill(0)); V.push(new Array(B + 1).fill(0)); owner.push(new Array(B).fill(0)); } score = { 1: 0, 2: 0 }; turn = 1; over = false; busy = false; K.stars(0); draw(); K.msg("Your turn: tap between two dots to draw a line."); }
  K.$("db-new").addEventListener("click", start);
  K.muteButton(K.$("db-tools"));
  start();
})();
