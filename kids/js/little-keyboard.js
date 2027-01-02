/* Little keyboard: eight big keys play Sa to Sa on a real recorded instrument. Pick the instrument. */
(function () {
  var K = Kids, INST = [["bansuri", "🎶 Bansuri", 62], ["sitar", "🎶 Sitar", 62], ["piano", "🎹 Piano", 60], ["marimba", "🎶 Marimba", 60], ["harp", "🎶 Harp", 60], ["violin", "🎻 Violin", 62], ["shehnai", "🎶 Shehnai", 62], ["kalimba", "🎶 Kalimba", 60]];
  var STEPS = [0, 2, 4, 5, 7, 9, 11, 12], NAMES = ["Sa", "Re", "Ga", "Ma", "Pa", "Dha", "Ni", "Sa'"], COL = ["#d73b31", "#e0802e", "#e0b52e", "#3c831b", "#2a9d8f", "#297bab", "#7a5ab0", "#d73b31"], cur = INST[0];
  var box = K.$("lk-keys"); box.className = "kg-grid"; box.style.gridTemplateColumns = "repeat(8,minmax(0,1fr))";
  NAMES.forEach(function (n, i) { var b = K.el("button", { type: "button", class: "kg-cell small", "aria-label": n }, box, n); b.style.aspectRatio = "1/2.6"; b.style.background = COL[i]; b.style.color = K.ink(COL[i]); b.style.borderColor = "#3a2a08";
    b.addEventListener("pointerdown", function (e) { e.preventDefault(); K.playInst(cur[0], cur[2] + STEPS[i], 0.9, 0.9); b.style.transform = "scale(.94)"; setTimeout(function () { b.style.transform = ""; }, 160); });
    b.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); K.playInst(cur[0], cur[2] + STEPS[i], 0.9, 0.9); } }); });
  var row = K.$("lk-inst"); INST.forEach(function (x, k) { var b = K.el("button", { type: "button", class: "kids-chip", "aria-pressed": String(k === 0) }, row, x[1]); b.addEventListener("click", function () { cur = x; K.loadInst(x[0]); [].forEach.call(row.children, function (y) { y.setAttribute("aria-pressed", String(y === b)); }); K.msg(x[1].replace(/^\S+\s/, "") + " is ready. Play the keys!"); }); });
  document.addEventListener("keydown", function (e) { var k = "asdfghjk".indexOf(e.key); if (k >= 0 && !e.repeat) K.playInst(cur[0], cur[2] + STEPS[k], 0.9, 0.9); });
  K.loadInst(cur[0]); K.muteButton(K.$("lk-tools")); K.msg("Tap the keys to play. On a computer you can also use the keys A S D F G H J K.");
})();
