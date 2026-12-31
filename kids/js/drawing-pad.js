/* Drawing pad: draw with your finger or mouse, pick colours and brush sizes, rub out, and save your picture on this device. */
(function () {
  var K = Kids, cv = K.$("dp-canvas"), g = cv.getContext("2d"), col = "#d9443a", size = 8, erase = false, down = false, last = null, W = 900, H = 600;
  function fit() { var d = Math.min(2, window.devicePixelRatio || 1); var img = cv.width ? g.getImageData(0, 0, cv.width, cv.height) : null; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = "#fff"; g.fillRect(0, 0, W, H); if (img) g.putImageData(img, 0, 0); }
  fit();
  function pos(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
  function line(a, b) { g.strokeStyle = erase ? "#fff" : col; g.lineWidth = erase ? size * 2.5 : size; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
  cv.addEventListener("pointerdown", function (e) { e.preventDefault(); down = true; cv.setPointerCapture(e.pointerId); last = pos(e); line(last, { x: last.x + 0.1, y: last.y }); });
  cv.addEventListener("pointermove", function (e) { if (!down) return; var p = pos(e); line(last, p); last = p; });
  ["pointerup", "pointercancel"].forEach(function (t) { cv.addEventListener(t, function () { down = false; }); });
  var COLS = ["#d9443a", "#e0802e", "#f2c12e", "#3f8a1c", "#2a9d8f", "#2a7fb0", "#7a5ab0", "#e86aa8", "#8a5a1a", "#222222"];
  var pal = K.$("dp-colours");
  COLS.forEach(function (c, i) { var b = K.el("button", { type: "button", class: "kg-swatch", "aria-label": "Colour " + (i + 1), "aria-pressed": String(i === 0) }, pal); b.style.background = c;
    b.addEventListener("click", function () { col = c; erase = false; [].forEach.call(pal.children, function (x) { x.setAttribute("aria-pressed", String(x === b)); }); K.$("dp-erase").setAttribute("aria-pressed", "false"); }); });
  [].forEach.call(document.querySelectorAll("[data-size]"), function (b) { b.addEventListener("click", function () { size = +b.dataset.size; [].forEach.call(document.querySelectorAll("[data-size]"), function (x) { x.setAttribute("aria-pressed", String(x === b)); }); }); });
  K.$("dp-erase").addEventListener("click", function () { erase = !erase; this.setAttribute("aria-pressed", String(erase)); K.msg(erase ? "Rubber: draw over what you want to rub out." : "Back to drawing."); });
  K.$("dp-clear").addEventListener("click", function () { g.fillStyle = "#fff"; g.fillRect(0, 0, W, H); K.msg("A clean page!"); });
  K.$("dp-save").addEventListener("click", function () { cv.toBlob(function (b) { var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "my-drawing.png"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); K.msg("Saved on this device as my-drawing.png."); }); });
  K.muteButton(K.$("dp-tools")); K.msg("Pick a colour and draw with your finger or the mouse.");
})();
