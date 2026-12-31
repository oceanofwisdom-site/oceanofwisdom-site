/* Chess for children: the full rules (check, checkmate, castling, en passant, promotion to a queen),
   against a friendly computer that looks one or two moves ahead. Legal moves are shown as dots. */
(function () {
  var K = Kids, svg = K.$("ch-board"), B, turn, sel = null, legal = [], over = false, busy = false, level = 1, castle, ep, history = [], flip = false;
  var SOLID = { k: "\u265A", q: "\u265B", r: "\u265C", b: "\u265D", n: "\u265E", p: "\u265F" };   /* the solid shapes for both sides; colour comes from the gradients */
  var VAL = { p: 100, n: 300, b: 310, r: 500, q: 900, k: 0 };
  var NAME = { p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen", k: "king" };
  function white(p) { return p && p === p.toUpperCase(); }
  function side(p) { return !p ? null : white(p) ? "w" : "b"; }
  function start() {
    B = ["rnbqkbnr", "pppppppp", "........", "........", "........", "........", "PPPPPPPP", "RNBQKBNR"].map(function (r) { return r.split("").map(function (c) { return c === "." ? "" : c; }); });
    turn = "w"; sel = null; legal = []; over = false; busy = false; castle = { K: true, Q: true, k: true, q: true }; ep = null; history = []; K.stars(0); draw(); K.msg("You play white. Tap a piece to see where it can go.");
  }
  function onB(r, c) { return r >= 0 && r < 8 && c >= 0 && c < 8; }
  function attacked(b, r, c, by) { // is square r,c attacked by side 'by'
    var dir = by === "w" ? 1 : -1, pr = r + dir;
    for (var dc = -1; dc <= 1; dc += 2) if (onB(pr, c + dc) && b[pr][c + dc] === (by === "w" ? "P" : "p")) return true;
    var kn = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
    for (var i = 0; i < 8; i++) { var rr = r + kn[i][0], cc = c + kn[i][1]; if (onB(rr, cc) && b[rr][cc] === (by === "w" ? "N" : "n")) return true; }
    for (var dr = -1; dr <= 1; dr++) for (dc = -1; dc <= 1; dc++) { if (!dr && !dc) continue; rr = r + dr; cc = c + dc; if (onB(rr, cc) && b[rr][cc] === (by === "w" ? "K" : "k")) return true; }
    var lines = [[1, 0, "rq"], [-1, 0, "rq"], [0, 1, "rq"], [0, -1, "rq"], [1, 1, "bq"], [1, -1, "bq"], [-1, 1, "bq"], [-1, -1, "bq"]];
    for (i = 0; i < 8; i++) { rr = r + lines[i][0]; cc = c + lines[i][1];
      while (onB(rr, cc)) { var p = b[rr][cc]; if (p) { if (side(p) === by && lines[i][2].indexOf(p.toLowerCase()) >= 0) return true; break; } rr += lines[i][0]; cc += lines[i][1]; } }
    return false;
  }
  function kingAt(b, s) { for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) if (b[r][c] === (s === "w" ? "K" : "k")) return [r, c]; return null; }
  function inCheck(b, s) { var k = kingAt(b, s); return k && attacked(b, k[0], k[1], s === "w" ? "b" : "w"); }
  function pseudo(b, s, cs, epq) {
    var m = [];
    for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) {
      var p = b[r][c]; if (!p || side(p) !== s) continue; var t = p.toLowerCase();
      var add = function (rr, cc, extra) { var o = { fr: r, fc: c, tr: rr, tc: cc, p: p, cap: b[rr][cc] }; for (var k in extra || {}) o[k] = extra[k]; m.push(o); };
      if (t === "p") { var d = s === "w" ? -1 : 1, st = s === "w" ? 6 : 1;
        if (onB(r + d, c) && !b[r + d][c]) { add(r + d, c); if (r === st && !b[r + 2 * d][c]) add(r + 2 * d, c, { dbl: true }); }
        for (var dc = -1; dc <= 1; dc += 2) { var cc = c + dc; if (!onB(r + d, cc)) continue; if (b[r + d][cc] && side(b[r + d][cc]) !== s) add(r + d, cc); if (epq && epq[0] === r + d && epq[1] === cc) add(r + d, cc, { ep: true, cap: s === "w" ? "p" : "P" }); }
      } else if (t === "n" || t === "k") {
        var ds = t === "n" ? [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
        ds.forEach(function (v) { var rr = r + v[0], cc2 = c + v[1]; if (onB(rr, cc2) && side(b[rr][cc2]) !== s) add(rr, cc2); });
        if (t === "k") { var home = s === "w" ? 7 : 0, opp = s === "w" ? "b" : "w";
          if (r === home && c === 4 && !attacked(b, home, 4, opp)) {
            if (cs[s === "w" ? "K" : "k"] && !b[home][5] && !b[home][6] && b[home][7] === (s === "w" ? "R" : "r") && !attacked(b, home, 5, opp) && !attacked(b, home, 6, opp)) add(home, 6, { castle: "K" });
            if (cs[s === "w" ? "Q" : "q"] && !b[home][3] && !b[home][2] && !b[home][1] && b[home][0] === (s === "w" ? "R" : "r") && !attacked(b, home, 3, opp) && !attacked(b, home, 2, opp)) add(home, 2, { castle: "Q" }); } }
      } else {
        var dirs = t === "r" ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : t === "b" ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
        dirs.forEach(function (v) { var rr = r + v[0], cc3 = c + v[1]; while (onB(rr, cc3)) { if (b[rr][cc3]) { if (side(b[rr][cc3]) !== s) add(rr, cc3); break; } add(rr, cc3); rr += v[0]; cc3 += v[1]; } });
      }
    }
    return m;
  }
  function apply(b, m) {
    var n = b.map(function (r) { return r.slice(); }); n[m.tr][m.tc] = m.p; n[m.fr][m.fc] = "";
    if (m.ep) n[m.fr][m.tc] = "";
    if (m.castle) { var h = m.fr; if (m.castle === "K") { n[h][5] = n[h][7]; n[h][7] = ""; } else { n[h][3] = n[h][0]; n[h][0] = ""; } }
    if (m.p.toLowerCase() === "p" && (m.tr === 0 || m.tr === 7)) n[m.tr][m.tc] = white(m.p) ? "Q" : "q";
    return n;
  }
  function legalMoves(b, s, cs, epq) { return pseudo(b, s, cs, epq).filter(function (m) { return !inCheck(apply(b, m), s); }); }
  function nextCastle(cs, m) { var n = { K: cs.K, Q: cs.Q, k: cs.k, q: cs.q }; if (m.p === "K") n.K = n.Q = false; if (m.p === "k") n.k = n.q = false;
    [[7, 0, "Q"], [7, 7, "K"], [0, 0, "q"], [0, 7, "k"]].forEach(function (x) { if ((m.fr === x[0] && m.fc === x[1]) || (m.tr === x[0] && m.tc === x[1])) n[x[2]] = false; }); return n; }
  function evalB(b) { var v = 0; for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) { var p = b[r][c]; if (!p) continue; var t = p.toLowerCase(), x = VAL[t] + ((t === "n" || t === "b") ? 10 - (Math.abs(3.5 - r) + Math.abs(3.5 - c)) * 3 : 0) + (t === "p" ? (white(p) ? 6 - r : r - 1) * 6 : 0); v += white(p) ? x : -x; } return v; }
  function search(b, s, cs, epq, depth, alpha, beta) {
    var ms = legalMoves(b, s, cs, epq);
    if (!ms.length) return inCheck(b, s) ? (s === "b" ? 99999 : -99999) : 0;
    if (depth === 0) return evalB(b);
    var best = s === "w" ? -1e9 : 1e9;
    for (var i = 0; i < ms.length; i++) { var m = ms[i], v = search(apply(b, m), s === "w" ? "b" : "w", nextCastle(cs, m), m.dbl ? [(m.fr + m.tr) / 2, m.fc] : null, depth - 1, alpha, beta);
      if (s === "w") { if (v > best) best = v; if (v > alpha) alpha = v; } else { if (v < best) best = v; if (v < beta) beta = v; } if (beta <= alpha) break; }
    return best;
  }
  function cpu() {
    var ms = legalMoves(B, "b", castle, ep), best = null, bv = 1e9;
    ms.forEach(function (m) { var v = search(apply(B, m), "w", nextCastle(castle, m), m.dbl ? [(m.fr + m.tr) / 2, m.fc] : null, level, -1e9, 1e9) + Math.random() * (level === 1 ? 60 : 12); if (v < bv) { bv = v; best = m; } });
    doMove(best); busy = false;
  }
  function doMove(m) {
    history.push({ B: B, castle: castle, ep: ep, turn: turn });
    B = apply(B, m); castle = nextCastle(castle, m); ep = m.dbl ? [(m.fr + m.tr) / 2, m.fc] : null; turn = turn === "w" ? "b" : "w"; sel = null; legal = [];
    if (m.cap) K.tone(300, 0.12, "triangle", 0.12); else K.click();
    draw(); status(m);
  }
  function status(m) {
    var ms = legalMoves(B, turn, castle, ep), chk = inCheck(B, turn);
    if (!ms.length) { over = true; if (chk) { var youWon = turn === "b"; K.msg(youWon ? "Checkmate! You win! 🏆" : "Checkmate. The computer wins this time. Try again!"); if (youWon) { K.cheer(); K.stars(3); } } else K.msg("Stalemate: nobody can move, so it is a draw."); return; }
    var who = turn === "w" ? "Your turn" : "The computer is thinking…";
    var said = m ? (m.castle ? (turn === "b" ? "You castled. " : "The computer castled. ") : m.cap ? (turn === "b" ? "You took a " + NAME[m.cap.toLowerCase()] + ". " : "The computer took your " + NAME[m.cap.toLowerCase()] + ". ") : "") : "";
    K.msg(said + (chk ? "Check! " : "") + who + (chk && turn === "w" ? ": protect your king." : "."));
    if (turn === "b") { busy = true; setTimeout(cpu, 350); }
  }
  function sq(r, c) { return flip ? [7 - r, 7 - c] : [r, c]; }
  function draw() {
    svg.innerHTML = ""; var s = 75, chk = inCheck(B, turn) ? kingAt(B, turn) : null;
    svg.innerHTML = '<defs>' +
      '<linearGradient id="ch-ivory" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="0.55" stop-color="#f4ead2"/><stop offset="1" stop-color="#d9c49a"/></linearGradient>' +
      '<linearGradient id="ch-ebony" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="#6b5a4a"/><stop offset="0.45" stop-color="#2c2119"/><stop offset="1" stop-color="#0d0805"/></linearGradient>' +
      '<filter id="ch-shadow" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="2.5" stdDeviation="2.2" flood-color="#000" flood-opacity="0.38"/></filter>' +
      '</defs>';
    for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) {
      var p = sq(r, c), x = p[1] * s, y = p[0] * s, g = K.svg("g", { role: "button", tabindex: 0, "data-r": r, "data-c": c, "aria-label": "abcdefgh"[c] + (8 - r) + (B[r][c] ? ", " + (white(B[r][c]) ? "white " : "black ") + NAME[B[r][c].toLowerCase()] : "") }, svg);
      var light = (r + c) % 2 === 0, isSel = sel && sel[0] === r && sel[1] === c, isChk = chk && chk[0] === r && chk[1] === c;
      K.svg("rect", { x: x, y: y, width: s, height: s, fill: isChk ? "#f08070" : isSel ? "#f6d65c" : light ? "#f3e2b8" : "#a8763e" }, g);
      if (B[r][c]) { var w = white(B[r][c]);
        K.svg("text", { x: x + s / 2, y: y + s * 0.86, "text-anchor": "middle", "font-size": s * 0.94, fill: w ? "url(#ch-ivory)" : "url(#ch-ebony)",
          stroke: w ? "#5a4320" : "#f1e2bf", "stroke-width": w ? 1.6 : 1.1, "stroke-linejoin": "round", "paint-order": "stroke", filter: "url(#ch-shadow)",
          "font-family": "Segoe UI Symbol, Noto Sans Symbols 2, Noto Sans Symbols2, Apple Symbols, DejaVu Sans, sans-serif", "pointer-events": "none" }, g, SOLID[B[r][c].toLowerCase()] + "\uFE0E"); }
      if (legal.some(function (m) { return m.tr === r && m.tc === c; })) K.svg("circle", { cx: x + s / 2, cy: y + s / 2, r: B[r][c] ? s * 0.44 : s * 0.15, fill: B[r][c] ? "none" : "rgba(40,90,20,.55)", stroke: B[r][c] ? "rgba(40,90,20,.75)" : "none", "stroke-width": 5 }, g);
      g.style.cursor = "pointer"; g.addEventListener("click", function () { tap(+this.getAttribute("data-r"), +this.getAttribute("data-c")); });
      g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(+this.getAttribute("data-r"), +this.getAttribute("data-c")); } });
    }
    for (var i = 0; i < 8; i++) { K.svg("text", { x: (flip ? 7 - i : i) * s + 4, y: 600 - 4, "font-size": 12, fill: "#5a3a1a" }, svg, "abcdefgh"[i]); K.svg("text", { x: 2, y: (flip ? 7 - i : i) * s + 14, "font-size": 12, fill: "#5a3a1a" }, svg, 8 - i); }
  }
  function tap(r, c) {
    if (over || busy || turn !== "w") return;
    var m = legal.filter(function (x) { return x.tr === r && x.tc === c; })[0];
    if (m) { doMove(m); return; }
    if (B[r][c] && side(B[r][c]) === "w") { sel = [r, c]; legal = legalMoves(B, "w", castle, ep).filter(function (x) { return x.fr === r && x.fc === c; }); draw(); K.msg(legal.length ? "Your " + NAME[B[r][c].toLowerCase()] + " can go to the dotted squares." : "That " + NAME[B[r][c].toLowerCase()] + " cannot move right now."); return; }
    sel = null; legal = []; draw();
  }
  K.$("ch-new").addEventListener("click", start);
  K.$("ch-undo").addEventListener("click", function () { if (busy || history.length < 2) return; history.pop(); var h = history.pop(); B = h.B; castle = h.castle; ep = h.ep; turn = h.turn; over = false; sel = null; legal = []; draw(); K.msg("Move taken back. Your turn."); });
  [].forEach.call(document.querySelectorAll("[data-level]"), function (x) { x.addEventListener("click", function () { level = +x.getAttribute("data-level"); [].forEach.call(document.querySelectorAll("[data-level]"), function (y) { y.setAttribute("aria-pressed", String(y === x)); }); start(); }); });
  K.muteButton(K.$("ch-tools"));
  start();
})();
