/* Count and tap: count the pictures and tap the right number. Three levels: up to 5, 10 and 20. */
(function () {
  var K = Kids, ITEMS = [["🪔", "lamps (diyas)"], ["🥭", "mangoes"], ["🐘", "elephants"], ["🪷", "lotus flowers"], ["🦚", "peacocks"], ["🍌", "bananas"], ["🐟", "fish"], ["⭐", "stars"], ["🌸", "flowers"], ["🐢", "turtles"]], max = 5;
  function start() {
    K.$("ct-quiz").innerHTML = ""; K.stars(0);
    K.quiz({ box: "ct-quiz", rounds: 10, key: "counting-" + max, make: function () {
      var n = K.rint(2, max), it = ITEMS[K.rint(0, ITEMS.length - 1)], ch = [n];
      while (ch.length < 4) { var c = K.rint(Math.max(1, n - 3), Math.max(n + 3, 5)); if (ch.indexOf(c) < 0) ch.push(c); }
      return { prompt: "How many " + it[1] + "?", answer: n, choices: K.shuffle(ch).map(function (c) { return { label: String(c), value: c }; }),
        extra: function (box) { var d = K.el("div", { "aria-label": n + " " + it[1], role: "img" }, box); d.style.fontSize = max > 10 ? "2em" : "2.6em"; d.style.lineHeight = "1.3"; d.style.margin = ".4em 0"; d.textContent = it[0].repeat(n).replace(/(.{10})/g, "$1"); },
        explain: "There are " + n + " " + it[1] + ". Try counting them one by one with your finger." };
    } });
  }
  [].forEach.call(document.querySelectorAll("[data-max]"), function (b) { b.addEventListener("click", function () { max = +b.getAttribute("data-max"); [].forEach.call(document.querySelectorAll("[data-max]"), function (x) { x.setAttribute("aria-pressed", String(x === b)); }); start(); }); });
  K.muteButton(K.$("ct-tools"));
  start();
})();
