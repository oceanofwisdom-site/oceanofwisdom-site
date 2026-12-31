/* Shadow match: which picture makes this shadow? */
(function () {
  var K = Kids, E = ["🐘", "🦒", "🐇", "🐢", "🦋", "🐌", "🦀", "🐓", "🐎", "🐈", "🦉", "🐟", "🌵", "🍄", "🎸", "☂️", "🚲", "✈️", "🦕", "🐿️", "🦔", "🐬", "🐫", "🦩"];
  K.quiz({ box: "sm-quiz", rounds: 10, make: function () {
    var ch = K.pick(E, 4), a = ch[0];
    return { prompt: "Which picture makes this shadow?", answer: a,
      extra: function (box) { K.el("p", { class: "kg-shadow", "aria-label": "A black shadow of one of the pictures" }, box, a); },
      choices: K.shuffle(ch).map(function (e) { return { label: e, value: e }; }), explain: "The shadow belongs to " + a + "." };
  } });
  K.muteButton(K.$("sm-tools"));
})();
