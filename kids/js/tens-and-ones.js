/* Kids' Corner: tens and ones. */
(function () {
  var K = Kids;
  K.quiz({ box: "to-quiz", rounds: 10, make: function () {
    var t = K.rint(1, 9), o = K.rint(0, 9), ans = t * 10 + o, set = {}; set[ans] = 1; set[o * 10 + t] = 1;
    while (Object.keys(set).length < 4) { var x = ans + K.pick([-10, 10, -1, 1, 11, -11], 1)[0]; if (x > 0 && x < 100) set[x] = 1; }
    return { prompt: "How many sticks? Each bundle has 10.", answer: ans,
      extra: function (box) { var p = K.el("p", { class: "kg-bundles", "aria-label": t + " bundles of ten and " + o + " single sticks" }, box);
        for (var i = 0; i < t; i++) K.el("span", { class: "bundle" }, p, "||||||||||"); for (i = 0; i < o; i++) K.el("span", { class: "stick" }, p, "|"); },
      choices: K.shuffle(Object.keys(set).map(Number)).map(function (n) { return { label: String(n), value: n }; }),
      explain: t + " tens and " + o + " ones make " + ans + "." };
  } });
  K.muteButton(K.$("to-tools"));
})();
