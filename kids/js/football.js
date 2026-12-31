/* Penalty shoot-out: five shots each. Pick where to shoot, then pick where to dive when the computer shoots. */
(function () {
  var K = Kids, svg = K.$("fb-board"), you, cpu, round, phase, busy;
  var SPOTS = [["Top left", 150, 110], ["Top middle", 300, 110], ["Top right", 450, 110], ["Low left", 150, 210], ["Low middle", 300, 210], ["Low right", 450, 210]];
  function draw(ballAt, keeperAt) {
    svg.innerHTML = ""; K.svg("rect", { x: 0, y: 0, width: 600, height: 420, rx: 20, fill: "#4aa84a" }, svg);
    K.svg("rect", { x: 70, y: 60, width: 460, height: 190, fill: "#e8f3e8", stroke: "#fff", "stroke-width": 8 }, svg);
    for (var i = 1; i < 12; i++) K.svg("line", { x1: 70 + i * 38, y1: 60, x2: 70 + i * 38, y2: 250, stroke: "#c8d8c8" }, svg);
    for (i = 1; i < 5; i++) K.svg("line", { x1: 70, y1: 60 + i * 38, x2: 530, y2: 60 + i * 38, stroke: "#c8d8c8" }, svg);
    var kp = keeperAt != null ? SPOTS[keeperAt] : ["", 300, 190]; K.svg("text", { x: kp[1], y: kp[2] + 30, "text-anchor": "middle", "font-size": 70 }, svg, "🧤");
    var bp = ballAt != null ? SPOTS[ballAt] : ["", 300, 380]; K.svg("text", { x: bp[1], y: bp[2] + 16, "text-anchor": "middle", "font-size": 42 }, svg, "⚽");
    K.svg("text", { x: 20, y: 400, "font-size": 24, "font-weight": 700, fill: "#fff" }, svg, "You " + you + " – " + cpu + " Computer   (round " + Math.min(round + 1, 5) + " of 5)");
  }
  function buttons(label, fn) { var box = K.$("fb-spots"); box.innerHTML = ""; K.el("p", {}, box, label);
    var g = K.el("div", { class: "kg-grid" }, box); g.style.gridTemplateColumns = "repeat(3,minmax(0,1fr))";
    SPOTS.forEach(function (s, i) { var b = K.el("button", { type: "button", class: "kg-choice" }, g, s[0]); b.addEventListener("click", function () { if (!busy) fn(i); }); }); }
  function shoot(i) { busy = true; var dive = K.rint(0, 5); draw(); setTimeout(function () { draw(i, dive); var goal = dive !== i && !(Math.random() < 0.08);
      if (goal) { you++; K.good(); K.msg("GOAL! ⚽ The keeper dived the wrong way."); } else { K.bad(); K.msg("Saved! The keeper guessed right."); }
      setTimeout(function () { busy = false; phase = "save"; draw(); buttons("Now you are the goalkeeper. Where will you dive?", save); }, 1300); }, 500); }
  function save(i) { busy = true; var shot = K.rint(0, 5); setTimeout(function () { draw(shot, i); var goal = shot !== i && !(Math.random() < 0.12);
      if (goal) { cpu++; K.bad(); K.msg("The computer scored."); } else { K.good(); K.msg("What a save! 🧤"); }
      round++; setTimeout(function () { busy = false; if (round >= 5) return end(); phase = "shoot"; draw(); buttons("Your shot: where will you aim?", shoot); }, 1300); }, 400); }
  function end() { draw(); K.$("fb-spots").innerHTML = ""; var w = you > cpu; K.msg(w ? "You win the shoot-out " + you + "–" + cpu + "! 🏆" : you === cpu ? "It's a draw, " + you + "–" + cpu + "!" : "The computer wins " + cpu + "–" + you + ". Try again!"); if (w) { K.cheer(); K.stars(you - cpu >= 2 ? 3 : 2); } K.$("fb-go").hidden = false; }
  function go() { you = 0; cpu = 0; round = 0; busy = false; K.stars(0); K.$("fb-go").hidden = true; draw(); buttons("Your shot: where will you aim?", shoot); K.msg("Five shots each. Pick a spot to shoot."); }
  K.$("fb-go").addEventListener("click", go); K.muteButton(K.$("fb-tools")); you = 0; cpu = 0; round = 0; draw(); K.msg("Press Start for a penalty shoot-out.");
})();
