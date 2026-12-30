/* Colour mixing: what colour do you get when you mix two paints? */
(function () {
  var K = Kids, P = { red: "#d9443a", yellow: "#f2c230", blue: "#2a6fb0", orange: "#e8862e", green: "#3f9a3c", purple: "#7a4fa8", pink: "#f29ab8", white: "#ffffff", grey: "#9a9a9a", black: "#222222", "light blue": "#9ccbf0", brown: "#8a5a2a" };
  var MIX = [["red", "yellow", "orange"], ["yellow", "blue", "green"], ["red", "blue", "purple"], ["red", "white", "pink"], ["black", "white", "grey"], ["blue", "white", "light blue"]];
  function blob(c, parent) { var s = K.el("span", { role: "img", "aria-label": c + " paint" }, parent); s.style.display = "inline-block"; s.style.width = "70px"; s.style.height = "70px"; s.style.borderRadius = "50% 46% 52% 44%"; s.style.background = P[c]; s.style.border = "3px solid #3a2a08"; s.style.verticalAlign = "middle"; s.style.margin = "0 .3em"; return s; }
  K.quiz({ box: "cx-quiz", rounds: 10, make: function (r) { var m = MIX[r % MIX.length], opts = [m[2]];
    while (opts.length < 4) { var o = K.pick(Object.keys(P), 1)[0]; if (opts.indexOf(o) < 0 && o !== m[0] && o !== m[1]) opts.push(o); }
    return { prompt: m[0] + " + " + m[1] + " = ?", answer: m[2], choices: K.shuffle(opts).map(function (o) { return { label: o, value: o, html: '<span style="display:inline-block;width:1.4em;height:1.4em;border-radius:50%;vertical-align:middle;border:2px solid #3a2a08;background:' + P[o] + '"></span> ' + o }; }),
      extra: function (box) { var d = K.el("div", {}, box); blob(m[0], d); K.el("span", {}, d, " + ").style.fontSize = "2em"; blob(m[1], d); }, explain: "Mixing " + m[0] + " and " + m[1] + " paint makes " + m[2] + "." }; } });
  K.muteButton(K.$("cx-tools"));
})();
