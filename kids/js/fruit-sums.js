/* Fruit Sums: each fruit stands for a number. Use the first sums to work out the last one. */
(function () {
  var K = Kids, F = ["🍎", "🍌", "🍇", "🥭", "🍓", "🍊", "🍍", "🥥"];
  K.quiz({ box: "fs-quiz", rounds: 10, make: function (r) {
    var fr = K.pick(F, 3), a = K.rint(1, r < 4 ? 5 : 9), b = K.rint(1, r < 4 ? 5 : 9), c = K.rint(1, r < 4 ? 5 : 9), lines, ans;
    if (b < c) { var t0 = b; b = c; c = t0; }                      // keep every answer a whole number of zero or more
    if (r < 4) { lines = [[fr[0] + " + " + fr[0], 2 * a], [fr[0] + " + " + fr[1], a + b]]; ans = b + b; lines.push([fr[1] + " + " + fr[1], "?"]); }
    else if (r < 7) { lines = [[fr[0] + " + " + fr[0] + " + " + fr[0], 3 * a], [fr[0] + " + " + fr[1], a + b], [fr[1] + " + " + fr[2], b + c]]; ans = a + b + c; lines.push([fr[0] + " + " + fr[1] + " + " + fr[2], "?"]); }
    else { lines = [[fr[0] + " + " + fr[0], 2 * a], [fr[0] + " × " + fr[1], a * b], [fr[1] + " − " + fr[2], b - c]]; ans = a + b * c; lines.push([fr[0] + " + " + fr[1] + " × " + fr[2], "?"]); }
    var ch = [ans]; while (ch.length < 4) { var w = ans + K.rint(-4, 4); if (w >= 0 && ch.indexOf(w) < 0) ch.push(w); }
    return { prompt: "Each fruit is a number. What is the last answer?", answer: ans, choices: K.shuffle(ch).map(function (v) { return { label: String(v), value: v }; }),
      extra: function (box) { var t = K.el("div", { class: "fs-sums" }, box); lines.forEach(function (l) { var row = K.el("div", { class: "fs-row" + (l[1] === "?" ? " ask" : "") }, t); K.el("span", { class: "fs-l" }, row, l[0]); K.el("span", {}, row, "="); K.el("b", {}, row, String(l[1])); }); },
      praise: "Yes! " + fr[0] + " = " + a + ", " + fr[1] + " = " + b + (r >= 4 ? ", " + fr[2] + " = " + c : "") + ".",
      explain: fr[0] + " = " + a + ", " + fr[1] + " = " + b + (r >= 4 ? ", " + fr[2] + " = " + c : "") + ", so the answer is " + ans + (r >= 7 ? " (multiply first, then add)." : ".") };
  } });
  K.muteButton(K.$("fs-tools"));
})();
