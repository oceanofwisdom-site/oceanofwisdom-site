/* Number order: tap the balloons from the smallest number to the biggest, as fast as you can. */
(function () {
  var K = Kids, n = 10, next, t0, timer, box = K.$("no-grid"), COLS = ["#d73b31", "#e0802e", "#e0b52e", "#3c831b", "#2a9d8f", "#297bab", "#7a5ab0", "#e05a9c"], mode = "up";
  function start() { var nums = []; for (var i = 1; i <= n; i++) nums.push(mode === "tens" ? i * 10 : i); var order = mode === "down" ? nums.slice().reverse() : nums; next = 0; t0 = null; clearInterval(timer); K.$("no-time").textContent = "0.0"; K.stars(0);
    box.innerHTML = ""; box.className = "kg-grid"; box.style.gridTemplateColumns = "repeat(" + (n > 12 ? 5 : 4) + ",minmax(0,1fr))";
    K.shuffle(nums).forEach(function (v, k) { var b = K.el("button", { type: "button", class: "kg-cell", "aria-label": "Balloon " + v }, box, v); b.style.borderRadius = "50% 50% 46% 46%"; b.style.background = COLS[k % COLS.length]; b.style.color = K.ink(COLS[k % COLS.length]); b.style.fontWeight = "700";
      b.addEventListener("click", function () { if (v !== order[next]) { K.bad(); K.msg("Not that one! Find " + order[next] + "."); return; }
        if (!t0) { t0 = Date.now(); timer = setInterval(function () { K.$("no-time").textContent = ((Date.now() - t0) / 1000).toFixed(1); }, 100); }
        b.style.visibility = "hidden"; next++; K.tone(500 + next * 40, 0.07, "triangle", 0.12);
        if (next === n) { clearInterval(timer); var secs = (Date.now() - t0) / 1000, best = K.best("order-" + mode + n, Math.round(secs * 10) / 10, true); K.msg("All popped in " + secs.toFixed(1) + " seconds! Best: " + best + " s."); K.cheer(); K.stars(secs < n * 0.9 ? 3 : secs < n * 1.6 ? 2 : 1); }
        else K.msg("Next: " + order[next]); }); });
    K.msg("Pop the balloons in order. Start with " + order[0] + "!"); }
  [].forEach.call(document.querySelectorAll("[data-mode]"), function (x) { x.addEventListener("click", function () { var v = x.getAttribute("data-mode").split(","); mode = v[0]; n = +v[1]; [].forEach.call(document.querySelectorAll("[data-mode]"), function (y) { y.setAttribute("aria-pressed", String(y === x)); }); start(); }); });
  K.$("no-new").addEventListener("click", start); K.muteButton(K.$("no-tools")); start();
})();
