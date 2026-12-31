/* Last diya: take 1, 2 or 3 lamps in turn. Whoever takes the last lamp wins. Can you find the trick? */
(function () {
  var K = Kids, n, turn, level = "easy", start0;
  function start() { start0 = K.rint(13, 21); n = start0; turn = "you"; K.stars(0); draw(); K.msg("There are " + n + " lamps. Take 1, 2 or 3. Whoever takes the last lamp wins!"); }
  function draw() { var row = K.$("ld-lamps"); row.innerHTML = ""; for (var i = 0; i < n; i++) K.el("span", { class: "ld-lamp" }, row, "🪔"); K.$("ld-left").textContent = n + " lamp" + (n === 1 ? "" : "s") + " left";
    [].forEach.call(document.querySelectorAll("[data-take]"), function (b) { b.disabled = turn !== "you" || +b.dataset.take > n; }); }
  function take(k, who) { n -= k; K.click(); draw(); if (n === 0) { var won = who === "you"; K.msg(won ? "You took the last lamp! You win! 🏆" : "The computer took the last lamp. Try again!"); if (won) { K.stars(level === "hard" ? 3 : 2); K.cheer(); } turn = "over"; draw(); K.$("ld-go").hidden = false; return; }
    if (who === "you") { turn = "cpu"; draw(); K.msg("The computer is thinking…"); setTimeout(cpu, 700); } else { turn = "you"; draw(); K.msg("The computer took " + k + ". " + n + " left. Your turn!"); } }
  function cpu() { var k = n % 4; if (level === "easy" || k === 0) k = K.rint(1, Math.min(3, n)); take(k, "cpu"); }
  [].forEach.call(document.querySelectorAll("[data-take]"), function (b) { b.addEventListener("click", function () { if (turn === "you") take(+b.dataset.take, "you"); }); });
  [].forEach.call(document.querySelectorAll("[data-level]"), function (b) { b.addEventListener("click", function () { level = b.dataset.level; [].forEach.call(document.querySelectorAll("[data-level]"), function (x) { x.setAttribute("aria-pressed", String(x === b)); }); start(); }); });
  K.$("ld-go").addEventListener("click", function () { K.$("ld-go").hidden = true; start(); }); K.muteButton(K.$("ld-tools")); start();
})();
