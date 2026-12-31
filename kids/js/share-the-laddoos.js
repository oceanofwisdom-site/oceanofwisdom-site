/* Kids' Corner: share the laddoos. */
(function () {
  var K = Kids;
  K.quiz({ box: "sl-quiz", rounds: 10, make: function (r) {
    var k = K.rint(2, r < 5 ? 4 : 6), each = K.rint(1, r < 5 ? 5 : 8), n = k * each, set = {}; set[each] = 1;
    while (Object.keys(set).length < 4) { var x = each + K.rint(-2, 3); if (x > 0) set[x] = 1; }
    return { prompt: n + " laddoos are shared equally by " + k + " friends. How many does each friend get?", answer: each,
      extra: function (box) { var p = K.el("p", { class: "kg-pics", "aria-hidden": "true" }, box); for (var i = 0; i < n; i++) K.el("span", {}, p, "🟠"); var q = K.el("p", { class: "kg-pics", "aria-hidden": "true" }, box); for (i = 0; i < k; i++) K.el("span", {}, q, "🧒"); },
      choices: K.shuffle(Object.keys(set).map(Number)).map(function (v) { return { label: String(v), value: v }; }),
      explain: n + " shared by " + k + " is " + each + " each, because " + k + " × " + each + " = " + n + "." };
  } });
  K.muteButton(K.$("sl-tools"));
})();
