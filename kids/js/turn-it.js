/* Turn It: which shape is the same as this one, only turned round? The others are mirror images. */
(function () {
  var K = Kids, COLS = ["#e74c3c", "#2e86de", "#27ae60", "#8e44ad", "#e67e22", "#16a085"];
  var SHAPES = [[[0, 0], [1, 0], [2, 0], [2, 1]], [[0, 0], [0, 1], [1, 1], [1, 2]], [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2]], [[0, 0], [1, 0], [2, 0], [0, 1], [1, 2]],
    [[0, 1], [1, 1], [1, 0], [2, 0], [2, 2]], [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2], [2, 1]], [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2], [0, 2]].slice(0, 5), [[1, 0], [0, 1], [1, 1], [1, 2], [2, 2]]];
  function norm(s) { var mx = Math.min.apply(null, s.map(function (p) { return p[0]; })), my = Math.min.apply(null, s.map(function (p) { return p[1]; })); return s.map(function (p) { return [p[0] - mx, p[1] - my]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); }
  function rot(s) { return norm(s.map(function (p) { return [-p[1], p[0]]; })); }
  function mir(s) { return norm(s.map(function (p) { return [-p[0], p[1]]; })); }
  function key(s) { return JSON.stringify(norm(s)); }
  function rots(s) { var out = [norm(s)]; for (var i = 0; i < 3; i++) out.push(rot(out[out.length - 1])); return out; }
  var ok = SHAPES.filter(function (s) { var r = rots(s).map(key); return rots(mir(s)).every(function (m) { return r.indexOf(key(m)) < 0; }); });   // only shapes whose mirror image is really different
  function draw(box, s, col, size) {
    var svg = K.svg("svg", { viewBox: "-0.6 -0.6 4.2 4.2", style: "width:" + size + "px;height:" + size + "px;display:block;margin:0 auto" }, box);
    var mx = Math.max.apply(null, s.map(function (p) { return p[0]; })), my = Math.max.apply(null, s.map(function (p) { return p[1]; })), ox = (3 - mx) / 2, oy = (3 - my) / 2;
    s.forEach(function (p) { K.svg("rect", { x: p[0] + ox, y: p[1] + oy, width: 0.94, height: 0.94, rx: 0.15, fill: col, stroke: "rgba(0,0,0,.35)", "stroke-width": 0.06 }, svg); });
    return svg;
  }
  K.quiz({ box: "ti-quiz", rounds: 10, make: function () {
    var s = norm(K.pick(ok, 1)[0]), col = K.pick(COLS, 1)[0], r = rots(s), m = rots(mir(s));
    var right = r[K.rint(1, 3)], wrong = K.pick(m, 3), opts = K.shuffle([{ s: right, ok: 1 }].concat(wrong.map(function (w) { return { s: w, ok: 0 }; })));
    var choices = opts.map(function (o, i) { return { label: "Shape " + "ABCD"[i], value: o.ok ? "yes" : "no" + i, draw: o.s }; });
    return { prompt: "Which shape is the same as this one, just turned round?", answer: "yes", choices: choices,
      extra: function (box) { draw(box, s, col, 150); setTimeout(function () { [].forEach.call(box.parentNode.querySelectorAll(".kg-choice"), function (b, i) { if (!choices[i]) return; b.textContent = ""; b.classList.add("ti-opt"); draw(b, choices[i].draw, col, 90); b.setAttribute("aria-label", choices[i].label); }); }, 0); },
      praise: "Yes! That one is the same shape, turned round.", explain: "The others are mirror images: you would have to flip them over, not just turn them." };
  } });
  K.muteButton(K.$("ti-tools"));
})();
