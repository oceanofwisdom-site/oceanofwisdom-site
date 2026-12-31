/* Kids' Corner: sentence builder. */
(function () {
  var K = Kids;
  var S = ["The cat is on the mat.", "I like to eat mangoes.", "The sun is very hot today.", "My kite flies high in the sky.", "We play cricket after school.", "The elephant has a long trunk.", "Birds sing in the morning.", "Please close the door.", "The baby is sleeping now.", "I can read a story book.", "The train goes very fast.", "Grandma tells us a story."];
  var box = K.$("sb-box"), round = 0, score = 0, cur, pos, mistakes;
  function next() {
    if (round >= 6) { K.msg("You built " + score + " of 6 sentences without a mistake!"); K.stars(score >= 5 ? 3 : score >= 3 ? 2 : 1); if (score >= 3) K.cheer(); K.$("sb-again").hidden = false; return; }
    cur = K.pick(S, 1)[0].split(" "); round++; pos = 0; mistakes = 0;
    box.innerHTML = ""; var out = K.el("p", { class: "kg-sentence", "aria-live": "polite" }, box, "…");
    var row = K.el("div", { class: "kg-choices" }, box);
    K.shuffle(cur.map(function (w, i) { return { w: w, i: i }; })).forEach(function (o) {
      var b = K.el("button", { type: "button", class: "kg-choice" }, row, o.w);
      b.addEventListener("click", function () { if (b.disabled) return;
        if (o.w === cur[pos]) { pos++; b.disabled = true; b.classList.add("right"); out.textContent = cur.slice(0, pos).join(" "); K.click();
          if (pos === cur.length) { if (!mistakes) score++; K.good(); K.msg("Well done! " + cur.join(" ")); setTimeout(next, 1500); } }
        else { mistakes++; K.bad(); b.classList.add("wrong"); setTimeout(function () { b.classList.remove("wrong"); }, 400); K.msg("Not that word yet. Which word comes next?"); } }); });
    K.msg("Sentence " + round + " of 6: tap the words in the right order. A sentence starts with a capital letter and ends with a full stop.");
  }
  K.$("sb-again").addEventListener("click", function () { round = 0; score = 0; K.stars(0); K.$("sb-again").hidden = true; next(); });
  next();
  K.muteButton(K.$("sb-tools"));
})();
