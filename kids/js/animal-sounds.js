/* Kids' Corner: animal sounds. */
(function () {
  var K = Kids;
  var A = [["🐄", "cow", "moo"], ["🐕", "dog", "woof"], ["🐈", "cat", "meow"], ["🐑", "sheep", "baa"], ["🦆", "duck", "quack"], ["🐓", "rooster", "cock-a-doodle-doo"], ["🦁", "lion", "roar"], ["🐍", "snake", "hiss"], ["🐝", "bee", "buzz"], ["🐸", "frog", "croak"], ["🦉", "owl", "hoot"], ["🐎", "horse", "neigh"], ["🐖", "pig", "oink"], ["🐘", "elephant", "trumpet"]];
  K.quiz({ box: "as-quiz", rounds: 10, make: function () {
    var ch = K.shuffle(A.slice()).slice(0, 4), a = ch[0];
    return { prompt: "Which animal says “" + a[2] + "”? (That is how we write it in English.)", answer: a[1],
      choices: K.shuffle(ch).map(function (x) { return { label: x[0], value: x[1] }; }), explain: "The " + a[1] + " " + a[0] + " says “" + a[2] + "”." };
  } });
  K.muteButton(K.$("as-tools"));
})();
