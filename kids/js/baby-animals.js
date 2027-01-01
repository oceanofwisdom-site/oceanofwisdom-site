/* Kids' Corner: baby animals, with a picture of each baby. */
(function () {
  var K = Kids;
  var B = [["🐈", "cat", "kitten", "🐱"], ["🐕", "dog", "puppy", "🐶"], ["🐄", "cow", "calf", "🐮"], ["🐎", "horse", "foal", "🐴"], ["🐑", "sheep", "lamb", "🐑"], ["🐐", "goat", "kid", "🐐"], ["🐔", "hen", "chick", "🐥"], ["🦆", "duck", "duckling", "🐤"],
    ["🐸", "frog", "tadpole", null], ["🦁", "lion", "cub", "🦁"], ["🦘", "kangaroo", "joey", "🦘"], ["🦋", "butterfly", "caterpillar", "🐛"], ["🐻", "bear", "cub", "🐻"], ["🦢", "swan", "cygnet", "🦢"]];
  function pic(x) { return function (box) {
    if (x[3]) { box.textContent = x[3]; box.style.fontSize = x[2] === "kitten" || x[2] === "puppy" || x[2] === "chick" || x[2] === "duckling" || x[2] === "caterpillar" ? "2.4em" : "1.9em"; return; }   // babies drawn a little smaller than grown-ups
    var s = K.svg("svg", { viewBox: "0 0 100 64" }, box); K.svg("path", { d: "M58 32 q20 -16 38 -4 q-18 2 -38 10z", fill: "#4a6b2e" }, s); K.svg("ellipse", { cx: 44, cy: 32, rx: 18, ry: 14, fill: "#4a6b2e" }, s); K.svg("circle", { cx: 38, cy: 28, r: 3, fill: "#fff" }, s); K.svg("circle", { cx: 38, cy: 28, r: 1.5, fill: "#000" }, s);   // a tadpole
  }; }
  K.quiz({ box: "ba-quiz", rounds: 10, make: function () {
    var a = K.pick(B, 1)[0], others = K.shuffle(B.filter(function (x) { return x[2] !== a[2]; })).slice(0, 3);
    return { prompt: "What is a baby " + a[1] + " " + a[0] + " called?", answer: a[2], choices: K.shuffle([a].concat(others)).map(function (x) { return { label: x[2], value: x[2], pic: pic(x) }; }), explain: "A baby " + a[1] + " is called a " + a[2] + "." };
  } });
  K.muteButton(K.$("ba-tools"));
})();
