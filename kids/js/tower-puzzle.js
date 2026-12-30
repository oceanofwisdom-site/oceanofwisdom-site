/* Tower puzzle: move the whole stack to the last peg, one disc at a time, never a big disc on a small one. */
(function () {
  var K = Kids, svg = K.$("tw-board"), n = 3, pegs, held = null, moves = 0, done = false;
  var COL = ["#d9443a", "#e0802e", "#e0b52e", "#3f8a1c", "#2a7fb0", "#7a5ab0", "#b0407a"];
  function draw() {
    svg.innerHTML = ""; K.svg("rect", { x: 0, y: 0, width: 600, height: 330, rx: 20, fill: "#fff3d6" }, svg);
    K.svg("rect", { x: 20, y: 280, width: 560, height: 18, rx: 8, fill: "#8a5a1a" }, svg);
    pegs.forEach(function (p, k) {
      var x = 110 + k * 190, g = K.svg("g", { role: "button", tabindex: 0, "aria-label": "Peg " + (k + 1) + " with " + p.length + " discs" + (held && held.from === k ? ", disc lifted" : "") }, svg);
      K.svg("rect", { x: x - 80, y: 40, width: 160, height: 250, fill: "rgba(0,0,0,0)" }, g);
      K.svg("rect", { x: x - 7, y: 70, width: 14, height: 212, rx: 6, fill: "#a8692a" }, g);
      p.forEach(function (d, j) { var w = 40 + d * 18, y = 258 - j * 26 - (held && held.from === k && j === p.length - 1 ? 60 : 0); K.svg("rect", { x: x - w / 2, y: y, width: w, height: 22, rx: 10, fill: COL[d % COL.length], stroke: "#3a2a08", "stroke-width": 1.5 }, g); });
      g.style.cursor = "pointer"; g.addEventListener("click", function () { tap(k); });
      g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(k); } });
    });
    K.$("tw-info").textContent = "Moves: " + moves + " · Fewest possible: " + (Math.pow(2, n) - 1);
  }
  function tap(k) {
    if (done) return;
    if (!held) { if (!pegs[k].length) { K.msg("That peg is empty. Pick a peg with discs."); return; } held = { from: k }; K.click(); draw(); return; }
    var from = held.from, d = pegs[from][pegs[from].length - 1], top = pegs[k][pegs[k].length - 1];
    if (k === from) { held = null; draw(); return; }
    if (top != null && top < d) { K.bad(); K.msg("A big disc cannot go on a smaller one."); held = null; draw(); return; }
    pegs[from].pop(); pegs[k].push(d); held = null; moves++; K.click(); draw();
    if (pegs[2].length === n) { done = true; var best = Math.pow(2, n) - 1, st = moves === best ? 3 : moves <= best * 1.5 ? 2 : 1; K.stars(st); K.msg("You did it in " + moves + " moves!" + (moves === best ? " That is the fewest possible!" : " The fewest possible is " + best + ".")); K.cheer(); K.best("tower" + n, moves, true); }
    else K.msg("Keep going!");
  }
  function start() { pegs = [[], [], []]; for (var d = n; d >= 1; d--) pegs[0].push(d); held = null; moves = 0; done = false; K.stars(0); draw(); K.msg("Tap a peg to lift its top disc, then tap the peg to put it on."); }
  [].forEach.call(document.querySelectorAll("[data-n]"), function (b) { b.addEventListener("click", function () { n = +b.getAttribute("data-n"); [].forEach.call(document.querySelectorAll("[data-n]"), function (x) { x.setAttribute("aria-pressed", String(x === b)); }); start(); }); });
  K.$("tw-new").addEventListener("click", start);
  K.muteButton(K.$("tw-tools"));
  start();
})();
