/* Memory Path: watch the stepping stones light up one by one, then hop along the same path. */
(function () {
  var K = Kids, box = K.$("mp2-box"), go = K.$("mp2-go"), N = 5, path = [], at = 0, round = 0, busy = false, best = 0;
  function nbrs(i) { var r = Math.floor(i / N), c = i % N, o = []; if (r) o.push(i - N); if (r < N - 1) o.push(i + N); if (c) o.push(i - 1); if (c < N - 1) o.push(i + 1); return o; }
  function makePath(len) { for (var t = 0; t < 100; t++) { var p = [K.rint(0, N * N - 1)]; while (p.length < len) { var nb = nbrs(p[p.length - 1]).filter(function (x) { return p.indexOf(x) < 0; }); if (!nb.length) break; p.push(K.pick(nb, 1)[0]); } if (p.length === len) return p; } return p; }
  function draw(lit, mark) {
    box.innerHTML = ""; var g = K.el("div", { class: "mp2-pond" }, box);
    for (var i = 0; i < N * N; i++) (function (i) { var b = K.el("button", { type: "button", class: "mp2-stone" + (lit === i ? " lit" : "") + (mark && mark.indexOf(i) >= 0 ? " done" : "") }, g, lit === i ? "🐸" : mark && mark.indexOf(i) >= 0 ? "✓" : "");
      b.setAttribute("aria-label", "stone " + (i + 1)); b.addEventListener("click", function () { tap(i, b); }); })(i);
  }
  function play() {
    var len = 3 + round; path = makePath(len); at = 0; busy = true; K.msg("Round " + (round + 1) + ": watch the frog hop " + len + " stones…");
    var k = 0; (function next() { if (k < path.length) { draw(path[k]); K.tone(420 + k * 60, 0.15, "triangle", 0.1); k++; setTimeout(next, 650); } else { draw(-1, []); busy = false; K.msg("Your turn! Tap the stones in the same order."); } })();
  }
  function tap(i, b) {
    if (busy || !path.length) return;
    if (i === path[at]) { at++; K.tone(420 + at * 60, 0.12, "triangle", 0.1); draw(-1, path.slice(0, at));
      if (at === path.length) { round++; best = Math.max(best, path.length); K.best("memory-path", best); K.stars(best >= 9 ? 3 : best >= 7 ? 2 : best >= 5 ? 1 : 0); K.good(); K.msg("Perfect! " + path.length + " stones. 🐸 Next one is longer…"); busy = true; setTimeout(play, 1300); } }
    else { K.bad(); b.classList.add("bad"); busy = true; K.msg("Oops! That was not the next stone. You remembered " + at + " of " + path.length + ". Best path: " + best + " stones."); go.hidden = false; go.textContent = "Try again"; }
  }
  go.addEventListener("click", function () { go.hidden = true; round = 0; best = 0; K.stars(0); play(); });
  draw(-1, []); K.msg("Press Start and watch the frog. Then hop along the same stones!"); K.muteButton(K.$("mp2-tools"));
})();
