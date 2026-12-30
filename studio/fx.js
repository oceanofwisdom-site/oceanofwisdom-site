/* Music Lab atmosphere: little music notes float up from every key you play, rise from the stage while a tune
   plays, and burst out when the Lab composes. Purely for the look; it is switched off for people who ask their
   device for reduced motion. */
(function () {
  "use strict";
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var GLYPHS = ["♪", "♫", "♩", "♬"], COLORS = ["#ffcf5c", "#ff6fb5", "#6fd3ff", "#5ef2c2", "#c69bff"];
  var layer = document.createElement("div"); layer.className = "fx"; layer.setAttribute("aria-hidden", "true");
  document.body.appendChild(layer);
  var live = 0;
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function spawn(x, y, big) {
    if (live > 60) return;                                        // keep phones smooth
    var s = document.createElement("span"); s.textContent = pick(GLYPHS);
    var dx = (Math.random() * 2 - 1) * (big ? 140 : 60), up = (big ? 160 : 90) + Math.random() * (big ? 160 : 90);
    var dur = 1.4 + Math.random() * 1.2, size = (big ? 22 : 16) + Math.random() * (big ? 22 : 14);
    s.style.cssText = "left:" + x + "px;top:" + y + "px;font-size:" + size + "px;color:" + pick(COLORS) +
      ";--dx:" + dx + "px;--up:" + (-up) + "px;--rot:" + ((Math.random() * 2 - 1) * 35) + "deg;animation-duration:" + dur + "s";
    layer.appendChild(s); live++;
    setTimeout(function () { s.remove(); live--; }, dur * 1000 + 50);
  }
  function fromEl(el, n, big) {
    var r = el.getBoundingClientRect();
    for (var i = 0; i < n; i++) (function (k) { setTimeout(function () { spawn(r.left + r.width * (0.2 + Math.random() * 0.6), r.top + r.height * 0.3, big); }, k * 60); })(i);
  }
  // a note floats up from each key as it is played
  var keys = document.getElementById("keys");
  if (keys) new MutationObserver(function (list) {
    list.forEach(function (m) { var k = m.target; if (k.classList && k.classList.contains("down") && !(m.oldValue || "").includes("down")) fromEl(k, 1 + (Math.random() < 0.4 ? 1 : 0)); });
  }).observe(keys, { subtree: true, attributes: true, attributeFilter: ["class"], attributeOldValue: true });
  // while a tune plays, notes rise gently from the stage
  var stop = document.getElementById("stop"), board = document.querySelector(".board") || keys;
  setInterval(function () {
    if (!stop || stop.disabled || !board || document.hidden) return;
    var r = board.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    spawn(r.left + Math.random() * r.width, r.top + 10, Math.random() < 0.3);
  }, 260);
  // a burst when the Lab composes, polishes or plays your download preview
  ["make", "again", "magic", "listen"].forEach(function (id) {
    var b = document.getElementById(id); if (b) b.addEventListener("click", function () { if (!b.disabled) fromEl(b, 14, true); });
  });
})();
