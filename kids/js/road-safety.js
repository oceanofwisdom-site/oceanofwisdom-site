/* Kids' Corner: road safety, with a picture for every answer. */
(function () {
  var K = Kids;
  var Q = [["The traffic light is red. What should cars do?", "Stop", ["Stop", "Go", "Go faster"], "red"], ["The traffic light is green. What can cars do?", "Go", ["Go", "Stop", "Turn round"], "green"],
    ["Where is the safest place to cross the road?", "At a zebra crossing", ["At a zebra crossing", "Between parked cars", "On a bend"]], ["What should you do before you cross?", "Look both ways", ["Look both ways", "Run fast", "Close your eyes"]],
    ["What should you wear on a bicycle or scooter?", "A helmet", ["A helmet", "A party hat", "Nothing"]], ["What should you wear in a car?", "A seat belt", ["A seat belt", "Sunglasses", "A scarf"]],
    ["Where should you walk if there is no footpath?", "Facing the traffic, at the edge", ["Facing the traffic, at the edge", "In the middle of the road", "With your back to the traffic"]],
    ["You want to cross with a grown-up. What do you do?", "Hold their hand", ["Hold their hand", "Run ahead", "Wait behind a car"]]];
  var EMO = { "Stop": "🛑", "Go": "🟢", "Go faster": "💨", "Turn round": "↩️", "Between parked cars": "🚗🚙", "On a bend": "↪️", "Look both ways": "👀", "Run fast": "🏃", "Close your eyes": "🙈",
    "A party hat": "🥳", "Nothing": "🚫", "Sunglasses": "🕶️", "A scarf": "🧣", "In the middle of the road": "⚠️", "Run ahead": "🏃", "Wait behind a car": "🚙", "Hold their hand": "🤝" };
  var SVGS = {
    "At a zebra crossing": function (s) { K.svg("rect", { x: 0, y: 10, width: 100, height: 56, fill: "#555" }, s); for (var i = 0; i < 6; i++) K.svg("rect", { x: 8 + i * 15, y: 14, width: 9, height: 48, fill: "#fff" }, s); },
    "A helmet": function (s) { K.svg("path", { d: "M14 52 Q14 14 50 12 Q86 14 88 52 Z", fill: "#e74c3c" }, s); K.svg("rect", { x: 10, y: 50, width: 80, height: 7, rx: 3, fill: "#2d3436" }, s); [32, 50, 68].forEach(function (x) { K.svg("rect", { x: x - 3, y: 18, width: 6, height: 20, rx: 3, fill: "#fff", opacity: 0.6 }, s); }); },
    "A seat belt": function (s) { K.svg("rect", { x: 30, y: 6, width: 40, height: 60, rx: 10, fill: "#34495e" }, s); K.svg("rect", { x: 22, y: 50, width: 56, height: 16, rx: 6, fill: "#2c3e50" }, s); K.svg("line", { x1: 66, y1: 10, x2: 36, y2: 58, stroke: "#f1c40f", "stroke-width": 7 }, s); K.svg("rect", { x: 30, y: 54, width: 12, height: 8, rx: 2, fill: "#bdc3c7" }, s); },
    "Facing the traffic, at the edge": function (s) { K.svg("rect", { x: 0, y: 0, width: 100, height: 70, fill: "#666" }, s); K.svg("rect", { x: 0, y: 0, width: 14, height: 70, fill: "#7cb342" }, s); K.svg("text", { x: 22, y: 50, "font-size": 30 }, s, "🚶"); K.svg("text", { x: 56, y: 30, "font-size": 26 }, s, "🚗"); },
    "With your back to the traffic": function (s) { K.svg("text", { x: 10, y: 52, "font-size": 34 }, s, "🔙"); }
  };
  function pic(x) { return function (box) { if (SVGS[x]) { var s = K.svg("svg", { viewBox: "0 0 100 70" }, box); SVGS[x](s); } else box.textContent = EMO[x] || "❔"; }; }
  function light(col) { return function (box) { var s = K.svg("svg", { viewBox: "0 0 80 150", style: "width:70px;display:block;margin:0 auto .4em" }, box);
    K.svg("rect", { x: 14, y: 4, width: 52, height: 142, rx: 12, fill: "#2d3436" }, s);
    [["red", 30], ["amber", 75], ["green", 120]].forEach(function (l) { K.svg("circle", { cx: 40, cy: l[1], r: 17, fill: l[0] === col ? { red: "#ff3b30", amber: "#ffcc00", green: "#2ecc71" }[l[0]] : "#555" }, s); }); }; }
  K.quiz({ box: "rs-quiz", rounds: 8, make: function (r) { var q = Q[r % Q.length];
    return { prompt: "🚦 " + q[0], answer: q[1], extra: q[3] ? light(q[3]) : null, choices: K.shuffle(q[2].slice()).map(function (x) { return { label: x, value: x, pic: pic(x) }; }), explain: "The safe answer is: " + q[1] + "." }; } });
  K.muteButton(K.$("rs-tools"));
})();
