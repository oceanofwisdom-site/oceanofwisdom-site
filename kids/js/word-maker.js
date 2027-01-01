/* Word Maker: use the letters to make the hidden words. Each gap shows how long a word is. */
(function () {
  var K = Kids, box = K.$("wk-box");
  var P = [
    ["PLANETS", "ant pan pen net ten tan pat sat set pet lap nap tap plan plant plane pants planet nest past last late seat step"],
    ["GARDEN", "age ear and den dear read near range anger danger grade end rag red ran"],
    ["MONKEY", "key one money monk men"],
    ["TEACHER", "tea eat ate ace act art hat rat cat cheat teach reach each heat heart chat"],
    ["FLOWERS", "flow low owl row few lower rose role sole wolf self"],
    ["MANGOES", "man go ago game same name mango gem song sage moan goes"]
  ];
  var i = 0, letters = [], words = [], found = [], picked = [];
  function load(k) { i = k; letters = K.shuffle(P[k][0].split("")); words = P[k][1].split(" ").map(function (w) { return w.toUpperCase(); }).sort(function (a, b) { return a.length - b.length || (a < b ? -1 : 1); }); found = []; picked = []; draw(); K.msg("Make words from the letters of " + P[k][0] + ". Tap letters, then press ✔."); }
  function draw() {
    box.innerHTML = "";
    var slots = K.el("div", { class: "wk-slots" }, box);
    words.forEach(function (w) { var f = found.indexOf(w) >= 0, s = K.el("span", { class: "wk-slot" + (f ? " got" : "") }, slots, f ? w : w.replace(/./g, "_ ").trim()); s.setAttribute("aria-label", f ? w : w.length + " letters, not found yet"); });
    var cur = K.el("div", { class: "wk-cur" }, box, picked.map(function (k) { return letters[k]; }).join("") || "…");
    var row = K.el("div", { class: "wk-letters" }, box);
    letters.forEach(function (L, k) { var b = K.el("button", { type: "button", class: "wk-l" + (picked.indexOf(k) >= 0 ? " used" : "") }, row, L); b.disabled = picked.indexOf(k) >= 0; b.addEventListener("click", function () { picked.push(k); K.click(); draw(); }); });
    var act = K.el("p", { class: "kg-row" }, box);
    var ok = K.el("button", { type: "button", class: "kids-btn" }, act, "✔ Check"), del = K.el("button", { type: "button", class: "kids-btn alt" }, act, "⌫"), mix = K.el("button", { type: "button", class: "kids-btn alt" }, act, "🔀 Mix");
    ok.addEventListener("click", check); del.addEventListener("click", function () { picked.pop(); draw(); }); mix.addEventListener("click", function () { letters = K.shuffle(letters); picked = []; draw(); });
    K.el("div", { class: "du-score" }, box, "Found " + found.length + " of " + words.length);
  }
  function check() {
    var w = picked.map(function (k) { return letters[k]; }).join(""); picked = [];
    if (w.length < 2) { draw(); return; }
    if (found.indexOf(w) >= 0) K.msg("You already found " + w + ".");
    else if (words.indexOf(w) >= 0) { found.push(w); K.good(); K.msg("Yes! " + w + " is one of the hidden words."); var n = found.length / words.length; K.stars(n >= 0.8 ? 3 : n >= 0.5 ? 2 : n >= 0.25 ? 1 : 0); if (found.length === words.length) K.cheer(); }
    else { K.bad(); K.msg(w + " is not one of the hidden words. Look at the gaps: they show how long each word is."); }
    draw();
  }
  K.$("wk-next").addEventListener("click", function () { load((i + 1) % P.length); });
  load(0); K.muteButton(K.$("wk-tools"));
})();
