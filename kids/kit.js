/* Kids' Corner game kit, shared by every game page.
   Everything runs on this device: nothing is sent anywhere and nothing is loaded from other websites.
   The short beeps and cheers are made by this page from sound waves; instrument sounds are the free,
   credited recordings of the oceanofwisdom.site Music Lab (see /studio/samples/CREDITS.txt). */
(function (G) {
  "use strict";
  var K = {};
  K.$ = function (id) { return document.getElementById(id); };
  K.el = function (tag, attrs, parent, text) {
    var e = document.createElement(tag);
    for (var k in attrs || {}) { if (k === "class") e.className = attrs[k]; else e.setAttribute(k, attrs[k]); }
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  };
  var NS = "http://www.w3.org/2000/svg";
  K.svg = function (tag, attrs, parent, text) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  };
  K.rint = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
  K.shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  K.pick = function (a, n) { return K.shuffle(a).slice(0, n); };
  K.msg = function (t, id) { var m = K.$(id || "kg-msg"); if (m) m.textContent = t; };

  /* ---- sounds ---- */
  var ctx = null;
  function ac() {
    if (!ctx) { try { ctx = new (G.AudioContext || G.webkitAudioContext)(); } catch (e) { return null; } }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  K.audio = ac;
  K.muted = false;
  try { K.muted = localStorage.getItem("oow-kids-mute") === "1"; } catch (e) {}
  K.tone = function (f, d, type, vol, when) {
    var c = ac(); if (!c || K.muted) return;
    var t = c.currentTime + (when || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type || "sine"; o.frequency.value = f; g.gain.value = 0;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || 0.18, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0008, t + (d || 0.2));
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + (d || 0.2) + 0.05);
  };
  K.good = function () { K.tone(660, 0.12, "triangle"); K.tone(880, 0.18, "triangle", 0.18, 0.1); };
  K.bad = function () { K.tone(220, 0.25, "sine", 0.12); };
  K.click = function () { K.tone(520, 0.05, "square", 0.05); };
  K.cheer = function () {
    [523, 659, 784, 1047].forEach(function (f, i) { K.tone(f, 0.25, "triangle", 0.16, i * 0.11); });
    if (G.matchMedia && G.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var fx = K.el("div", { class: "kg-fx", "aria-hidden": "true" }, document.body), sy = ["⭐", "🌟", "🎉", "🪔", "🌸", "✨"];
    for (var i = 0; i < 26; i++) { var s = K.el("span", {}, fx, sy[i % sy.length]); s.style.left = Math.random() * 100 + "vw"; s.style.animationDelay = Math.random() * 0.8 + "s"; }
    setTimeout(function () { fx.remove(); }, 3400);
  };

  /* Recorded instruments from the Music Lab: one file per instrument, notes by byte range (see samples/index.json). */
  var idxP = null, bufs = {};
  function index() { if (!idxP) idxP = fetch("/studio/samples/index.json").then(function (r) { return r.json(); }); return idxP; }
  K.loadInst = function (inst) {
    if (bufs[inst]) return bufs[inst];
    bufs[inst] = Promise.all([index(), fetch("/studio/samples/" + inst + ".mp3").then(function (r) { return r.arrayBuffer(); })]).then(function (v) {
      var e = v[0][inst], all = v[1], c = ac(), keys = Object.keys(e.notes).sort(function (a, b) { return (+a) - (+b); });
      return Promise.all(keys.map(function (k) {
        var n = e.notes[k];
        return new Promise(function (res) { c.decodeAudioData(all.slice(n[0], n[0] + n[1]), function (b) { res([+k, b]); }, function () { res(null); }); });
      })).then(function (l) { return { notes: l.filter(Boolean), tuning: e.tuning || {} }; });
    });
    return bufs[inst];
  };
  /* Play one recording: for drums 'key' is the stroke number; for pitched instruments it is a MIDI note. */
  K.playInst = function (inst, key, vol, dur) {
    var c = ac(); if (!c) return Promise.resolve();
    return K.loadInst(inst).then(function (r) {
      if (K.muted || !r.notes.length) return;
      var best = r.notes[0];
      r.notes.forEach(function (n) { if (Math.abs(n[0] - key) < Math.abs(best[0] - key)) best = n; });
      var s = c.createBufferSource(), g = c.createGain(), t = c.currentTime + 0.01;
      s.buffer = best[1];
      var real = best[0] + (r.tuning[best[0]] || 0) / 100;
      if (r.notes.length > 1 && Math.abs(key - best[0]) < 13) s.playbackRate.value = Math.pow(2, (key - real) / 12);
      g.gain.value = 0; g.gain.setValueAtTime(vol || 0.8, t);
      if (dur) { g.gain.setValueAtTime(vol || 0.8, t + dur); g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.25); }
      s.connect(g); g.connect(c.destination); s.start(t); if (dur) s.stop(t + dur + 0.3);
    });
  };

  /* ---- scores kept on this device only ---- */
  K.best = function (key, val, lowerIsBetter) {
    var k = "oow-kids-best-" + key, old = null;
    try { old = JSON.parse(localStorage.getItem(k)); } catch (e) {}
    if (val == null) return old;
    if (old == null || (lowerIsBetter ? val < old : val > old)) { try { localStorage.setItem(k, JSON.stringify(val)); } catch (e) {} return val; }
    return old;
  };
  K.ink = function (bg) { var h = bg.replace("#", ""), L = [0, 2, 4].map(function (i) { var c = parseInt(h.substr(i, 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }), y = 0.2126 * L[0] + 0.7152 * L[1] + 0.0722 * L[2];
    return 1.05 / (y + 0.05) >= 4.5 ? "#fff" : "#1f1a10"; };   // white writing where it is easy to read, dark writing on light colours
  K.stars = function (n, of, id) { var s = K.$(id || "kg-stars"); if (s) { s.textContent = "⭐".repeat(n) + "☆".repeat(Math.max(0, (of || 3) - n)); s.setAttribute("aria-label", n + " of " + (of || 3) + " stars"); } };

  /* ---- a sound on/off button for every page ---- */
  K.muteButton = function (parent) {
    var b = K.el("button", { type: "button", class: "kids-btn alt", "aria-pressed": String(K.muted) }, parent, K.muted ? "🔇 Sound off" : "🔊 Sound on");
    b.addEventListener("click", function () { K.muted = !K.muted; try { localStorage.setItem("oow-kids-mute", K.muted ? "1" : "0"); } catch (e) {} b.textContent = K.muted ? "🔇 Sound off" : "🔊 Sound on"; b.setAttribute("aria-pressed", String(K.muted)); });
    return b;
  };

  /* ---- generic quiz: rounds of "pick the right answer" ---- */
  K.quiz = function (o) {
    var box = K.$(o.box || "kg-quiz"), round = 0, score = 0, cur = null, total = o.rounds || 10;
    var prompt = K.el("div", { class: "kg-big", "aria-live": "polite" }, box), extra = K.el("div", {}, box), ch = K.el("div", { class: "kg-choices" }, box);
    var row = K.el("p", { class: "kg-row" }, box), next = K.el("button", { type: "button", class: "kids-btn" }, row, "Next →");
    next.hidden = true;
    function show() {
      if (round >= total) {
        var st = score >= total * 0.9 ? 3 : score >= total * 0.6 ? 2 : score > 0 ? 1 : 0;
        prompt.textContent = "You got " + score + " out of " + total + "!"; extra.innerHTML = ""; ch.innerHTML = "";
        K.stars(st); if (st >= 2) K.cheer();
        K.best(o.key || location.pathname, score);
        next.textContent = "Play again"; next.hidden = false; round = -1; score = 0; return;
      }
      cur = o.make(round); round++;
      prompt.textContent = cur.prompt; extra.innerHTML = ""; ch.innerHTML = ""; next.hidden = true; next.textContent = "Next →";
      if (cur.extra) cur.extra(extra);
      K.msg("Question " + round + " of " + total);
      cur.choices.forEach(function (c) {
        var b = K.el("button", { type: "button", class: "kg-choice" }, ch, c.label || c);
        if (c.html) b.innerHTML = c.html;
        if (c.pic) { b.textContent = ""; b.classList.add("has-pic"); var pv = K.el("span", { class: "kg-pic", "aria-hidden": "true" }, b); c.pic(pv); K.el("span", { class: "kg-lab" }, b, c.label); }   // a picture above the words
        else if (String(c.label != null ? c.label : c).length <= 3 && !/^\d+$/.test(String(c.label != null ? c.label : c))) b.style.fontSize = "2.2em";
        b.addEventListener("click", function () {
          if (!next.hidden) return;
          var val = c.value != null ? c.value : (c.label || c);
          if (val === cur.answer) { b.classList.add("right"); score++; K.good(); K.msg(cur.praise || ["Well done!", "Yes, that's right!", "Super!", "Great job!"][K.rint(0, 3)]); }
          else { b.classList.add("wrong"); K.bad(); [].forEach.call(ch.children, function (x, i) { var cv = cur.choices[i]; if ((cv.value != null ? cv.value : (cv.label || cv)) === cur.answer) x.classList.add("right"); }); K.msg(cur.explain || "Not quite. The right answer is shown in green."); }
          if (cur.after) cur.after();
          next.hidden = false; next.focus();
        });
      });
    }
    next.addEventListener("click", function () { if (round === -1) round = 0; show(); });
    show();
  };

  /* ---- generic memory: find the pairs ---- */
  K.memory = function (o) {
    var box = K.$(o.box || "kg-memory"), first = null, lock = false, found = 0, moves = 0;
    var cards = K.shuffle(o.pairs.reduce(function (a, p, i) { a.push({ id: i, face: p[0], onShow: p[2] }); a.push({ id: i, face: p[1] != null ? p[1] : p[0], onShow: p[2] }); return a; }, []));
    box.innerHTML = ""; box.className = "kg-grid"; box.style.gridTemplateColumns = "repeat(" + (o.cols || 4) + ",minmax(0,1fr))";
    cards.forEach(function (c) {
      var b = K.el("button", { type: "button", class: "kg-cell hidden" + (o.small ? " small" : ""), "aria-label": "Hidden card", "data-id": c.id }, box);
      c.btn = b;
      b.addEventListener("click", function () {
        if (lock || b.classList.contains("done") || c === first) return;
        b.classList.remove("hidden"); b.textContent = c.face; b.setAttribute("aria-label", c.face); if (c.onShow) c.onShow(); else K.click();
        if (!first) { first = c; return; }
        moves++; var a = first; first = null;
        if (a.id === c.id) { a.btn.classList.add("done"); b.classList.add("done"); found++; setTimeout(K.good, 250); K.msg("A pair! " + (o.pairs.length - found) + " left."); if (o.onPair) o.onPair(c.id, [a.btn, b]);
          if (found === o.pairs.length) { var st = moves <= o.pairs.length * 1.5 ? 3 : moves <= o.pairs.length * 2.2 ? 2 : 1; K.stars(st); K.msg("All pairs found in " + moves + " tries!"); K.cheer(); K.best(o.key || location.pathname, moves, true); if (o.onWin) o.onWin(moves); } }
        else { lock = true; setTimeout(function () { [a, c].forEach(function (x) { x.btn.classList.add("hidden"); x.btn.textContent = ""; x.btn.setAttribute("aria-label", "Hidden card"); }); lock = false; }, 1000); }
      });
    });
    K.msg("Turn over two cards. Find all " + o.pairs.length + " pairs.");
  };

  /* ---- for every game: a full-screen button, a days-in-a-row count, and a little pop for the stars ----
     The count of days is kept only in this browser (localStorage); nothing is sent anywhere. */
  function today(d) { d = d || new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  K.streak = function () {
    var days = [];
    try { days = JSON.parse(localStorage.getItem("oow-kids-days") || "[]"); } catch (e) {}
    var t = today(); if (days.indexOf(t) < 0) { days.push(t); days = days.slice(-60); try { localStorage.setItem("oow-kids-days", JSON.stringify(days)); } catch (e) {} }
    var n = 0, d = new Date();
    while (days.indexOf(today(d)) >= 0) { n++; d.setDate(d.getDate() - 1); }
    return n;
  };
  var oldStars = K.stars;
  K.stars = function (n, of, id) {
    oldStars(n, of, id); var s = K.$(id || "kg-stars"); if (!s || !n) return;
    s.classList.remove("pop"); void s.offsetWidth; s.classList.add("pop");
  };
  function gameBox() { return document.querySelector(".cm") || document.querySelector(".kg") || document.querySelector(".mp-wrap"); }
  function fsApi(el) { return el.requestFullscreen || el.webkitRequestFullscreen; }
  function fsEl() { return document.fullscreenElement || document.webkitFullscreenElement; }
  K.fullScreen = function () {
    var w = gameBox(); if (!w || w.querySelector(".kg-fsbar")) return;
    var bar = K.el("div", { class: "kg-fsbar" }); w.insertBefore(bar, w.firstChild);
    var n = K.streak();
    K.el("span", { class: "kg-streak" }, bar, n > 1 ? "🔥 " + n + " days in a row!" : "🌱 Day 1: come back tomorrow!");
    var btn = K.el("button", { type: "button", class: "kg-fsbtn", "aria-pressed": "false" }, bar, "⛶ Full screen");
    function on() { return w.classList.contains("kg-full"); }
    function show(full) {
      w.classList.toggle("kg-full", full); document.documentElement.classList.toggle("kg-fullmode", full);
      btn.textContent = full ? "✕ Exit full screen" : "⛶ Full screen"; btn.setAttribute("aria-pressed", String(full));
      setTimeout(function () { G.dispatchEvent(new Event("resize")); }, 60);
      if (!full) w.scrollIntoView({ block: "start" });
    }
    btn.addEventListener("click", function () {
      if (on()) { if (fsEl()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } show(false); return; }
      show(true); var f = fsApi(w);
      if (f) { try { var r = f.call(w); if (r && r.catch) r.catch(function () {}); } catch (e) {} }
    });
    function changed() { if (!fsEl() && on() && w.dataset.kgReal) show(false); w.dataset.kgReal = fsEl() ? "1" : ""; }
    document.addEventListener("fullscreenchange", changed); document.addEventListener("webkitfullscreenchange", changed);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && on() && !fsEl()) show(false); });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", K.fullScreen); else setTimeout(K.fullScreen, 0);

  G.Kids = K;
})(window);
