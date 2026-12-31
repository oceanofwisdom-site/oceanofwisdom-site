/* Instrument families: is it a string, woodwind, brass or percussion instrument? Hear it, then choose. */
(function () {
  var K = Kids, I = [["violin", "🎻 Violin", "strings", 67], ["cello", "Cello", "strings", 48], ["harp", "Harp", "strings", 60], ["sitar", "Sitar", "strings", 62], ["guitar", "🎸 Guitar", "strings", 55],
    ["flute", "Flute", "woodwind", 72], ["clarinet", "Clarinet", "woodwind", 60], ["oboe", "Oboe", "woodwind", 67], ["bansuri", "Bansuri", "woodwind", 67], ["altosax", "🎷 Saxophone", "woodwind", 62],
    ["trumpet", "🎺 Trumpet", "brass", 67], ["trombone", "Trombone", "brass", 55], ["tuba", "Tuba", "brass", 41], ["frenchhorn", "French horn", "brass", 55],
    ["xylophone", "Xylophone", "percussion", 72], ["timpani", "Timpani", "percussion", 45], ["tabla", "Tabla", "percussion", 3], ["marimba", "Marimba", "percussion", 67]];
  var F = [["strings", "🎻 Strings"], ["woodwind", "🪈 Woodwind"], ["brass", "🎺 Brass"], ["percussion", "🥁 Percussion"]];
  var WHY = { strings: "its sound comes from strings that vibrate", woodwind: "you blow into it and the air inside vibrates (the saxophone is made of brass but is a woodwind, because it uses a reed)", brass: "you buzz your lips into a metal mouthpiece", percussion: "you hit it, shake it or scrape it" };
  K.quiz({ box: "if-quiz", rounds: 10, make: function () {
    var x = K.pick(I, 1)[0];
    return { prompt: "Which family is the " + x[1].replace(/^\S+ /, "") + " in?", answer: x[2],
      extra: function (box) { var b = K.el("button", { type: "button", class: "kids-btn alt" }, box, "🔊 Hear the " + x[1].replace(/^\S+ /, "").toLowerCase()); b.addEventListener("click", function () { K.playInst(x[0], x[3], 0.9, 1.2); }); K.loadInst(x[0]); },
      choices: F.map(function (f) { return { label: f[1], value: f[0] }; }), explain: "The " + x[1].replace(/^\S+ /, "").toLowerCase() + " is in the " + x[2] + " family: " + WHY[x[2]] + "." };
  } });
  K.muteButton(K.$("if-tools"));
})();
