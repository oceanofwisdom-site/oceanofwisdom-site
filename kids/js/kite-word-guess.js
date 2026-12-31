/* Save the kite: guess the hidden word one letter at a time. Each wrong letter cuts one of the kite's six strings. */
(function () {
  var K = Kids, svg = K.$("kw-kite"), W = { Animals: ["ELEPHANT", "TIGER", "MONKEY", "PEACOCK", "CAMEL", "RABBIT", "PARROT", "TURTLE", "DOLPHIN"], Fruits: ["MANGO", "BANANA", "PAPAYA", "ORANGE", "GRAPES", "LITCHI", "COCONUT", "GUAVA"], Things: ["UMBRELLA", "PENCIL", "BICYCLE", "LANTERN", "BASKET", "CANDLE", "BUCKET"] };
  var word, cat, got, wrong, over;
  function start() { cat = K.pick(Object.keys(W), 1)[0]; word = K.pick(W[cat], 1)[0]; got = {}; wrong = 0; over = false; K.stars(0); draw(); K.msg("The word is a kind of " + cat.toLowerCase().replace(/s$/, "") + ". Guess a letter!"); }
  function draw() { var show = K.$("kw-word"); show.innerHTML = ""; word.split("").forEach(function (L) { K.el("span", {}, show, got[L] ? L : "_"); });
    var pad = K.$("kw-pad"); pad.innerHTML = ""; "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").forEach(function (L) { var b = K.el("button", { type: "button", class: "kg-choice kw-k" + (got[L] ? (word.indexOf(L) >= 0 ? " right" : " wrong") : "") }, pad, L); b.disabled = !!got[L] || over; b.addEventListener("click", function () { guess(L); }); });
    svg.innerHTML = ""; K.svg("rect", { x: 0, y: 0, width: 300, height: 300, rx: 16, fill: "#cfeefe" }, svg);
    var fly = over && wrong >= 6, kx = fly ? 230 : 150, ky = fly ? 40 : 90; K.svg("polygon", { points: [kx, ky - 60, kx + 45, ky, kx, ky + 60, kx - 45, ky].join(" "), fill: "#e0802e", stroke: "#8a4a1a", "stroke-width": 3, transform: fly ? "rotate(35 " + kx + " " + ky + ")" : "" }, svg);
    K.svg("line", { x1: kx, y1: ky - 60, x2: kx, y2: ky + 60, stroke: "#8a4a1a", "stroke-width": 2 }, svg); K.svg("line", { x1: kx - 45, y1: ky, x2: kx + 45, y2: ky, stroke: "#8a4a1a", "stroke-width": 2 }, svg);
    if (!fly) for (var i = 0; i < 6 - wrong; i++) K.svg("line", { x1: kx, y1: ky + 60, x2: 60 + i * 36, y2: 290, stroke: "#5a3a1a", "stroke-width": 2 }, svg);
    K.svg("text", { x: 20, y: 30, "font-size": 18, "font-weight": 700, fill: "#3a2a08" }, svg, (6 - wrong) + " strings left"); }
  function guess(L) { if (over || got[L]) return; got[L] = 1; if (word.indexOf(L) < 0) { wrong++; K.bad(); } else K.good();
    var won = word.split("").every(function (x) { return got[x]; }); if (won) { over = true; K.msg("You saved the kite! The word is " + word + ". 🪁"); K.stars(wrong <= 1 ? 3 : wrong <= 3 ? 2 : 1); K.cheer(); }
    else if (wrong >= 6) { over = true; K.msg("The kite flew away! The word was " + word + "."); } else K.msg(word.indexOf(L) >= 0 ? "Yes, " + L + " is in the word!" : "No " + L + ". A string is cut!"); draw(); }
  document.addEventListener("keydown", function (e) { if (/^[a-z]$/i.test(e.key)) guess(e.key.toUpperCase()); });
  K.$("kw-new").addEventListener("click", start); K.muteButton(K.$("kw-tools")); start();
})();
