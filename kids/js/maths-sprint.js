/* Maths Sprint: answer as many sums as you can in one minute. Every right answer lifts the rocket higher. */
(function () {
  var K = Kids, box = K.$("ms-box"), go = K.$("ms-go"), mode = "add10", score = 0, left = 0, timer = null, cur = null;
  function q() {
    var a, b, t, ans;
    if (mode === "add10") { a = K.rint(0, 10); b = K.rint(0, 10 - a); t = a + " + " + b; ans = a + b; }
    else if (mode === "add20") { if (Math.random() < 0.5) { a = K.rint(2, 15); b = K.rint(1, 20 - a); t = a + " + " + b; ans = a + b; } else { a = K.rint(5, 20); b = K.rint(1, a); t = a + " − " + b; ans = a - b; } }
    else { a = K.rint(2, 10); b = K.rint(2, 10); t = a + " × " + b; ans = a * b; }
    var ch = [ans]; while (ch.length < 4) { var w = ans + K.rint(-5, 5); if (w >= 0 && ch.indexOf(w) < 0) ch.push(w); }
    return { t: t, ans: ans, ch: K.shuffle(ch) };
  }
  function draw() {
    box.innerHTML = "";
    var sky = K.el("div", { class: "ms-sky" }, box), rk = K.el("div", { class: "ms-rocket" }, sky, "🚀"); rk.style.bottom = Math.min(86, score * 4) + "%";
    K.el("div", { class: "ms-info" }, sky, "⏱ " + left + " s   ⭐ " + score);
    if (!cur) return;
    K.el("div", { class: "kg-big ms-q" }, box, cur.t + " = ?");
    var ch = K.el("div", { class: "kg-choices" }, box);
    cur.ch.forEach(function (v) { var b = K.el("button", { type: "button", class: "kg-choice" }, ch, String(v)); b.addEventListener("click", function () { answer(v, b); }); });
  }
  function answer(v, b) {
    if (!timer) return;
    if (v === cur.ans) { score++; K.good(); } else { K.bad(); K.msg(cur.t + " = " + cur.ans); }
    cur = q(); draw();
  }
  function start() {
    score = 0; left = 60; cur = q(); go.hidden = true; K.stars(0); K.msg("Go! Tap the right answers as fast as you can."); draw();
    timer = setInterval(function () { left--; if (left <= 0) { clearInterval(timer); timer = null; cur = null; draw(); end(); } else { var i = box.querySelector(".ms-info"); if (i) i.textContent = "⏱ " + left + " s   ⭐ " + score; } }, 1000);
  }
  function end() {
    var st = score >= 25 ? 3 : score >= 15 ? 2 : score >= 8 ? 1 : 0; K.stars(st); if (st >= 2) K.cheer();
    var best = K.best("maths-sprint-" + mode, score); K.msg("Time's up! You got " + score + " right in one minute. Best: " + best + "."); go.textContent = "Play again"; go.hidden = false;
  }
  [].forEach.call(document.querySelectorAll("[data-ms]"), function (b) { b.addEventListener("click", function () { if (timer) return; mode = b.dataset.ms; [].forEach.call(document.querySelectorAll("[data-ms]"), function (x) { x.setAttribute("aria-pressed", String(x === b)); }); }); });
  go.addEventListener("click", start);
  left = 60; draw(); K.msg("Pick the kind of sums, then press Start. You have one minute!"); K.muteButton(K.$("ms-tools"));
})();
