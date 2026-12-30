/* Letter pairs: a memory game matching capital and small letters. */
(function () {
  var K = Kids, size = 6, A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  function start() { K.stars(0); var set = K.pick(A, size); K.memory({ box: "lp-grid", cols: size > 6 ? 4 : 3, key: "letter-pairs-" + size, pairs: set.map(function (l) { return [l, l.toLowerCase()]; }) }); }
  [].forEach.call(document.querySelectorAll("[data-size]"), function (x) { x.addEventListener("click", function () { size = +x.getAttribute("data-size"); [].forEach.call(document.querySelectorAll("[data-size]"), function (y) { y.setAttribute("aria-pressed", String(y === x)); }); start(); }); });
  K.$("lp-new").addEventListener("click", start); K.muteButton(K.$("lp-tools")); start();
})();
