/* oceanofwisdom.site Music Lab export: renders the song on this device (OfflineAudioContext) and saves it as
   WAV, MP3 (with the LAME encoder, see the credit on the page) or M4A/M4R (with the browser's own AAC encoder).
   Nothing is uploaded; the file is made in the browser and handed straight to the visitor. */
(function (G) {
  "use strict";
  var E = G.OceanEngine, M = G.OceanMusic, SR = 44100;

  /* Render one pass of the loop (plus its echoes and ringing notes), then repeat it in memory to the length asked for.
     Rendering once and copying is much quicker than rendering every repeat, which matters on phones. */
  function renderOnce(song, secs) {
    var spb = 60 / song.bpm, ev = M.arrange(song), tail = 2.5;
    var len = Math.ceil((secs + tail) * SR), OAC = G.OfflineAudioContext || G.webkitOfflineAudioContext, ctx = new OAC(2, len, SR);
    var comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3; comp.connect(ctx.destination);
    var master = ctx.createGain(); master.gain.value = 0.9; master.connect(comp);
    var buses = {}, mix = song.mix || {};
    ["melody", "chords", "bass", "drums", "voice"].forEach(function (k) { var g = ctx.createGain(); g.gain.value = mix[k] == null ? 1 : mix[k]; g.connect(master); buses[k] = g; });
    if (song.echo) {                                   // a simple echo on the melody
      var dl = ctx.createDelay(1.5), fb = ctx.createGain(), wet = ctx.createGain();
      dl.delayTime.value = spb * 0.75; fb.gain.value = 0.3; wet.gain.value = song.echo;
      buses.melody.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(wet); wet.connect(master);
    }
    var P = G.OceanPerform, fam = P && P.family(song.inst);
    if (fam) {                                         // wind, bowed and sung melodies are played as phrases (perform.js)
      ev = ev.filter(function (e) { return e.track !== "melody"; });
      var ph = P.fromSong(song.notes.filter(function (n) { return 0.02 + n.t * spb <= secs; }));
      if (ph.length) P.perform(ctx, buses.melody, song.inst, ph, spb, fam, 0.02);
    }
    ev.forEach(function (e) {
      var t = 0.02 + e.t * spb; if (t > secs) return;
      if (e.kind === "drum") E.drum(ctx, buses.drums, e.name, t, e.v);
      else E.play(ctx, buses[e.track] || master, e.inst, e.m, t, e.d * spb, e.v);
    });
    return ctx.startRendering();
  }
  function resample(b) {                              // bring a recorded voice to this file's sample rate
    var OAC = G.OfflineAudioContext || G.webkitOfflineAudioContext, c = new OAC(2, Math.ceil(b.duration * SR), SR), s = c.createBufferSource();
    s.buffer = b; s.connect(c.destination); s.start(0); return c.startRendering();
  }
  function render(song, seconds, opts) {
    return E.ensure(M.instruments(song)).then(function () { return renderNow(song, seconds, opts); });
  }
  function renderNow(song, seconds, opts) {
    opts = opts || {};
    var spb = 60 / song.bpm, loopSecs = Math.max(4, Math.ceil(song.length / 4) * 4) * spb;
    var total = seconds || loopSecs * (opts.repeats || 1);
    var once = Math.min(loopSecs, total);
    var voiceP = opts.voice ? resample(opts.voice) : Promise.resolve(null);
    return Promise.all([renderOnce(song, once), voiceP]).then(function (pair) {
      var buf = pair[0], vb = pair[1], vg = song.mix && song.mix.voice != null ? song.mix.voice : 1;
      var n = Math.ceil(total * SR), OAC = G.OfflineAudioContext || G.webkitOfflineAudioContext;
      var out = new OAC(2, n, SR).createBuffer(2, n, SR), L = Math.round(loopSecs * SR);
      for (var c = 0; c < 2; c++) {
        var src = buf.getChannelData(c), dst = out.getChannelData(c);
        for (var start = 0; start < n; start += L) {                // lay the loop down again and again; its ringing tail overlaps the next pass
          var m = Math.min(src.length, n - start);
          for (var i = 0; i < m; i++) dst[start + i] += src[i];
        }
        if (vb) { var vs = vb.getChannelData(Math.min(c, vb.numberOfChannels - 1)), vm = Math.min(vs.length, n - 882); for (i = 0; i < vm; i++) dst[882 + i] += vs[i] * vg; }   // the voice, once, from the start
        var fade = Math.min(n, Math.round((seconds ? 1.5 : 0.4) * SR));   // a gentle fade at the very end
        for (i = 0; i < fade; i++) dst[n - 1 - i] *= i / fade;
      }
      var peak = 0;                                                  // keep the loudest moment just below full scale, without harsh clipping
      for (c = 0; c < 2; c++) { var ch = out.getChannelData(c); for (i = 0; i < n; i++) { var a = ch[i] < 0 ? -ch[i] : ch[i]; if (a > peak) peak = a; } }
      if (peak > 0.95) { var k = 0.95 / peak; for (c = 0; c < 2; c++) { ch = out.getChannelData(c); for (i = 0; i < n; i++) ch[i] *= k; } }
      return out;
    });
  }
  function trim(buf, secs) {
    var n = Math.min(buf.length, Math.ceil(secs * buf.sampleRate)), OAC = G.OfflineAudioContext || G.webkitOfflineAudioContext;
    var out = new OAC(buf.numberOfChannels, n, buf.sampleRate).createBuffer(buf.numberOfChannels, n, buf.sampleRate);
    for (var c = 0; c < buf.numberOfChannels; c++) out.getChannelData(c).set(buf.getChannelData(c).subarray(0, n));
    return out;
  }
  function wav(buf) {
    var ch = buf.numberOfChannels, n = buf.length, dv = new DataView(new ArrayBuffer(44 + n * ch * 2)), p = 0;
    function s(x) { for (var i = 0; i < x.length; i++) dv.setUint8(p++, x.charCodeAt(i)); }
    s("RIFF"); dv.setUint32(p, 36 + n * ch * 2, true); p += 4; s("WAVEfmt "); dv.setUint32(p, 16, true); p += 4;
    dv.setUint16(p, 1, true); p += 2; dv.setUint16(p, ch, true); p += 2; dv.setUint32(p, buf.sampleRate, true); p += 4;
    dv.setUint32(p, buf.sampleRate * ch * 2, true); p += 4; dv.setUint16(p, ch * 2, true); p += 2; dv.setUint16(p, 16, true); p += 2;
    s("data"); dv.setUint32(p, n * ch * 2, true); p += 4;
    var data = []; for (var c = 0; c < ch; c++) data.push(buf.getChannelData(c));
    for (var i = 0; i < n; i++) for (c = 0; c < ch; c++) { var v = Math.max(-1, Math.min(1, data[c][i])); dv.setInt16(p, v < 0 ? v * 32768 : v * 32767, true); p += 2; }
    return new Blob([dv.buffer], { type: "audio/wav" });
  }
  function i16(f) { var o = new Int16Array(f.length); for (var i = 0; i < f.length; i++) { var v = Math.max(-1, Math.min(1, f[i])); o[i] = v < 0 ? v * 32768 : v * 32767; } return o; }
  function mp3(buf) {
    if (!G.lamejs) return Promise.reject(new Error("The MP3 encoder did not load."));
    return new Promise(function (resolve) {
      var enc = new G.lamejs.Mp3Encoder(2, buf.sampleRate, 128), L = i16(buf.getChannelData(0)), R = i16(buf.getChannelData(buf.numberOfChannels > 1 ? 1 : 0));
      var parts = [], step = 1152 * 40, i = 0;
      (function chunk() {                                // work in slices so the page stays responsive
        var end = Math.min(L.length, i + step);
        for (; i < end; i += 1152) { var b = enc.encodeBuffer(L.subarray(i, i + 1152), R.subarray(i, i + 1152)); if (b.length) parts.push(new Uint8Array(b)); }
        if (i < L.length) return setTimeout(chunk, 0);
        var last = enc.flush(); if (last.length) parts.push(new Uint8Array(last));
        resolve(new Blob(parts, { type: "audio/mpeg" }));
      })();
    });
  }
  /* AAC in an MP4 container (.m4a; renamed .m4r for an iPhone ringtone). The container is written here by hand. */
  function aacSupported() {
    if (!G.AudioEncoder || !G.AudioEncoder.isConfigSupported) return Promise.resolve(false);
    return G.AudioEncoder.isConfigSupported({ codec: "mp4a.40.2", sampleRate: SR, numberOfChannels: 2, bitrate: 128000 })
      .then(function (r) { return !!(r && r.supported); }).catch(function () { return false; });
  }
  /* Encode an AudioBuffer to AAC frames with the browser's own encoder: {frames, asc}. */
  function aac(buf) {
    return new Promise(function (resolve, reject) {
      var frames = [], desc = null;
      var enc = new G.AudioEncoder({
        output: function (chunk, meta) { var b = new Uint8Array(chunk.byteLength); chunk.copyTo(b); frames.push(b);
          if (meta && meta.decoderConfig && meta.decoderConfig.description && !desc) { var d = meta.decoderConfig.description; desc = new Uint8Array(d.buffer ? d.buffer.slice(d.byteOffset, d.byteOffset + d.byteLength) : d); } },
        error: reject
      });
      enc.configure({ codec: "mp4a.40.2", sampleRate: buf.sampleRate, numberOfChannels: 2, bitrate: 128000 });
      var L = buf.getChannelData(0), R = buf.getChannelData(buf.numberOfChannels > 1 ? 1 : 0), step = 4096;
      for (var i = 0; i < L.length; i += step) {
        var n = Math.min(step, L.length - i), d = new Float32Array(n * 2); d.set(L.subarray(i, i + n), 0); d.set(R.subarray(i, i + n), n);
        enc.encode(new G.AudioData({ format: "f32-planar", sampleRate: buf.sampleRate, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(i / buf.sampleRate * 1e6), data: d }));
      }
      enc.flush().then(function () { enc.close(); resolve({ frames: frames, asc: desc || asc(buf.sampleRate, 2) }); }, reject);
    });
  }
  function m4a(buf) {
    return new Promise(function (resolve, reject) {
      var frames = [], desc = null;
      var enc = new G.AudioEncoder({
        output: function (chunk, meta) { var b = new Uint8Array(chunk.byteLength); chunk.copyTo(b); frames.push(b);
          if (meta && meta.decoderConfig && meta.decoderConfig.description && !desc) desc = new Uint8Array(meta.decoderConfig.description.buffer ? meta.decoderConfig.description.buffer : meta.decoderConfig.description); },
        error: reject
      });
      enc.configure({ codec: "mp4a.40.2", sampleRate: buf.sampleRate, numberOfChannels: 2, bitrate: 128000 });
      var L = buf.getChannelData(0), R = buf.getChannelData(buf.numberOfChannels > 1 ? 1 : 0), step = 4096;
      for (var i = 0; i < L.length; i += step) {
        var n = Math.min(step, L.length - i), d = new Float32Array(n * 2); d.set(L.subarray(i, i + n), 0); d.set(R.subarray(i, i + n), n);
        enc.encode(new G.AudioData({ format: "f32-planar", sampleRate: buf.sampleRate, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(i / buf.sampleRate * 1e6), data: d }));
      }
      enc.flush().then(function () { enc.close(); resolve(new Blob([mux(frames, desc || asc(buf.sampleRate, 2), buf.sampleRate)], { type: "audio/mp4" })); }, reject);
    });
  }
  function asc(sr, ch) { var idx = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000].indexOf(sr); return new Uint8Array([(2 << 3) | (idx >> 1), ((idx & 1) << 7) | (ch << 3)]); }
  function mux(frames, config, sr) {
    function u32(v) { return [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255]; }
    function u16(v) { return [(v >> 8) & 255, v & 255]; }
    function str(s) { return s.split("").map(function (c) { return c.charCodeAt(0); }); }
    function box(type, parts) { var body = [].concat.apply([], parts); return u32(body.length + 8).concat(str(type), body); }
    function full(type, ver, flags, parts) { return box(type, [[ver, (flags >> 16) & 255, (flags >> 8) & 255, flags & 255]].concat(parts)); }
    function desc(tag, body) { return [tag, 0x80, 0x80, 0x80, body.length].concat(body); }
    var n = frames.length, dur = n * 1024, size = 0; frames.forEach(function (f) { size += f.length; });
    var matrix = [].concat(u32(0x10000), u32(0), u32(0), u32(0), u32(0x10000), u32(0), u32(0), u32(0), u32(0x40000000));
    var esds = full("esds", 0, 0, [desc(3, [].concat(u16(1), [0], desc(4, [0x40, 0x15, 0, 0, 0].concat(u32(128000), u32(128000), desc(5, Array.prototype.slice.call(config)))), desc(6, [2])))]);
    var mp4a = box("mp4a", [[0, 0, 0, 0, 0, 0], u16(1), u32(0), u32(0), u16(2), u16(16), u16(0), u16(0), u32(sr * 65536 >>> 0), esds]);
    var sizes = []; frames.forEach(function (f) { sizes = sizes.concat(u32(f.length)); });
    var ftyp = box("ftyp", [str("M4A "), u32(0), str("M4A "), str("mp42"), str("isom")]);
    function moov(off) {
      var stbl = box("stbl", [full("stsd", 0, 0, [u32(1), mp4a]), full("stts", 0, 0, [u32(1), u32(n), u32(1024)]),
        full("stsc", 0, 0, [u32(1), u32(1), u32(n), u32(1)]), full("stsz", 0, 0, [u32(0), u32(n), sizes]), full("stco", 0, 0, [u32(1), u32(off)])]);
      var minf = box("minf", [full("smhd", 0, 0, [u16(0), u16(0)]), box("dinf", [full("dref", 0, 0, [u32(1), full("url ", 0, 1, [])])]), stbl]);
      var mdia = box("mdia", [full("mdhd", 0, 0, [u32(0), u32(0), u32(sr), u32(dur), u16(0x55c4), u16(0)]),
        full("hdlr", 0, 0, [u32(0), str("soun"), u32(0), u32(0), u32(0), str("SoundHandler"), [0]]), minf]);
      var trak = box("trak", [full("tkhd", 0, 7, [u32(0), u32(0), u32(1), u32(0), u32(dur), u32(0), u32(0), u16(0), u16(0), u16(0x100), u16(0), matrix, u32(0), u32(0)]), mdia]);
      return box("moov", [full("mvhd", 0, 0, [u32(0), u32(0), u32(sr), u32(dur), u32(0x10000), u16(0x100), u16(0), u32(0), u32(0), matrix, u32(0), u32(0), u32(0), u32(0), u32(0), u32(0), u32(2)]), trak]);
    }
    var probe = moov(0), off = ftyp.length + probe.length + 8, mv = moov(off);
    var out = new Uint8Array(off + size), p = 0;
    out.set(ftyp, p); p += ftyp.length; out.set(mv, p); p += mv.length; out.set(u32(size + 8), p); p += 4; out.set(str("mdat"), p); p += 4;
    frames.forEach(function (f) { out.set(f, p); p += f.length; });
    return out;
  }
  /* Hand the file to the visitor. On the website this is an ordinary browser download. Inside the private
     test preview on claude.ai, downloads must go through the preview's own save button, which accepts
     MP3 and M4A (so an M4R is offered there as M4A, to be renamed). */
  function anchor(blob, name) {
    var url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = name; a.rel = "noopener"; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
    return Promise.resolve(name);
  }
  function save(blob, name) {
    var c = G.claude;
    if (!c || typeof c.use !== "function") return anchor(blob, name);
    return c.use("downloads").then(function (d) {
      if (!d) return anchor(blob, name);
      var n = name.replace(/\.m4r$/, ".m4a");
      if (/\.wav$/.test(n)) return Promise.reject({ message: "WAV files cannot be saved inside this preview; please use the MP3." });
      return d.save({ filename: n, data: blob }).then(function () { return n; });
    });
  }
  function preview() { return !!(G.claude && typeof G.claude.use === "function"); }
  G.OceanExport = { aac: aac, preview: preview, render: render, wav: wav, mp3: mp3, m4a: m4a, aacSupported: aacSupported, save: save, SR: SR };
})(typeof window !== "undefined" ? window : this);
