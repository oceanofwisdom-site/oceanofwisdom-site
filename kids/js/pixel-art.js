/* Pixel art: colour the squares of a grid to make a picture, or copy one of the pictures shown. */
(function () {
  var K = Kids, N = 16, box = K.$("px-grid"), col = "#d9443a", cells = [], down = false;
  var COLS = ["#d9443a", "#e0802e", "#f2c12e", "#3f8a1c", "#2a9d8f", "#2a7fb0", "#7a5ab0", "#e86aa8", "#8a5a1a", "#222222", "#ffffff"], pal = K.$("px-colours");
  box.className = "kg-pixels"; box.style.gridTemplateColumns = "repeat(" + N + ",1fr)";
  for (var i = 0; i < N * N; i++) { var c = K.el("button", { type: "button", class: "px", "aria-label": "Square " + (i + 1) }, box); c.style.background = "#ffffff"; cells.push(c); }
  function paint(c) { if (c && c.classList.contains("px")) c.style.background = col; }
  box.addEventListener("pointerdown", function (e) { e.preventDefault(); down = true; paint(e.target); K.click(); });
  box.addEventListener("pointermove", function (e) { if (!down) return; var t = document.elementFromPoint(e.clientX, e.clientY); paint(t); });
  ["pointerup", "pointercancel", "pointerleave"].forEach(function (t) { box.addEventListener(t, function () { down = false; }); });
  box.addEventListener("keydown", function (e) { if ((e.key === "Enter" || e.key === " ") && e.target.classList.contains("px")) { e.preventDefault(); paint(e.target); } });
  COLS.forEach(function (c, k) { var b = K.el("button", { type: "button", class: "kg-swatch", "aria-label": k === COLS.length - 1 ? "White (rubber)" : "Colour " + (k + 1), "aria-pressed": String(k === 0) }, pal); b.style.background = c;
    b.addEventListener("click", function () { col = c; [].forEach.call(pal.children, function (x) { x.setAttribute("aria-pressed", String(x === b)); }); }); });
  var TPL = { "Heart": ["................", "................", "...XXX....XXX...", "..XXXXX..XXXXX..", ".XXXXXXXXXXXXXX.", ".XXXXXXXXXXXXXX.", ".XXXXXXXXXXXXXX.", "..XXXXXXXXXXXX..", "...XXXXXXXXXX...", "....XXXXXXXX....", ".....XXXXXX.....", "......XXXX......", ".......XX.......", "................", "................", "................"],
    "Smiley": ["................", ".....XXXXXX.....", "...XXXXXXXXXX...", "..XXXXXXXXXXXX..", ".XXXX.XXXX.XXXX.", ".XXXX.XXXX.XXXX.", "XXXXXXXXXXXXXXXX", "XXXXXXXXXXXXXXXX", "XXX.XXXXXXXX.XXX", "XXXX.XXXXXX.XXXX", ".XXXX......XXXX.", ".XXXXXXXXXXXXXX.", "..XXXXXXXXXXXX..", "...XXXXXXXXXX...", ".....XXXXXX.....", "................"] };
  var tr = K.$("px-tpl"); Object.keys(TPL).forEach(function (k) { var b = K.el("button", { type: "button", class: "kids-chip" }, tr, "Show me a " + k.toLowerCase()); b.addEventListener("click", function () { TPL[k].forEach(function (row, y) { row.split("").forEach(function (ch, x) { cells[y * N + x].style.background = ch === "X" ? (k === "Smiley" ? "#f2c12e" : "#d9443a") : "#ffffff"; }); }); K.msg("Here is a " + k.toLowerCase() + ". Change it, or clear it and make your own!"); }); });
  K.$("px-clear").addEventListener("click", function () { cells.forEach(function (c) { c.style.background = "#ffffff"; }); });
  K.$("px-save").addEventListener("click", function () { var cv = document.createElement("canvas"), s = 24; cv.width = cv.height = N * s; var g = cv.getContext("2d"); cells.forEach(function (c, i) { g.fillStyle = c.style.background; g.fillRect((i % N) * s, Math.floor(i / N) * s, s, s); });
    cv.toBlob(function (b) { var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "my-pixel-art.png"; document.body.appendChild(a); a.click(); a.remove(); K.msg("Saved on this device as my-pixel-art.png."); }); });
  K.muteButton(K.$("px-tools")); K.msg("Pick a colour and tap or drag over the squares.");
})();
