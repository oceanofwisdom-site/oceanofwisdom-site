/* Colour code: the computer hides a code of four colours. Guess it! After each guess, a dot shows each colour in the right place, and a ring each right colour in the wrong place. */
(function () {
  var K = Kids, COLS = ["#d9443a", "#f2c12e", "#3c831b", "#2a7fb0", "#7a5ab0", "#e86aa8"], NAMES = ["red", "yellow", "green", "blue", "purple", "pink"], code, guess, rows, over, MAX = 8;
  function start() { code = []; for (var i = 0; i < 4; i++) code.push(K.rint(0, 5)); guess = []; rows = []; over = false; K.stars(0); draw(); K.msg("Make a guess: tap four colours, then press Check."); }
  function score(g) { var right = 0, near = 0, a = [], b = []; g.forEach(function (v, i) { if (v === code[i]) right++; else { a.push(v); b.push(code[i]); } }); a.forEach(function (v) { var j = b.indexOf(v); if (j >= 0) { near++; b.splice(j, 1); } }); return [right, near]; }
  function draw() { var box = K.$("cc-rows"); box.innerHTML = "";
    rows.forEach(function (r) { var row = K.el("div", { class: "cc-row" }, box); r[0].forEach(function (v) { var s = K.el("span", { class: "cc-peg", "aria-label": NAMES[v] }, row); s.style.background = COLS[v]; });
      var f = K.el("span", { class: "cc-fb", "aria-label": r[1][0] + " right place, " + r[1][1] + " right colour in the wrong place" }, row); for (var i = 0; i < r[1][0]; i++) K.el("i", { class: "dot" }, f); for (i = 0; i < r[1][1]; i++) K.el("i", { class: "ring" }, f); });
    var cur = K.el("div", { class: "cc-row cur" }, box); for (var i = 0; i < 4; i++) { var s = K.el("span", { class: "cc-peg" + (guess[i] == null ? " empty" : "") }, cur); if (guess[i] != null) s.style.background = COLS[guess[i]]; }
    K.$("cc-left").textContent = (MAX - rows.length) + " guesses left"; }
  var pad = K.$("cc-pad"); COLS.forEach(function (c, i) { var b = K.el("button", { type: "button", class: "kg-swatch", "aria-label": NAMES[i] }, pad); b.style.background = c; b.addEventListener("click", function () { if (over || guess.length >= 4) return; guess.push(i); K.click(); draw(); }); });
  K.$("cc-back").addEventListener("click", function () { guess.pop(); draw(); });
  K.$("cc-check").addEventListener("click", function () { if (over) return; if (guess.length < 4) { K.msg("Pick four colours first."); return; } var s = score(guess); rows.push([guess, s]); guess = []; draw();
    if (s[0] === 4) { over = true; K.msg("You cracked the code in " + rows.length + " guesses! 🎉"); K.stars(rows.length <= 4 ? 3 : rows.length <= 6 ? 2 : 1); K.cheer(); K.best("colour-code", rows.length, true); }
    else if (rows.length >= MAX) { over = true; K.msg("Out of guesses! The code was " + code.map(function (v) { return NAMES[v]; }).join(", ") + "."); }
    else K.msg(s[0] + " in the right place, " + s[1] + " right colour but in the wrong place. Try again!"); });
  K.$("cc-new").addEventListener("click", start); K.muteButton(K.$("cc-tools")); start();
})();
