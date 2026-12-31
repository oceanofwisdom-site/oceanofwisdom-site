/* Kids' Corner: animal homes. */
(function () {
  var K = Kids;
  var H = [["🐦", "bird", "nest"], ["🐝", "bee", "hive"], ["🕷️", "spider", "web"], ["🐇", "rabbit", "burrow"], ["🦁", "lion", "den"], ["🐎", "horse", "stable"], ["🐄", "cow", "shed"], ["🐕", "dog", "kennel"], ["🐜", "ant", "anthill"], ["🐟", "fish", "river or pond"], ["🐔", "hen", "coop"], ["🐖", "pig", "sty"]];
  K.quiz({ box: "ah-quiz", rounds: 10, make: function () {
    var ch = K.shuffle(H.slice()).slice(0, 4), a = ch[0];
    return { prompt: "Where does a " + a[1] + " " + a[0] + " live?", answer: a[2], choices: K.shuffle(ch).map(function (x) { return { label: x[2], value: x[2] }; }), explain: "A " + a[1] + " lives in a " + a[2] + "." };
  } });
  K.muteButton(K.$("ah-tools"));
})();
