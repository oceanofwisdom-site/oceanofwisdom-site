/* Tabla echo: the tabla plays a little pattern of strokes; play it back on the four pads. Each round adds one stroke. */
(function () {
  var K = Kids, PADS = [["Na", 2, "#e0802e"], ["Tin", 3, "#2a7fb0"], ["Ge", 0, "#3c831b"], ["Dha", 5, "#b0407a"]];
  var seq = [], pos = 0, listening = false, best = K.best("tabla-echo") || 0, box = K.$("te-pads"), btns = [];
  box.className = "kg-grid"; box.style.gridTemplateColumns = "repeat(2,minmax(0,1fr))";
  PADS.forEach(function (p, i) {
    var b = K.el("button", { type: "button", class: "kg-cell", "aria-label": p[0] }, box, p[0]);
    b.style.borderRadius = "50%"; b.style.fontWeight = "700"; b.style.background = "#fff"; b.style.borderColor = p[2]; b.style.borderWidth = "4px";
    b.addEventListener("click", function () { hit(i, true); });
    btns.push(b);
  });
  function flash(i) { var b = btns[i]; b.style.background = PADS[i][2]; b.style.color = "#fff"; setTimeout(function () { b.style.background = "#fff"; b.style.color = ""; }, 260); K.playInst("tabla", PADS[i][1], 0.9); }
  function playSeq() { listening = false; K.msg("Listen…"); seq.forEach(function (s, k) { setTimeout(function () { flash(s); }, 500 + k * 600); }); setTimeout(function () { listening = true; pos = 0; K.msg("Your turn! Play the " + seq.length + " stroke" + (seq.length > 1 ? "s" : "") + "."); }, 500 + seq.length * 600); }
  function hit(i, byYou) {
    if (!byYou) return; flash(i); if (!listening) return;
    if (i !== seq[pos]) { listening = false; var got = seq.length - 1; best = K.best("tabla-echo", got); K.bad(); K.msg("Oops! That was " + PADS[i][0] + ", but the tabla played " + PADS[seq[pos]][0] + ". You remembered " + got + " strokes. Best: " + best + "."); K.stars(got >= 8 ? 3 : got >= 5 ? 2 : got >= 2 ? 1 : 0); K.$("te-go").textContent = "Play again"; K.$("te-go").hidden = false; if (got >= 5) K.cheer(); return; }
    pos++;
    if (pos === seq.length) { listening = false; K.$("te-score").textContent = seq.length; setTimeout(function () { seq.push(K.rint(0, 3)); playSeq(); }, 900); K.msg("Yes! Now one more…"); }
  }
  K.$("te-go").addEventListener("click", function () { seq = [K.rint(0, 3)]; K.$("te-go").hidden = true; K.$("te-score").textContent = 0; K.stars(0); K.loadInst("tabla").then(playSeq); });
  K.muteButton(K.$("te-tools"));
  K.msg("Press Start. The tabla plays first, then it's your turn.");
})();
