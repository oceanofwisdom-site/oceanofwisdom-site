/* Odd one out: three pictures belong together, one does not. */
(function () {
  var K = Kids, SETS = [["fruits", "🥭🍌🍇🍎🍐🍉🍍🥥🍊🍓"], ["animals", "🐘🐅🐒🐄🐐🐎🐕🐈🐇🐻"], ["vehicles", "🚗🚌🚲🛺🚂✈️🚢🚜🛵🚑"], ["birds", "🦚🦜🦆🦉🐓🕊️🦢🦅"], ["vegetables", "🥕🥔🍆🌽🥒🧅🫑🥦"], ["sea creatures", "🐟🐠🐙🦀🐬🐳🦑🐚"], ["musical instruments", "🥁🎻🎺🎸🪈🪗🎷🪕"], ["flowers", "🌸🌻🌷🌹🪷🌼🌺"]];
  function chars(s) { return Array.from(s.replace(/\uFE0F/g, "")); }
  K.quiz({ box: "oo-quiz", rounds: 10, make: function () {
    var two = K.pick(SETS, 2), main = K.pick(chars(two[0][1]), 3), odd = K.pick(chars(two[1][1]), 1)[0];
    return { prompt: "Which one does not belong?", answer: odd, choices: K.shuffle(main.concat([odd])).map(function (e) { return { label: e, value: e }; }),
      praise: "Yes! The others are all " + two[0][0] + ".", explain: "The odd one out is " + odd + ": the others are all " + two[0][0] + "." };
  } });
  [].forEach.call(document.querySelectorAll(".kg-choice"), function () {});
  K.muteButton(K.$("oo-tools"));
})();
