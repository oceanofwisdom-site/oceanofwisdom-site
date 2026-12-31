/* Kids' Corner: missing number. */
(function () {
  var K = Kids;
  K.quiz({ box: "mn-quiz", rounds: 10, make: function (r) {
    var plus = r < 5 || Math.random() < 0.5, a = K.rint(1, 12), b = K.rint(1, 12), q, ans;
    if (plus) { q = a + " + __ = " + (a + b); ans = b; } else { var c = a + b; q = c + " − __ = " + a; ans = b; }
    var set = {}; set[ans] = 1; while (Object.keys(set).length < 4) { var x = ans + K.rint(-3, 3); if (x >= 0) set[x] = 1; }
    return { prompt: q, answer: ans, choices: K.shuffle(Object.keys(set).map(Number)).map(function (v) { return { label: String(v), value: v }; }),
      explain: "The missing number is " + ans + ": " + q.replace("__", ans) + "." };
  } });
  K.muteButton(K.$("mn-tools"));
})();
