/* Kids' Corner: first sound. */
(function () {
  var K = Kids;
  var W = [["🍎", "apple"], ["🐝", "bee"], ["🐱", "cat"], ["🐶", "dog"], ["🥚", "egg"], ["🐟", "fish"], ["🐐", "goat"], ["🎩", "hat"], ["🍦", "ice cream"], ["🫙", "jar"], ["🪁", "kite"], ["🦁", "lion"], ["🥭", "mango"], ["👃", "nose"], ["🦉", "owl"], ["🦜", "parrot"], ["👑", "queen"], ["🌈", "rainbow"], ["☀️", "sun"], ["🐯", "tiger"], ["☂️", "umbrella"], ["🎻", "violin"], ["⌚", "watch"], ["🪀", "yo-yo"], ["🦓", "zebra"]];
  K.quiz({ box: "fs-quiz", rounds: 10, make: function () {
    var ch = K.shuffle(W.slice()).slice(0, 4), w = ch[0], L = w[1][0].toUpperCase();
    ch = ch.filter(function (x, i) { return i === 0 || x[1][0] !== w[1][0]; });
    return { prompt: "Which picture starts with the letter " + L + "?", answer: w[1],
      choices: K.shuffle(ch).map(function (x) { return { label: x[0], value: x[1] }; }), explain: w[0] + " " + w[1] + " starts with " + L + "." };
  } });
  K.muteButton(K.$("fs-tools"));
})();
