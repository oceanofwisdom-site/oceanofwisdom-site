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
      save(); buildLyrics(); status(song.notes.length ? "Recorded " + song.notes.length + " notes in " + song.length / 4 + " bars. Press Play loop to hear it, or press Polish." : "Nothing was recorded. Press Record and play some keys.");
    }
    if (playing) { playing = false; if (live) { live.gain.setTargetAtTime(0, ctx.currentTime, 0.03); var old = live; setTimeout(function () { try { old.disconnect(); } catch (e) {} }, 500);
      var comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3; comp.connect(ctx.destination); live = ctx.createGain(); live.gain.value = 0.9; live.connect(comp); } }
    $("rec").classList.remove("on"); $("rec").textContent = "● Record"; $("stop").disabled = true; $("play").disabled = false;
    lightLyric(-1); drawRoll();
  }
  $("stop").addEventListener("click", stopAll);
  $("play").addEventListener("click", function () {
    if (!audio()) return; if (!song.notes.length) { status("Make a tune with the ✨ button, or record one first."); return; }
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
  /* ---------- the tune helper ---------- */
  function wordsToLines(text, parts) {
    var w = (text || "").trim().split(/\s+/).filter(Boolean); if (!w.length) return [];
    var per = Math.ceil(w.length / parts), out = [];
    for (var i = 0; i < parts; i++) out.push(w.slice(i * per, (i + 1) * per).join(" "));
    return out;
  }
  function makeTune() {
    if (!audio()) return;
    stopAll();
    var words = $("words").value, seed = (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0;
    var raw = M.compose(song.scale, song.sa, seed, { syllables: M.syllables(words) });
    var p = M.polish(raw, song.sa, song.scale);
    song.notes = p.notes; song.length = 32; song.seed = seed;
    if (song.style === "none") { song.style = "film"; $("style").value = "film"; }
    song.chords = M.chords(song.notes, song.sa, song.scale, 8);
    var lines = wordsToLines(words, 4); if (lines.length) song.lyrics = lines;
    save(); drawRoll(); buildLyrics(); $("again").disabled = false; $("assist").hidden = true;
    $("play").click();
    status("Your tune is ready and playing. Press ↻ Try another for a different one, or go to step 6 to listen and download.");
    setTimeout(function () { clip().catch(function () {}); }, 300);       // get the download ready in the background
  }
  $("make").addEventListener("click", makeTune);
  $("again").addEventListener("click", makeTune);

  /* ---------- Magic Assist ---------- */
  $("magic").addEventListener("click", function () {
    if (!song.notes.length) { status("Make a tune with the ✨ button, or record one first."); return; }
    var r = M.polish(song.notes, song.sa, song.scale); song.notes = r.notes;
    if (song.style === "none") { song.style = "film"; $("style").value = "film"; }
    var bars = Math.ceil(song.length / 4); song.chords = M.chords(song.notes, song.sa, song.scale, bars); save(); drawRoll();
    var names = song.chords.map(function (c) { return M.SARGAM[c.root]; });
    function n(k, w) { return k + " " + w + (k === 1 ? "" : "s"); }
    var a = $("assist"); a.hidden = false;
    a.textContent = "Polish did this: moved " + n(r.moved, "note") + " onto the scale, lined up " + n(r.timed, "note") + " to the nearest half beat, folded back " +
      n(r.leaps, "big jump") + (r.ended ? ", ended the tune on Sa" : "") + ", and chose a chord for each of your " + bars + " bars (built on " + names.join(", ") +
      "), with the " + M.STYLES[song.style].name + " backing. Press Play loop to hear it.";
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

  /* ---------- listen first, then download (up to 3 a visit, each up to 30 seconds) ---------- */
  var LEFTKEY = "ocean-studio-downloads", MAX = 3, aac = false, cache = { key: "", buf: null }, src = null;
  function dl(t) { $("dlstatus").textContent = t; }
  function used() { try { return +sessionStorage.getItem(LEFTKEY) || 0; } catch (e) { return 0; } }
  function use() { try { sessionStorage.setItem(LEFTKEY, String(used() + 1)); } catch (e) {} showLeft(); }
  function showLeft() { var l = Math.max(0, MAX - used()); $("left").textContent = l ? "You can download " + l + " more tune" + (l === 1 ? "" : "s") + " on this visit (up to " + MAX + " each visit, each up to 30 seconds)." : "You have downloaded " + MAX + " tunes on this visit. Come back any time to make more."; }
  function busy(on) { ["listen", "dl-mp3", "dl-m4r", "dl-wav"].forEach(function (id) { $(id).disabled = on || (id === "dl-m4r" && !aac); }); }
  function need() { if (!song.notes.length) { dl("Make a tune with the ✨ button, or record one first."); return false; } return true; }
  function name(ext) { return "ocean-studio-tune-" + new Date().toISOString().slice(0, 10) + ext; }
  function clip() {                                   // the exact clip that will be downloaded, made once and reused
    var secs = +$("len").value, key = JSON.stringify([song.notes, song.inst, song.style, song.scale, song.sa, song.bpm, song.chords, secs]);
    if (cache.key === key && cache.buf) return Promise.resolve(cache.buf);
    return X.render(song, secs).then(function (buf) { cache = { key: key, buf: buf }; return buf; });
  }
  function stopListen() { if (src) { try { src.stop(); } catch (e) {} src = null; } $("listen").textContent = "▶ Listen first"; }
  $("listen").addEventListener("click", function () {
    if (src) { stopListen(); return; } if (!need() || !audio()) return;
    stopAll(); busy(true); dl("Preparing your clip…");
    clip().then(function (buf) { src = ctx.createBufferSource(); src.buffer = buf; src.connect(live); src.start();
      $("listen").textContent = "■ Stop listening"; dl("This is exactly what you will download."); src.onended = function () { stopListen(); }; })
      .catch(function (e) { dl("Sorry: " + e.message); }).then(function () { busy(false); });
  });
  function download(kind) {
    if (!need()) return;
    if (used() >= MAX) { showLeft(); dl("That is " + MAX + " downloads for this visit."); return; }
    busy(true); dl("Making your file on this device…");
    clip().then(function (buf) {
      if (kind === "mp3") return X.mp3(buf).then(function (b) { return X.save(b, name(".mp3")); });
      if (kind === "m4r") return X.m4a(buf).then(function (b) { return X.save(b, name("-ringtone.m4r")); });
      return X.save(X.wav(buf), name(".wav"));
    }).then(function (n) {
      use();
      dl(kind === "m4r" ? (/m4a$/.test(n) ? "Done: saved as an M4A file (this preview cannot save M4R). Rename it to end in .m4r to use it as an iPhone ringtone." : "Done: your iPhone ringtone file is saved. See the iPhone page for how to set it.")
        : kind === "mp3" ? "Done: your MP3 is saved. On Android you can set it as your ringtone in Settings, Sound." : "Done: your WAV is saved.");
    }).catch(function (e) { dl(e && e.code === "declined" ? "Saving was cancelled." : "Sorry, the file could not be made: " + (e && e.message)); })
      .then(function () { busy(false); });
  }
  X.aacSupported().then(function (ok) { aac = ok; $("dl-m4r").disabled = !ok; if (!ok) $("dl-m4r").title = "This browser has no built-in AAC encoder. Use the MP3 and the steps for iPhone below."; });
  $("dl-mp3").addEventListener("click", function () { download("mp3"); });
  $("dl-m4r").addEventListener("click", function () { if (aac) download("m4r"); });
  $("dl-wav").addEventListener("click", function () { download("wav"); });
  showLeft();
  if (X.preview()) $("dl-wav").hidden = true;
  document.addEventListener("visibilitychange", function () { if (document.hidden) { stopAll(); stopListen(); } });
  buildKeys(); buildLyrics(); drawRoll();
  if (song.notes.length) { status("Your last tune is back (" + song.notes.length + " notes). Press Play loop to hear it."); $("again").disabled = false; }
})();
