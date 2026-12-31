/* Make ten (number bonds): which number joins this one to make 10 (or 5, or 20)? Ten-frames help. */
(function () {
  var K = Kids, total = 10;
  function frame(box, a, t) { var d = K.el("div", { role: "img", "aria-label": a + " filled, " + (t - a) + " empty" }, box); d.style.display = "grid"; d.style.gridTemplateColumns = "repeat(5,2.2em)"; d.style.gap = ".25em"; d.style.margin = ".5em 0";
    for (var i = 0; i < t; i++) { var c = K.el("span", {}, d, i < a ? "🪔" : ""); c.style.border = "2px solid #b8892a"; c.style.borderRadius = "8px"; c.style.height = "2.2em"; c.style.display = "flex"; c.style.alignItems = "center"; c.style.justifyContent = "center"; c.style.fontSize = "1.3em"; } }
  function start() { K.$("nb-quiz").innerHTML = ""; K.stars(0);
    K.quiz({ box: "nb-quiz", rounds: 10, key: "bonds-" + total, make: function () { var a = K.rint(1, total - 1), ans = total - a, ch = [ans];
      while (ch.length < 4) { var c = K.rint(0, total); if (ch.indexOf(c) < 0) ch.push(c); }
      return { prompt: a + " and how many make " + total + "?", answer: ans, choices: K.shuffle(ch).map(function (c) { return { label: String(c), value: c }; }), extra: function (box) { frame(box, a, total); }, explain: a + " + " + ans + " = " + total + ". Count the empty boxes!" }; } }); }
  [].forEach.call(document.querySelectorAll("[data-t]"), function (x) { x.addEventListener("click", function () { total = +x.getAttribute("data-t"); [].forEach.call(document.querySelectorAll("[data-t]"), function (y) { y.setAttribute("aria-pressed", String(y === x)); }); start(); }); });
  K.muteButton(K.$("nb-tools")); start();
})();
