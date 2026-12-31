/* Kids' Corner: rhyme time. */
(function () {
  var K = Kids;
  var R = [["cat", "hat", "bat", "mat"], ["dog", "frog", "log", "fog"], ["sun", "bun", "fun", "run"], ["cake", "lake", "snake", "bake"], ["star", "car", "jar", "far"], ["bee", "tree", "sea", "key"], ["moon", "spoon", "balloon", "soon"], ["boat", "goat", "coat", "float"], ["king", "ring", "sing", "wing"], ["bed", "red", "bread", "head"], ["fish", "dish", "wish"], ["house", "mouse", "blouse"], ["light", "kite", "night", "white"], ["rain", "train", "chain", "plane"]];
  K.quiz({ box: "rt-quiz", rounds: 10, make: function () {
    var g = K.pick(R, 1)[0], w = K.pick(g, 2), others = K.shuffle(R.filter(function (x) { return x !== g; })).slice(0, 3).map(function (x) { return K.pick(x, 1)[0]; });
    return { prompt: "Which word rhymes with “" + w[0] + "”?", answer: w[1], choices: K.shuffle([w[1]].concat(others)).map(function (v) { return { label: v, value: v }; }),
      explain: "“" + w[0] + "” and “" + w[1] + "” end with the same sound." };
  } });
  K.muteButton(K.$("rt-tools"));
})();
