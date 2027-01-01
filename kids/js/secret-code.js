/* Secret Code: every letter has been swapped for a picture. Use the code key to read the secret word. */
(function () {
  var K = Kids, PICS = Array.from("🌞🌙⭐🌈🔥💧🍀🌸🍎🐟🐢🐝🦋🎈🎵🔔🔑🎁🚀⚽🪁🧩🍩🐘🦚🌵"), ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  var WORDS = ["CAT", "DOG", "SUN", "FISH", "KITE", "STAR", "MOON", "TREE", "BOOK", "CAKE", "LION", "FROG", "RAIN", "SHIP", "MILK", "DRUM", "LAMP", "ROSE", "BIRD", "GOAT", "MANGO", "TIGER", "APPLE", "TRAIN", "HOUSE", "PLANT", "CLOUD", "SMILE", "LOTUS", "SNAKE"];
  var pool = K.shuffle(WORDS);
  K.quiz({ box: "sc-quiz", rounds: 10, make: function (r) {
    var word = pool[r % pool.length], key = {}, pics = K.shuffle(PICS); ABC.split("").forEach(function (L, i) { key[L] = pics[i]; });
    var letters = []; word.split("").forEach(function (L) { if (letters.indexOf(L) < 0) letters.push(L); });
    var extra = K.shuffle(ABC.split("").filter(function (L) { return letters.indexOf(L) < 0; })).slice(0, r < 5 ? 2 : 4), shown = K.shuffle(letters.concat(extra));
    var wrong = K.shuffle(WORDS.filter(function (w) { return w !== word && w.length === word.length; })).slice(0, 3);
    return { prompt: "🔐 Crack the code! What is the secret word?", answer: word, choices: K.shuffle([word].concat(wrong)).map(function (w) { return { label: w, value: w }; }),
      extra: function (box) {
        var code = K.el("div", { class: "sc-code" }, box); word.split("").forEach(function (L) { K.el("span", {}, code, key[L]); });
        var kt = K.el("div", { class: "sc-key" }, box); K.el("b", {}, kt, "Code key:");
        shown.forEach(function (L) { var c = K.el("span", { class: "sc-pair" }, kt); K.el("i", {}, c, key[L]); c.appendChild(document.createTextNode(" = " + L)); });
      },
      praise: "You cracked it: " + word + "! 🔓", explain: "The pictures spell " + word + "." };
  } });
  K.muteButton(K.$("sc-tools"));
})();
