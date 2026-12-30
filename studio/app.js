/* Ocean Studio page logic: keyboard, recording, loop playback, Magic Assist, lyrics, downloads.
   The tune is kept only in this browser (localStorage); nothing is sent anywhere. */
(function () {
  "use strict";
  var E = window.OceanEngine, M = window.OceanMusic, X = window.OceanExport;
  var $ = function (id) { return document.getElementById(id); };
  var STORE = "ocean-studio-song-v1";
  var song = load() || { inst: "piano", scale: "happy", sa: 60, bpm: 96, style: "none", notes: [], length: 16, lyrics: [], chords: null };
  var ctx = null, live = null, held = {}, recording = false, recStart = 0, playing = false, timer = null, history = [];

  function load() { try { return JSON.parse(localStorage.getItem(STORE)); } catch (e) { return null; } }
  function save() { try { localStorage.setItem(STORE, JSON.stringify(song)); } catch (e) {} }
  function audio() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) { status("Sorry, this browser cannot make sound."); return null; }
      ctx = new AC(); var comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3; comp.connect(ctx.destination);
      live = ctx.createGain(); live.gain.value = 0.9; live.connect(comp);
    }
    if (ctx.state !== "running") { try { var r = ctx.resume(); if (r && r.catch) r.catch(function () {}); } catch (e) {} }
    return ctx;
  }
  function status(t) { $("status").textContent = t; }
  function beatNow() { return (ctx.currentTime - recStart) * song.bpm / 60; }

  /* ---------- controls ---------- */
  Object.keys(E.INSTRUMENTS).forEach(function (k) {
    if (k === "bass" || k === "drone") return;
    var b = document.createElement("button"); b.type = "button"; b.textContent = E.INSTRUMENTS[k].name; b.dataset.k = k;
    b.setAttribute("aria-pressed", String(song.inst === k));
    b.addEventListener("click", function () { song.inst = k; save(); [].forEach.call($("inst").children, function (x) { x.setAttribute("aria-pressed", String(x.dataset.k === k)); }); preview(); });
    $("inst").appendChild(b);
  });
  Object.keys(M.SCALES).forEach(function (k) { var o = new Option(M.SCALES[k].name, k); $("scale").add(o); });
  M.KEYS.forEach(function (kv) { $("key").add(new Option(kv[0], kv[1])); });
  Object.keys(M.STYLES).forEach(function (k) { $("style").add(new Option(M.STYLES[k].name, k)); });
  $("scale").value = song.scale; $("key").value = song.sa; $("bpm").value = song.bpm; $("bpmv").textContent = song.bpm; $("style").value = song.style;
  $("scale").addEventListener("change", function () { song.scale = this.value; song.chords = null; save(); buildKeys(); });
  $("key").addEventListener("change", function () { var d = +this.value - song.sa; song.sa = +this.value; song.notes.forEach(function (n) { n.m += d; }); song.chords = null; save(); buildKeys(); drawRoll(); });
  $("bpm").addEventListener("input", function () { song.bpm = +this.value; $("bpmv").textContent = song.bpm; save(); });
  $("style").addEventListener("change", function () { song.style = this.value; save(); });
  $("goodonly").addEventListener("change", buildKeys);

  /* ---------- keyboard ---------- */
  var KEYMAP = "asdfghjkl;'qwertyuiop[]".split("");
  function buildKeys() {
    var box = $("keys"); box.innerHTML = ""; var only = $("goodonly").checked, list = [];
    for (var m = song.sa; m <= song.sa + 24; m++) { var ok = M.inScale(m, song.sa, song.scale); if (ok || !only) list.push({ m: m, ok: ok }); }
    list.forEach(function (it, i) {
      var pc = ((it.m - song.sa) % 12 + 12) % 12, k = document.createElement("button"); k.type = "button";
      k.className = "key" + (pc === 0 ? " sa" : "") + (it.ok ? "" : " off"); k.dataset.m = it.m; if (KEYMAP[i]) k.dataset.kb = KEYMAP[i];
      var oct = it.m - song.sa >= 24 ? "··" : it.m - song.sa >= 12 ? "·" : "";
      k.innerHTML = "<b>" + M.SARGAM[pc] + oct + "</b><small>" + M.WEST[((it.m % 12) + 12) % 12] + "</small>" + (KEYMAP[i] ? "<kbd>" + KEYMAP[i].toUpperCase() + "</kbd>" : "");
      k.setAttribute("aria-label", M.SARGAM[pc] + " " + M.WEST[((it.m % 12) + 12) % 12]);
      box.appendChild(k);
    });
  }
  function noteOn(m, src) {
    if (!audio() || held[src]) return;
    var g = ctx.createGain(); g.gain.value = 1; g.connect(live);
    E.play(ctx, g, song.inst, m, ctx.currentTime + 0.005, 6, 0.85);
    held[src] = { m: m, g: g, t: recording ? beatNow() : 0 };
    var el = document.querySelector('.key[data-m="' + m + '"]'); if (el) el.classList.add("down");
  }
  function noteOff(src) {
    var h = held[src]; if (!h) return; delete held[src];
    h.g.gain.setTargetAtTime(0, ctx.currentTime, 0.06); setTimeout(function () { try { h.g.disconnect(); } catch (e) {} }, 800);
    var el = document.querySelector('.key[data-m="' + h.m + '"]'); if (el) el.classList.remove("down");
    if (recording && h.t >= 0) { var d = Math.max(0.25, beatNow() - h.t); song.notes.push({ t: h.t, d: d, m: h.m, v: 0.85 }); history.push(1); drawRoll(); }
  }
  var keysEl = $("keys");
  keysEl.addEventListener("pointerdown", function (e) { var k = e.target.closest(".key"); if (!k) return; e.preventDefault(); try { keysEl.setPointerCapture(e.pointerId); } catch (x) {} noteOn(+k.dataset.m, "p" + e.pointerId); });
  keysEl.addEventListener("pointermove", function (e) {               // slide a finger across keys to play them in turn
    var src = "p" + e.pointerId, h = held[src]; if (!h) return;
    var el = document.elementFromPoint(e.clientX, e.clientY), k = el && el.closest && el.closest(".key");
    if (k && +k.dataset.m !== h.m) { noteOff(src); noteOn(+k.dataset.m, src); }
  });
  ["pointerup", "pointercancel"].forEach(function (ev) { keysEl.addEventListener(ev, function (e) { noteOff("p" + e.pointerId); }); });
  document.addEventListener("keydown", function (e) {
    if (e.repeat || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
    var k = document.querySelector('.key[data-kb="' + e.key.toLowerCase() + '"]'); if (k) { noteOn(+k.dataset.m, "k" + e.key.toLowerCase()); }
  });
  document.addEventListener("keyup", function (e) { noteOff("k" + e.key.toLowerCase()); });
  function preview() { if (!audio()) return; E.play(ctx, live, song.inst, song.sa, ctx.currentTime + 0.01, 0.5, 0.7); }

  /* ---------- recording and playback ---------- */
  function click(t, strong) { E.drum(ctx, live, strong ? "tin" : "ke", t, strong ? 0.6 : 0.5); }
  $("rec").addEventListener("click", function () {
    if (!audio()) return;
    if (recording) { stopAll(); return; }
    stopAll(); song.notes = []; song.chords = null; history = []; $("assist").hidden = true;
    var spb = 60 / song.bpm, t0 = ctx.currentTime + 0.1;
    for (var i = 0; i < 4; i++) click(t0 + i * spb, i === 0);                 // one bar to count you in
    recStart = t0 + 4 * spb; recording = true; $("rec").classList.add("on"); $("rec").textContent = "■ Stop recording"; $("stop").disabled = false;
    status("Count in… 1 2 3 4, then play. Press Stop recording when you finish.");
    var next = 0;
    timer = setInterval(function () {                                         // click track while recording
      var b = beatNow();
      while ($("metro").checked && next <= b + 0.25) { if (next >= 0) click(recStart + next * spb, next % 4 === 0); next++; }
      if (b > 64) stopAll();                                                  // up to 16 bars
      drawRoll(b);
    }, 50);
  });
  function stopAll() {
    if (timer) { clearInterval(timer); timer = null; }
    if (recording) {
      Object.keys(held).forEach(noteOff); recording = false;
      var end = song.notes.reduce(function (a, n) { return Math.max(a, n.t + n.d); }, 0);
      song.length = Math.max(4, Math.min(64, Math.ceil(end / 4) * 4));
      song.notes = song.notes.filter(function (n) { return n.t >= -0.3; }).map(function (n) { if (n.t < 0) { n.d += n.t; n.t = 0; } return n; });
      save(); buildLyrics(); status(song.notes.length ? "Recorded " + song.notes.length + " notes in " + song.length / 4 + " bars. Press Play loop to hear it, or try Magic Assist." : "Nothing was recorded. Press Record and play some keys.");
    }
    if (playing) { playing = false; if (live) { live.gain.setTargetAtTime(0, ctx.currentTime, 0.03); var old = live; setTimeout(function () { try { old.disconnect(); } catch (e) {} }, 500);
      var comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3; comp.connect(ctx.destination); live = ctx.createGain(); live.gain.value = 0.9; live.connect(comp); } }
    $("rec").classList.remove("on"); $("rec").textContent = "● Record"; $("stop").disabled = true; $("play").disabled = false;
    lightLyric(-1); drawRoll();
  }
  $("stop").addEventListener("click", stopAll);
  $("play").addEventListener("click", function () {
    if (!audio()) return; if (!song.notes.length) { status("Record a tune first, or press Try a demo tune."); return; }
    stopAll(); playing = true; $("stop").disabled = false; $("play").disabled = true;
    var ev = M.arrange(song), spb = 60 / song.bpm, loopB = song.length, start = ctx.currentTime + 0.1, sched = 0;
    ev.sort(function (a, b) { return a.t - b.t; });
    var idx = 0, loop = 0, buses = {};
    ["melody", "chords", "bass", "drums"].forEach(function (k) { var g = ctx.createGain(); g.gain.value = 1; g.connect(live); buses[k] = g; });
    status("Playing in a loop. Press Stop to end.");
    timer = setInterval(function () {
      var horizon = ctx.currentTime + 0.25;
      while (true) {
        if (idx >= ev.length) { idx = 0; loop++; }
        var e = ev[idx], t = start + (loop * loopB + e.t) * spb; if (t > horizon) break;
        if (t >= ctx.currentTime - 0.05) { if (e.kind === "drum") E.drum(ctx, buses.drums, e.name, t, e.v); else E.play(ctx, buses[e.track], e.inst, e.m, t, e.d * spb, e.v); }
        idx++; if (ev.length === 0) break;
      }
      var b = ((ctx.currentTime - start) / spb) % loopB; if (b >= 0) { drawRoll(b); lightLyric(Math.floor(b / 8)); }
    }, 40);
  });
  $("undo").addEventListener("click", function () { if (song.notes.length) { song.notes.pop(); song.chords = null; save(); drawRoll(); } });
  var armed = 0;
  $("clear").addEventListener("click", function () {                         // two taps, so a tune is never cleared by accident
    if (song.notes.length && Date.now() - armed > 3000) { armed = Date.now(); this.textContent = "Tap again to clear"; var b = this; setTimeout(function () { b.textContent = "Clear"; }, 3000); return; }
    armed = 0; this.textContent = "Clear"; stopAll(); song.notes = []; song.chords = null; song.lyrics = []; save(); drawRoll(); buildLyrics(); $("assist").hidden = true; status("Cleared. Press Record to start a new tune.");
  });
  $("demo").addEventListener("click", function () {                         // a short demo tune made for this studio
    stopAll(); var s = song.sa, S = M.SCALES[song.scale].notes, deg = function (i) { var o = Math.floor(i / S.length); return s + S[((i % S.length) + S.length) % S.length] + 12 * o; };
    var shape = [[0, 0, 1], [1, 1, 1], [2, 2, 2], [4, 1, 1], [5, 2, 1], [6, 4, 2], [8, 4, 1], [9, 3, 1], [10, 2, 1], [11, 1, 1], [12, 2, 2], [14, 0, 2]];
    song.notes = []; [0, 16].forEach(function (off, r) { shape.forEach(function (p) { song.notes.push({ t: off + p[0], d: p[2], m: deg(p[1] + (r && p[0] > 7 ? 1 : 0)), v: 0.85 }); }); });
    song.length = 32; song.chords = null; save(); drawRoll(); buildLyrics(); status("Demo tune loaded (made for this studio). Press Play loop, then try Magic Assist and a backing style.");
  });

  /* ---------- Magic Assist ---------- */
  $("magic").addEventListener("click", function () {
    if (!song.notes.length) { status("Record a tune first, or press Try a demo tune."); return; }
    var r = M.tidy(song.notes, song.sa, song.scale, 0.5); song.notes = r.notes;
    if (song.style === "none") { song.style = "film"; $("style").value = "film"; }
    var bars = Math.ceil(song.length / 4); song.chords = M.chords(song.notes, song.sa, song.scale, bars); save(); drawRoll();
    var names = song.chords.map(function (c) { return M.SARGAM[c.root] ; });
    var a = $("assist"); a.hidden = false;
    a.innerHTML = "<strong>Magic Assist did this:</strong> moved " + r.moved + " note" + (r.moved === 1 ? "" : "s") + " onto the scale, lined up " + r.timed +
      " note" + (r.timed === 1 ? "" : "s") + " to the nearest half beat, and chose a chord for each of your " + bars + " bars (built on " + names.join(", ") +
      "), with the " + M.STYLES[song.style].name + " backing. Press Play loop to hear it. Change the backing style above and press Play again to try another.";
  });

  /* ---------- lyrics ---------- */
  function buildLyrics() {
    var box = $("lyr"), parts = Math.max(1, Math.ceil(song.length / 8)); box.innerHTML = "";
    for (var i = 0; i < parts; i++) {
      var ln = document.createElement("div"); ln.className = "ln"; ln.dataset.i = i;
      ln.innerHTML = "<span>Bars " + (i * 2 + 1) + "–" + (i * 2 + 2) + "</span>";
      var ta = document.createElement("textarea"); ta.rows = 1; ta.maxLength = 160; ta.value = song.lyrics[i] || ""; ta.setAttribute("aria-label", "Lyrics for bars " + (i * 2 + 1) + " to " + (i * 2 + 2));
      ta.addEventListener("input", (function (k) { return function () { song.lyrics[k] = this.value; save(); }; })(i));
      ln.appendChild(ta); box.appendChild(ln);
    }
  }
  function lightLyric(i) { [].forEach.call($("lyr").children, function (ln) { ln.classList.toggle("on", +ln.dataset.i === i); }); }

  /* ---------- the little picture of your notes ---------- */
  function drawRoll(ph) {
    var r = $("roll"), L = Math.max(song.length, 4), lo = song.sa - 1, hi = song.sa + 25; r.innerHTML = "";
    song.notes.forEach(function (n) { var i = document.createElement("i"); i.style.left = (n.t / L * 100) + "%"; i.style.width = Math.max(0.6, n.d / L * 100) + "%"; i.style.top = ((hi - n.m) / (hi - lo) * 64) + "px"; r.appendChild(i); });
    if (ph != null && ph >= 0) { var p = document.createElement("div"); p.className = "ph"; p.style.left = Math.min(100, ph / (recording ? 64 : L) * 100) + "%"; r.appendChild(p); }
  }

  /* ---------- downloads ---------- */
  function dl(t) { $("dlstatus").textContent = t; }
  function busy(on) { ["dl-mp3", "dl-ring", "dl-m4r", "dl-wav"].forEach(function (id) { $(id).disabled = on || (id === "dl-m4r" && !aac); }); }
  function need() { if (!song.notes.length) { dl("Record a tune first, or press Try a demo tune."); return false; } return true; }
  function name(ext) { return "ocean-studio-tune-" + new Date().toISOString().slice(0, 10) + ext; }
  var aac = false;
  X.aacSupported().then(function (ok) { aac = ok; $("dl-m4r").disabled = !ok; if (!ok) $("dl-m4r").title = "This browser has no built-in AAC encoder. Use the MP3 and the steps for iPhone below."; });
  $("dl-mp3").addEventListener("click", function () { if (!need()) return; busy(true); dl("Making your MP3 on this device…");
    X.render(song, 0, { repeats: +$("reps").value }).then(X.mp3).then(function (b) { return X.save(b, name(".mp3")).then(function () { dl("Done: your MP3 is saved (" + Math.round(b.size / 1024) + " KB)."); }); })
      .catch(function (e) { dl("Sorry, the MP3 could not be made: " + e.message + " You can download the WAV instead."); }).then(function () { busy(false); }); });
  $("dl-ring").addEventListener("click", function () { if (!need()) return; busy(true); dl("Making a 30-second ringtone…");
    X.render(song, 30).then(X.mp3).then(function (b) { return X.save(b, name("-ringtone.mp3")).then(function () { dl("Done: a 30-second MP3 ringtone is saved. On Android, open Settings, Sound, Ringtone and choose it."); }); })
      .catch(function (e) { dl(e && e.code === "declined" ? "Saving was cancelled." : "Sorry: " + (e && e.message)); }).then(function () { busy(false); }); });
  $("dl-m4r").addEventListener("click", function () { if (!need() || !aac) return; busy(true); dl("Making an iPhone ringtone…");
    X.render(song, 29).then(X.m4a).then(function (b) { return X.save(b, name("-ringtone.m4r")).then(function (n) { dl(/m4a$/.test(n) ? "Done: saved as an M4A file (this preview cannot save M4R). Rename it to end in .m4r to use it as an iPhone ringtone." : "Done: an M4R ringtone file is saved. To use it as a ringtone, see the iPhone page."); }); })
      .catch(function (e) { dl("Sorry, the M4R could not be made here: " + e.message); }).then(function () { busy(false); }); });
  $("dl-wav").addEventListener("click", function () { if (!need()) return; busy(true); dl("Making your WAV…");
    X.render(song, 0, { repeats: +$("reps").value }).then(function (buf) { return X.save(X.wav(buf), name(".wav")).then(function () { dl("Done: your WAV is saved."); }); })
      .catch(function (e) { dl("Sorry: " + e.message); }).then(function () { busy(false); }); });

  if (X.preview()) $("dl-wav").hidden = true;
  document.addEventListener("visibilitychange", function () { if (document.hidden) stopAll(); });
  buildKeys(); buildLyrics(); drawRoll();
  if (song.notes.length) status("Your last tune is back (" + song.notes.length + " notes). Press Play loop to hear it.");
})();
