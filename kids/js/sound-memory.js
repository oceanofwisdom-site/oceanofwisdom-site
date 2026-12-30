/* Sound memory: every card plays a real instrument recording. Find the two cards that sound the same. */
(function () {
  var K = Kids;
  var ALL = [["bansuri", 67, "🎶 Bansuri"], ["sitar", 62, "🎶 Sitar"], ["shehnai", 67, "🎶 Shehnai"], ["harmonium", 60, "🎶 Harmonium"], ["tabla", 2, "🥁 Tabla"], ["mridangam", 0, "🥁 Mridangam"], ["nadaswaram", 69, "🎶 Nadaswaram"], ["tanpura", 49, "🎶 Tanpura"], ["chenda", 0, "🥁 Chenda"], ["dhol", 0, "🥁 Dhol"], ["shankhu", 0, "🐚 Shankhu"], ["madal", 0, "🥁 Madal"]];
  var size = 6;
  function start() {
    var set = K.pick(ALL, size);
    K.stars(0);
    K.memory({ box: "sm-grid", cols: size > 6 ? 4 : 3, small: true, key: "sound-memory-" + size,
      pairs: set.map(function (s) { return ["🔊", "🔊", function () { K.playInst(s[0], s[1], 0.85, 1.2); }]; }),
      onPair: function (id, btns) { btns.forEach(function (b) { b.textContent = set[id][2]; b.setAttribute("aria-label", set[id][2]); }); } });
    set.forEach(function (s) { K.loadInst(s[0]); });
  }
  [].forEach.call(document.querySelectorAll("[data-size]"), function (b) { b.addEventListener("click", function () { size = +b.getAttribute("data-size"); [].forEach.call(document.querySelectorAll("[data-size]"), function (x) { x.setAttribute("aria-pressed", String(x === b)); }); start(); }); });
  K.$("sm-new").addEventListener("click", start);
  K.muteButton(K.$("sm-tools"));
  start();
})();
