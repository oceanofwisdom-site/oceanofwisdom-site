/* Spell the picture: tap the letters in the right order to spell the word for the picture. */
(function () {
  var K = Kids, WORDS = { 3: [["🐄", "COW"], ["🐈", "CAT"], ["🐕", "DOG"], ["☀️", "SUN"], ["🚌", "BUS"], ["🐷", "PIG"], ["🐝", "BEE"], ["🥚", "EGG"], ["🎩", "HAT"], ["🐜", "ANT"], ["🦉", "OWL"], ["🔑", "KEY"]], 4: [["🐟", "FISH"], ["🐸", "FROG"], ["⭐", "STAR"], ["🥁", "DRUM"], ["🦁", "LION"], ["🐐", "GOAT"], ["🌳", "TREE"], ["🦆", "DUCK"], ["🚢", "SHIP"], ["🌙", "MOON"], ["🍰", "CAKE"], ["🪁", "KITE"]], 5: [["🥭", "MANGO"], ["🐅", "TIGER"], ["🐎", "HORSE"], ["🍎", "APPLE"], ["🚂", "TRAIN"], ["🐍", "SNAKE"], ["🪷", "LOTUS"], ["🐒", "MONKEY".slice(0, 6)]] }, len = 3, word, typed, solved = 0;
  WORDS[5] = WORDS[5].filter(function (w) { return w[1].length === 5; });
  function round() { var w = WORDS[len][K.rint(0, WORDS[len].length - 1)]; word = w[1]; typed = ""; K.$("sw-pic").textContent = w[0]; K.$("sw-pic").setAttribute("aria-label", "Picture to spell");
    var letters = word.split(""); while (letters.length < word.length + 3) letters.push(String.fromCharCode(65 + K.rint(0, 25)));
    var box = K.$("sw-letters"); box.innerHTML = ""; K.shuffle(letters).forEach(function (l) { var b = K.el("button", { type: "button", class: "kg-choice" }, box, l); b.style.minWidth = "56px";
      b.addEventListener("click", function () { if (b.disabled) return; if (l === word[typed.length]) { typed += l; b.disabled = true; b.classList.add("right"); K.click(); show(); if (typed === word) { solved++; K.good(); K.msg("Yes! " + word + "!"); if (solved % 5 === 0) { K.cheer(); K.stars(3); } setTimeout(round, 1400); } } else { K.bad(); b.classList.add("wrong"); setTimeout(function () { b.classList.remove("wrong"); }, 500); K.msg("Not that letter. Say the word slowly and listen for the next sound."); } }); });
    show(); K.msg("Spell the word for the picture. It has " + word.length + " letters."); }
  function show() { K.$("sw-word").textContent = word.split("").map(function (c, i) { return i < typed.length ? c : "_"; }).join(" "); }
  [].forEach.call(document.querySelectorAll("[data-len]"), function (x) { x.addEventListener("click", function () { len = +x.getAttribute("data-len"); [].forEach.call(document.querySelectorAll("[data-len]"), function (y) { y.setAttribute("aria-pressed", String(y === x)); }); round(); }); });
  K.$("sw-skip").addEventListener("click", round); K.muteButton(K.$("sw-tools")); round();
})();
