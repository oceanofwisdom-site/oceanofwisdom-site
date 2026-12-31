/* Bigger or smaller: which number is bigger? Then which sign goes between them: <, > or =. */
(function () {
  var K = Kids, max = 10, mode = "bigger";
  function start() { K.$("bs-quiz").innerHTML = ""; K.stars(0);
    K.quiz({ box: "bs-quiz", rounds: 10, key: "bigger-" + mode + max, make: function () { var a = K.rint(0, max), b = K.rint(0, max);
      if (mode === "bigger") { while (b === a) b = K.rint(0, max); var big = Math.max(a, b); return { prompt: "Which number is bigger?", answer: big, choices: [{ label: String(a), value: a }, { label: String(b), value: b }], explain: big + " is bigger than " + Math.min(a, b) + "." }; }
      if (Math.random() < 0.2) b = a; var s = a < b ? "<" : a > b ? ">" : "=";
      return { prompt: a + "  ?  " + b, answer: s, choices: [{ label: "<", value: "<" }, { label: "=", value: "=" }, { label: ">", value: ">" }], explain: a + " " + s + " " + b + (s === "<" ? ": " + a + " is less than " + b + "." : s === ">" ? ": " + a + " is more than " + b + "." : ": they are the same.") }; } }); }
  [].forEach.call(document.querySelectorAll("[data-mode]"), function (x) { x.addEventListener("click", function () { var v = x.getAttribute("data-mode").split(","); mode = v[0]; max = +v[1]; [].forEach.call(document.querySelectorAll("[data-mode]"), function (y) { y.setAttribute("aria-pressed", String(y === x)); }); start(); }); });
  K.muteButton(K.$("bs-tools")); start();
})();
