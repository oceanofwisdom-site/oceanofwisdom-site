/* What's Missing? Look at the tray, remember everything on it, then find the one thing that was taken away. */
(function () {
  var K = Kids, box = K.$("wm-box"), go = K.$("wm-go");
  var THINGS = Array.from("🥭🍌🍇🍎🍉🥕🌽🐘🐅🐒🐢🐸🦚🐝🚲🛺✈️🚂⚽🪁🎈🥁🎺🪔📖🕰️🪑🧽🌻🌙⭐🌈🍪🧸🪀🎨");
  var round = 0, score = 0, ROUNDS = 10, busy = false;
  function size(r) { return Math.min(8, 4 + Math.floor(r / 2)); }
  function show(items, hideAt) {
    box.innerHTML = ""; var g = K.el("div", { class: "kg-grid wm-tray" }, box); g.style.gridTemplateColumns = "repeat(" + Math.min(4, items.length) + ",1fr)";
    items.forEach(function (it, i) { var c = K.el("div", { class: "kg-cell wm-item" + (i === hideAt ? " gone" : "") }, g, i === hideAt ? "❔" : it); c.setAttribute("aria-label", i === hideAt ? "empty" : it); });
    return g;
  }
  function next() {
    if (round >= ROUNDS) { var st = score >= 9 ? 3 : score >= 7 ? 2 : score >= 5 ? 1 : 0; K.stars(st); if (st >= 2) K.cheer();
      var b = K.best("whats-missing", score); K.msg("You found " + score + " of " + ROUNDS + "! Best: " + b + "."); go.textContent = "Play again"; go.hidden = false; return; }
    var n = size(round), items = K.pick(THINGS, n), miss = K.rint(0, n - 1), secs = 3 + Math.floor(n / 3);
    busy = true; show(items, -1); K.msg("Round " + (round + 1) + " of " + ROUNDS + ": remember these " + n + " things! (" + secs + " seconds)");
    var left = secs, tm = setInterval(function () { left--; if (left > 0) K.msg("Remember them… " + left); }, 1000);
    setTimeout(function () {
      clearInterval(tm); var rest = items.slice(), gone = rest[miss];
      // mix the others up, so the child remembers the things and not only their places
      var mixed = K.shuffle(rest.filter(function (x, i) { return i !== miss; })); mixed.splice(K.rint(0, mixed.length), 0, "?");
      show(mixed.map(function (x) { return x === "?" ? "❔" : x; }), -1);
      K.msg("One thing has gone! Which one is missing?");
      var wrong = K.pick(THINGS.filter(function (t) { return items.indexOf(t) < 0; }), 1).concat(K.pick(rest.filter(function (x, i) { return i !== miss; }), 2));
      var ch = K.el("div", { class: "kg-choices" }, box);
      K.shuffle([gone].concat(wrong)).forEach(function (c) {
        var b = K.el("button", { type: "button", class: "kg-choice" }, ch, c);
        b.addEventListener("click", function () {
          if (!busy) return; busy = false;
          if (c === gone) { score++; b.classList.add("right"); K.good(); K.msg("Yes! The " + gone + " was missing. ⭐ " + score); }
          else { b.classList.add("wrong"); [].forEach.call(ch.children, function (x) { if (x.textContent === gone) x.classList.add("right"); }); K.bad(); K.msg("Not quite: the " + gone + " was missing."); }
          round++; setTimeout(next, 1500);
        });
      });
    }, secs * 1000);
  }
  go.addEventListener("click", function () { go.hidden = true; round = 0; score = 0; K.stars(0); next(); });
  K.msg("Press Start. Remember everything on the tray, then find what has gone.");
  K.muteButton(K.$("wm-tools"));
})();
