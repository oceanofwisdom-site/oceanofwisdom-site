/* Guess the instrument: listen to a real recording from the Music Lab and pick its name. */
(function () {
  var K = Kids;
  var EASY = [["bansuri", 67, "Bansuri (flute)"], ["tabla", 5, "Tabla"], ["sitar", 62, "Sitar"], ["piano", 60, "Piano"], ["violin", 69, "Violin"], ["trumpet", 67, "Trumpet"], ["harmonium", 60, "Harmonium"], ["dhol", 3, "Dhol"], ["guitar", 60, "Guitar"], ["shankhu", 0, "Shankhu (conch)"]];
  var HARD = EASY.concat([["shehnai", 67, "Shehnai"], ["nadaswaram", 69, "Nadaswaram"], ["mridangam", 0, "Mridangam"], ["chenda", 0, "Chenda"], ["tanpura", 49, "Tanpura"], ["cello", 48, "Cello"], ["flute", 72, "Western flute"], ["clarinet", 60, "Clarinet"], ["erhu", 69, "Erhu"], ["koto", 64, "Koto"], ["didgeridoo", 0, "Didgeridoo"], ["harp", 64, "Harp"], ["marimba", 64, "Marimba"], ["accordion", 60, "Accordion"], ["bagpipe", 67, "Bagpipe"], ["madal", 0, "Madal"]]);
  var level = "easy";
  function start() {
    var list = level === "easy" ? EASY : HARD, order = K.shuffle(list);
    K.$("gi-quiz").innerHTML = ""; K.stars(0);
    K.quiz({ box: "gi-quiz", rounds: 10, key: "guess-instrument-" + level, make: function (r) {
      var ans = order[r % order.length], others = K.pick(list.filter(function (x) { return x !== ans; }), 3);
      var play = function () { K.playInst(ans[0], ans[1], 0.9, 1.6); };
      setTimeout(play, 250);
      return { prompt: "Which instrument is this?", answer: ans[2], choices: K.shuffle([ans].concat(others)).map(function (x) { return { label: x[2], value: x[2], pic: K.instPic(x[0]) }; }),
        extra: function (box) { var b = K.el("button", { type: "button", class: "kids-btn alt" }, box, "🔊 Play the sound again"); b.addEventListener("click", play); } };
    } });
  }
  [].forEach.call(document.querySelectorAll("[data-level]"), function (b) { b.addEventListener("click", function () { level = b.getAttribute("data-level"); [].forEach.call(document.querySelectorAll("[data-level]"), function (x) { x.setAttribute("aria-pressed", String(x === b)); }); start(); }); });
  K.muteButton(K.$("gi-tools"));
  start();
})();
