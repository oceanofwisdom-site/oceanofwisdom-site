/* Connect the Colours: draw a path between each pair of dots of the same colour. Paths may not cross. */
(function () {
  var K = Kids, box = K.$("ct-box"), COLS = ["#e74c3c", "#2e86de", "#f1c40f", "#27ae60", "#8e44ad", "#e67e22", "#16a085"];
  var N = 5, pairs = [], paths = [], owner = [], drawing = -1, level = 0;
  function gen() {                                       // make random non-crossing paths that fill the board; their ends become the dots
    for (var tries = 0; tries < 400; tries++) {
      var used = []; for (var i = 0; i < N * N; i++) used.push(-1);
      var ps = [], want = N === 5 ? K.rint(4, 5) : K.rint(5, 6), ok = true, fails = 0;
      for (var p = 0; p < want && fails < 30; p++) {
        var free = []; used.forEach(function (u, i) { if (u < 0) free.push(i); }); if (!free.length) { ok = false; break; }
        var cur = K.pick(free, 1)[0], path = [cur]; used[cur] = p;
        var len = K.rint(3, Math.max(3, Math.floor(N * N / want) + 2));
        while (path.length < len) { var nb = nbrs(cur).filter(function (x) { return used[x] < 0; }); if (!nb.length) break; cur = K.pick(nb, 1)[0]; path.push(cur); used[cur] = p; }
        if (path.length < 3) { path.forEach(function (x) { used[x] = -1; }); p--; fails++; if (free.length < 3) break; continue; }   // a dead end: try another start (but never for ever)
        ps.push(path);
      }
      if (ok && ps.length >= 4) return ps;
    }
    return ps;
  }
  function nbrs(i) { var r = Math.floor(i / N), c = i % N, out = []; if (r > 0) out.push(i - N); if (r < N - 1) out.push(i + N); if (c > 0) out.push(i - 1); if (c < N - 1) out.push(i + 1); return out; }
  function make() {
    N = level < 3 ? 5 : 6; var sol = gen(); pairs = sol.map(function (p) { return [p[0], p[p.length - 1]]; });
    paths = pairs.map(function () { return []; }); owner = []; for (var i = 0; i < N * N; i++) owner.push(-1);
    draw(); K.msg("Drag from a dot to the other dot of the same colour. Paths cannot cross.");
  }
  function dotAt(i) { for (var p = 0; p < pairs.length; p++) if (pairs[p][0] === i || pairs[p][1] === i) return p; return -1; }
  function draw() {
    box.innerHTML = ""; var g = K.el("div", { class: "ct-grid" }, box); g.style.gridTemplateColumns = "repeat(" + N + ",1fr)";
    for (var i = 0; i < N * N; i++) {
      var c = K.el("div", { class: "ct-cell" }, g); c.dataset.i = i; var o = owner[i], d = dotAt(i);
      if (o >= 0) c.style.background = COLS[o] + "55";
      if (d >= 0) { var dot = K.el("span", { class: "ct-dot" }, c); dot.style.background = COLS[d]; }
      else if (o >= 0) { var ln = K.el("span", { class: "ct-line" }, c); ln.style.background = COLS[o]; }
    }
    g.addEventListener("pointerdown", down); g.addEventListener("pointermove", move);
  }
  function cellFrom(e) { var el = document.elementFromPoint(e.clientX, e.clientY); while (el && !el.dataset.i && el !== box) el = el.parentNode; return el && el.dataset && el.dataset.i ? +el.dataset.i : -1; }
  function clear(p) { paths[p].forEach(function (x) { owner[x] = -1; }); paths[p] = []; }
  function down(e) {
    var i = cellFrom(e); if (i < 0) return; e.preventDefault(); var d = dotAt(i);
    if (d >= 0) { clear(d); drawing = d; paths[d] = [i]; owner[i] = d; }
    else if (owner[i] >= 0) { var p = owner[i], k = paths[p].indexOf(i); paths[p].slice(k + 1).forEach(function (x) { owner[x] = -1; }); paths[p] = paths[p].slice(0, k + 1); drawing = p; }
    draw();
  }
  function move(e) {
    if (drawing < 0) return; var i = cellFrom(e); if (i < 0) return; var P = paths[drawing], last = P[P.length - 1]; if (i === last) return;
    var back = P.indexOf(i); if (back >= 0) { P.slice(back + 1).forEach(function (x) { owner[x] = -1; }); paths[drawing] = P.slice(0, back + 1); draw(); return; }
    if (nbrs(last).indexOf(i) < 0) return;
    var ends = pairs[drawing]; if (P.length > 1 && (last === ends[0] || last === ends[1]) && P[0] !== last) return;   // already reached the other dot
    var d = dotAt(i); if (d >= 0 && d !== drawing) return;
    if (owner[i] >= 0 && owner[i] !== drawing) clear(owner[i]);
    P.push(i); owner[i] = drawing; K.tone(420 + P.length * 20, 0.04, "triangle", 0.04); draw();
  }
  function up() {
    if (drawing < 0) return; drawing = -1;
    var done = pairs.every(function (pr, p) { var P = paths[p]; return P.length > 1 && ((P[0] === pr[0] && P[P.length - 1] === pr[1]) || (P[0] === pr[1] && P[P.length - 1] === pr[0])); });
    if (done) { var full = owner.every(function (o) { return o >= 0; }); K.stars(full ? 3 : 2); K.cheer(); level++;
      K.msg(full ? "All joined, and every square is filled! 🌈 Next puzzle coming…" : "All joined! 🌟 (For 3 stars, fill every square too.) Next puzzle coming…"); setTimeout(make, 1800); }
  }
  window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
  K.$("ct-new").addEventListener("click", make);
  make(); K.muteButton(K.$("ct-tools"));
})();
