/* Spot the difference: the two pictures look the same, but five things are different. Tap them in the right-hand picture. */
(function () {
  var K = Kids, A = K.$("sd-a"), B = K.$("sd-b"), items, diffs, found, tries;
  var EMO = ["🌳", "🏠", "🐄", "🌼", "☀️", "🐦", "🪁", "🐕", "🚲", "🍎", "🌷", "🐈", "⛵", "🦋", "🍄", "🐢"];
  function make() { items = []; var spots = K.shuffle([[80, 90], [210, 80], [340, 100], [460, 80], [100, 210], [230, 200], [360, 220], [480, 210], [90, 330], [220, 320], [350, 340], [480, 330]]);
    spots.forEach(function (p, i) { items.push({ x: p[0], y: p[1], e: EMO[i], s: 1, c: null }); });
    diffs = K.shuffle(items.map(function (_, i) { return i; })).slice(0, 5).map(function (i, k) { return { i: i, kind: ["gone", "swap", "big", "flip", "swap"][k] }; }); found = {}; tries = 0; draw(); K.stars(0); K.msg("Find the 5 differences. Tap them in the right-hand picture."); }
  function pic(svg, right) { svg.innerHTML = ""; K.svg("rect", { x: 0, y: 0, width: 560, height: 400, rx: 16, fill: "#dff3ff" }, svg); K.svg("rect", { x: 0, y: 270, width: 560, height: 130, fill: "#a9dc8a" }, svg);
    items.forEach(function (it, i) { var d = right && diffs.filter(function (x) { return x.i === i; })[0], e = it.e, sz = 46, tr = "";
      if (d) { if (d.kind === "gone") return; if (d.kind === "swap") e = EMO[(EMO.indexOf(it.e) + 8) % EMO.length]; if (d.kind === "big") sz = 70; if (d.kind === "flip") tr = "translate(" + (2 * it.x) + ",0) scale(-1,1)"; }
      K.svg("text", { x: it.x, y: it.y + 16, "text-anchor": "middle", "font-size": sz, transform: tr }, svg, e); });
    if (right) diffs.forEach(function (d) { if (found[d.i]) { var it = items[d.i]; K.svg("circle", { cx: it.x, cy: it.y, r: 42, fill: "none", stroke: "#d0213a", "stroke-width": 5 }, svg); } }); }
  function draw() { pic(A, false); pic(B, true); }
  B.addEventListener("pointerdown", function (e) { var r = B.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 560, y = (e.clientY - r.top) / r.height * 400;
    var hit = diffs.filter(function (d) { var it = items[d.i]; return !found[d.i] && Math.hypot(it.x - x, it.y - y) < 48; })[0]; tries++;
    if (hit) { found[hit.i] = 1; K.good(); var n = Object.keys(found).length; draw(); if (n === 5) { K.msg("You found all 5 differences! 🎉"); K.stars(tries <= 7 ? 3 : tries <= 11 ? 2 : 1); K.cheer(); } else K.msg("Yes! " + (5 - n) + " more to find."); }
    else { K.bad(); K.msg("Not there. Look again carefully."); } });
  K.$("sd-new").addEventListener("click", make); K.muteButton(K.$("sd-tools")); make();
})();
