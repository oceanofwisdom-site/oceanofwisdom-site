/* Kids' Corner: planets. */
(function () {
  var K = Kids;
  var P = [["Mercury", "☿"], ["Venus", "♀"], ["Earth", "🌍"], ["Mars", "♂"], ["Jupiter", "♃"], ["Saturn", "♄"], ["Uranus", "⛢"], ["Neptune", "♆"]];
  var FACTS = [["Which planet is closest to the Sun?", "Mercury"], ["Which planet do we live on?", "Earth"], ["Which planet is called the Red Planet?", "Mars"], ["Which is the biggest planet?", "Jupiter"],
    ["Which planet is the hottest, because its very thick air traps the heat?", "Venus"], ["Which planet is farthest from the Sun?", "Neptune"], ["Which planet has the biggest, brightest rings?", "Saturn"], ["Which planet spins lying on its side?", "Uranus"]];
  var names = P.map(function (p) { return p[0]; });
  K.quiz({ box: "pn-quiz", rounds: 10, make: function (r) {
    if (r % 2 === 0) { var f = K.pick(FACTS, 1)[0], others = K.shuffle(names.filter(function (n) { return n !== f[1]; })).slice(0, 3);
      return { prompt: f[0], answer: f[1], choices: K.shuffle([f[1]].concat(others)).map(function (n) { return { label: n, value: n }; }), explain: "It is " + f[1] + "." }; }
    var i = K.rint(0, 6), ans = names[i + 1];
    return { prompt: "Counting out from the Sun, which planet comes after " + names[i] + "?", answer: ans,
      choices: K.shuffle([ans].concat(K.shuffle(names.filter(function (n) { return n !== ans && n !== names[i]; })).slice(0, 3))).map(function (n) { return { label: n, value: n }; }),
      explain: "The order is " + names.join(", ") + "." };
  } });
  K.muteButton(K.$("pn-tools"));
})();
