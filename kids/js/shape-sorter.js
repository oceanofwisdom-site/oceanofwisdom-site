/* Shape sorter: tap a shape, then tap the hole it fits in. */
(function () {
  var K = Kids, svg = K.$("ss-board"), SH = ["circle", "square", "triangle", "star", "heart", "pentagon", "diamond", "moon"], COL = ["#d9443a", "#e0802e", "#f2c12e", "#3c831b", "#2a9d8f", "#2a7fb0", "#7a5ab0", "#e86aa8"], holes, pieces, pick = null, done, level = 4;
  function path(k, x, y, r) { switch (k) {
      case "circle": return ["circle", { cx: x, cy: y, r: r }];
      case "square": return ["rect", { x: x - r * 0.85, y: y - r * 0.85, width: r * 1.7, height: r * 1.7 }];
      case "triangle": return ["polygon", { points: [x, y - r, x + r, y + r * 0.8, x - r, y + r * 0.8].join(" ") }];
      case "diamond": return ["polygon", { points: [x, y - r, x + r * 0.8, y, x, y + r, x - r * 0.8, y].join(" ") }];
      case "pentagon": var p = []; for (var i = 0; i < 5; i++) { var a = -Math.PI / 2 + i * 2 * Math.PI / 5; p.push(x + r * Math.cos(a), y + r * Math.sin(a)); } return ["polygon", { points: p.join(" ") }];
      case "star": var s = []; for (i = 0; i < 10; i++) { var b = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; s.push(x + rr * Math.cos(b), y + rr * Math.sin(b)); } return ["polygon", { points: s.join(" ") }];
      case "heart": return ["path", { d: "M" + x + " " + (y + r * 0.9) + " C" + (x - r * 1.6) + " " + (y - r * 0.2) + " " + (x - r * 0.6) + " " + (y - r * 1.3) + " " + x + " " + (y - r * 0.4) + " C" + (x + r * 0.6) + " " + (y - r * 1.3) + " " + (x + r * 1.6) + " " + (y - r * 0.2) + " " + x + " " + (y + r * 0.9) + " Z" }];
      default: return ["path", { d: "M" + (x + r * 0.3) + " " + (y - r) + " A" + r + " " + r + " 0 1 0 " + (x + r * 0.3) + " " + (y + r) + " A" + (r * 0.75) + " " + (r * 0.75) + " 0 1 1 " + (x + r * 0.3) + " " + (y - r) + " Z" }]; } }
  function start() { var ks = K.shuffle(SH.slice()).slice(0, level); holes = K.shuffle(ks.slice()); pieces = K.shuffle(ks.slice()); pick = null; done = {}; K.stars(0); draw(); K.msg("Tap a shape, then tap the hole where it fits."); }
  function draw() { svg.innerHTML = ""; K.svg("rect", { x: 0, y: 0, width: 600, height: 440, rx: 20, fill: "#c98f4b" }, svg); K.svg("rect", { x: 20, y: 20, width: 560, height: 180, rx: 16, fill: "#a8763e" }, svg);
    var w = 560 / holes.length; holes.forEach(function (k, i) { var x = 20 + w * (i + 0.5), sp = path(k, x, 110, 45), a = sp[1]; a.fill = done[k] ? COL[SH.indexOf(k)] : "#4a2f14"; a.stroke = "#2a1a08"; a["stroke-width"] = 3; a.tabindex = 0; a.role = "button"; a["aria-label"] = "Hole: " + k;
      var el = K.svg(sp[0], a, svg); el.style.cursor = "pointer"; el.addEventListener("click", function () { drop(k); }); el.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); drop(k); } }); });
    pieces.forEach(function (k, i) { if (done[k]) return; var x = 20 + w * (i + 0.5), sp = path(k, x, 330, 42), a = sp[1]; a.fill = COL[SH.indexOf(k)]; a.stroke = pick === k ? "#fff" : "#2a1a08"; a["stroke-width"] = pick === k ? 6 : 3; a.tabindex = 0; a.role = "button"; a["aria-label"] = "Shape: " + k;
      var el = K.svg(sp[0], a, svg); el.style.cursor = "pointer"; el.addEventListener("click", function () { pick = k; K.click(); draw(); K.msg("Now tap the hole for the " + k + "."); }); el.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick = k; draw(); } }); }); }
  function drop(k) { if (!pick) { K.msg("First tap a shape at the bottom."); return; } if (pick === k) { done[k] = 1; K.good(); pick = null; draw(); var n = Object.keys(done).length; if (n === holes.length) { K.msg("Every shape is in its hole! 🎉"); K.stars(3); K.cheer(); } else K.msg("It fits! The " + k + " is in."); } else { K.bad(); K.msg("The " + pick + " does not fit in the " + k + " hole."); } }
  [].forEach.call(document.querySelectorAll("[data-level]"), function (b) { b.addEventListener("click", function () { level = +b.dataset.level; [].forEach.call(document.querySelectorAll("[data-level]"), function (x) { x.setAttribute("aria-pressed", String(x === b)); }); start(); }); });
  K.muteButton(K.$("ss-tools")); start();
})();
