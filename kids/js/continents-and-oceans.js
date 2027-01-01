/* Kids' Corner: continents and oceans, on a world map drawn from Natural Earth (public domain). The four answers are pinned on the map. */
(function () {
  var K = Kids;
  var C = ["Asia", "Africa", "North America", "South America", "Antarctica", "Europe", "Australia"], O = ["Pacific", "Atlantic", "Indian", "Southern", "Arctic"];
  // roughly the middle of each (longitude, latitude), for the pins
  var AT = { Asia: [92, 48], Africa: [20, 6], "North America": [-100, 46], "South America": [-60, -14], Antarctica: [40, -80], Europe: [16, 52], Australia: [134, -25],
    Pacific: [-150, 0], Atlantic: [-36, 18], Indian: [78, -22], Southern: [100, -60], Arctic: [10, 81] };
  var QS = [["Which is the biggest continent?", "Asia", C], ["Which continent is India in?", "Asia", C], ["Which continent is covered in ice all year?", "Antarctica", C], ["Which is the smallest continent?", "Australia", C],
    ["Which is the biggest ocean?", "Pacific", O], ["Which ocean is named after India?", "Indian", O], ["Which is the smallest ocean, around the North Pole?", "Arctic", O], ["Which ocean goes all round Antarctica?", "Southern", O],
    ["Which ocean lies between the Americas and Europe and Africa?", "Atlantic", O], ["Which is the second biggest continent?", "Africa", C], ["On which continent is the Amazon rainforest?", "South America", C]];
  var PIN = ["#e74c3c", "#2e86de", "#f39c12", "#8e44ad"], L = "ABCD";
  function badge(k) { return function (box) { var s = K.svg("svg", { viewBox: "0 0 64 64" }, box); K.svg("circle", { cx: 32, cy: 32, r: 24, fill: PIN[k] }, s); K.svg("text", { x: 32, y: 42, "text-anchor": "middle", fill: "#fff", "font-size": 28, "font-weight": 800 }, s, L[k]); }; }
  K.quiz({ box: "co-quiz", rounds: 10, make: function () {
    var q = K.pick(QS, 1)[0], others = K.shuffle(q[2].filter(function (n) { return n !== q[1]; })).slice(0, 3), opts = K.shuffle([q[1]].concat(others));
    return { prompt: q[0], answer: q[1],
      choices: opts.map(function (n, k) { return { label: L[k] + ": " + n + (q[2] === O ? " Ocean" : ""), value: n, pic: badge(k) }; }),
      extra: function (box) {
        var s = K.svg("svg", { viewBox: "0 8 720 336", class: "kg-scene", role: "img", "aria-label": "A map of the world with four lettered pins" }, box);
        K.svg("rect", { x: 0, y: 8, width: 720, height: 336, fill: "#7cc4ec" }, s);
        K.svg("path", { d: window.WORLD_LAND || "", fill: "#8bc34a", stroke: "#5b8a2e", "stroke-width": 0.8 }, s);
        opts.forEach(function (n, k) { var p = AT[n], x = (p[0] + 180) * 2, y = (90 - p[1]) * 2;
          K.svg("path", { d: "M" + x + " " + y + " l-15 -32 a18 18 0 1 1 30 0 z", fill: PIN[k], stroke: "#fff", "stroke-width": 3 }, s);
          K.svg("text", { x: x, y: y - 34, "text-anchor": "middle", fill: "#fff", "font-size": 24, "font-weight": 800 }, s, L[k]); });
      },
      explain: q[2] === O ? "It is the " + q[1] + " Ocean." : "It is " + q[1] + "." };
  } });
  K.muteButton(K.$("co-tools"));
})();
