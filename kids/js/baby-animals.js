/* Kids' Corner: baby animals. */
(function () {
  var K = Kids;
  var B = [["🐈", "cat", "kitten"], ["🐕", "dog", "puppy"], ["🐄", "cow", "calf"], ["🐎", "horse", "foal"], ["🐑", "sheep", "lamb"], ["🐐", "goat", "kid"], ["🐔", "hen", "chick"], ["🦆", "duck", "duckling"], ["🐸", "frog", "tadpole"], ["🦁", "lion", "cub"], ["🦘", "kangaroo", "joey"], ["🦋", "butterfly", "caterpillar"], ["🐻", "bear", "cub"], ["🦢", "swan", "cygnet"]];
  K.quiz({ box: "ba-quiz", rounds: 10, make: function () {
    var a = K.pick(B, 1)[0], others = K.shuffle(B.filter(function (x) { return x[2] !== a[2]; })).slice(0, 3);
    return { prompt: "What is a baby " + a[1] + " " + a[0] + " called?", answer: a[2], choices: K.shuffle([a].concat(others)).map(function (x) { return { label: x[2], value: x[2] }; }), explain: "A baby " + a[1] + " is called a " + a[2] + "." };
  } });
  K.muteButton(K.$("ba-tools"));
})();
