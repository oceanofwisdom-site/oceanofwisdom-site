/* Drum circle: big pads for real drums from India and the world. Free play, or copy a simple rhythm. */
(function () {
  var K = Kids, PADS = [["tabla", 2, "Tabla Na"], ["tabla", 5, "Tabla Dha"], ["mridangam", 0, "Mridangam"], ["dhol", 0, "Dhol"], ["chenda", 0, "Chenda"], ["madal", 0, "Madal"], ["djembe", 0, "Djembe"], ["congas", 1, "Conga"], ["kickdrum", 0, "Bass drum"], ["snare", 0, "Snare"], ["tambourine", 0, "Tambourine"], ["triangle", 1, "Triangle"]];
  var COL = ["#d73b31", "#e0802e", "#e0b52e", "#3c831b", "#2a9d8f", "#297bab", "#7a5ab0", "#b0407a", "#8a5a1a", "#5a6a7a", "#c28a00", "#368080"];
  var box = K.$("dc-pads"); box.className = "kg-grid"; box.style.gridTemplateColumns = "repeat(auto-fill,minmax(110px,1fr))";
  PADS.forEach(function (p, i) { var b = K.el("button", { type: "button", class: "kg-cell small", "aria-label": p[2] }, box, p[2]); b.style.borderRadius = "50%"; b.style.background = COL[i]; b.style.color = K.ink(COL[i]); b.style.borderColor = "#3a2a08";
    b.addEventListener("pointerdown", function (e) { e.preventDefault(); K.playInst(p[0], p[1], 0.9); b.style.transform = "scale(.92)"; setTimeout(function () { b.style.transform = ""; }, 120); });
    b.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); K.playInst(p[0], p[1], 0.9); } }); });
  var beat = null;
  K.$("dc-beat").addEventListener("click", function () { if (beat) { clearInterval(beat); beat = null; this.textContent = "▶ Play a steady beat"; return; } var k = 0; beat = setInterval(function () { K.playInst(k % 4 === 0 ? "kickdrum" : "hihat", 0, k % 4 === 0 ? 0.8 : 0.4); k++; }, 500); this.textContent = "■ Stop the beat"; });
  PADS.forEach(function (p) { K.loadInst(p[0]); }); K.loadInst("hihat");
  K.muteButton(K.$("dc-tools")); K.msg("Tap the drums! Press “Play a steady beat” and play along.");
})();
