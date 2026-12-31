/* Mirror mandala: draw in one slice and the pattern is copied all the way round, like a rangoli or a mandala. */
(function () {
  var K = Kids, cv = K.$("mm-canvas"), g = cv.getContext("2d"), S = 600, col = "#d9443a", n = 8, mirror = true, down = false, last = null;
  var d = Math.min(2, window.devicePixelRatio || 1); cv.width = S * d; cv.height = S * d; g.setTransform(d, 0, 0, d, 0, 0);
  function bg() { g.fillStyle = "#fff8e6"; g.fillRect(0, 0, S, S); g.strokeStyle = "rgba(184,140,40,.25)"; g.lineWidth = 1; for (var i = 0; i < n; i++) { var a = i * 2 * Math.PI / n; g.beginPath(); g.moveTo(S / 2, S / 2); g.lineTo(S / 2 + Math.cos(a) * S, S / 2 + Math.sin(a) * S); g.stroke(); } }
  bg();
  function pos(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * S - S / 2, y: (e.clientY - r.top) / r.height * S - S / 2 }; }
  function seg(a, b) { g.strokeStyle = col; g.lineWidth = 5; g.lineCap = "round";
    for (var i = 0; i < n; i++) { var t = i * 2 * Math.PI / n;
      [1, mirror ? -1 : null].forEach(function (m) { if (m === null) return; g.save(); g.translate(S / 2, S / 2); g.rotate(t); g.scale(1, m); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); g.restore(); }); } }
  cv.addEventListener("pointerdown", function (e) { e.preventDefault(); down = true; cv.setPointerCapture(e.pointerId); last = pos(e); seg(last, { x: last.x + 0.1, y: last.y }); });
  cv.addEventListener("pointermove", function (e) { if (!down) return; var p = pos(e); seg(last, p); last = p; });
  ["pointerup", "pointercancel"].forEach(function (t) { cv.addEventListener(t, function () { down = false; }); });
  var COLS = ["#d9443a", "#e0802e", "#f2c12e", "#3f8a1c", "#2a9d8f", "#2a7fb0", "#7a5ab0", "#e86aa8", "#ffffff", "#222222"], pal = K.$("mm-colours");
  COLS.forEach(function (c, i) { var b = K.el("button", { type: "button", class: "kg-swatch", "aria-label": "Colour " + (i + 1), "aria-pressed": String(i === 0) }, pal); b.style.background = c; b.addEventListener("click", function () { col = c; [].forEach.call(pal.children, function (x) { x.setAttribute("aria-pressed", String(x === b)); }); }); });
  [].forEach.call(document.querySelectorAll("[data-n]"), function (b) { b.addEventListener("click", function () { n = +b.dataset.n; [].forEach.call(document.querySelectorAll("[data-n]"), function (x) { x.setAttribute("aria-pressed", String(x === b)); }); bg(); K.msg(n + " slices. Draw again!"); }); });
  K.$("mm-clear").addEventListener("click", bg);
  K.$("mm-save").addEventListener("click", function () { cv.toBlob(function (b) { var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "my-mandala.png"; document.body.appendChild(a); a.click(); a.remove(); K.msg("Saved on this device as my-mandala.png."); }); });
  K.muteButton(K.$("mm-tools")); K.msg("Draw anywhere: your lines are copied all the way round.");
})();
