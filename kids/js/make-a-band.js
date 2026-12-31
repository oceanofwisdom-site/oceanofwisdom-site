/* Make a band: switch on instruments one by one and they play together in time, a little loop you build yourself. */
(function () {
  var K = Kids, bpm = 96, step = 0, timer = null, on = {};
  // 8 steps per loop; each part lists [step, key]
  var PARTS = [["tabla", "🥁 Tabla", [[0, 0], [2, 2], [3, 1], [4, 0], [6, 2], [7, 3]]], ["shaker", "🪇 Shaker", [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0]]],
    ["bass", "🎸 Bass", [[0, 36], [3, 36], [4, 43], [6, 41]]], ["sitar", "🪕 Sitar", [[0, 62], [2, 65], [4, 67], [5, 65], [6, 62]]], ["bansuri", "🪈 Bansuri", [[0, 74], [4, 72], [6, 69]]], ["handbells", "🔔 Bells", [[0, 79], [4, 76]]]];
  var box = K.$("mb-parts");
  PARTS.forEach(function (p) { K.loadInst(p[0]); var b = K.el("button", { type: "button", class: "kg-choice", "aria-pressed": "false" }, box, p[1]);
    b.addEventListener("click", function () { on[p[0]] = !on[p[0]]; b.setAttribute("aria-pressed", String(!!on[p[0]])); b.classList.toggle("right", !!on[p[0]]); if (!timer) start();
      var n = Object.keys(on).filter(function (k) { return on[k]; }).length; K.msg(n ? n + " instrument" + (n > 1 ? "s are" : " is") + " playing. Add another, or tap one to stop it." : "Everyone is quiet. Tap an instrument to start."); if (n >= 4) K.stars(3); }); });
  function start() { if (timer) return; step = 0; timer = setInterval(tick, 60000 / bpm / 2); }
  function tick() { PARTS.forEach(function (p) { if (!on[p[0]]) return; p[2].forEach(function (s) { if (s[0] === step) K.playInst(p[0], s[1], p[0] === "shaker" ? 0.45 : 0.75, 0.45); }); });
    var dots = K.$("mb-beat").children; [].forEach.call(dots, function (d, i) { d.classList.toggle("on", i === step); }); step = (step + 1) % 8; }
  for (var i = 0; i < 8; i++) K.el("span", {}, K.$("mb-beat"));
  K.$("mb-stop").addEventListener("click", function () { clearInterval(timer); timer = null; on = {}; [].forEach.call(box.children, function (b) { b.setAttribute("aria-pressed", "false"); b.classList.remove("right"); }); K.msg("The band has stopped."); });
  [].forEach.call(document.querySelectorAll("[data-bpm]"), function (b) { b.addEventListener("click", function () { bpm = +b.dataset.bpm; [].forEach.call(document.querySelectorAll("[data-bpm]"), function (x) { x.setAttribute("aria-pressed", String(x === b)); }); if (timer) { clearInterval(timer); timer = null; start(); } }); });
  K.muteButton(K.$("mb-tools")); K.msg("Tap an instrument to start the band, then add more.");
})();
