/* Learn a Tune: an electronic keyboard that lights the next key of a tune, for the visitor to press.
   Tunes come from tunes.json (copyright-free melodies, each read from a named out-of-copyright score).
   Visitors may also type their own notes, in sargam or in letters. Nothing leaves the device. */
(function () {
  "use strict";
  var E = window.OceanEngine, $ = function (id) { return document.getElementById(id); };
  var LO = 48, HI = 84, NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  var ctx = null, out = null, tunes = [], cur = null, steps = [], idx = 0, mode = "", timers = [], inst = "piano", keyEl = {}, along = null;

  function audio() {
    if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); out.gain.value = 1.06 * (typeof vol === "number" ? vol : 85) / 100; out.connect(ctx.destination); }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  function lcd(a, b, frac) { $("lcd-1").textContent = a; if (b != null) $("lcd-2").textContent = b; if (frac != null) $("lcd-bar").style.width = Math.round(frac * 100) + "%"; }
  function spb() { return 60 / +$("speed").value; }
  function noteName(m) { return NAMES[m % 12] + (Math.floor(m / 12) - 1); }

  /* ---- keyboard ---- */
  function buildKeys() {
    var box = $("keys"); box.innerHTML = ""; keyEl = {}; var x = 0, W = window.innerWidth < 640 ? 42 : 46;
    for (var m = LO; m <= HI; m++) {
      var black = [1, 3, 6, 8, 10].indexOf(m % 12) >= 0, k = document.createElement("button");
      k.type = "button"; k.className = black ? "bk" : "wk"; k.dataset.m = m; k.setAttribute("aria-label", noteName(m));
      var nm = document.createElement("span"); nm.className = "nm"; nm.textContent = black ? "" : NAMES[m % 12] + (m % 12 === 0 ? Math.floor(m / 12) - 1 : ""); k.appendChild(nm);
      if (black) { k.style.left = (x - 1 - (W < 44 ? 13 : 14)) + "px"; } else { k.style.width = W + "px"; x += W + 2; }
      box.appendChild(k); keyEl[m] = k;
      k.addEventListener("pointerdown", function (e) { e.preventDefault(); press(+this.dataset.m); });
      k.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); press(+this.dataset.m); } });
    }
    box.style.width = x + "px";
  }
  function flash(m, cls, ms) { var k = keyEl[m]; if (!k) return; k.classList.add(cls); setTimeout(function () { k.classList.remove(cls); }, ms || 220); }
  function sound(m, dur, vel, dest) { audio(); E.play(ctx, dest || out, inst, m, ctx.currentTime + 0.01, Math.max(0.15, dur), vel == null ? 0.85 : vel); }
  function showNext() {
    Object.keys(keyEl).forEach(function (m) { keyEl[m].classList.remove("next"); });
    var s = steps[idx]; if (!s) return; var k = keyEl[s.m]; if (!k) return;
    k.classList.add("next");
    var sc = $("keys-scroll"), r = k.getBoundingClientRect(), b = sc.getBoundingClientRect();
    if (r.left < b.left + 30 || r.right > b.right - 30) sc.scrollLeft += (r.left - b.left) - b.width / 2 + r.width / 2;
  }

  /* ---- a tune into steps that fit the keyboard ---- */
  function load(t) {
    stop(); cur = t; var ev = t.events.slice().sort(function (a, b) { return a[0] - b[0] || b[2] - a[2]; }), seen = {}, list = [];
    ev.forEach(function (e) { var key = e[0].toFixed(3); if (seen[key]) return; seen[key] = 1; list.push({ t: e[0], d: e[1], m: e[2] }); });
    var lo = Math.min.apply(null, list.map(function (s) { return s.m; })), hi = Math.max.apply(null, list.map(function (s) { return s.m; })), sh = 0;
    while (hi + sh > HI) sh -= 12; while (lo + sh < LO) sh += 12;
    list.forEach(function (s) { s.m += sh; }); steps = list; idx = 0;
    lcd(t.name.toUpperCase(), (t.maker ? t.maker + " · " : "") + steps.length + " notes. Press Learn it, or Listen first.", 0);
    $("tune-src").textContent = t.score ? "This tune: melody read from " + t.score + (t.about ? ". About the tune: " + t.about + "." : ".") : "This tune: typed by you on this device.";
    showNext();
  }

  /* ---- modes ---- */
  /* Every Listen or Play along sends its notes through its own volume control ("bus"). The notes of a tune are booked ahead on the
     sound clock, so Stop (or starting another tune) turns that bus down at once and unplugs it: nothing booked can still be heard,
     and two tunes never play on top of each other. Keys the child presses go straight out, so they are never cut off. */
  var bus = null;
  function newBus() { audio(); killBus(); bus = ctx.createGain(); bus.connect(out); return bus; }
  function killBus() {
    if (!bus) return; var b = bus, t = ctx.currentTime; bus = null;
    try { b.gain.cancelScheduledValues(t); b.gain.setValueAtTime(b.gain.value, t); b.gain.linearRampToValueAtTime(0, t + 0.03); } catch (e) {}
    setTimeout(function () { try { b.disconnect(); } catch (e) {} }, 60);
  }
  function stop() { killBus(); timers.forEach(clearTimeout); timers = []; mode = ""; along = null; Object.keys(keyEl).forEach(function (m) { keyEl[m].classList.remove("next", "hit"); }); }
  function listen() {
    if (!cur) return; stop(); audio(); mode = "listen"; var s = spb(), my = newBus();
    E.ensure([inst]).then(function () {
      if (bus !== my) return;                              // stopped (or another tune started) while the sounds were loading
      var t0 = ctx.currentTime + 0.25;
      steps.forEach(function (st, i) {
        E.play(ctx, my, inst, st.m, t0 + st.t * s, Math.max(0.15, st.d * s * 0.95), 0.85);
        timers.push(setTimeout(function () { flash(st.m, "hit", Math.max(120, st.d * s * 900)); lcd(cur.name.toUpperCase(), "Listening: " + noteName(st.m), (i + 1) / steps.length); }, (0.25 + st.t * s) * 1000));
      });
      var end = steps.length ? steps[steps.length - 1].t + steps[steps.length - 1].d : 0;
      timers.push(setTimeout(function () { mode = ""; idx = 0; showNext(); lcd(cur.name.toUpperCase(), "Now press Learn it and play it yourself!", 0); }, (0.4 + end * s) * 1000));
    });
  }
  function learn() {
    if (!cur) return; stop(); audio(); E.ensure([inst]); mode = "learn"; idx = 0; showNext();
    lcd(cur.name.toUpperCase(), "Press the glowing key: " + noteName(steps[0].m), 0);
  }
  function playAlong() {
    if (!cur) return; stop(); audio(); mode = "along"; var s = spb() * 1.25, hits = 0;
    along = { hits: 0 }; var my = newBus();
    E.ensure([inst]).then(function () {
      if (bus !== my) return;
      steps.forEach(function (st, i) {
        timers.push(setTimeout(function () {
          if (along) along.want = { m: st.m, i: i, got: false };
          idx = i; showNext(); lcd(cur.name.toUpperCase(), "Play along: " + noteName(st.m) + "   (" + (along ? along.hits : 0) + " in time)", (i + 1) / steps.length);
          timers.push(setTimeout(function () { if (along && along.want && along.want.i === i && !along.want.got) sound(st.m, st.d * s * 0.9, 0.35, my); }, Math.max(140, st.d * s * 450)));
        }, (0.6 + st.t * s) * 1000));
      });
      var end = steps[steps.length - 1].t + steps[steps.length - 1].d;
      timers.push(setTimeout(function () { var h = along ? along.hits : 0; stop(); idx = 0; showNext(); var pc = Math.round(h / steps.length * 100);
        lcd(pc >= 80 ? "BRAVO!" : "FINISHED", "You played " + h + " of " + steps.length + " notes in time (" + pc + "%).", 1); if (pc >= 80) cheer(); }, (1 + end * s) * 1000));
    });
  }
  function press(m) {
    if (mode === "along" && along && along.want) { if (m === along.want.m && !along.want.got) { along.want.got = true; along.hits++; flash(m, "hit"); } else flash(m, "oops"); sound(m, 0.5); return; }
    if (mode !== "learn") { sound(m, 0.6); flash(m, "down", 160); return; }
    var st = steps[idx];
    if (!st) return;
    if (m !== st.m) { sound(m, 0.35, 0.45); flash(m, "oops", 300); lcd(cur.name.toUpperCase(), "Not that one. Press the glowing key: " + noteName(st.m), idx / steps.length); return; }
    sound(m, st.d * spb() * 0.95); flash(m, "hit", 200); idx++;
    if (idx >= steps.length) { mode = ""; keyEl[m].classList.remove("next"); lcd("WELL DONE!", "You played all of " + cur.name + ". Try Play along next!", 1); cheer(); idx = 0; setTimeout(showNext, 1500); return; }
    showNext(); lcd(cur.name.toUpperCase(), "Next: " + noteName(steps[idx].m) + "   (" + idx + " of " + steps.length + ")", idx / steps.length);
  }
  function cheer() { [72, 76, 79, 84].forEach(function (m, i) { setTimeout(function () { sound(m, 0.25, 0.5); }, i * 110); }); }

  /* ---- typed text: a tune name, or the visitor's own notes ---- */
  var SAR = { sa: 0, re: 2, ga: 4, ma: 5, pa: 7, dha: 9, ni: 11 }, KOMAL = { re: 1, ga: 3, dha: 8, ni: 10 };
  function parseNotes(text) {
    var toks = text.trim().split(/\s+/), ev = [], t = 0, sargam = toks.some(function (x) { return /^(sa|re|ga|ma|pa|dha|ni)/i.test(x); });
    for (var i = 0; i < toks.length; i++) {
      var tk = toks[i];
      if (tk === "-") { if (ev.length) { ev[ev.length - 1][1] += 1; t += 1; } continue; }
      var m = null;
      if (sargam) {
        var g = tk.match(/^(sa|re|ga|ma|pa|dha|ni)(#?)([',]*)$/i); if (!g) return null;
        var base = g[1].toLowerCase(), lower = g[1][0] === g[1][0].toLowerCase();
        m = 60 + (lower && KOMAL[base] != null ? KOMAL[base] : SAR[base]) + (base === "ma" && g[2] ? 1 : 0);
        m += 12 * (g[3].split("'").length - 1) - 12 * (g[3].split(",").length - 1);
      } else {
        var w = tk.match(/^([A-Ga-g])([#b]?)(\d?)$/); if (!w) return null;
        m = 12 * ((w[3] ? +w[3] : 4) + 1) + [0, 2, 4, 5, 7, 9, 11]["CDEFGAB".indexOf(w[1].toUpperCase())] + (w[2] === "#" ? 1 : w[2] === "b" ? -1 : 0);
      }
      ev.push([t, 1, m]); t += 1;
    }
    return ev.length ? ev : null;
  }
  function norm(s) { return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\b(the|a|an|song|tune|play|teach|me|to|how|learn|please|of)\b/g, " ").replace(/\s+/g, " ").trim(); }
  function find(q) {
    var n = norm(q); if (!n) return null; var best = null, bs = 0;
    tunes.forEach(function (t) { var tn = norm(t.name); if (tn === n) { best = t; bs = 99; return; }
      var a = n.split(" "), b = tn.split(" "), common = a.filter(function (w) { return w.length > 2 && b.indexOf(w) >= 0; }).length, sc = common / Math.max(1, Math.min(a.length, b.length));
      if (tn.indexOf(n) >= 0 || n.indexOf(tn) >= 0) sc = Math.max(sc, 0.9); if (sc > bs) { bs = sc; best = t; } });
    return bs >= 0.6 ? best : null;
  }
  $("ask").addEventListener("submit", function (e) {
    e.preventDefault(); var q = $("ask-in").value; if (!q.trim()) return;
    var t = find(q);
    if (t) { $("tune").value = t.slug; load(t); learn(); return; }
    var ev = parseNotes(q);
    if (ev) { var mine = { slug: "", name: "Your tune", maker: "", events: ev }; $("tune").value = ""; load(mine); learn(); return; }
    stop(); lcd("NOT IN THE FREE LIBRARY", "We can only teach copyright-free tunes. Film and modern songs are protected. Pick one from the list, or type your own notes, like Sa Re Ga Ma.", 0);
  });

  /* ---- controls ---- */
  $("b-listen").addEventListener("click", listen);
  $("b-learn").addEventListener("click", learn);
  $("b-along").addEventListener("click", playAlong);
  $("b-stop").addEventListener("click", function () { stop(); idx = 0; showNext(); lcd(cur ? cur.name.toUpperCase() : "READY", "Stopped.", 0); });
  $("names").addEventListener("change", function () { document.body.classList.toggle("hide-names", !this.checked); });
  $("inst").addEventListener("change", function () { pick(this.value); });
  $("tune").addEventListener("change", function () { var t = tunes.filter(function (x) { return x.slug === this.value; }, this)[0]; if (t) load(t); });
  document.addEventListener("keydown", function (e) {
    if (document.activeElement && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return;
    var map = "awsedftgyhujk"; var i = map.indexOf(e.key); if (i >= 0 && !e.repeat) { var base = steps[idx] ? Math.floor(steps[idx].m / 12) * 12 : 60; press(base + i); }
  });

  /* ---- instruments: all 108 of the Music Lab, as family buttons and instrument buttons ---- */
  var SHORT = { indian: "India", keys: "Keys", guitar: "Guitar", strings: "Strings", wind: "Wind", brass: "Brass", percussion: "Bells", drums: "Drum kit", latin: "Hand drums", voices: "Voices", world: "China · Japan" };
  var ORDER = [], famOf = {}, fam = "", sel = $("inst");
  E.FAMILIES.forEach(function (f) {
    var ks = E.offered().filter(function (k) { return E.INSTRUMENTS[k].fam === f[0]; }); if (!ks.length) return;
    var g = document.createElement("optgroup"); g.label = f[1];
    ks.forEach(function (k) { ORDER.push(k); famOf[k] = f; g.appendChild(new Option(E.INSTRUMENTS[k].name, k)); }); sel.appendChild(g);
    var b = document.createElement("button"); b.type = "button"; b.className = "fam"; b.dataset.fam = f[0]; b.title = f[1];
    b.innerHTML = '<span class="cap"></span><span class="sq"><i class="led"></i></span>'; b.firstChild.textContent = SHORT[f[0]] || f[1];
    b.setAttribute("aria-label", f[1] + " (" + ks.length + ")");
    b.addEventListener("click", function () { showFam(f[0]); var first = ORDER.filter(function (k) { return famOf[k][0] === f[0]; }); if (first.indexOf(inst) < 0) pick(first[0]); });
    $("fams").appendChild(b);
  });
  function showFam(fk) {
    fam = fk; [].forEach.call($("fams").children, function (b) { var on = b.dataset.fam === fk; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
    var box = $("patches"); box.innerHTML = "";
    ORDER.filter(function (k) { return famOf[k][0] === fk; }).forEach(function (k) {
      var b = document.createElement("button"); b.type = "button"; b.className = "patch"; b.dataset.k = k; b.textContent = E.INSTRUMENTS[k].name;
      b.addEventListener("click", function () { pick(k); }); box.appendChild(b);
    });
    mark();
  }
  function mark() { [].forEach.call($("patches").children, function (b) { var on = b.dataset.k === inst; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); if (on && b.scrollIntoView) { var bx = $("patches"); if (bx.scrollWidth > bx.clientWidth) bx.scrollLeft = b.offsetLeft - bx.offsetLeft - bx.clientWidth / 2 + b.offsetWidth / 2; } }); var fb = $("fams").querySelector(".on"); if (fb) { var fx = $("fams"); if (fx.scrollWidth > fx.clientWidth) fx.scrollLeft = fb.offsetLeft - fx.offsetLeft - fx.clientWidth / 2 + fb.offsetWidth / 2; } }
  function pick(k) {
    if (!E.INSTRUMENTS[k]) return; var was = mode; if (was === "listen" || was === "along") stop();   // one sound at a time
    inst = k; sel.value = k; if (famOf[k][0] !== fam) showFam(famOf[k][0]); else mark();
    var n = ORDER.indexOf(k) + 1, nm = E.INSTRUMENTS[k].name.toUpperCase();
    $("lcd-patch").textContent = "PATCH " + ("00" + n).slice(-3) + " / " + ORDER.length; $("lcd-fam").textContent = (SHORT[famOf[k][0]] || "").toUpperCase();
    lcd(nm, "Loading the recorded sound…");
    E.ensure([k]).then(function () { if (inst === k && was === "listen" && !mode) return listen(); if (inst === k && was === "along" && !mode) return playAlong(); if (inst === k) lcd(nm, "Ready. " + (E.INSTRUMENTS[k].strokes ? "Each key plays a different stroke. " : "") + (cur ? "Press Learn it." : "Pick a tune.")); });
  }
  function step(d) { var i = ORDER.indexOf(inst); pick(ORDER[(i + d + ORDER.length) % ORDER.length]); }
  $("p-prev").addEventListener("click", function () { step(-1); });
  $("p-next").addEventListener("click", function () { step(1); });

  /* ---- the volume knob: drag up or down, scroll, or use the arrow keys ---- */
  var knob = $("knob-vol"), vol = 85;
  function setVol(v) { vol = Math.max(0, Math.min(100, Math.round(v))); knob.style.setProperty("--a", (-135 + vol * 2.7) + "deg"); knob.setAttribute("aria-valuenow", vol); knob.setAttribute("aria-valuetext", vol + "%"); if (out) out.gain.value = 1.06 * vol / 100; }
  (function () { var y0 = null, v0 = 0;
    knob.addEventListener("pointerdown", function (e) { e.preventDefault(); y0 = e.clientY; v0 = vol; knob.setPointerCapture(e.pointerId); });
    knob.addEventListener("pointermove", function (e) { if (y0 != null) setVol(v0 + (y0 - e.clientY) * 0.6); });
    knob.addEventListener("pointerup", function () { y0 = null; }); knob.addEventListener("pointercancel", function () { y0 = null; });
    knob.addEventListener("wheel", function (e) { e.preventDefault(); setVol(vol - Math.sign(e.deltaY) * 5); }, { passive: false });
    knob.addEventListener("keydown", function (e) { var d = { ArrowUp: 5, ArrowRight: 5, ArrowDown: -5, ArrowLeft: -5, PageUp: 20, PageDown: -20 }[e.key]; if (e.key === "Home") d = -vol; if (e.key === "End") d = 100 - vol; if (d != null) { e.preventDefault(); setVol(vol + d); } });
  })();
  setVol(85);
  pick("piano");
  buildKeys();
  fetch("tunes.json").then(function (r) { return r.json(); }).then(function (list) {
    tunes = list; var ts = $("tune"); ts.appendChild(new Option("Pick a tune (" + list.length + ")", ""));
    var regions = []; list.forEach(function (t) { if (regions.indexOf(t.region) < 0) regions.push(t.region); }); regions.sort();
    regions.forEach(function (r) { var g = document.createElement("optgroup"); g.label = r; list.filter(function (t) { return t.region === r; }).forEach(function (t) { g.appendChild(new Option(t.name, t.slug)); }); ts.appendChild(g); });
    var tw = list.filter(function (t) { return t.slug === "twinkle-twinkle"; })[0] || list[0]; ts.value = tw.slug; load(tw);
  });
})();
