/* Kids' Corner: wet or dry waste. */
(function () {
  var K = Kids;
  var W = [["🍌", "banana peel", "wet"], ["🥚", "egg shells", "wet"], ["🍂", "dry leaves", "wet"], ["🍞", "old bread", "wet"], ["🥬", "vegetable peels", "wet"], ["☕", "used tea leaves", "wet"], ["🍉", "watermelon rind", "wet"],
    ["📰", "newspaper", "dry"], ["🧴", "plastic bottle", "dry"], ["🥫", "metal can", "dry"], ["📦", "cardboard box", "dry"], ["🍾", "glass bottle", "dry"], ["🛍️", "plastic bag", "dry"], ["👕", "old cloth", "dry"]];
  K.quiz({ box: "ww-quiz", rounds: 10, make: function () {
    var w = K.pick(W, 1)[0];
    return { prompt: "Where does the " + w[1] + " " + w[0] + " go?", answer: w[2], choices: [{ label: "🟢 Wet waste (it rots)", value: "wet" }, { label: "🔵 Dry waste (it does not rot)", value: "dry" }],
      explain: w[2] === "wet" ? "The " + w[1] + " rots away, so it is wet waste. It can become compost for plants." : "The " + w[1] + " does not rot, so it is dry waste. Things like it can often be recycled." };
  } });
  K.muteButton(K.$("ww-tools"));
})();
