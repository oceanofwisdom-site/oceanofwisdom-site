/* Word search: find the hidden words. Tap the first letter of a word, then its last letter. */
(function () {
  var K = Kids, box = K.$("wsr-grid"), N = 8, grid, words, found, first = null;
  var LISTS = { Animals: ["CAT", "DOG", "COW", "LION", "GOAT", "DUCK", "BEAR", "FROG", "FISH", "OWL"], Fruits: ["MANGO", "APPLE", "PEAR", "PLUM", "LIME", "FIG", "KIWI", "GUAVA"], Colours: ["RED", "BLUE", "PINK", "GOLD", "GREEN", "GREY", "TEAL"], Weather: ["SUN", "RAIN", "WIND", "SNOW", "FOG", "STORM", "CLOUD"] };
  function make(list) { for (var tries = 0; tries < 200; tries++) { var g = [], ok = true, place = [], ws = K.shuffle(list.slice()).slice(0, 5);
      for (var i = 0; i < N * N; i++) g.push("");
      for (var w = 0; w < ws.length && ok; w++) { var word = ws[w], done = false; for (var t = 0; t < 80 && !done; t++) { var dir = K.pick([[0, 1], [1, 0], [1, 1]], 1)[0], r = K.rint(0, N - 1 - dir[0] * (word.length - 1)), c = K.rint(0, N - 1 - dir[1] * (word.length - 1)), fit = true;
          for (var k = 0; k < word.length; k++) { var v = g[(r + dir[0] * k) * N + c + dir[1] * k]; if (v && v !== word[k]) { fit = false; break; } }
          if (fit) { for (k = 0; k < word.length; k++) g[(r + dir[0] * k) * N + c + dir[1] * k] = word[k]; place.push({ w: word, r: r, c: c, d: dir }); done = true; } } if (!done) ok = false; }
      if (ok) { for (i = 0; i < g.length; i++) if (!g[i]) g[i] = "ABCDEFGHIJKLMNOPRSTUWY"[K.rint(0, 21)]; return { g: g, p: place }; } } }
  function cellsOf(p) { var a = []; for (var k = 0; k < p.w.length; k++) a.push((p.r + p.d[0] * k) * N + p.c + p.d[1] * k); return a; }
  function start(name) { var m = make(LISTS[name]); grid = m.g; words = m.p; found = {}; first = null; K.stars(0); draw(); K.msg("Find the " + words.length + " words. Tap the first letter, then the last letter."); }
  function draw() { box.innerHTML = ""; box.style.gridTemplateColumns = "repeat(" + N + ",1fr)";
    var got = {}; words.forEach(function (p) { if (found[p.w]) cellsOf(p).forEach(function (i) { got[i] = 1; }); });
    grid.forEach(function (L, i) { var b = K.el("button", { type: "button", class: "kg-cell small" + (got[i] ? " done" : "") + (first === i ? " down" : ""), "aria-label": L }, box, L); b.addEventListener("click", function () { tap(i); }); });
    var list = K.$("wsr-words"); list.innerHTML = ""; words.forEach(function (p) { K.el("span", { class: "wsr-w" + (found[p.w] ? " got" : "") }, list, p.w); }); }
  function tap(i) { if (first === null) { first = i; draw(); return; }
    var hit = words.filter(function (p) { var c = cellsOf(p); return !found[p.w] && ((c[0] === first && c[c.length - 1] === i) || (c[0] === i && c[c.length - 1] === first)); })[0];
    first = null; if (hit) { found[hit.w] = 1; K.good(); var n = Object.keys(found).length; K.msg("You found " + hit.w + "! " + (words.length - n) + " to go."); if (n === words.length) { K.msg("You found all the words! 🎉"); K.stars(3); K.cheer(); } } else { K.bad(); K.msg("That is not one of the words. Tap the first letter, then the last."); } draw(); }
  var tr = K.$("wsr-lists"); Object.keys(LISTS).forEach(function (n, i) { var b = K.el("button", { type: "button", class: "kids-chip", "aria-pressed": String(i === 0) }, tr, n); b.addEventListener("click", function () { [].forEach.call(tr.children, function (x) { x.setAttribute("aria-pressed", String(x === b)); }); start(n); }); });
  K.muteButton(K.$("wsr-tools")); start("Animals");
})();
