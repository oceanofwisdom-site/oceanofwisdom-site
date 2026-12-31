/* Swap jigsaw: the picture is cut into squares and mixed up. Tap two squares to swap them until the picture is whole again. */
(function () {
  var K = Kids, box = K.$("sj-grid"), N = 3, order = [], sel = -1, moves = 0, pic = "", P = 480;
  function scene() { var c = document.createElement("canvas"); c.width = c.height = P; var g = c.getContext("2d"), k = K.rint(0, 2);
    var sky = g.createLinearGradient(0, 0, 0, P); sky.addColorStop(0, ["#7cc7f2", "#ffb36b", "#1b2a4a"][k]); sky.addColorStop(1, ["#d8f1ff", "#ffe3a8", "#3c4f7a"][k]); g.fillStyle = sky; g.fillRect(0, 0, P, P);
    g.fillStyle = k === 2 ? "#f6f1c7" : "#ffd23f"; g.beginPath(); g.arc(380, 90, 46, 0, 7); g.fill();
    if (k === 2) { g.fillStyle = "#fff"; for (var s = 0; s < 30; s++) g.fillRect(Math.random() * P, Math.random() * 220, 2, 2); }
    g.fillStyle = "#5cbf60"; g.beginPath(); g.moveTo(0, 330); g.quadraticCurveTo(120, 250, 240, 320); g.quadraticCurveTo(360, 390, 480, 300); g.lineTo(480, 480); g.lineTo(0, 480); g.fill();
    g.fillStyle = "#3f8a1c"; g.fillRect(0, 400, P, 80);
    g.fillStyle = "#e8d3a0"; g.fillRect(90, 250, 150, 120); g.fillStyle = "#c0392b"; g.beginPath(); g.moveTo(70, 255); g.lineTo(165, 180); g.lineTo(260, 255); g.fill(); g.fillStyle = "#8a5a1a"; g.fillRect(150, 310, 35, 60); g.fillStyle = "#7fd3e8"; g.fillRect(105, 275, 30, 28); g.fillRect(195, 275, 30, 28);
    g.fillStyle = "#6b3f16"; g.fillRect(345, 270, 22, 110); g.fillStyle = "#2e8b3d"; g.beginPath(); g.arc(356, 250, 55, 0, 7); g.fill(); g.fillStyle = "#e74c3c"; [[330, 240], [375, 230], [360, 270]].forEach(function (a) { g.beginPath(); g.arc(a[0], a[1], 7, 0, 7); g.fill(); });
    g.font = "54px serif"; g.fillText(["🐄", "🐘", "🦚"][k], 250, 440); g.fillText(["🪁", "🦜", "🌙"][k], 40, 120);
    return c.toDataURL(); }
  function solved() { return order.every(function (v, i) { return v === i; }); }
  function draw() { box.innerHTML = ""; box.style.gridTemplateColumns = "repeat(" + N + ",1fr)";
    order.forEach(function (v, i) { var b = K.el("button", { type: "button", class: "sj-t" + (i === sel ? " sel" : ""), "aria-label": "Piece " + (i + 1) + (v === i ? ", in place" : "") }, box);
      b.style.backgroundImage = "url(" + pic + ")"; b.style.backgroundSize = (N * 100) + "% " + (N * 100) + "%"; b.style.backgroundPosition = (v % N) / (N - 1) * 100 + "% " + Math.floor(v / N) / (N - 1) * 100 + "%";
      b.addEventListener("click", function () { tap(i); }); }); }
  function tap(i) { if (solved()) return; if (sel < 0) { sel = i; K.click(); draw(); return; } if (sel === i) { sel = -1; draw(); return; }
    var t = order[sel]; order[sel] = order[i]; order[i] = t; sel = -1; moves++; K.click(); draw();
    if (solved()) { K.msg("You fixed the picture in " + moves + " swaps! 🎉"); K.stars(moves <= N * N ? 3 : moves <= N * N * 1.6 ? 2 : 1); K.cheer(); K.best("swap-jigsaw-" + N, moves, true); } else K.msg(moves + " swaps so far."); }
  function start() { var lb = K.$("sj-lookbox"); if (lb) lb.innerHTML = ""; pic = scene(); order = []; for (var i = 0; i < N * N; i++) order.push(i); do { order = K.shuffle(order); } while (solved()); sel = -1; moves = 0; K.stars(0); draw(); K.msg("Tap two pieces to swap them."); }
  [].forEach.call(document.querySelectorAll("[data-size]"), function (b) { b.addEventListener("click", function () { N = +b.dataset.size; [].forEach.call(document.querySelectorAll("[data-size]"), function (x) { x.setAttribute("aria-pressed", String(x === b)); }); start(); }); });
  K.$("sj-new").addEventListener("click", start); K.$("sj-peek").addEventListener("click", function () { var box = K.$("sj-lookbox"), img = box.querySelector("img");
    if (img) { box.innerHTML = ""; return; } img = K.el("img", { alt: "The whole picture", src: pic }, box); img.style.cssText = "width:160px;border-radius:10px;border:2px solid #b8892a"; });
  K.muteButton(K.$("sj-tools")); start();
})();
