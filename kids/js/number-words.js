/* Kids' Corner: number words. */
(function () {
  var K = Kids;
  var ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"],
      TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
  function words(n) { return n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? "-" + ONES[n % 10] : ""); }
  K.quiz({ box: "nw-quiz", rounds: 10, make: function (r) {
    var n = K.rint(r < 4 ? 1 : 10, r < 4 ? 20 : 99), set = {}; set[n] = 1;
    while (Object.keys(set).length < 4) { var x = K.pick([n + 1, n - 1, n + 10, n - 10, (n % 10) * 10 + Math.floor(n / 10)], 1)[0]; if (x > 0 && x < 100) set[x] = 1; }
    var toWord = r % 2 === 1;
    return toWord ? { prompt: "How do we write " + n + " in words?", answer: n, choices: K.shuffle(Object.keys(set).map(Number)).map(function (v) { return { label: words(v), value: v }; }), explain: n + " is " + words(n) + "." }
      : { prompt: "Which number is “" + words(n) + "”?", answer: n, choices: K.shuffle(Object.keys(set).map(Number)).map(function (v) { return { label: String(v), value: v }; }), explain: words(n) + " is " + n + "." };
  } });
  K.muteButton(K.$("nw-tools"));
})();
