/* Tell the time: read the clock and pick the right time. Hours first, then half and quarter hours, then five minutes. */
(function () {
  var K = Kids, level = 1;
  function clock(box, h, m) { var s = K.svg("svg", { viewBox: "0 0 300 300", width: "220", height: "220", role: "img", "aria-label": "A clock" }, box);
    K.svg("circle", { cx: 150, cy: 150, r: 140, fill: "#fff8e6", stroke: "#8a5a1a", "stroke-width": 8 }, s);
    for (var i = 1; i <= 12; i++) { var a = i * Math.PI / 6; K.svg("text", { x: 150 + Math.sin(a) * 108, y: 160 - Math.cos(a) * 108, "text-anchor": "middle", "font-size": 26, "font-weight": 700, fill: "#3a2a08" }, s, i); }
    for (i = 0; i < 60; i++) { var b = i * Math.PI / 30, r1 = i % 5 ? 128 : 122; K.svg("line", { x1: 150 + Math.sin(b) * r1, y1: 150 - Math.cos(b) * r1, x2: 150 + Math.sin(b) * 134, y2: 150 - Math.cos(b) * 134, stroke: "#8a5a1a", "stroke-width": i % 5 ? 2 : 4 }, s); }
    var ha = ((h % 12) + m / 60) * Math.PI / 6, ma = m * Math.PI / 30;
    K.svg("line", { x1: 150, y1: 150, x2: 150 + Math.sin(ha) * 62, y2: 150 - Math.cos(ha) * 62, stroke: "#d9443a", "stroke-width": 11, "stroke-linecap": "round" }, s);
    K.svg("line", { x1: 150, y1: 150, x2: 150 + Math.sin(ma) * 100, y2: 150 - Math.cos(ma) * 100, stroke: "#2a4f7a", "stroke-width": 6, "stroke-linecap": "round" }, s);
    K.svg("circle", { cx: 150, cy: 150, r: 9, fill: "#3a2a08" }, s); }
  function say(h, m) { var hh = h === 0 ? 12 : h; if (m === 0) return hh + " o'clock"; if (m === 30) return "half past " + hh; if (m === 15) return "quarter past " + hh; if (m === 45) return "quarter to " + (hh % 12 + 1); return hh + ":" + (m < 10 ? "0" : "") + m; }
  function start() { K.$("tc-quiz").innerHTML = ""; K.stars(0);
    K.quiz({ box: "tc-quiz", rounds: 10, key: "time-" + level, make: function () {
      var mins = level === 1 ? [0] : level === 2 ? [0, 15, 30, 45] : [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55], h = K.rint(1, 12), m = K.pick(mins, 1)[0], ans = say(h, m), ch = [ans];
      while (ch.length < 4) { var h2 = K.rint(1, 12), m2 = K.pick(mins, 1)[0], s = say(h2, m2); if (ch.indexOf(s) < 0) ch.push(s); }
      return { prompt: "What time is it?", answer: ans, choices: K.shuffle(ch), extra: function (box) { clock(box, h, m); }, explain: "It is " + ans + ". The short red hand shows the hour; the long blue hand shows the minutes." };
    } }); }
  [].forEach.call(document.querySelectorAll("[data-level]"), function (x) { x.addEventListener("click", function () { level = +x.getAttribute("data-level"); [].forEach.call(document.querySelectorAll("[data-level]"), function (y) { y.setAttribute("aria-pressed", String(y === x)); }); start(); }); });
  K.muteButton(K.$("tc-tools")); start();
})();
