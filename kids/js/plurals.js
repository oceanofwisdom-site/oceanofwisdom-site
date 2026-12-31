/* Kids' Corner: plurals. */
(function () {
  var K = Kids;
  var P = [["cat", "cats"], ["box", "boxes"], ["bus", "buses"], ["baby", "babies"], ["leaf", "leaves"], ["mouse", "mice"], ["child", "children"], ["foot", "feet"], ["tooth", "teeth"], ["man", "men"], ["sheep", "sheep"], ["fish", "fish"], ["knife", "knives"], ["tomato", "tomatoes"], ["goose", "geese"], ["city", "cities"], ["dish", "dishes"], ["wolf", "wolves"]];
  function wrong(w) { var s = w[0]; return [s + "s", s + "es", s.replace(/y$/, "ies"), s.replace(/f$/, "ves").replace(/fe$/, "ves")].filter(function (x) { return x !== w[1]; }); }
  K.quiz({ box: "pl-quiz", rounds: 10, make: function () {
    var w = K.pick(P, 1)[0], set = {}; set[w[1]] = 1; wrong(w).forEach(function (x) { if (Object.keys(set).length < 3) set[x] = 1; });
    return { prompt: "One " + w[0] + ", two …?", answer: w[1], choices: K.shuffle(Object.keys(set)).map(function (v) { return { label: v, value: v }; }), explain: "One " + w[0] + ", two " + w[1] + "." };
  } });
  K.muteButton(K.$("pl-tools"));
})();
