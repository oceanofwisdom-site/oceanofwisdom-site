/* Kids' Corner: my body. */
(function () {
  var K = Kids;
  var Q = [["Which part do we use to see?", "👀 Eyes"], ["Which part do we use to hear?", "👂 Ears"], ["Which part do we use to smell?", "👃 Nose"], ["Which part do we use to taste?", "👅 Tongue"],
    ["Which part do we use to walk?", "🦵 Legs"], ["Which part do we use to hold a pencil?", "✋ Hands"], ["Which part pumps blood around the body?", "❤️ Heart"], ["Which part do we use to breathe in air?", "🫁 Lungs"],
    ["Which part do we use to think?", "🧠 Brain"], ["Which part do we use to chew food?", "🦷 Teeth"]];
  var ALL = Q.map(function (q) { return q[1]; });
  K.quiz({ box: "mb-quiz", rounds: 10, make: function (r) { var q = Q[(r * 3) % Q.length];
    return { prompt: q[0], answer: q[1], choices: K.shuffle([q[1]].concat(K.shuffle(ALL.filter(function (x) { return x !== q[1]; })).slice(0, 3))).map(function (x) { return { label: x, value: x }; }), explain: "We use our " + q[1].replace(/^\S+ /, "").toLowerCase() + "." }; } });
  K.muteButton(K.$("mb-tools"));
})();
