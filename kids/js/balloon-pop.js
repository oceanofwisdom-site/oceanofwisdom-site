/* Balloon Pop: balloons float up with numbers on them. Pop only the ones that follow the rule! */
(function () {
  var K = Kids, sky = K.$("bp-sky"), go = K.$("bp-go"), balloons = [], rule = null, score = 0, miss = 0, left = 0, running = false, last = 0, spawnT = 0;
  var COLS = ["#e74c3c", "#3498db", "#f1c40f", "#2ecc71", "#9b59b6", "#e67e22", "#fd79a8", "#00cec9"];
  var RULES = [
    { t: "Pop the EVEN numbers", f: function (n) { return n % 2 === 0; }, r: [1, 30] },
    { t: "Pop the ODD numbers", f: function (n) { return n % 2 === 1; }, r: [1, 30] },
    { t: "Pop numbers BIGGER than 50", f: function (n) { return n > 50; }, r: [20, 80] },
    { t: "Pop the numbers in the 5 times table", f: function (n) { return n % 5 === 0; }, r: [1, 50] },
    { t: "Pop the numbers in the 3 times table", f: function (n) { return n % 3 === 0; }, r: [1, 36] },
    { t: "Pop the numbers LESS than 10", f: function (n) { return n < 10; }, r: [1, 25] },
    { t: "Pop pairs that make 10: pop the number that goes with 4", f: function (n) { return n === 6; }, r: [1, 9], bias: 6 }
  ];
  function spawn() {
    var v = Math.random() < 0.45 && rule.bias ? rule.bias : K.rint(rule.r[0], rule.r[1]);
    if (Math.random() < 0.45 && !rule.bias) { for (var t = 0; t < 20 && !rule.f(v); t++) v = K.rint(rule.r[0], rule.r[1]); }
    var b = K.el("button", { type: "button", class: "bp-balloon", "aria-label": "balloon " + v }, sky, String(v)), c = COLS[K.rint(0, COLS.length - 1)];
    b.style.background = "radial-gradient(circle at 35% 30%, #fff8 0 12%, " + c + " 13%)"; b.style.left = K.rint(4, 82) + "%";
    var o = { el: b, v: v, y: -12, speed: 11 + Math.random() * 6 + score * 0.25, sway: Math.random() * 6 };
    b.addEventListener("pointerdown", function (e) { e.preventDefault(); pop(o); }); balloons.push(o);
  }
  function pop(o) {
    if (!running || o.gone) return; o.gone = true; o.el.classList.add("popped"); setTimeout(function () { o.el.remove(); }, 250);
    if (rule.f(o.v)) { score++; K.tone(880, 0.08, "triangle", 0.1); } else { miss++; K.bad(); left = Math.max(0, left - 2); }
    info();
  }
  function info() { K.$("bp-info").textContent = "⏱ " + Math.ceil(left) + " s   ⭐ " + score + (miss ? "   ✖ " + miss : ""); }
  function frame(ts) {
    if (!running) return; var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; left -= dt; spawnT -= dt;
    if (spawnT <= 0) { spawn(); spawnT = Math.max(0.45, 1.1 - score * 0.02); }
    balloons.forEach(function (o) { if (o.gone) return; o.y += o.speed * dt; o.el.style.bottom = o.y + "%"; o.el.style.transform = "translateX(" + Math.sin(ts / 600 + o.sway) * 8 + "px)"; if (o.y > 105) { o.gone = true; o.el.remove(); } });
    balloons = balloons.filter(function (o) { return !o.gone; }); info();
    if (left <= 0) return end();
    requestAnimationFrame(frame);
  }
  function end() { running = false; balloons.forEach(function (o) { o.el.remove(); }); balloons = []; var st = score >= 25 ? 3 : score >= 15 ? 2 : score >= 7 ? 1 : 0; K.stars(st); if (st >= 2) K.cheer();
    var b = K.best("balloon-pop", score); K.msg("Time's up! You popped " + score + " right balloons" + (miss ? " (and " + miss + " wrong ones)" : "") + ". Best: " + b + "."); go.hidden = false; go.textContent = "Play again"; }
  go.addEventListener("click", function () { rule = RULES[K.rint(0, RULES.length - 1)]; K.$("bp-rule").textContent = "🎯 " + rule.t; score = 0; miss = 0; left = 45; last = 0; spawnT = 0; running = true; go.hidden = true; K.stars(0); K.msg(rule.t + "! A wrong pop costs 2 seconds."); requestAnimationFrame(frame); });
  K.msg("Press Start. A new rule every game!"); K.muteButton(K.$("bp-tools"));
})();
