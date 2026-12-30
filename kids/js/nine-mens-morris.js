/* Navakankari (nine men's morris): place 9 pieces each, then slide them along the lines.
   Three in a row along a line makes a mill: then take away one of the other player's pieces.
   With only 3 pieces left you may jump anywhere. Fewer than 3 pieces, or no move, loses. */
(function () {
  var K = Kids, svg = K.$("nk-board"), P = [], ADJ, MILLS, board, hand, onBoard, turn, sel = null, removing = false, over = false, busy = false;
  // 24 points: three squares (outer, middle, inner), 8 points each.
  var sq = [[40, 560], [130, 470], [220, 380]];
  sq.forEach(function (s) { var a = s[0], b = s[1], m = (a + b) / 2; P.push([a, a], [m, a], [b, a], [b, m], [b, b], [m, b], [a, b], [a, m]); });
  ADJ = P.map(function () { return []; });
  function link(x, y) { ADJ[x].push(y); ADJ[y].push(x); }
  for (var r = 0; r < 3; r++) for (var k = 0; k < 8; k++) link(r * 8 + k, r * 8 + (k + 1) % 8);
  [1, 3, 5, 7].forEach(function (k) { link(k, 8 + k); link(8 + k, 16 + k); });
  MILLS = [];
  for (r = 0; r < 3; r++) [0, 2, 4, 6].forEach(function (k) { MILLS.push([r * 8 + k, r * 8 + k + 1, r * 8 + (k + 2) % 8]); });
  [1, 3, 5, 7].forEach(function (k) { MILLS.push([k, 8 + k, 16 + k]); });
  function inMill(b, i) { return MILLS.some(function (m) { return m.indexOf(i) >= 0 && m.every(function (j) { return b[j] === b[i]; }); }); }
  function count(b, c) { return b.filter(function (x) { return x === c; }).length; }
  function movesOf(b, c, h) {
    var out = [];
    if (h[c] > 0) { b.forEach(function (x, i) { if (!x) out.push({ t: i }); }); return out; }
    var fly = count(b, c) === 3;
    b.forEach(function (x, i) { if (x !== c) return; (fly ? b.map(function (_, j) { return j; }) : ADJ[i]).forEach(function (j) { if (!b[j]) out.push({ f: i, t: j }); }); });
    return out;
  }
  function removable(b, c) { var them = b.map(function (x, i) { return x === c ? i : -1; }).filter(function (i) { return i >= 0; }), free = them.filter(function (i) { return !inMill(b, i); }); return free.length ? free : them; }
  function draw() {
    svg.innerHTML = ""; K.svg("rect", { x: 0, y: 0, width: 600, height: 600, rx: 24, fill: "#f3e2b8" }, svg);
    sq.forEach(function (s) { K.svg("rect", { x: s[0], y: s[0], width: s[1] - s[0], height: s[1] - s[0], fill: "none", stroke: "#8a5a1a", "stroke-width": 5 }, svg); });
    [[300, 40, 300, 220], [300, 380, 300, 560], [40, 300, 220, 300], [380, 300, 560, 300]].forEach(function (l) { K.svg("line", { x1: l[0], y1: l[1], x2: l[2], y2: l[3], stroke: "#8a5a1a", "stroke-width": 5 }, svg); });
    board.forEach(function (x, i) {
      var p = P[i], g = K.svg("g", { "data-i": i, role: "button", tabindex: 0, "aria-label": "Point " + (i + 1) + (x === "A" ? ", your piece" : x === "B" ? ", computer's piece" : ", empty") }, svg);
      K.svg("circle", { cx: p[0], cy: p[1], r: 26, fill: sel === i ? "#ffe08a" : "rgba(0,0,0,0)" }, g);
      K.svg("circle", { cx: p[0], cy: p[1], r: x ? 22 : 8, fill: x === "A" ? "#d9443a" : x === "B" ? "#2a4f7a" : "#8a5a1a", stroke: x ? "#fff" : "none", "stroke-width": 3 }, g);
      g.style.cursor = "pointer";
      g.addEventListener("click", function () { tap(+this.getAttribute("data-i")); });
      g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(+this.getAttribute("data-i")); } });
    });
    K.$("nk-info").textContent = "Your pieces to place: " + hand.A + " · Computer's: " + hand.B + " · On the board: you " + count(board, "A") + ", computer " + count(board, "B");
  }
  function lost(c) { return (hand[c] === 0 && count(board, c) < 3) || !movesOf(board, c, hand).length; }
  function endIf() {
    if (lost("B")) { over = true; draw(); K.msg("You win! The computer cannot go on."); K.cheer(); K.stars(3); return true; }
    if (lost("A")) { over = true; draw(); K.msg("The computer wins this time. Try again!"); K.stars(0); return true; }
    return false;
  }
  function doMove(m, c) { if (m.f == null) { board[m.t] = c; hand[c]--; } else { board[m.f] = ""; board[m.t] = c; } return inMill(board, m.t); }
  function tap(i) {
    if (over || busy || turn !== "A") return;
    if (removing) { if (board[i] === "B" && removable(board, "B").indexOf(i) >= 0) { board[i] = ""; removing = false; K.good(); toCpu(); } else K.msg("Take one of the computer's blue pieces (not one inside a mill, if you can)."); return; }
    var list = movesOf(board, "A", hand);
    if (hand.A > 0) { var m0 = list.filter(function (m) { return m.t === i; })[0]; if (!m0) { K.msg("Put your piece on an empty point."); return; } finishMove(m0); return; }
    if (board[i] === "A") { sel = i; draw(); return; }
    var m = list.filter(function (x) { return x.f === sel && x.t === i; })[0];
    if (!m) { K.msg(sel == null ? "Tap one of your red pieces first." : "Slide along a line to an empty point next to it."); return; }
    sel = null; finishMove(m);
  }
  function finishMove(m) { K.click(); if (doMove(m, "A")) { removing = true; draw(); K.msg("A mill! Tap a blue piece to take it away."); K.good(); return; } toCpu(); }
  function toCpu() { draw(); if (endIf()) return; turn = "B"; busy = true; K.msg("The computer is thinking…"); setTimeout(cpu, 700); }
  function cpu() {
    var ms = movesOf(board, "B", hand), best = null, bv = -1e9;
    ms.forEach(function (m) {
      var b = board.slice(), h = { A: hand.A, B: hand.B }; if (m.f == null) { b[m.t] = "B"; h.B--; } else { b[m.f] = ""; b[m.t] = "B"; }
      var v = Math.random(); if (inMill(b, m.t)) v += 100;
      var b2 = board.slice(); b2[m.t] = "A"; if (m.f == null && inMill(b2, m.t)) v += 50;   // block a red mill
      movesOf(b, "A", h).forEach(function (o) { var b3 = b.slice(); if (o.f != null) b3[o.f] = ""; b3[o.t] = "A"; if (inMill(b3, o.t)) v -= 20; });
      if (v > bv) { bv = v; best = m; }
    });
    var mill = doMove(best, "B");
    if (mill) { var r = removable(board, "A"); var pick = r[K.rint(0, r.length - 1)]; board[pick] = ""; K.bad(); K.msg("The computer made a mill and took one of your pieces."); }
    busy = false; draw(); if (endIf()) return; turn = "A";
    if (!mill) K.msg(hand.A > 0 ? "Your turn: tap an empty point to place a piece." : count(board, "A") === 3 ? "Your turn: you have 3 pieces, so you may jump to any empty point." : "Your turn: tap a red piece, then an empty point next to it.");
  }
  function start() { board = P.map(function () { return ""; }); hand = { A: 9, B: 9 }; turn = "A"; sel = null; removing = false; over = false; busy = false; K.stars(0); draw(); K.msg("You are red. Tap an empty point to place your first piece."); }
  K.$("nk-new").addEventListener("click", start);
  K.muteButton(K.$("nk-tools"));
  start();
})();
