/* Kids' Corner: even or odd. */
(function () {
  var K = Kids;
  K.quiz({ box: "eo-quiz", rounds: 10, make: function (r) {
    var n = K.rint(1, r < 5 ? 12 : 40), ans = n % 2 ? "odd" : "even";
    return { prompt: "Is " + n + " even or odd?", answer: ans,
      extra: function (box) { if (n > 20) return; var p = K.el("p", { class: "kg-pairs", "aria-hidden": "true" }, box); for (var i = 0; i < n; i += 2) K.el("span", {}, p, i + 1 < n ? "●●" : "●"); },
      choices: [{ label: "Even", value: "even" }, { label: "Odd", value: "odd" }],
      explain: n + " is " + ans + (ans === "even" ? ": every dot has a partner." : ": one dot is left without a partner.") };
  } });
  K.muteButton(K.$("eo-tools"));
})();
