/* Kids' Corner: take away. */
(function () {
  var K = Kids;
  var T = ["🍬", "🥭", "🍪", "🎈", "🍩", "🧁", "🍓", "⭐"];
  K.quiz({ box: "ta-quiz", rounds: 10, make: function (r) {
    var max = r < 5 ? 10 : 20, a = K.rint(3, max), b = K.rint(1, a - 1), e = K.pick(T, 1)[0], ans = a - b, set = {};
    set[ans] = 1; while (Object.keys(set).length < 4) set[Math.max(0, ans + K.rint(-3, 3))] = 1;
    return { prompt: "There are " + a + " " + e + ". " + b + " go away. How many are left?", answer: ans,
      extra: function (box) { var p = K.el("p", { class: "kg-pics", "aria-hidden": "true" }, box); for (var i = 0; i < a; i++) K.el("span", { class: i >= a - b ? "gone" : "" }, p, e); },
      choices: K.shuffle(Object.keys(set).map(Number)).map(function (n) { return { label: String(n), value: n }; }),
      explain: a + " take away " + b + " is " + ans + "." };
  } });
  K.muteButton(K.$("ta-tools"));
})();
