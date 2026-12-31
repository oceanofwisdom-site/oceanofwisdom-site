/* Xylophone tunes: the bars light up one by one; tap them to play a well-known, copyright-free tune. */
(function () {
  var K = Kids, box = K.$("xy-bars"), NOTES = [60, 62, 64, 65, 67, 69, 71, 72], LET = ["C", "D", "E", "F", "G", "A", "B", "C"], COL = ["#d9443a", "#e0802e", "#f2c12e", "#3f8a1c", "#2a9d8f", "#2a7fb0", "#7a5ab0", "#e86aa8"];
  // melodies as bar numbers (0 = C ... 7 = high C), all traditional or long out of copyright
  var TUNES = { "Twinkle, Twinkle, Little Star": [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0, 4, 4, 3, 3, 2, 2, 1, 4, 4, 3, 3, 2, 2, 1, 0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0],
    "Mary Had a Little Lamb": [2, 1, 0, 1, 2, 2, 2, 1, 1, 1, 2, 4, 4, 2, 1, 0, 1, 2, 2, 2, 2, 1, 1, 2, 1, 0],
    "Ode to Joy (Beethoven)": [2, 2, 3, 4, 4, 3, 2, 1, 0, 0, 1, 2, 2, 1, 1, 2, 2, 3, 4, 4, 3, 2, 1, 0, 0, 1, 2, 1, 0, 0],
    "Frère Jacques": [0, 1, 2, 0, 0, 1, 2, 0, 2, 3, 4, 2, 3, 4] };
  var bars = [], tune = null, pos = 0;
  box.className = "kg-xylo";
  NOTES.forEach(function (m, i) { var b = K.el("button", { type: "button", class: "xb", "aria-label": "Bar " + LET[i] }, box, LET[i]); b.style.background = COL[i]; b.style.height = (100 - i * 6) + "%"; bars.push(b);
    b.addEventListener("pointerdown", function (e) { e.preventDefault(); hit(i); }); b.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); hit(i); } }); });
  function light() { bars.forEach(function (b, i) { b.classList.toggle("next", !!tune && tune[pos] === i); }); }
  function hit(i) { K.playInst("xylophone", NOTES[i], 0.9, 0.6); bars[i].classList.add("hit"); setTimeout(function () { bars[i].classList.remove("hit"); }, 150);
    if (!tune) return; if (tune[pos] === i) { pos++; if (pos >= tune.length) { K.msg("You played the whole tune! 🎉"); K.cheer(); K.stars(3); tune = null; } else K.msg("Good! Note " + pos + " of " + tune.length + "."); } else K.msg("Try the glowing bar."); light(); }
  var tr = K.$("xy-tunes"); Object.keys(TUNES).forEach(function (n) { var b = K.el("button", { type: "button", class: "kids-chip" }, tr, n); b.addEventListener("click", function () { tune = TUNES[n]; pos = 0; K.stars(0); light(); K.msg(n + ": tap the glowing bar!"); }); });
  K.loadInst("xylophone"); K.muteButton(K.$("xy-tools")); K.msg("Tap the bars to play, or pick a tune to learn.");
})();
