/* Checkers (draughts): jump over the other side's pieces to take them. Reach the far end to become a king. You against the computer. */
(function () {
  var K = Kids, svg = K.$("ck-board"), B, turn, sel = null, moves = [], over = false, busy = false, chain = null;
  function start() { B = []; for (var r = 0; r < 8; r++) { B.push([]); for (var c = 0; c < 8; c++) B[r].push((r + c) % 2 && r < 3 ? "b" : (r + c) % 2 && r > 4 ? "w" : ""); }
    turn = "w"; sel = null; over = false; busy = false; chain = null; K.stars(0); draw(); K.msg("You are white. Tap a piece, then tap where to move it."); }
  function own(p, s) { return p && p.toLowerCase() === s; }
  function dirs(p) { return p === "W" || p === "B" ? [[-1, -1], [-1, 1], [1, -1], [1, 1]] : p === "w" ? [[-1, -1], [-1, 1]] : [[1, -1], [1, 1]]; }
  function caps(b, r, c) { var p = b[r][c], out = []; dirs(p).forEach(function (d) { var r1 = r + d[0], c1 = c + d[1], r2 = r + 2 * d[0], c2 = c + 2 * d[1];
      if (r2 >= 0 && r2 < 8 && c2 >= 0 && c2 < 8 && b[r1][c1] && !own(b[r1][c1], p.toLowerCase()) && !b[r2][c2]) out.push({ fr: r, fc: c, tr: r2, tc: c2, cr: r1, cc: c1 }); }); return out; }
  function steps(b, r, c) { var out = []; dirs(b[r][c]).forEach(function (d) { var r1 = r + d[0], c1 = c + d[1]; if (r1 >= 0 && r1 < 8 && c1 >= 0 && c1 < 8 && !b[r1][c1]) out.push({ fr: r, fc: c, tr: r1, tc: c1 }); }); return out; }
  function all(b, s) { var cs = [], st = []; for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) if (own(b[r][c], s)) { cs = cs.concat(caps(b, r, c)); st = st.concat(steps(b, r, c)); } return cs.length ? cs : st; }
  function apply(b, m) { var n = b.map(function (r) { return r.slice(); }), p = n[m.fr][m.fc]; n[m.tr][m.tc] = p; n[m.fr][m.fc] = ""; if (m.cr != null) n[m.cr][m.cc] = "";
    if (p === "w" && m.tr === 0) n[m.tr][m.tc] = "W"; if (p === "b" && m.tr === 7) n[m.tr][m.tc] = "B"; return n; }
  function count(b, s) { var n = 0; b.forEach(function (r) { r.forEach(function (p) { if (own(p, s)) n++; }); }); return n; }
  function draw() { svg.innerHTML = ""; var S = 75, legal = sel ? (chain ? caps(B, sel[0], sel[1]) : all(B, "w").filter(function (m) { return m.fr === sel[0] && m.fc === sel[1]; })) : [];
    for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) { var g = K.svg("g", { role: "button", tabindex: (r + c) % 2 ? 0 : -1, "data-r": r, "data-c": c, "aria-label": "Square " + "abcdefgh"[c] + (8 - r) + (B[r][c] ? ", " + (own(B[r][c], "w") ? "white" : "black") + (B[r][c] === B[r][c].toUpperCase() ? " king" : "") : "") }, svg);
      K.svg("rect", { x: c * S, y: r * S, width: S, height: S, fill: (r + c) % 2 ? (sel && sel[0] === r && sel[1] === c ? "#c98f2a" : "#7a4a22") : "#f2dfb5" }, g);
      var p = B[r][c]; if (p) { K.svg("circle", { cx: c * S + S / 2, cy: r * S + S / 2 + 3, r: S * 0.36, fill: "rgba(0,0,0,.35)" }, g); K.svg("circle", { cx: c * S + S / 2, cy: r * S + S / 2, r: S * 0.36, fill: own(p, "w") ? "#f7f1e1" : "#2b1d14", stroke: own(p, "w") ? "#b8a57a" : "#000", "stroke-width": 3 }, g);
        K.svg("circle", { cx: c * S + S / 2, cy: r * S + S / 2, r: S * 0.24, fill: "none", stroke: own(p, "w") ? "#d8c9a0" : "#4a3626", "stroke-width": 3 }, g); if (p === p.toUpperCase()) K.svg("text", { x: c * S + S / 2, y: r * S + S / 2 + 10, "text-anchor": "middle", "font-size": 28 }, g, "👑"); }
      if (legal.some(function (m) { return m.tr === r && m.tc === c; })) K.svg("circle", { cx: c * S + S / 2, cy: r * S + S / 2, r: 12, fill: "#9ccc3a" }, g);
      g.style.cursor = "pointer"; g.addEventListener("click", function () { tap(+this.dataset.r, +this.dataset.c); }); g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(+this.dataset.r, +this.dataset.c); } }); } }
  function tap(r, c) { if (over || busy || turn !== "w") return; var legal = all(B, "w");
    if (sel) { var m = (chain ? caps(B, sel[0], sel[1]) : legal).filter(function (x) { return x.fr === sel[0] && x.fc === sel[1] && x.tr === r && x.tc === c; })[0];
      if (m) { var wasMan = B[m.fr][m.fc] === "w"; B = apply(B, m); K.click(); if (m.cr != null && caps(B, r, c).length && !(wasMan && r === 0)) { sel = [r, c]; chain = true; draw(); K.msg("Jump again!"); return; } sel = null; chain = null; draw(); end("b"); return; } }
    if (chain) return; if (own(B[r][c], "w")) { if (!legal.some(function (x) { return x.fr === r && x.fc === c; })) { K.msg(legal[0] && legal[0].cr != null ? "You must jump! Pick a piece that can jump." : "That piece cannot move."); return; } sel = [r, c]; draw(); } }
  function end(next) { if (!count(B, next) || !all(B, next).length) { over = true; var youWin = next === "b"; K.msg(youWin ? "You win! 🏆" : "The computer wins this time. Try again!"); if (youWin) { K.stars(3); K.cheer(); } return; }
    turn = next; if (next === "b") { busy = true; K.msg("The computer is thinking…"); setTimeout(cpu, 600); } else K.msg("Your turn."); }
  function score(b) { var v = 0; b.forEach(function (row, r) { row.forEach(function (p) { if (!p) return; var x = p === p.toUpperCase() ? 3 : 1; v += own(p, "b") ? x : -x; }); }); return v; }
  function cpu() { var ms = all(B, "b"), best = null, bv = -1e9;
    ms.forEach(function (m) { var b = apply(B, m), v = score(b); var reply = all(b, "w"); if (reply.length && reply[0].cr != null) v -= 1.5; v += Math.random() * 0.4; if (v > bv) { bv = v; best = m; } });
    var r = best.tr, c = best.tc, wasMan = B[best.fr][best.fc] === "b"; B = apply(B, best);
    while (best.cr != null && !(wasMan && r === 7)) { var more = caps(B, r, c); if (!more.length) break; best = more[0]; B = apply(B, best); r = best.tr; c = best.tc; }
    busy = false; draw(); end("w"); }
  K.$("ck-new").addEventListener("click", start); K.muteButton(K.$("ck-tools")); start();
})();
