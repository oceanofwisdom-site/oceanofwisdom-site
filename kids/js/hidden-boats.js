/* Hidden boats: you and the computer each hide three boats. Take turns guessing squares to find the other side's boats. */
(function () {
  var K = Kids, N = 6, SIZES = [3, 2, 2], mine, theirs, myShots, theirShots, over, busy;
  function place() { var g = []; for (var i = 0; i < N * N; i++) g.push(0); SIZES.forEach(function (s, k) { for (var t = 0; t < 200; t++) { var h = Math.random() < 0.5, r = K.rint(0, h ? N - 1 : N - s), c = K.rint(0, h ? N - s : N - 1), cells = [];
      for (var j = 0; j < s; j++) cells.push((r + (h ? 0 : j)) * N + c + (h ? j : 0)); if (cells.every(function (x) { return !g[x]; })) { cells.forEach(function (x) { g[x] = k + 1; }); break; } } }); return g; }
  function start() { mine = place(); theirs = place(); myShots = {}; theirShots = {}; over = false; busy = false; K.stars(0); draw(); K.msg("Tap a square on the computer's sea to look for its boats."); }
  function sunk(g, shots, k) { return g.every(function (v, i) { return v !== k || shots[i]; }); }
  function allSunk(g, shots) { return g.every(function (v, i) { return !v || shots[i]; }); }
  function grid(el, g, shots, hide, click) { el.innerHTML = ""; el.style.gridTemplateColumns = "repeat(" + N + ",minmax(0,1fr))";
    g.forEach(function (v, i) { var s = shots[i], b = K.el("button", { type: "button", class: "kg-cell small hb" + (s ? (v ? " hit" : " miss") : "") + (!hide && v ? " boat" : ""), "aria-label": "Square " + "ABCDEF"[Math.floor(i / N)] + (i % N + 1) + (s ? (v ? ", hit" : ", miss") : "") }, el, s ? (v ? (sunk(g, shots, v) ? "🔥" : "💥") : "•") : (!hide && v ? "⛵" : ""));
      if (click) b.addEventListener("click", function () { click(i); }); }); }
  function draw() { grid(K.$("hb-their"), theirs, myShots, true, shoot); grid(K.$("hb-mine"), mine, theirShots, false, null); }
  function shoot(i) { if (over || busy || myShots[i]) return; myShots[i] = 1; var v = theirs[i]; v ? K.good() : K.click(); draw();
    if (allSunk(theirs, myShots)) { over = true; K.msg("You found all the computer's boats! You win! 🏆"); K.stars(3); K.cheer(); return; }
    K.msg(v ? (sunk(theirs, myShots, v) ? "Hit and sunk! 🔥" : "Hit! 💥 Shoot again later near there.") : "Splash, a miss."); busy = true; setTimeout(cpu, 700); }
  function cpu() { var hits = Object.keys(theirShots).map(Number).filter(function (i) { return mine[i] && !sunk(mine, theirShots, mine[i]); }), opts = [];
    hits.forEach(function (i) { [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(function (d) { var r = Math.floor(i / N) + d[0], c = i % N + d[1]; if (r >= 0 && c >= 0 && r < N && c < N && !theirShots[r * N + c]) opts.push(r * N + c); }); });
    if (!opts.length) for (var i = 0; i < N * N; i++) if (!theirShots[i]) opts.push(i); var t = K.pick(opts, 1)[0]; theirShots[t] = 1; draw();
    if (allSunk(mine, theirShots)) { over = true; K.msg("The computer found all your boats. Try again!"); return; } busy = false; K.msg((mine[t] ? "The computer hit your boat! " : "The computer missed. ") + "Your turn."); }
  K.$("hb-new").addEventListener("click", start); K.muteButton(K.$("hb-tools")); start();
})();
