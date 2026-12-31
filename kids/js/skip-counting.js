/* Kids' Corner: skip counting. */
(function () {
  var K = Kids;
  K.quiz({ box: "sc-quiz", rounds: 10, make: function (r) {
    var step = K.pick(r < 5 ? [2, 5, 10] : [2, 3, 4, 5, 10], 1)[0], start = step * K.rint(0, 4), seq = [], miss = K.rint(1, 4);
    for (var i = 0; i < 6; i++) seq.push(start + i * step);
    var ans = seq[miss], set = {}; set[ans] = 1; while (Object.keys(set).length < 4) { var x = ans + K.rint(-step - 1, step + 1); if (x >= 0) set[x] = 1; }
    return { prompt: seq.map(function (v, i) { return i === miss ? "__" : v; }).join(", ") + " … What is missing?", answer: ans,
      choices: K.shuffle(Object.keys(set).map(Number)).map(function (v) { return { label: String(v), value: v }; }),
      explain: "We count in " + step + "s, so the missing number is " + ans + "." };
  } });
  K.muteButton(K.$("sc-tools"));
})();
