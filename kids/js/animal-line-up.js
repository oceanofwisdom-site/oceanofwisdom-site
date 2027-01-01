/* Animal Line-Up: read the clues and put the animals on the bench in the right order. A logic puzzle. */
(function () {
  var K = Kids, box = K.$("al-box"), ZOO = ["🐘", "🐅", "🐒", "🐄", "🦚", "🐢", "🐸", "🐇", "🦒", "🐐"], NAME = { "🐘": "elephant", "🐅": "tiger", "🐒": "monkey", "🐄": "cow", "🦚": "peacock", "🐢": "tortoise", "🐸": "frog", "🐇": "rabbit", "🦒": "giraffe", "🐐": "goat" };
  var n = 3, ans = [], seat = [], clues = [], pick = null, solved = 0;
  function perms(a) { if (a.length < 2) return [a]; var out = []; a.forEach(function (x, i) { perms(a.slice(0, i).concat(a.slice(i + 1))).forEach(function (p) { out.push([x].concat(p)); }); }); return out; }
  function test(c, p) {                                     // is clue c true for the order p?
    var i = p.indexOf(c.a), j = c.b ? p.indexOf(c.b) : -1;
    switch (c.t) { case "left": return i === 0; case "right": return i === p.length - 1; case "next": return Math.abs(i - j) === 1;
      case "before": return i < j; case "notnext": return Math.abs(i - j) !== 1; case "mid": return i === 1 && p.length === 3; case "pos": return i === c.k; }
  }
  function say(c) {
    var a = "the " + NAME[c.a], b = c.b ? "the " + NAME[c.b] : "";
    return { left: cap(a) + " sits at the far left.", right: cap(a) + " sits at the far right.", next: cap(a) + " sits next to " + b + ".", before: cap(a) + " sits somewhere to the left of " + b + ".",
      notnext: cap(a) + " does not sit next to " + b + ".", mid: cap(a) + " sits in the middle.", pos: cap(a) + " sits in seat " + (c.k + 1) + "." }[c.t];
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function make() {
    var an = K.pick(ZOO, n); ans = K.shuffle(an); seat = ans.map(function () { return null; }); pick = null;
    var all = perms(ans.slice()), pool = [];
    an.forEach(function (a) { ["left", "right"].forEach(function (t) { pool.push({ t: t, a: a }); }); if (n === 3) pool.push({ t: "mid", a: a });
      an.forEach(function (b) { if (a !== b) ["next", "before", "notnext"].forEach(function (t) { pool.push({ t: t, a: a, b: b }); }); }); });
    pool = K.shuffle(pool.filter(function (c) { return test(c, ans); }));
    clues = []; var left = all;
    for (var i = 0; i < pool.length && left.length > 1; i++) { var c = pool[i], nl = left.filter(function (p) { return test(c, p); }); if (nl.length < left.length) { clues.push(c); left = nl; } }
    draw(); K.msg("Read the clues. Tap an animal, then tap a seat on the bench.");
  }
  function draw() {
    box.innerHTML = "";
    var cl = K.el("ol", { class: "al-clues" }, box); clues.forEach(function (c) { K.el("li", {}, cl, say(c)); });
    var bench = K.el("div", { class: "al-bench" }, box);
    seat.forEach(function (a, i) { var b = K.el("button", { type: "button", class: "al-seat" + (a ? " full" : "") }, bench, a || String(i + 1)); b.setAttribute("aria-label", a ? NAME[a] + " in seat " + (i + 1) : "empty seat " + (i + 1));
      b.addEventListener("click", function () { if (pick) { var old = seat.indexOf(pick); if (old >= 0) seat[old] = null; seat[i] = pick; pick = null; K.click(); draw(); } else if (seat[i]) { pick = seat[i]; seat[i] = null; draw(); } }); });
    var tray = K.el("div", { class: "al-tray" }, box);
    ans.slice().sort().forEach(function (a) { if (seat.indexOf(a) >= 0) return; var b = K.el("button", { type: "button", class: "al-animal" + (pick === a ? " on" : "") }, tray, a); b.setAttribute("aria-label", NAME[a]);
      b.addEventListener("click", function () { pick = a; K.click(); draw(); }); });
    var row = K.el("p", { class: "kg-row" }, box), chk = K.el("button", { type: "button", class: "kids-btn" }, row, "✔ Check");
    chk.addEventListener("click", check);
  }
  function check() {
    if (seat.indexOf(null) >= 0) { K.msg("Put every animal on a seat first."); return; }
    var bad = clues.filter(function (c) { return !test(c, seat); });
    if (!bad.length) { solved++; K.stars(Math.min(3, solved)); K.cheer(); K.msg("Every clue is true! 🎉 " + (n < 4 ? "Try 4 animals for a harder puzzle." : "Press New puzzle for another.")); }
    else { K.bad(); K.msg("Not yet: this clue is not true — " + say(bad[0])); }
  }
  [].forEach.call(document.querySelectorAll("[data-n]"), function (b) { b.addEventListener("click", function () { n = +b.dataset.n; [].forEach.call(document.querySelectorAll("[data-n]"), function (x) { x.setAttribute("aria-pressed", String(x === b)); }); make(); }); });
  K.$("al-new").addEventListener("click", make);
  make(); K.muteButton(K.$("al-tools"));
})();
