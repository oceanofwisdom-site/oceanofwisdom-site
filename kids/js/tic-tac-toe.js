/* Noughts and crosses against the computer. Easy: the computer sometimes slips. Hard: it never loses. */
(function () {
  var K = Kids, b, over, level = "easy", box = K.$("tt-grid"), L = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  function win(s) { for (var i = 0; i < 8; i++) { var l = L[i]; if (s[l[0]] && s[l[0]] === s[l[1]] && s[l[1]] === s[l[2]]) return s[l[0]]; } return s.indexOf("") < 0 ? "draw" : null; }
  function mm(s, me) { var w = win(s); if (w === "O") return [10]; if (w === "X") return [-10]; if (w === "draw") return [0]; var best = [me === "O" ? -99 : 99, -1];
    s.forEach(function (v, i) { if (v) return; s[i] = me; var r = mm(s, me === "O" ? "X" : "O")[0]; s[i] = ""; if (me === "O" ? r > best[0] : r < best[0]) best = [r, i]; }); return best; }
  function draw() { box.innerHTML = ""; b.forEach(function (v, i) { var c = K.el("button", { type: "button", class: "kg-cell", "aria-label": "Square " + (i + 1) + (v ? ", " + (v === "X" ? "your cross" : "computer's nought") : ", empty") }, box, v === "X" ? "❌" : v === "O" ? "⭕" : ""); c.addEventListener("click", function () { play(i); }); }); }
  function end(w) { over = true; K.msg(w === "X" ? "You win! Well played!" : w === "O" ? "The computer wins. Try again!" : "A draw! Nobody wins."); if (w === "X") { K.cheer(); K.stars(3); } else K.stars(w === "draw" ? 2 : 0); }
  function play(i) { if (over || b[i]) return; b[i] = "X"; K.click(); draw(); var w = win(b); if (w) return end(w);
    setTimeout(function () { var free = b.map(function (v, j) { return v ? -1 : j; }).filter(function (j) { return j >= 0; }), m = (level === "easy" && Math.random() < 0.45) ? free[K.rint(0, free.length - 1)] : mm(b.slice(), "O")[1];
      b[m] = "O"; K.tone(440, 0.08, "sine", 0.08); draw(); var w2 = win(b); if (w2) end(w2); else K.msg("Your turn."); }, 400); }
  function start() { b = ["", "", "", "", "", "", "", "", ""]; over = false; K.stars(0); box.className = "kg-grid"; box.style.gridTemplateColumns = "repeat(3,minmax(0,1fr))"; box.style.maxWidth = "360px"; draw(); K.msg("You are ❌. Tap a square."); }
  [].forEach.call(document.querySelectorAll("[data-level]"), function (x) { x.addEventListener("click", function () { level = x.getAttribute("data-level"); [].forEach.call(document.querySelectorAll("[data-level]"), function (y) { y.setAttribute("aria-pressed", String(y === x)); }); start(); }); });
  K.$("tt-new").addEventListener("click", start); K.muteButton(K.$("tt-tools")); start();
})();
