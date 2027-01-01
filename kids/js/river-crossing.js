/* River Crossing: a very old kind of logic puzzle. Take the tiger, the goat and the grass across the river in a small boat. */
(function () {
  var K = Kids, svg = K.$("rc-svg"), W = 640, H = 360;
  var ITEMS = [{ k: "farmer", e: "👨‍🌾" }, { k: "tiger", e: "🐅" }, { k: "goat", e: "🐐" }, { k: "grass", e: "🌿" }];
  var side, boat, inBoat, moves, over;
  function reset() { side = { farmer: 0, tiger: 0, goat: 0, grass: 0 }; boat = 0; inBoat = null; moves = 0; over = false; draw(); K.msg("Tap an animal or the grass to put it in the boat (the farmer always rows). Then press Row."); K.$("rc-row").disabled = false; }
  function draw() {
    svg.innerHTML = "";
    K.svg("rect", { x: 0, y: 0, width: W, height: H, fill: "#bfe6ff" }, svg);
    K.svg("rect", { x: 0, y: 0, width: 190, height: H, fill: "#7cc36b" }, svg); K.svg("rect", { x: 450, y: 0, width: 190, height: H, fill: "#7cc36b" }, svg);
    for (var i = 0; i < 6; i++) K.svg("path", { d: "M" + (210 + i * 38) + " " + (40 + (i % 3) * 110) + " q10 -8 20 0 t20 0", stroke: "#fff", "stroke-width": 3, fill: "none", opacity: 0.7 }, svg);
    var bx = boat ? 330 : 200; K.svg("path", { d: "M" + bx + " 200 h110 l-18 34 h-74 z", fill: "#a0522d", stroke: "#5e2c10", "stroke-width": 3 }, svg);
    K.svg("text", { x: 95, y: 30, "text-anchor": "middle", "font-size": 18, "font-weight": 700, fill: "#1f4d12" }, svg, "This side");
    K.svg("text", { x: 545, y: 30, "text-anchor": "middle", "font-size": 18, "font-weight": 700, fill: "#1f4d12" }, svg, "Other side");
    var slots = [[0, 0], [0, 0]];
    ITEMS.forEach(function (it, n) {
      var x, y, onBoat = it.k === "farmer" || inBoat === it.k;
      if (onBoat && !over) { x = bx + (it.k === "farmer" ? 30 : 80); y = 190; }
      else { var sd = side[it.k]; x = sd ? 480 + (slots[1][0] % 2) * 80 : 30 + (slots[0][0] % 2) * 80; y = 90 + Math.floor(slots[sd][0] / 2) * 100; slots[sd][0]++; }
      var g = K.svg("g", { tabindex: 0, role: "button", "aria-label": it.k, style: "cursor:pointer" }, svg);
      K.svg("circle", { cx: x + 30, cy: y - 10, r: 32, fill: "#fff", opacity: 0.55 }, g);
      K.svg("text", { x: x + 30, y: y + 6, "text-anchor": "middle", "font-size": 44 }, g, it.e);
      function tap() { if (over || it.k === "farmer") return; if (inBoat === it.k) inBoat = null; else if (side[it.k] === boat) inBoat = it.k; else { K.msg("The " + it.k + " is on the other side. The boat can only take things from its own side."); return; } K.click(); draw(); }
      g.addEventListener("click", tap); g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(); } });
    });
  }
  function row() {
    if (over) return; moves++; boat = 1 - boat; side.farmer = boat; if (inBoat) side[inBoat] = boat; var took = inBoat; inBoat = null; K.tone(330, 0.2, "sine", 0.1);
    var f = side.farmer, lost = null;
    if (side.tiger === side.goat && side.tiger !== f) lost = "The tiger was left alone with the goat, and chased it! 🐅";
    else if (side.goat === side.grass && side.goat !== f) lost = "The goat was left alone with the grass, and ate it! 🐐🌿";
    draw();
    if (lost) { over = true; K.bad(); K.msg(lost + " Press Start again to try once more."); return; }
    if (side.tiger && side.goat && side.grass && f) { over = true; var st = moves <= 7 ? 3 : moves <= 11 ? 2 : 1; K.stars(st); K.cheer(); K.best("river-crossing", moves, true);
      K.msg("Everyone is safely across in " + moves + " trips! " + (moves <= 7 ? "That is the fewest possible. 🌟" : "Can you do it in 7 trips?")); return; }
    K.msg("Trip " + moves + (took ? ": the farmer took the " + took + "." : ": the farmer rowed alone.") + " Who goes next?");
  }
  K.$("rc-row").addEventListener("click", row); K.$("rc-new").addEventListener("click", reset);
  reset(); K.muteButton(K.$("rc-tools"));
})();
