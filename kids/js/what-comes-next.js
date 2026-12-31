/* What comes next? Look at the pattern and pick the picture that continues it. */
(function () {
  var K = Kids, POOL = ["🔴", "🔵", "🟡", "🟢", "🟣", "🪔", "🥭", "⭐", "🌸", "🐘", "🦚", "🍌"], level = 1;
  function makeRule() { var k = level === 1 ? K.pick([[0, 1], [0, 0, 1], [0, 1, 2]], 1)[0] : K.pick([[0, 1, 1], [0, 1, 2, 2], [0, 0, 1, 1], [0, 1, 0, 2], [0, 1, 2, 1]], 1)[0]; return k; }
  function start() { K.$("wn-quiz").innerHTML = ""; K.stars(0);
    K.quiz({ box: "wn-quiz", rounds: 10, key: "what-comes-next-" + level, make: function () {
      var rule = makeRule(), syms = K.pick(POOL, 3), len = rule.length * 2 + K.rint(0, rule.length - 1), seq = [];
      for (var i = 0; i < len; i++) seq.push(syms[rule[i % rule.length]]);
      var ans = syms[rule[len % rule.length]], ch = K.shuffle(syms.slice(0, Math.max.apply(null, rule) + 1).concat(K.pick(POOL.filter(function (x) { return syms.indexOf(x) < 0; }), 1)));
      return { prompt: "What comes next?", answer: ans, choices: ch.map(function (e) { return { label: e, value: e }; }),
        extra: function (box) { var d = K.el("div", { role: "img", "aria-label": "Pattern: " + seq.join(" ") + ", then ?" }, box); d.style.fontSize = "2.2em"; d.style.margin = ".4em 0"; d.textContent = seq.join(" ") + " ❓"; },
        explain: "The pattern repeats, so next comes " + ans + "." };
    } }); }
  [].forEach.call(document.querySelectorAll("[data-level]"), function (x) { x.addEventListener("click", function () { level = +x.getAttribute("data-level"); [].forEach.call(document.querySelectorAll("[data-level]"), function (y) { y.setAttribute("aria-pressed", String(y === x)); }); start(); }); });
  K.muteButton(K.$("wn-tools")); start();
})();
