/* Kids' Corner: measure it. */
(function () {
  var K = Kids;
  var O = [["✏️", "pencil"], ["🖍️", "crayon"], ["🥕", "carrot"], ["🐛", "caterpillar"], ["🍌", "banana"], ["🔑", "key"]];
  K.quiz({ box: "mi-quiz", rounds: 10, make: function () {
    var o = K.pick(O, 1)[0], L = K.rint(3, 14), set = {}; set[L] = 1; while (Object.keys(set).length < 4) { var x = L + K.rint(-2, 2); if (x > 0 && x <= 15) set[x] = 1; }
    return { prompt: "How long is the " + o[1] + "? It starts at 0.", answer: L,
      extra: function (box) { var svg = K.svg("svg", { viewBox: "0 0 640 130", class: "kg-line", role: "img", "aria-label": "A ruler from 0 to 15 centimetres with a " + o[1] + " on it" }, box);
        K.svg("rect", { x: 20, y: 70, width: 600, height: 44, rx: 6, fill: "#f6d98a", stroke: "#8a5a1a", "stroke-width": 2 }, svg);
        for (var i = 0; i <= 15; i++) { var x = 20 + i * 40; K.svg("line", { x1: x, y1: 70, x2: x, y2: 90, stroke: "#5a3a1a", "stroke-width": 2 }, svg); K.svg("text", { x: x, y: 108, "text-anchor": "middle", "font-size": 14, fill: "#3a2a08" }, svg, i); }
        K.svg("rect", { x: 20, y: 40, width: L * 40, height: 22, rx: 11, fill: "#ef8f3a", stroke: "#8a4a1a", "stroke-width": 2 }, svg);
        K.svg("text", { x: 20 + L * 20, y: 36, "text-anchor": "middle", "font-size": 26 }, svg, o[0]); },
      choices: K.shuffle(Object.keys(set).map(Number)).map(function (v) { return { label: v + " cm", value: v }; }),
      explain: "It ends at " + L + ", so it is " + L + " centimetres long." };
  } });
  K.muteButton(K.$("mi-tools"));
})();
