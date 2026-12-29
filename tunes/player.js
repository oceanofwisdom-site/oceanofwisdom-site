/* oceanofwisdom.site tune player: plays a melody that we typed in from a named public-domain score.
   No recording is used; every sound is made here in the browser. The notes come from the JSON
   the page builder writes into <script type="application/json" id="tune-data">. */
(function () {
  "use strict";
  var data;
  try { data = JSON.parse(document.getElementById("tune-data").textContent); } catch (e) { return; }
  var ctx = null, master = null, timers = [], playing = false, endTimer = null;
  var btnPlay = document.getElementById("tune-play"), btnSlow = document.getElementById("tune-slow"),
      btnStop = document.getElementById("tune-stop"), status = document.getElementById("tune-status"),
      drone = document.getElementById("tune-drone");
  var rows = Array.prototype.slice.call(document.querySelectorAll(".tune-phrase"));

  function audio() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      var comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; comp.connect(ctx.destination);
      master = ctx.createGain(); master.gain.value = 0.8; master.connect(comp);
    }
    if (ctx.state !== "running") { try { var r = ctx.resume(); if (r && r.catch) r.catch(function () {}); } catch (e) {} }
    return ctx;
  }
  function freq(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  /* A soft reed voice, close to a harmonium. */
  function note(m, t, d, bus, level) {
    var f = freq(m), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.value = Math.min(3800, f * 6); lp.Q.value = 0.7;
    var o1 = ctx.createOscillator(); o1.type = "sawtooth"; o1.frequency.value = f;
    var o2 = ctx.createOscillator(); o2.type = "square"; o2.frequency.value = f / 2;
    var g2 = ctx.createGain(); g2.gain.value = 0.25;
    o1.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g); g.connect(bus);
    var a = level || 0.16, end = t + Math.max(0.08, d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(a, t + 0.03);
    g.gain.setValueAtTime(a, Math.max(t + 0.03, end - 0.06)); g.gain.linearRampToValueAtTime(0.0001, end);
    o1.start(t); o2.start(t); o1.stop(end + 0.05); o2.stop(end + 0.05);
  }
  function stop(msg) {
    playing = false;
    timers.forEach(clearTimeout); timers = [];
    if (endTimer) { clearTimeout(endTimer); endTimer = null; }
    if (master && ctx) { var n = ctx.currentTime; master.gain.cancelScheduledValues(n); master.gain.setTargetAtTime(0, n, 0.03);
      var old = master; setTimeout(function () { try { old.disconnect(); } catch (e) {} }, 400);
      var comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; comp.connect(ctx.destination);
      master = ctx.createGain(); master.gain.value = 0.8; master.connect(comp); }
    rows.forEach(function (r) { r.classList.remove("on"); });
    btnStop.disabled = true; btnPlay.disabled = false; btnSlow.disabled = false;
    status.textContent = msg || "Stopped.";
  }
  function play(rate) {
    var c = audio();
    if (!c) { status.textContent = "Sorry, this browser cannot play sound."; return; }
    if (playing) stop();
    playing = true; btnStop.disabled = false; btnPlay.disabled = true; btnSlow.disabled = true;
    var spb = 60 / (data.bpm * rate), t0 = c.currentTime + 0.15, last = 0;
    data.events.forEach(function (e) { note(e[2], t0 + e[0] * spb, e[1] * spb * 0.97, master); last = Math.max(last, e[0] + e[1]); });
    if (drone && drone.checked) {
      var len = last * spb;
      [data.sa - 12, data.sa - 5].forEach(function (m) { note(m, t0, len, master, 0.05); });
    }
    data.phrases.forEach(function (p, i) {
      timers.push(setTimeout(function () {
        rows.forEach(function (r) { r.classList.remove("on"); });
        if (rows[i]) rows[i].classList.add("on");
      }, (p[0] * spb + 0.15) * 1000));
    });
    status.textContent = rate < 1 ? "Playing slowly, for learning." : "Playing.";
    endTimer = setTimeout(function () { stop("Finished. Press play to hear it again."); }, (last * spb + 0.6) * 1000);
  }
  btnPlay.addEventListener("click", function () { play(1); });
  btnSlow.addEventListener("click", function () { play(0.6); });
  btnStop.addEventListener("click", function () { stop(); });
  document.addEventListener("visibilitychange", function () { if (document.hidden && playing) stop("Paused because the page was hidden."); });
})();
