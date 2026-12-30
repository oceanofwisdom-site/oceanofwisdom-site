/* Opposites: a memory game. Find the two cards that mean the opposite of each other. */
(function () {
  var K = Kids, ALL = [["hot 🔥", "cold 🧊"], ["big 🐘", "small 🐜"], ["day ☀️", "night 🌙"], ["happy 😀", "sad 😢"], ["up ⬆️", "down ⬇️"], ["fast 🐆", "slow 🐢"], ["wet 💧", "dry 🏜️"], ["open 📖", "shut 📕"], ["full 🍲", "empty 🥣"], ["old 👴", "young 👶"], ["loud 📢", "quiet 🤫"], ["in 📥", "out 📤"]], size = 6;
  function start() { K.stars(0); K.memory({ box: "op-grid", cols: size > 6 ? 4 : 3, small: true, key: "opposites-" + size, pairs: K.pick(ALL, size) }); }
  [].forEach.call(document.querySelectorAll("[data-size]"), function (x) { x.addEventListener("click", function () { size = +x.getAttribute("data-size"); [].forEach.call(document.querySelectorAll("[data-size]"), function (y) { y.setAttribute("aria-pressed", String(y === x)); }); start(); }); });
  K.$("op-new").addEventListener("click", start); K.muteButton(K.$("op-tools")); start();
})();
