/* Times tables practice: pick a table (or all of them) and answer ten questions. */
(function () {
  var K = Kids, table = 2;
  function start() { K.$("tm-quiz").innerHTML = ""; K.stars(0);
    K.quiz({ box: "tm-quiz", rounds: 10, key: "times-" + table, make: function () {
      var a = table || K.rint(2, 10), b = K.rint(1, 10), ans = a * b, ch = [ans];
      while (ch.length < 4) { var c = ans + K.pick([-a, a, -1, 1, 2 * a, -2, 2, 10], 1)[0]; if (c > 0 && ch.indexOf(c) < 0) ch.push(c); }
      return { prompt: a + " × " + b + " = ?", answer: ans, choices: K.shuffle(ch).map(function (c) { return { label: String(c), value: c }; }), explain: a + " × " + b + " = " + ans + " (" + b + " groups of " + a + ")." };
    } }); }
  var row = K.$("tm-pick"); [2, 3, 4, 5, 6, 7, 8, 9, 10, 0].forEach(function (n) { var b = K.el("button", { type: "button", class: "kids-chip", "aria-pressed": String(n === 2) }, row, n ? "× " + n : "All mixed");
    b.addEventListener("click", function () { table = n; [].forEach.call(row.children, function (y) { y.setAttribute("aria-pressed", String(y === b)); }); start(); }); });
  K.muteButton(K.$("tm-tools")); start();
})();
