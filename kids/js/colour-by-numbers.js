/* Colour by Numbers: each square has a number; colour it with the paint of that number to reveal the picture. */
(function () {
  var K = Kids, box = K.$("cn-box");
  // pictures drawn for this page: each letter is a colour, "." is the background (number 1)
  var PICS = [
    { name: "Mango", pal: { ".": "#d6f0ff", g: "#2e8b3a", y: "#f7c531", o: "#f08a24", b: "#7a4b1e" }, rows: [
      "....bb....", "....bg....", "...gg.....", "..yyyyy...", ".yyyyyyo..", ".yyyyyyoo.", ".yyyyyooo.", "..yyyooo..", "...oooo...", ".........."] },
    { name: "Fish", pal: { ".": "#bfe8ff", o: "#f58a1f", w: "#ffffff", k: "#222222", b: "#2a7fd4" }, rows: [
      "..........", "....oo....", "..oooooo.o", ".owkooooo.", ".oooooooo.", "..oooooo.o", "....oo....", "..b....b..", ".bbb..bbb.", "bbbbbbbbbb"] },
    { name: "House", pal: { ".": "#cfeeff", r: "#c0392b", w: "#f5e6c8", d: "#7a4b1e", g: "#3fa34d", y: "#f7d23c" }, rows: [
      "y.........", "....rr....", "...rrrr...", "..rrrrrr..", ".rrrrrrrr.", "..wwwwww..", "..wddwyw..", "..wddwww..", "gggddggggg", "gggggggggg"] },
    { name: "Lotus", pal: { ".": "#d4f1ff", p: "#f06aa8", l: "#ffc1dc", g: "#2f9e5a", b: "#3b7dd8" }, rows: [
      "....pp....", "...plp....", "..pplpp...", ".ppllpp...".slice(0, 10), "pplllppp..".slice(0, 10), ".pplllpp..", "..pppppp..", "...gggg...", "bbbggggbbb", "bbbbbbbbbb"] },
    { name: "Kite", pal: { ".": "#bfe6ff", r: "#e74c3c", y: "#f7d23c", k: "#444444", w: "#ffffff" }, rows: [
      "....r.....", "...rry....", "..rrryy...", ".rrrryyy..", "..rrryy...", "...rry....", "....r.....", ".....k....", "......kw..", ".......k.."] }
  ];
  var pic = 0, sel = 1, grid = [], nums = {}, done = 0, total = 0;
  function start(i) {
    pic = i; var P = PICS[i], keys = Object.keys(P.pal).filter(function (k) { return k !== "."; }); nums = {}; keys.forEach(function (k, j) { nums[k] = j + 1; });
    grid = P.rows.map(function (r) { return r.split("").map(function (ch) { return { k: ch, c: ch === "." }; }); });   // the background is already painted
    total = 0; grid.forEach(function (r) { r.forEach(function (c) { if (!c.c) total++; }); }); done = 0; sel = 1; draw(); K.msg("Pick a paint, then tap every square with its number. Picture " + (i + 1) + " of " + PICS.length + ".");
  }
  function draw() {
    box.innerHTML = ""; var P = PICS[pic], keys = Object.keys(P.pal).filter(function (k) { return k !== "."; });
    var pal = K.el("div", { class: "cn-pal" }, box);
    keys.forEach(function (k, j) { var b = K.el("button", { type: "button", class: "cn-paint" + (sel === j + 1 ? " on" : "") }, pal, String(j + 1)); b.style.background = P.pal[k]; b.style.color = isDark(P.pal[k]) ? "#fff" : "#222";
      b.addEventListener("click", function () { sel = j + 1; K.click(); draw(); }); });
    var g = K.el("div", { class: "cn-grid" }, box);
    grid.forEach(function (row, r) { row.forEach(function (cell, c) {
      var b = K.el("button", { type: "button", class: "cn-cell" + (cell.c ? " done" : "") }, g, cell.c ? "" : String(nums[cell.k]));
      if (cell.c) b.style.background = P.pal[cell.k]; b.setAttribute("aria-label", cell.c ? "coloured" : "number " + nums[cell.k]);
      b.addEventListener("click", function () { paint(r, c, b); });
    }); });
  }
  function isDark(hex) { var n = parseInt(hex.slice(1), 16); return ((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) < 110; }
  function paint(r, c, b) {
    var cell = grid[r][c]; if (cell.c) return;
    if (nums[cell.k] !== sel) { K.bad(); b.classList.add("bad"); setTimeout(function () { b.classList.remove("bad"); }, 400); K.msg("That square needs paint number " + nums[cell.k] + "."); return; }
    cell.c = true; done++; b.classList.add("done"); b.textContent = ""; b.style.background = PICS[pic].pal[cell.k]; K.tone(500 + sel * 80, 0.06, "triangle", 0.06);
    if (done === total) { K.stars(3); K.cheer(); K.msg("You painted the " + PICS[pic].name.toLowerCase() + "! 🎨 Press Next picture for another."); }
  }
  K.$("cn-next").addEventListener("click", function () { start((pic + 1) % PICS.length); });
  start(0); K.muteButton(K.$("cn-tools"));
})();
