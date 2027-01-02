/* Sargam steps: the bansuri plays Sa Re Ga Ma Pa Dha Ni Sa. Tap the notes in order, then play little tunes by following the lit notes. */
(function () {
  var K = Kids, NAMES = ["Sa", "Re", "Ga", "Ma", "Pa", "Dha", "Ni", "Sa'"], MIDI = [62, 64, 66, 67, 69, 71, 73, 74], COL = ["#d73b31", "#e0802e", "#e0b52e", "#3c831b", "#2a9d8f", "#2a7fb0", "#7a5ab0", "#d73b31"];
  var TUNES = [["Going up", [0, 1, 2, 3, 4, 5, 6, 7]], ["Coming down", [7, 6, 5, 4, 3, 2, 1, 0]], ["Sa Re Ga, Re Ga Ma", [0, 1, 2, 1, 2, 3, 2, 3, 4]], ["Jumping", [0, 2, 1, 3, 2, 4, 3, 5, 4, 6, 5, 7]], ["Pa Ma Ga", [4, 3, 2, 3, 4, 4, 4, 3, 2, 1, 0]]];
  var box = K.$("sg-keys"), btns = [], tune = 0, pos = 0;
  box.className = "kg-grid"; box.style.gridTemplateColumns = "repeat(4,minmax(0,1fr))";
  NAMES.forEach(function (n, i) { var b = K.el("button", { type: "button", class: "kg-cell small", "aria-label": n }, box, n); b.style.borderColor = COL[i]; b.style.borderWidth = "4px"; b.addEventListener("click", function () { hit(i); }); btns.push(b); });
  function light() { btns.forEach(function (b, i) { var want = TUNES[tune][1][pos] === i; b.style.background = want ? COL[i] : "#fff"; b.style.color = want ? "#fff" : ""; }); }
  function hit(i) { K.playInst("bansuri", MIDI[i], 0.85, 0.7); var want = TUNES[tune][1][pos];
    if (i === want) { pos++; if (pos >= TUNES[tune][1].length) { K.msg("You played “" + TUNES[tune][0] + "”! Pick another tune or play again."); K.cheer(); K.stars(3); pos = 0; } else K.msg("Good! Next note: " + NAMES[TUNES[tune][1][pos]]); }
    else K.msg("That was " + NAMES[i] + ". The lit note is " + NAMES[want] + "."); light(); }
  var row = K.$("sg-tunes"); TUNES.forEach(function (t, k) { var b = K.el("button", { type: "button", class: "kids-chip", "aria-pressed": String(k === 0) }, row, t[0]); b.addEventListener("click", function () { tune = k; pos = 0; K.stars(0); [].forEach.call(row.children, function (y) { y.setAttribute("aria-pressed", String(y === b)); }); light(); K.msg("Tap the lit note: " + NAMES[TUNES[tune][1][0]]); }); });
  K.$("sg-listen").addEventListener("click", function () { TUNES[tune][1].forEach(function (n, k) { setTimeout(function () { K.playInst("bansuri", MIDI[n], 0.85, 0.5); btns[n].style.transform = "scale(1.08)"; setTimeout(function () { btns[n].style.transform = ""; }, 300); }, k * 520); }); });
  K.loadInst("bansuri"); K.muteButton(K.$("sg-tools")); light(); K.msg("Tap the lit note: Sa");
})();
