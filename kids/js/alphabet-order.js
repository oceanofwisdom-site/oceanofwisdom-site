/* Kids' Corner: alphabet order. */
(function () {
  var K = Kids;
  var A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  K.quiz({ box: "ao-quiz", rounds: 10, make: function (r) {
    var after = Math.random() < 0.6, i = after ? K.rint(0, 24) : K.rint(1, 25), ans = after ? A[i + 1] : A[i - 1], set = {}; set[ans] = 1;
    while (Object.keys(set).length < 4) { var j = i + K.rint(-3, 3); if (j >= 0 && j < 26 && j !== i) set[A[j]] = 1; }
    return { prompt: "Which letter comes just " + (after ? "after " : "before ") + A[i] + "?", answer: ans,
      choices: K.shuffle(Object.keys(set)).map(function (v) { return { label: v, value: v }; }),
      explain: (after ? A[i] + " " + ans : ans + " " + A[i]) + ": " + ans + " comes " + (after ? "after " : "before ") + A[i] + "." };
  } });
  K.muteButton(K.$("ao-tools"));
})();
