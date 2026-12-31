/* Kids' Corner: continents and oceans. */
(function () {
  var K = Kids;
  var C = ["Asia", "Africa", "North America", "South America", "Antarctica", "Europe", "Australia"], O = ["Pacific", "Atlantic", "Indian", "Southern", "Arctic"];
  var QS = [["Which is the biggest continent?", "Asia", C], ["Which continent is India in?", "Asia", C], ["Which continent is covered in ice all year?", "Antarctica", C], ["Which is the smallest continent?", "Australia", C],
    ["Which is the biggest ocean?", "Pacific", O], ["Which ocean is named after India?", "Indian", O], ["Which is the smallest ocean, around the North Pole?", "Arctic", O], ["Which ocean goes all round Antarctica?", "Southern", O],
    ["Which ocean lies between the Americas and Europe and Africa?", "Atlantic", O], ["Which is the second biggest continent?", "Africa", C], ["On which continent is the Amazon rainforest?", "South America", C]];
  K.quiz({ box: "co-quiz", rounds: 10, make: function () {
    var q = K.pick(QS, 1)[0], others = K.shuffle(q[2].filter(function (n) { return n !== q[1]; })).slice(0, 3);
    return { prompt: q[0], answer: q[1], choices: K.shuffle([q[1]].concat(others)).map(function (n) { return { label: n, value: n }; }), explain: q[2] === O ? "It is the " + q[1] + " Ocean." : "It is " + q[1] + "." };
  } });
  K.muteButton(K.$("co-tools"));
})();
