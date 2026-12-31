/* Copy the pattern: some squares light up for a moment. Remember them and light the same squares. */
(function () {
  var K = Kids, box = K.$("cp-grid"), N = 4, level = 1, want = {}, got = {}, wait = true, best = 0;
  function cells() { return box.children; }
  function start() { level = 1; K.stars(0); round(); }
  function round() { box.innerHTML = ""; box.style.gridTemplateColumns = "repeat(" + N + ",minmax(0,1fr))"; want = {}; got = {}; wait = true;
    for (var i = 0; i < N * N; i++) (function (i) { var b = K.el("button", { type: "button", class: "kg-cell", "aria-label": "Square " + (i + 1) }, box); b.addEventListener("click", function () { tap(i); }); })(i);
    var n = Math.min(N * N - 2, level + 2); K.shuffle(Array.from({ length: N * N }, function (_, i) { return i; })).slice(0, n).forEach(function (i) { want[i] = 1; });
    K.msg("Level " + level + ": watch the " + n + " squares light up…");
    setTimeout(function () { Object.keys(want).forEach(function (i) { cells()[i].classList.add("down"); }); K.tone(660, 0.12); }, 500);
    setTimeout(function () { [].forEach.call(cells(), function (c) { c.classList.remove("down"); }); wait = false; K.msg("Now tap the " + n + " squares that lit up."); }, 500 + 900 + level * 250); }
  function tap(i) { if (wait || got[i]) return; if (want[i]) { got[i] = 1; cells()[i].classList.add("done"); K.click();
      if (Object.keys(got).length === Object.keys(want).length) { wait = true; K.good(); best = Math.max(best, level); K.best("copy-the-pattern", level); K.stars(level >= 8 ? 3 : level >= 5 ? 2 : 1); K.msg("Perfect! On to level " + (level + 1) + "."); level++; if (level > 6 && N === 4) N = 5; setTimeout(round, 1100); } }
    else { wait = true; cells()[i].classList.add("bad"); K.bad(); Object.keys(want).forEach(function (j) { if (!got[j]) cells()[j].classList.add("down"); }); K.msg("Oops! You reached level " + level + ". Press Start to try again."); K.$("cp-go").hidden = false; N = 4; } }
  K.$("cp-go").addEventListener("click", function () { K.$("cp-go").hidden = true; start(); }); K.muteButton(K.$("cp-tools")); K.msg("Press Start. Squares will light up: remember them!");
})();
