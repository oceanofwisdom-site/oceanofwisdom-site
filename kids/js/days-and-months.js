/* Kids' Corner: days and months. */
(function () {
  var K = Kids;
  var D = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], M = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var LEN = { January: 31, February: "28 (29 in a leap year)", March: 31, April: 30, May: 31, June: 30, July: 31, August: 31, September: 30, October: 31, November: 30, December: 31 };
  K.quiz({ box: "dm-quiz", rounds: 10, make: function (r) {
    var t = r % 3;
    if (t === 0) { var i = K.rint(0, 6), a = D[(i + 1) % 7]; return { prompt: "Which day comes after " + D[i] + "?", answer: a, choices: K.shuffle([a].concat(K.shuffle(D.filter(function (x) { return x !== a && x !== D[i]; })).slice(0, 3))).map(function (x) { return { label: x, value: x }; }), explain: "After " + D[i] + " comes " + a + "." }; }
    if (t === 1) { var j = K.rint(0, 11), b = M[(j + 1) % 12]; return { prompt: "Which month comes after " + M[j] + "?", answer: b, choices: K.shuffle([b].concat(K.shuffle(M.filter(function (x) { return x !== b && x !== M[j]; })).slice(0, 3))).map(function (x) { return { label: x, value: x }; }), explain: "After " + M[j] + " comes " + b + "." }; }
    var m = K.pick(M.filter(function (x) { return x !== "February"; }), 1)[0], n = LEN[m];
    return { prompt: "How many days are there in " + m + "?", answer: n, choices: [30, 31, 28].map(function (x) { return { label: String(x), value: x }; }), explain: m + " has " + n + " days." };
  } });
  K.muteButton(K.$("dm-tools"));
})();
