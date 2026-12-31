/* Kids' Corner: double and half. */
(function () {
  var K = Kids;
  K.quiz({ box: "dh-quiz", rounds: 10, make: function (r) {
    var dbl = Math.random() < 0.5, n = K.rint(1, r < 5 ? 10 : 25), ans = dbl ? n * 2 : n, ask = dbl ? n : n * 2, set = {}; set[ans] = 1;
    while (Object.keys(set).length < 4) { var x = ans + K.rint(-3, 3); if (x > 0) set[x] = 1; }
    return { prompt: dbl ? "What is double " + ask + "?" : "What is half of " + ask + "?", answer: ans,
      choices: K.shuffle(Object.keys(set).map(Number)).map(function (v) { return { label: String(v), value: v }; }),
      explain: dbl ? "Double " + ask + " is " + ask + " + " + ask + " = " + ans + "." : "Half of " + ask + " is " + ans + ", because " + ans + " + " + ans + " = " + ask + "." };
  } });
  K.muteButton(K.$("dh-tools"));
})();
