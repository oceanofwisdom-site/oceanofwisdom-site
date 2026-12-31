/* Pallanguzhi: two rows of seven pits. You own the bottom row, the computer owns the top row.
   Rules used here: 5 seeds in every pit; sow one seed per pit, anticlockwise; when the last seed falls,
   pick up the next pit and keep sowing; if the next pit is empty, win the seeds in the pit after it.
   A pit that reaches exactly four seeds while you sow (a "pasu") goes to the owner of that row. */
(function () {
  var K = Kids, svg = K.$("pg-board"), N = 14, pits, store, turn, busy = false, level = "easy";
  var you = [0, 1, 2, 3, 4, 5, 6], cpu = [7, 8, 9, 10, 11, 12, 13];
  function pos(i) { return i < 7 ? [70 + i * 80, 210] : [70 + (13 - i) * 80, 90]; }
  function owner(i) { return i < 7 ? 0 : 1; }
  function draw(hl) {
    svg.innerHTML = "";
    K.svg("rect", { x: 10, y: 20, width: 580, height: 260, rx: 40, fill: "#a8692a" }, svg);
    K.svg("rect", { x: 18, y: 28, width: 564, height: 244, rx: 34, fill: "#c98a45" }, svg);
    for (var i = 0; i < N; i++) {
      var p = pos(i), g = K.svg("g", { "data-i": i, tabindex: owner(i) === 0 ? 0 : -1, role: owner(i) === 0 ? "button" : "img", "aria-label": (owner(i) === 0 ? "Your pit " + (i + 1) : "Computer's pit") + ", " + pits[i] + " seeds" }, svg);
      K.svg("ellipse", { cx: p[0], cy: p[1], rx: 34, ry: 40, fill: hl === i ? "#ffe08a" : "#7a4318", stroke: "#5a2f10", "stroke-width": 3 }, g);
      for (var s = 0; s < Math.min(pits[i], 14); s++) {
        var a = s * 2.4, r = 6 + (s % 3) * 7;
        K.svg("circle", { cx: p[0] + Math.cos(a) * r * 1.2, cy: p[1] + Math.sin(a) * r * 1.4, r: 5.5, fill: ["#f5f0e6", "#e8d9b8", "#fff"][s % 3], stroke: "#8a7350", "stroke-width": 1 }, g);
      }
      K.svg("text", { x: p[0], y: owner(i) ? p[1] - 48 : p[1] + 60, "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: "#3a2a08" }, svg, pits[i]);
      if (owner(i) === 0) { g.style.cursor = "pointer"; g.addEventListener("click", function () { play(+this.getAttribute("data-i")); }); g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); play(+this.getAttribute("data-i")); } }); }
    }
    K.$("pg-you").textContent = store[0]; K.$("pg-cpu").textContent = store[1];
  }
  function sow(state, from, who, log) {
    var p = state.p.slice(), st = state.s.slice(), i = from, hand = p[i]; p[i] = 0;
    for (var guard = 0; guard < 400; guard++) {
      while (hand > 0) { i = (i + 1) % N; p[i]++; hand--; if (log) log.push([i, p.slice(), st.slice()]);
        if (p[i] === 4 && hand > 0) { st[owner(i)] += 4; p[i] = 0; if (log) log.push([i, p.slice(), st.slice(), "pasu"]); } }
      var nx = (i + 1) % N;
      if (p[nx] > 0) { hand = p[nx]; p[nx] = 0; i = nx; if (log) log.push([nx, p.slice(), st.slice()]); continue; }
      var gain = (nx + 1) % N; st[who] += p[gain]; var got = p[gain]; p[gain] = 0; if (log) log.push([gain, p.slice(), st.slice(), got ? "win" : "none", got]);
      break;
    }
    return { p: p, s: st };
  }
  function moves(p, who) { return (who === 0 ? you : cpu).filter(function (i) { return p[i] > 0; }); }
  function finish() {
    var a = you.reduce(function (t, i) { return t + pits[i]; }, 0), b = cpu.reduce(function (t, i) { return t + pits[i]; }, 0);
    store[0] += a; store[1] += b; you.concat(cpu).forEach(function (i) { pits[i] = 0; }); draw();
    var msg = store[0] > store[1] ? "You win with " + store[0] + " seeds to " + store[1] + "!" : store[0] < store[1] ? "The computer wins this time, " + store[1] + " to " + store[0] + ". Try again!" : "It's a draw!";
    K.msg(msg); if (store[0] > store[1]) { K.cheer(); K.stars(store[0] >= 45 ? 3 : 2); } else K.stars(store[0] === store[1] ? 1 : 0);
    turn = -1;
  }
  function animate(log, done) {
    busy = true; var k = 0;
    (function step() {
      if (k >= log.length) { busy = false; done(); return; }
      var e = log[k++]; pits = e[1]; store = e[2]; draw(e[0]);
      if (e[3] === "pasu") { K.tone(990, 0.12, "triangle", 0.15); K.msg("Four seeds make a pasu! The owner of that pit takes them."); }
      else if (e[3] === "win") { K.good(); }
      else K.tone(300 + e[1][e[0]] * 40, 0.05, "sine", 0.08);
      setTimeout(step, e[3] ? 600 : 170);
    })();
  }
  function after(who) {
    var nextWho = 1 - who;
    if (!moves(pits, nextWho).length) { finish(); return; }
    turn = nextWho;
    if (turn === 1) { K.msg("The computer is thinking…"); setTimeout(cpuMove, 700); } else K.msg("Your turn: tap one of your pits on the bottom row.");
  }
  function play(i) {
    if (busy || turn !== 0 || pits[i] === 0) { if (turn === 0 && pits[i] === 0) K.msg("That pit is empty. Pick a pit with seeds."); return; }
    var log = []; sow({ p: pits, s: store }, i, 0, log);
    var last = log[log.length - 1];
    animate(log, function () { K.msg(last[4] ? "You won " + last[4] + " seeds!" : "No seeds won this time."); setTimeout(function () { after(0); }, 900); });
  }
  function cpuMove() {
    var ms = moves(pits, 1), best = ms[0], bestV = -99;
    ms.forEach(function (m) { var r = sow({ p: pits, s: store }, m, 1); var v = r.s[1] - store[1] - (r.s[0] - store[0]); if (level === "easy") v += Math.random() * 6; if (v > bestV) { bestV = v; best = m; } });
    var log = []; sow({ p: pits, s: store }, best, 1, log); var last = log[log.length - 1];
    animate(log, function () { K.msg(last[4] ? "The computer won " + last[4] + " seeds." : "The computer won nothing this time."); setTimeout(function () { after(1); }, 900); });
  }
  function start() { pits = []; for (var i = 0; i < N; i++) pits.push(5); store = [0, 0]; turn = 0; busy = false; K.stars(0); draw(); K.msg("Your turn: tap one of your pits on the bottom row."); }
  K.$("pg-new").addEventListener("click", start);
  [].forEach.call(document.querySelectorAll("[data-level]"), function (b) { b.addEventListener("click", function () { level = b.getAttribute("data-level"); [].forEach.call(document.querySelectorAll("[data-level]"), function (x) { x.setAttribute("aria-pressed", String(x === b)); }); start(); }); });
  K.muteButton(K.$("pg-tools"));
  start();
})();
