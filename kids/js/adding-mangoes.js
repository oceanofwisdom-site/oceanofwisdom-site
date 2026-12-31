/* Adding with pictures: put two baskets together and count how many in all. Subtraction on the second level. */
(function () {
  var K = Kids, ITEMS = ["🥭", "🍌", "🪔", "🐟", "🌸", "⭐"], mode = "add";
  function start() { K.$("am-quiz").innerHTML = ""; K.stars(0);
    K.quiz({ box: "am-quiz", rounds: 10, key: "adding-" + mode, make: function () {
      var it = ITEMS[K.rint(0, ITEMS.length - 1)], a, b, ans, pr;
      if (mode === "add") { a = K.rint(1, 6); b = K.rint(1, 5); ans = a + b; pr = a + " + " + b + " = ?"; } else if (mode === "sub") { a = K.rint(3, 10); b = K.rint(1, a - 1); ans = a - b; pr = a + " − " + b + " = ?"; } else { a = K.rint(5, 15); b = K.rint(2, 9); ans = a + b; pr = a + " + " + b + " = ?"; }
      var ch = [ans]; while (ch.length < 4) { var c = ans + K.rint(-3, 3); if (c >= 0 && ch.indexOf(c) < 0) ch.push(c); }
      return { prompt: pr, answer: ans, choices: K.shuffle(ch).map(function (c) { return { label: String(c), value: c }; }),
        extra: function (box) { if (mode === "big") return; var d = K.el("div", { role: "img", "aria-label": mode === "add" ? a + " and " + b + " more" : a + ", take away " + b }, box); d.style.fontSize = "2em"; d.style.margin = ".4em 0";
          d.innerHTML = ""; K.el("span", {}, d, it.repeat(a)); if (mode === "add") { K.el("span", {}, d, "  ➕  "); K.el("span", {}, d, it.repeat(b)); } else { d.firstChild.textContent = it.repeat(a - b); var gone = K.el("span", {}, d, it.repeat(b)); gone.style.opacity = ".3"; gone.style.textDecoration = "line-through"; } },
        explain: pr.replace("?", String(ans)) };
    } }); }
  [].forEach.call(document.querySelectorAll("[data-mode]"), function (x) { x.addEventListener("click", function () { mode = x.getAttribute("data-mode"); [].forEach.call(document.querySelectorAll("[data-mode]"), function (y) { y.setAttribute("aria-pressed", String(y === x)); }); start(); }); });
  K.muteButton(K.$("am-tools")); start();
})();
