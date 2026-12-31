/* Kids' Corner: word scramble. */
(function () {
  var K = Kids;
  var W = [["🐱", "CAT"], ["🐶", "DOG"], ["☀️", "SUN"], ["🐟", "FISH"], ["🥭", "MANGO"], ["⭐", "STAR"], ["🌳", "TREE"], ["🦁", "LION"], ["🐸", "FROG"], ["🪁", "KITE"], ["🚌", "BUS"], ["🍎", "APPLE"], ["🐘", "ELEPHANT"], ["🌙", "MOON"], ["🦋", "BUTTERFLY"], ["🐐", "GOAT"], ["🌧️", "RAIN"], ["🦜", "PARROT"]];
  var box = K.$("ws-box"), round = 0, score = 0, cur, got;
  function next() {
    if (round >= 8) { K.msg("You made " + score + " of 8 words!"); K.stars(score >= 7 ? 3 : score >= 5 ? 2 : score ? 1 : 0); if (score >= 5) K.cheer(); K.$("ws-again").hidden = false; return; }
    var pool = W.filter(function (w) { return round < 4 ? w[1].length <= 4 : w[1].length >= 4; }); cur = K.pick(pool, 1)[0]; round++; got = "";
    var letters = cur[1].split(""), mix; do { mix = K.shuffle(letters.slice()); } while (mix.join("") === cur[1] && cur[1].length > 1);
    box.innerHTML = ""; K.el("div", { class: "kg-big", style: "font-size:3em" }, box, cur[0]);
    var ans = K.el("div", { class: "kg-word", "aria-live": "polite" }, box); for (var i = 0; i < letters.length; i++) K.el("span", {}, ans, "_");
    var row = K.el("div", { class: "kg-choices" }, box);
    mix.forEach(function (L) { var b = K.el("button", { type: "button", class: "kg-choice" }, row, L);
      b.addEventListener("click", function () { if (b.disabled) return; var want = cur[1][got.length];
        if (L === want) { got += L; b.disabled = true; b.classList.add("right"); ans.children[got.length - 1].textContent = L; K.click();
          if (got === cur[1]) { score++; K.good(); K.msg("Yes! " + cur[1] + "!"); setTimeout(next, 1100); } }
        else { K.bad(); b.classList.add("wrong"); setTimeout(function () { b.classList.remove("wrong"); }, 400); K.msg("Not that one. Which letter comes next?"); } }); });
    K.msg("Word " + round + " of 8: tap the letters in the right order.");
  }
  K.$("ws-again").addEventListener("click", function () { round = 0; score = 0; K.stars(0); K.$("ws-again").hidden = true; next(); });
  next();
  K.muteButton(K.$("ws-tools"));
})();
