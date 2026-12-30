/* Ocean Studio sampler: plays real recordings of instruments.
   The recordings are notes from the MuseScore_General soundfont (MIT licence; see samples/NOTICE.txt),
   one recording every four semitones; the notes between are played by speeding up or slowing down the nearest
   recording a little, the way every sampler works. Instruments with no free recording yet fall back to the
   page's own synthesised imitation (engine.js). */
(function (G) {
  "use strict";
  var BASE = (G.OCEAN_SAMPLES_BASE || "samples/");
  /* key: folder, notes recorded, how the note ends ("ring" lets it ring out; "hold" sustains while the key is held). */
  var SET = {
    piano:       { name: "Piano", mode: "ring", rel: 0.35 },
    epiano:      { name: "Electric piano", mode: "ring", rel: 0.3 },
    guitar:      { name: "Guitar (nylon)", mode: "ring", rel: 0.25 },
    steelguitar: { name: "Guitar (steel)", mode: "ring", rel: 0.25 },
    strings:     { name: "Strings", mode: "hold", rel: 0.4 },
    violin:      { name: "Violin", mode: "hold", rel: 0.25 },
    flute:       { name: "Flute", mode: "hold", rel: 0.15 },
    sitar:       { name: "Sitar", mode: "ring", rel: 0.4 },
    shehnai:     { name: "Shehnai", mode: "hold", rel: 0.12 },
    harmonium:   { name: "Harmonium (reed organ)", mode: "hold", rel: 0.15 },
    santoor:     { name: "Santoor-like (hammered dulcimer)", mode: "ring", rel: 0.4 },
    bass:        { name: "Bass", mode: "ring", rel: 0.15 },
    bansuri:     { name: "Bansuri", mode: "hold", rel: 0.2, list: [59, 63, 67, 70, 74, 77, 82], tuned: true }
  };
  var NOTES = {
    piano: [20, 108], epiano: [28, 104], guitar: [40, 84], steelguitar: [40, 84], strings: [28, 100], violin: [52, 104], flute: [60, 96],
    sitar: [48, 84], shehnai: [60, 92], harmonium: [36, 96], santoor: [48, 96], bass: [28, 68]
  };
  var DRUMS = { kick: "drums/36", snare: "drums/38", clap: "drums/39", hat: "drums/42", openhat: "drums/46", crash: "drums/49",
    na: "tabla/na", tin: "tabla/tin", ke: "tabla/ke", ge: "tabla/ge", dha: "tabla/dha", tun: "tabla/tun", dboom: "dholak/boom", dslap: "dholak/slap" };
  var COMBO = { dhin: ["tun", "ge"] };              // a stroke on both drums at once
  var bufs = {}, loading = {}, decoder = null;
  function ctxForDecode() {
    if (!decoder) { var OAC = G.OfflineAudioContext || G.webkitOfflineAudioContext; decoder = new OAC(1, 1, 44100); }
    return decoder;
  }
  function decode(ab) {
    var c = ctxForDecode();
    return new Promise(function (res, rej) { var p = c.decodeAudioData(ab, res, rej); if (p && p.then) p.then(res, rej); });
  }
  function fetchBuf(url) { return fetch(url).then(function (r) { if (!r.ok) throw new Error("missing " + url); return r.arrayBuffer(); }).then(decode); }
  /* A held note longer than the recording: repeat its steady middle with soft crossfades, so it can sustain. */
  function extend(buf, secs) {
    var sr = buf.sampleRate, src = buf.getChannelData(0), n = Math.round(secs * sr), out = new Float32Array(n);
    var a = Math.round(Math.min(0.35, buf.duration * 0.2) * sr), b = Math.round(buf.duration * 0.8 * sr), seg = b - a, xf = Math.round(0.06 * sr);
    if (seg < xf * 3) return buf;
    out.set(src.subarray(0, Math.min(b, n)));
    var pos = b;
    while (pos < n) {
      for (var i = 0; i < seg && pos - xf + i < n; i++) {
        var j = pos - xf + i, s = src[a + i];
        if (i < xf) { var w = i / xf; out[j] = out[j] * Math.cos(w * Math.PI / 2) + s * Math.sin(w * Math.PI / 2); } else out[j] = s;
      }
      pos += seg - xf;
    }
    var OAC = G.OfflineAudioContext || G.webkitOfflineAudioContext, nb = new OAC(1, n, sr).createBuffer(1, n, sr);
    nb.getChannelData(0).set(out); return nb;
  }
  function load(inst) {
    if (bufs[inst]) return Promise.resolve(true);
    if (loading[inst]) return loading[inst];
    if (inst === "drums") {
      loading.drums = Promise.all(Object.keys(DRUMS).map(function (k) { return fetchBuf(BASE + DRUMS[k] + ".mp3").then(function (b) { return [k, b]; }); }))
        .then(function (list) { var m = {}; list.forEach(function (x) { m[x[0]] = x[1]; }); bufs.drums = m; return true; }).catch(function () { delete loading.drums; return false; });
      return loading.drums;
    }
    if (!SET[inst]) return Promise.resolve(false);
    var r = NOTES[inst], list = SET[inst].list ? SET[inst].list.slice() : [];
    if (!list.length) for (var m = r[0]; m <= r[1]; m += 4) list.push(m);
    var tuning = SET[inst].tuned ? fetch(BASE + inst + "/tuning.json").then(function (x) { return x.json(); }).catch(function () { return {}; }) : Promise.resolve({});
    loading[inst] = tuning.then(function (tu) { return Promise.all(list.map(function (m) { return fetchBuf(BASE + inst + "/" + m + ".mp3").then(function (b) {
        return [m + (tu[m] || 0) / 100, SET[inst].mode === "hold" ? extend(b, 8) : b]; }); })); })      // a recording slightly sharp or flat is corrected here
      .then(function (l) { bufs[inst] = l; return true; })
      .catch(function () { delete loading[inst]; return false; });
    return loading[inst];
  }
  function has(inst) { return !!bufs[inst]; }
  function play(ctx, out, inst, midi, t, dur, vel) {
    var l = bufs[inst]; if (!l) return false;
    var best = l[0]; for (var i = 1; i < l.length; i++) if (Math.abs(l[i][0] - midi) < Math.abs(best[0] - midi)) best = l[i];
    var s = ctx.createBufferSource(), g = ctx.createGain(), set = SET[inst];
    s.buffer = best[1]; s.playbackRate.value = Math.pow(2, (midi - best[0]) / 12);
    var level = Math.max(0.05, Math.min(1.2, vel)) * 0.55, end;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(level, t + 0.004);
    if (set.mode === "hold") {
      end = t + Math.max(0.08, dur);
      g.gain.setValueAtTime(level, end); g.gain.exponentialRampToValueAtTime(0.0001, end + set.rel);
    } else {                                           // a plucked or struck note rings naturally; a short note is damped a little after release
      var ring = s.buffer.duration / s.playbackRate.value;
      end = t + Math.min(ring, Math.max(dur, 0.12) + 0.6);
      g.gain.setValueAtTime(level, Math.max(t + 0.01, end - set.rel)); g.gain.exponentialRampToValueAtTime(0.0001, end);
    }
    s.connect(g); g.connect(out); s.start(t); s.stop(end + 0.05);
    return true;
  }
  function drum(ctx, out, name, t, vel) {
    if (COMBO[name] && bufs.drums) { var ok = false; COMBO[name].forEach(function (n) { ok = drum(ctx, out, n, t, vel * 0.9) || ok; }); return ok; }
    var d = bufs.drums && bufs.drums[name]; if (!d) return false;
    var s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = d; g.gain.value = Math.max(0.05, vel) * 0.6;
    s.connect(g); g.connect(out); s.start(t); return true;
  }
  G.OceanSampler = { SET: SET, DRUMS: DRUMS, load: load, has: has, play: play, drum: drum };
})(typeof window !== "undefined" ? window : this);
