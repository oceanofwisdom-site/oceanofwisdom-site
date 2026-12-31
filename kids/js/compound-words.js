/* Kids' Corner: compound words. */
(function () {
  var K = Kids;
  var C = [["sun", "flower", "sunflower", "🌻"], ["rain", "bow", "rainbow", "🌈"], ["butter", "fly", "butterfly", "🦋"], ["star", "fish", "starfish", "⭐"], ["foot", "ball", "football", "⚽"], ["tooth", "brush", "toothbrush", "🪥"], ["snow", "man", "snowman", "⛄"], ["pop", "corn", "popcorn", "🍿"], ["cup", "cake", "cupcake", "🧁"], ["tea", "pot", "teapot", "🫖"], ["water", "melon", "watermelon", "🍉"], ["air", "plane", "airplane", "✈️"]];
  K.quiz({ box: "cw-quiz", rounds: 10, make: function () {
    var c = K.pick(C, 1)[0], others = K.shuffle(C.filter(function (x) { return x !== c; })).slice(0, 3);
    return { prompt: "“" + c[0] + "” + “" + c[1] + "” = ?", answer: c[2], choices: K.shuffle([c].concat(others)).map(function (x) { return { label: x[3] + " " + x[2], value: x[2] }; }), explain: c[0] + " + " + c[1] + " makes " + c[2] + " " + c[3] + "." };
  } });
  K.muteButton(K.$("cw-tools"));
})();
