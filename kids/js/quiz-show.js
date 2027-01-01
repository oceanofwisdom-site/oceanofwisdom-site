/* Quiz Show: ten questions on a television-style stage, with a prize ladder of stars and two helpers (50:50 and the owl's hint). */
(function () {
  var K = Kids, box = K.$("qs-box"), go = K.$("qs-go"), cat = "mixed", qs = [], n = 0, lives = 0, used5050 = false, usedHint = false, timer = null, left = 0;
  var R = K.rint, pick = function (a) { return a[R(0, a.length - 1)]; };
  function ch(ans, wrong) { var c = [ans]; wrong.forEach(function (w) { if (c.indexOf(w) < 0 && c.length < 4) c.push(w); }); return K.shuffle(c); }
  function nums(ans, spread, min) { var c = [ans]; while (c.length < 4) { var w = ans + R(-spread, spread); if (w >= (min || 0) && c.indexOf(w) < 0) c.push(w); } return K.shuffle(c); }
  var DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var NUMW = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
  var PL = [["cat", "cats"], ["box", "boxes"], ["baby", "babies"], ["child", "children"], ["mouse", "mice"], ["foot", "feet"], ["tooth", "teeth"], ["bus", "buses"], ["leaf", "leaves"], ["man", "men"], ["sheep", "sheep"]];
  var RH = [["cat", "hat", ["dog", "cup", "sun"]], ["sun", "bun", ["cat", "pen", "top"]], ["cake", "lake", ["ball", "tree", "fish"]], ["ring", "king", ["moon", "star", "bed"]], ["moon", "spoon", ["cake", "hat", "box"]], ["bee", "tree", ["cow", "pan", "dog"]], ["rain", "train", ["kite", "shoe", "fan"]], ["night", "light", ["rose", "cup", "bell"]]];
  var CW = [["sun", "flower", "sunflower"], ["rain", "bow", "rainbow"], ["foot", "ball", "football"], ["tooth", "brush", "toothbrush"], ["butter", "fly", "butterfly"], ["star", "fish", "starfish"], ["pan", "cake", "pancake"], ["snow", "man", "snowman"]];
  var OP = [["hot", "cold"], ["big", "small"], ["up", "down"], ["day", "night"], ["fast", "slow"], ["happy", "sad"], ["open", "closed"], ["full", "empty"], ["wet", "dry"], ["tall", "short"]];
  var GEN = {
    maths: [
      function () { var a = R(2, 12), b = R(1, 9); return { q: a + " + " + b + " = ?", a: a + b, c: nums(a + b, 3, 1) }; },
      function () { var a = R(8, 20), b = R(1, 8); return { q: a + " − " + b + " = ?", a: a - b, c: nums(a - b, 3, 0) }; },
      function () { var a = R(2, 10), b = R(2, 10); return { q: a + " × " + b + " = ?", a: a * b, c: nums(a * b, 6, 1) }; },
      function () { var a = R(2, 20); return { q: "What is double " + a + "?", a: a * 2, c: nums(a * 2, 4, 1) }; },
      function () { var a = R(2, 15) * 2; return { q: "What is half of " + a + "?", a: a / 2, c: nums(a / 2, 3, 1) }; },
      function () { var st = R(1, 10), step = pick([2, 3, 5, 10]), k = R(1, 3), s = [0, 1, 2, 3, 4].map(function (i) { return st + i * step; }), ans = s[k]; s[k] = "__"; return { q: s.join(", ") + " … which number is missing?", a: ans, c: nums(ans, step, 0) }; },
      function () { var a = R(10, 99); return { q: "Is " + a + " even or odd?", a: a % 2 ? "odd" : "even", c: ["even", "odd"] }; },
      function () { var a = R(21, 98); return { q: "How many tens are in " + a + "?", a: Math.floor(a / 10), c: nums(Math.floor(a / 10), 2, 0) }; },
      function () { var a = R(10, 99), b = R(10, 99); if (a === b) b++; return { q: "Which number is bigger?", a: Math.max(a, b), c: [a, b] }; }
    ],
    words: [
      function () { var p = pick(PL); return { q: "One " + p[0] + ", two …?", a: p[1], c: ch(p[1], [p[0] + "s", p[0] + "es", p[1] === p[0] ? p[0] + "ies" : p[0]]) }; },
      function () { var r = pick(RH); return { q: "Which word rhymes with “" + r[0] + "”?", a: r[1], c: ch(r[1], r[2]) }; },
      function () { var c = pick(CW); return { q: "“" + c[0] + "” + “" + c[1] + "” makes …?", a: c[2], c: ch(c[2], CW.filter(function (x) { return x !== c; }).map(function (x) { return x[2]; }).slice(0, 5).sort(function () { return Math.random() - 0.5; })) }; },
      function () { var o = pick(OP), rev = Math.random() < 0.5; return { q: "What is the opposite of “" + (rev ? o[1] : o[0]) + "”?", a: rev ? o[0] : o[1], c: ch(rev ? o[0] : o[1], K.shuffle(OP.filter(function (x) { return x !== o; })).slice(0, 3).map(function (x) { return x[rev ? 0 : 1]; })) }; },
      function () { var i = R(0, 24), L = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"; return { q: "Which letter comes just after " + L[i] + "?", a: L[i + 1], c: ch(L[i + 1], [L[(i + 2) % 26], L[Math.max(0, i - 1)], L[(i + 5) % 26]]) }; },
      function () { var k = R(1, 20); return { q: "How do you write " + k + " in words?", a: NUMW[k], c: ch(NUMW[k], [NUMW[(k + 1) % 21], NUMW[Math.max(0, k - 1)], NUMW[(k + 10) % 21]]) }; }
    ],
    world: [
      function () { var i = R(0, 6); return { q: "Which day comes after " + DAYS[i] + "?", a: DAYS[(i + 1) % 7], c: ch(DAYS[(i + 1) % 7], [DAYS[(i + 6) % 7], DAYS[(i + 2) % 7], DAYS[(i + 3) % 7]]) }; },
      function () { var i = R(0, 11); return { q: "Which month comes after " + MONTHS[i] + "?", a: MONTHS[(i + 1) % 12], c: ch(MONTHS[(i + 1) % 12], [MONTHS[(i + 11) % 12], MONTHS[(i + 2) % 12], MONTHS[(i + 6) % 12]]) }; },
      function () { return pick([{ q: "How many days are in a week?", a: 7, c: [5, 6, 7, 10] }, { q: "How many months are in a year?", a: 12, c: [10, 11, 12, 13] }, { q: "How many hours are in a day?", a: 24, c: [12, 20, 24, 60] }, { q: "How many minutes are in an hour?", a: 60, c: [24, 30, 60, 100] }]); },
      function () { return pick([{ q: "Which planet is closest to the Sun?", a: "Mercury", c: ["Mercury", "Venus", "Earth", "Mars"] }, { q: "Which is the biggest planet?", a: "Jupiter", c: ["Jupiter", "Earth", "Mars", "Mercury"] }]); }
    ]
  };
  function make() { var list = []; for (var i = 0; i < 10; i++) { var c = cat === "mixed" ? pick(["maths", "maths", "words", "words", "world"]) : cat; var q = pick(GEN[c])(); q.c = K.shuffle(q.c.slice()); list.push(q); } return list; }
  function ladder() { var l = K.el("ol", { class: "qs-ladder", reversed: "" }, box); for (var i = 10; i >= 1; i--) { var li = K.el("li", { class: i - 1 < n ? "won" : i - 1 === n ? "now" : "" }, l, "⭐ " + i); } }
  function show() {
    box.innerHTML = ""; if (timer) clearInterval(timer);
    var stage = K.el("div", { class: "qs-stage" }, box);
    K.el("div", { class: "qs-host" }, stage, "🦉"); var bub = K.el("div", { class: "qs-bubble" }, stage, "Question " + (n + 1) + " of 10 for " + (n + 1) + " ⭐");
    var q = qs[n]; K.el("div", { class: "qs-q" }, stage, q.q);
    var tbar = K.el("div", { class: "qs-time" }, stage), fill = K.el("span", {}, tbar);
    var grid = K.el("div", { class: "qs-answers" }, stage), L = "ABCD";
    q.c.forEach(function (c, i) { var b = K.el("button", { type: "button", class: "qs-ans" }, grid); K.el("b", {}, b, L[i] + ":"); b.appendChild(document.createTextNode(" " + c)); b.dataset.v = String(c); b.addEventListener("click", function () { answer(b); }); });
    var help = K.el("div", { class: "kg-row qs-help" }, stage);
    var h1 = K.el("button", { type: "button", class: "kids-btn alt" }, help, "✂️ 50:50"); h1.disabled = used5050;
    h1.addEventListener("click", function () { used5050 = true; h1.disabled = true; var wrong = [].filter.call(grid.children, function (b) { return b.dataset.v !== String(q.a); }); K.shuffle(wrong).slice(0, Math.min(2, wrong.length - 1 || 1)).forEach(function (b) { b.disabled = true; b.classList.add("gone"); }); });
    var h2 = K.el("button", { type: "button", class: "kids-btn alt" }, help, "🦉 Owl's hint"); h2.disabled = usedHint;
    h2.addEventListener("click", function () { usedHint = true; h2.disabled = true; bub.textContent = "Hoo! I think it might be " + String(q.a).charAt(0).toUpperCase() + "… something. Think carefully!"; });
    ladder();
    left = 30; fill.style.width = "100%";
    timer = setInterval(function () { left--; fill.style.width = (left / 30 * 100) + "%"; if (left <= 5) fill.classList.add("low"); if (left <= 0) { clearInterval(timer); timeUp(); } }, 1000);
    K.msg("Tap the right answer before the time runs out!");
  }
  function lock() { [].forEach.call(box.querySelectorAll(".qs-ans"), function (b) { b.disabled = true; if (b.dataset.v === String(qs[n].a)) b.classList.add("right"); }); }
  function answer(b) {
    clearInterval(timer); lock();
    if (b.dataset.v === String(qs[n].a)) { K.good(); b.classList.add("right"); n++; K.msg("Correct! ⭐ " + n); if (n === 10) return setTimeout(function () { finish(true); }, 900); setTimeout(show, 1100); }
    else { K.bad(); b.classList.add("wrong"); K.msg("Oh no! The answer was " + qs[n].a + "."); setTimeout(function () { finish(false); }, 1500); }
  }
  function timeUp() { lock(); K.bad(); K.msg("Time's up! The answer was " + qs[n].a + "."); setTimeout(function () { finish(false); }, 1500); }
  function finish(all) {
    box.innerHTML = ""; var st = n >= 10 ? 3 : n >= 7 ? 2 : n >= 4 ? 1 : 0; K.stars(st); if (st >= 2) K.cheer();
    var best = K.best("quiz-show-" + cat, n);
    K.el("div", { class: "qs-end" }, box, all ? "🏆 You answered all ten! Quiz champion!" : "You won " + n + " ⭐ of 10."); K.msg("Best in this quiz: " + best + " ⭐. Press Play again for new questions.");
    go.hidden = false; go.textContent = "Play again";
  }
  [].forEach.call(document.querySelectorAll("[data-qs]"), function (b) { b.addEventListener("click", function () { cat = b.dataset.qs; [].forEach.call(document.querySelectorAll("[data-qs]"), function (x) { x.setAttribute("aria-pressed", String(x === b)); }); }); });
  go.addEventListener("click", function () { go.hidden = true; qs = make(); n = 0; used5050 = usedHint = false; K.stars(0); show(); });
  K.msg("Pick a subject and press Start. Ten questions, two helpers, and 30 seconds for each question!");
  K.muteButton(K.$("qs-tools"));
})();
