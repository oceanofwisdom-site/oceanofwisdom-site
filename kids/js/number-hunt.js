/* Number Hunt: the numbers are all mixed up. Tap them in order, 1, 2, 3 …, as fast as you can. */
(function () {
  var K = Kids, box = K.$("nu-box"), N = 3, next = 1, t0 = 0, timer = null, COLS = ["#ffeaa7", "#fab1a0", "#81ecec", "#a29bfe", "#55efc4", "#ffb8d9", "#fdcb6e", "#74b9ff"];
  function make() {
    clearInterval(timer); next = 1; t0 = 0; var nums = K.shuffle(Array.from({ length: N * N }, function (_, i) { return i + 1; }));
    box.innerHTML = ""; K.el("div", { class: "du-score", id: "nu-t" }, box, "Find 1!");
    var g = K.el("div", { class: "nu-grid" }, box); g.style.gridTemplateColumns = "repeat(" + N + ",1fr)";
    nums.forEach(function (v) { var b = K.el("button", { type: "button", class: "nu-tile" }, g, String(v)); b.style.background = COLS[v % COLS.length]; b.style.fontSize = (N > 4 ? 1.4 : 1.9) + "em";
      b.addEventListener("click", function () { tap(v, b); }); });
    K.msg("Tap 1, then 2, then 3… up to " + N * N + ". The clock starts when you tap 1.");
  }
  function tap(v, b) {
    if (v !== next) { K.bad(); b.classList.add("bad"); setTimeout(function () { b.classList.remove("bad"); }, 300); return; }
    if (v === 1) { t0 = performance.now(); timer = setInterval(function () { K.$("nu-t").textContent = "⏱ " + ((performance.now() - t0) / 1000).toFixed(1) + " s   Next: " + next; }, 100); }
    b.classList.add("done"); b.disabled = true; K.tone(400 + v * 18, 0.05, "triangle", 0.06); next++;
    if (next > N * N) { clearInterval(timer); var s = (performance.now() - t0) / 1000, best = K.best("number-hunt-" + N, Math.round(s * 10), true) / 10, goal = N === 3 ? 6 : N === 4 ? 15 : 30;
      K.stars(s <= goal * 0.6 ? 3 : s <= goal ? 2 : 1); K.cheer(); K.$("nu-t").textContent = "⏱ " + s.toFixed(1) + " s"; K.msg("Done in " + s.toFixed(1) + " seconds! Your best: " + best.toFixed(1) + " s."); }
  }
  [].forEach.call(document.querySelectorAll("[data-nu]"), function (b) { b.addEventListener("click", function () { N = +b.dataset.nu; [].forEach.call(document.querySelectorAll("[data-nu]"), function (x) { x.setAttribute("aria-pressed", String(x === b)); }); make(); }); });
  K.$("nu-new").addEventListener("click", make);
  make(); K.muteButton(K.$("nu-tools"));
})();
