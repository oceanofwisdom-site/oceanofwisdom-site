/* Lamp puzzle: tapping a lamp switches it and its neighbours. Light every lamp! (Every puzzle can be solved.) */
(function () {
  var K = Kids, n = 3, g, moves, box = K.$("lo-grid");
  function press(s, i) { var r = Math.floor(i / n), c = i % n; [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var rr = r + d[0], cc = c + d[1]; if (rr >= 0 && rr < n && cc >= 0 && cc < n) s[rr * n + cc] = !s[rr * n + cc]; }); }
  function draw() { box.innerHTML = ""; box.className = "kg-grid"; box.style.gridTemplateColumns = "repeat(" + n + ",minmax(0,1fr))"; box.style.maxWidth = n * 90 + "px";
    g.forEach(function (on, i) { var b = K.el("button", { type: "button", class: "kg-cell", "aria-label": "Lamp " + (i + 1) + (on ? ", lit" : ", dark"), "aria-pressed": String(on) }, box, on ? "🪔" : "");
      b.style.background = on ? "#fff3b8" : "#3a2a18"; b.addEventListener("click", function () { press(g, i); moves++; K.click(); draw(); check(); }); });
    K.$("lo-info").textContent = "Taps: " + moves; }
  function check() { if (g.every(function (x) { return x; })) { K.msg("Every lamp is lit! " + moves + " taps."); K.cheer(); K.stars(moves <= n * 2 ? 3 : moves <= n * 4 ? 2 : 1); } else K.msg(g.filter(function (x) { return !x; }).length + " lamps still dark."); }
  function start() { g = new Array(n * n).fill(true); for (var k = 0; k < n * n; k++) if (Math.random() < 0.5) press(g, k); if (g.every(function (x) { return x; })) press(g, K.rint(0, n * n - 1)); moves = 0; K.stars(0); draw(); check(); }
  [].forEach.call(document.querySelectorAll("[data-n]"), function (x) { x.addEventListener("click", function () { n = +x.getAttribute("data-n"); [].forEach.call(document.querySelectorAll("[data-n]"), function (y) { y.setAttribute("aria-pressed", String(y === x)); }); start(); }); });
  K.$("lo-new").addEventListener("click", start); K.muteButton(K.$("lo-tools")); start();
})();
