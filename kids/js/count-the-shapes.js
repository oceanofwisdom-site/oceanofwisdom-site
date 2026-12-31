/* Kids' Corner: count the shapes. */
(function () {
  var K = Kids;
  var S = [["🔺", "triangles"], ["🟦", "squares"], ["🟢", "circles"], ["⭐", "stars"], ["❤️", "hearts"]];
  K.quiz({ box: "cs-quiz", rounds: 10, make: function (r) {
    var want = K.pick(S, 1)[0], n = K.rint(2, r < 5 ? 6 : 10), list = [], set = {};
    for (var i = 0; i < n; i++) list.push(want[0]); for (i = 0; i < K.rint(4, 9); i++) list.push(K.pick(S.filter(function (x) { return x !== want; }), 1)[0][0]);
    list = K.shuffle(list); set[n] = 1; while (Object.keys(set).length < 4) { var x = n + K.rint(-2, 2); if (x > 0) set[x] = 1; }
    return { prompt: "How many " + want[1] + " can you see?", answer: n,
      extra: function (box) { var p = K.el("p", { class: "kg-pics big", "aria-hidden": "true" }, box); list.forEach(function (e) { K.el("span", {}, p, e); }); },
      choices: K.shuffle(Object.keys(set).map(Number)).map(function (v) { return { label: String(v), value: v }; }),
      explain: "There are " + n + " " + want[1] + "." };
  } });
  K.muteButton(K.$("cs-tools"));
})();
