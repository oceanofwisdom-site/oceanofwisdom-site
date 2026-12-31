/* Bagh-chal (tigers and goats) on the 5 by 5 board. 4 tigers start in the corners; 20 goats come in one by one.
   Tigers capture by jumping over a goat to an empty point straight behind it. Tigers win after 5 captures;
   goats win when no tiger can move. The child picks a side; the computer plays the other. */
(function () {
  var K = Kids, svg = K.$("bc-board"), S = 5, board, goatsIn, captured, side = "goat", turn, sel = null, over = false, busy = false;
  function id(r, c) { return r * S + c; }
  function nbrs(i) {
    var r = Math.floor(i / S), c = i % S, out = [], d = [[0, 1], [1, 0], [0, -1], [-1, 0]];
    if ((r + c) % 2 === 0) d = d.concat([[1, 1], [1, -1], [-1, 1], [-1, -1]]);
    d.forEach(function (v) { var rr = r + v[0], cc = c + v[1]; if (rr >= 0 && rr < S && cc >= 0 && cc < S) out.push([id(rr, cc), v]); });
    return out;
  }
  function jumps(b, i) {
    var r = Math.floor(i / S), c = i % S, out = [];
    nbrs(i).forEach(function (n) { var v = n[1], rr = r + 2 * v[0], cc = c + 2 * v[1];
      if (b[n[0]] === "G" && rr >= 0 && rr < S && cc >= 0 && cc < S && b[id(rr, cc)] === "" && nbrs(n[0]).some(function (m) { return m[0] === id(rr, cc); })) out.push([id(rr, cc), n[0]]); });
    return out;
  }
  function tigerMoves(b) { var m = []; b.forEach(function (x, i) { if (x !== "T") return; nbrs(i).forEach(function (n) { if (b[n[0]] === "") m.push({ f: i, t: n[0] }); }); jumps(b, i).forEach(function (j) { m.push({ f: i, t: j[0], cap: j[1] }); }); }); return m; }
  function goatMoves(b, inHand) { var m = []; if (inHand > 0) { b.forEach(function (x, i) { if (x === "") m.push({ t: i }); }); return m; } b.forEach(function (x, i) { if (x !== "G") return; nbrs(i).forEach(function (n) { if (b[n[0]] === "") m.push({ f: i, t: n[0] }); }); }); return m; }
  function xy(i) { return [60 + (i % S) * 120, 60 + Math.floor(i / S) * 120]; }
  function draw() {
    svg.innerHTML = "";
    K.svg("rect", { x: 0, y: 0, width: 600, height: 600, rx: 24, fill: "#f3e2b8" }, svg);
    for (var i = 0; i < S * S; i++) nbrs(i).forEach(function (n) { if (n[0] > i) { var a = xy(i), b = xy(n[0]); K.svg("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: "#8a5a1a", "stroke-width": 4 }, svg); } });
    board.forEach(function (x, i) {
      var p = xy(i), g = K.svg("g", { "data-i": i, role: "button", tabindex: 0, "aria-label": "Point " + (i + 1) + (x === "T" ? ", tiger" : x === "G" ? ", goat" : ", empty") }, svg);
      K.svg("circle", { cx: p[0], cy: p[1], r: 34, fill: sel === i ? "#ffe08a" : "rgba(0,0,0,0)", stroke: sel === i ? "#c28a00" : "none", "stroke-width": 3 }, g);
      if (x) K.svg("text", { x: p[0], y: p[1] + 16, "text-anchor": "middle", "font-size": 46 }, g, x === "T" ? "🐯" : "🐐");
      else K.svg("circle", { cx: p[0], cy: p[1], r: 9, fill: "#8a5a1a" }, g);
      g.style.cursor = "pointer";
      g.addEventListener("click", function () { tap(+this.getAttribute("data-i")); });
      g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(+this.getAttribute("data-i")); } });
    });
    K.$("bc-info").textContent = "Goats waiting: " + goatsIn + " · Goats captured: " + captured + " of 5";
  }
  function check() {
    if (captured >= 5) { end("T"); return true; }
    if (!tigerMoves(board).length) { end("G"); return true; }
    return false;
  }
  function end(w) { over = true; var won = (w === "T") === (side === "tiger"); K.msg(w === "T" ? "The tigers caught 5 goats. Tigers win!" : "Every tiger is trapped. Goats win!"); if (won) { K.cheer(); K.stars(3); } else K.stars(0); }
  function apply(m, who) {
    if (who === "G") { if (m.f == null) { board[m.t] = "G"; goatsIn--; } else { board[m.f] = ""; board[m.t] = "G"; } }
    else { board[m.f] = ""; board[m.t] = "T"; if (m.cap != null) { board[m.cap] = ""; captured++; K.bad(); } }
  }
  function nextTurn() {
    draw(); if (check()) return;
    turn = turn === "G" ? "T" : "G";
    if ((turn === "G") !== (side === "goat")) { busy = true; setTimeout(cpu, 650); K.msg("The computer is thinking…"); }
    else K.msg(turn === "G" ? (goatsIn ? "Your turn: tap an empty point to put a goat down." : "Your turn: tap a goat, then a point next to it.") : "Your turn: tap a tiger, then where it should go. Jump over a goat to catch it!");
  }
  function tap(i) {
    if (over || busy) return;
    var mine = side === "goat" ? "G" : "T"; if (turn !== mine) return;
    if (mine === "G" && goatsIn > 0) { if (board[i] === "") { apply({ t: i }, "G"); K.click(); nextTurn(); } else K.msg("Put the goat on an empty point."); return; }
    if (board[i] === mine) { sel = i; draw(); return; }
    if (sel == null) { K.msg(mine === "G" ? "First tap one of your goats." : "First tap one of your tigers."); return; }
    var list = mine === "G" ? goatMoves(board, 0) : tigerMoves(board), m = list.filter(function (x) { return x.f === sel && x.t === i; })[0];
    if (!m) { K.msg("That move is not allowed. Move along a line to an empty point next to it" + (mine === "T" ? ", or jump over one goat." : ".")); return; }
    apply(m, mine); sel = null; K.click(); nextTurn();
  }
  function cpu() {
    busy = false;
    if (turn === "T") {
      var ms = tigerMoves(board), caps = ms.filter(function (m) { return m.cap != null; }), m;
      if (caps.length) m = caps[K.rint(0, caps.length - 1)];
      else { var scored = ms.map(function (x) { var b = board.slice(); b[x.f] = ""; b[x.t] = "T"; return [x, tigerMoves(b).filter(function (y) { return y.cap != null; }).length + Math.random()]; }); scored.sort(function (a, b) { return b[1] - a[1]; }); m = scored[0][0]; }
      apply(m, "T");
    } else {
      var gm = goatMoves(board, goatsIn), safe = gm.map(function (x) { var b = board.slice(); if (x.f != null) b[x.f] = ""; b[x.t] = "G"; var threat = tigerMoves(b).filter(function (y) { return y.cap != null; }).length; return [x, -threat * 10 - tigerMoves(b).length + Math.random()]; });
      safe.sort(function (a, b) { return b[1] - a[1]; }); apply(safe[0][0], "G");
    }
    nextTurn();
  }
  function start() {
    board = []; for (var i = 0; i < S * S; i++) board.push(""); [0, 4, 20, 24].forEach(function (i) { board[i] = "T"; });
    goatsIn = 20; captured = 0; over = false; sel = null; busy = false; K.stars(0); turn = "T"; nextTurn();
  }
  [].forEach.call(document.querySelectorAll("[data-side]"), function (b) { b.addEventListener("click", function () { side = b.getAttribute("data-side"); [].forEach.call(document.querySelectorAll("[data-side]"), function (x) { x.setAttribute("aria-pressed", String(x === b)); }); start(); }); });
  K.$("bc-new").addEventListener("click", start);
  K.muteButton(K.$("bc-tools"));
  start();
})();
