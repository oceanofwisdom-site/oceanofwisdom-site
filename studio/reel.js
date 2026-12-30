/* oceanofwisdom.site Music Lab Reel Maker. The visitor's video is opened with a local object URL, drawn frame by frame onto a canvas
   in the chosen frame, mixed with a tune made on this page, and recorded with the browser's own MediaRecorder.
   Nothing is uploaded: the finished file is made and saved on the device. */
(function () {
  "use strict";
  var M = window.OceanMusic, X = window.OceanExport, $ = function (i) { return document.getElementById(i); };
  var src = $("src"), cv = $("cv"), g = cv.getContext("2d"), result = null, resultExt = "mp4", busy = false;
  var actx = null, origNode = null, chosen = null, wcOK = false;
  var SIZES = { "9x16": [720, 1280], "1x1": [720, 720], "16x9": [1280, 720] };

  /* Music choices: the visitor's own studio tune, a new tune made now, or a ready-made one. */
  function fresh() {
    var seed = (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0, sc = ["happy", "romantic", "folk", "yaman"][seed % 4];
    var p = M.polish(M.compose(sc, 60, seed), 60, sc);
    return { inst: ["bansuri", "piano", "veena", "strings"][(seed >> 3) % 4], scale: sc, sa: 60, bpm: 96, style: ["film", "lofi", "folk", "dance"][(seed >> 5) % 4], notes: p.notes, length: 32, lyrics: [], chords: M.chords(p.notes, 60, sc, 8) };
  }
  var tunes = [{ name: "A brand-new tune, made for you now", song: fresh(), isNew: true }];
  var mine = null; try { mine = JSON.parse(localStorage.getItem("ocean-studio-song-v1")); } catch (e) {}
  if (mine && mine.notes && mine.notes.length) tunes.unshift({ name: "My tune from the studio", song: mine });
  tunes.push({ name: "No music, just my words on screen", song: null });
  tunes.forEach(function (t, i) { $("music").add(new Option(t.name, i)); });
  function onMusic() { $("fresh").hidden = !tunes[+$("music").value].isNew; }
  $("music").addEventListener("change", onMusic); onMusic();
  $("fresh").addEventListener("click", function () { tunes.forEach(function (t) { if (t.isNew) t.song = fresh(); }); status("A new tune is ready. Press Make my video."); });

  function status(t) { $("st").textContent = t; }
  /* Choose the recording format. Only MP4 with H.264 video and AAC sound is accepted as "MP4" here, because that is the
     combination all four platforms take; some browsers report plain "video/mp4" but put other codecs inside. */
  function pickType() {
    if (!window.MediaRecorder || !MediaRecorder.isTypeSupported) return null;
    var ok = function (t) { try { return MediaRecorder.isTypeSupported(t); } catch (e) { return false; } };
    var exact = ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4;codecs=avc1.4D401E,mp4a.40.2", "video/mp4;codecs=avc1.640028,mp4a.40.2", "video/mp4;codecs=avc1,mp4a.40.2"];
    for (var i = 0; i < exact.length; i++) if (ok(exact[i])) return { type: exact[i], good: true };
    if (ok("video/mp4") && !ok("video/webm")) return { type: "video/mp4", good: true };   // Safari records MP4 only, always H.264 with AAC
    var webm = ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"];
    for (i = 0; i < webm.length; i++) if (ok(webm[i])) return { type: webm[i], good: false };
    return { type: "", good: false };
  }
  var PICK = pickType(), TYPE = PICK ? PICK.type : null;
  /* The better way, where the browser allows it: encode H.264 and AAC ourselves (WebCodecs) and write a true MP4. */
  function wcCheck() {
    if (!window.VideoEncoder || !window.VideoFrame || !window.AudioEncoder) return Promise.resolve(false);
    return Promise.all([VideoEncoder.isConfigSupported({ codec: "avc1.42001f", width: 720, height: 1280, bitrate: 5000000, framerate: 30 }), X.aacSupported()])
      .then(function (r) { return !!(r[0] && r[0].supported && r[1]); }).catch(function () { return false; });
  }
  $("fmtnote").textContent = PICK === null ? "This browser cannot record video, so reels cannot be made here. Please try Chrome or Safari."
    : PICK.good ? "This browser will make an MP4 file (H.264 video, AAC sound), which YouTube, Instagram, Facebook and WhatsApp accept."
    : "This browser can only make a WebM file. YouTube and Facebook accept WebM, but WhatsApp and Instagram may not; for those, please use Safari on iPhone or Mac, or a Chrome that can record MP4.";

  wcCheck().then(function (ok) { wcOK = ok; if (ok) $("fmtnote").textContent = "This browser will make a true MP4 file (H.264 video, AAC sound), which YouTube, Instagram, Facebook and WhatsApp accept."; });

  /* Make the reel with WebCodecs: the chosen part plays once (silently) while each frame is drawn and encoded,
     the sound is mixed exactly from the tune and the clip's own sound, and our own MP4 writer joins them. */
  function originalSound(start, len) {
    if (!chosen) return Promise.resolve(null);
    var OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    return chosen.arrayBuffer().then(function (ab) { return new Promise(function (res) { var c = new OAC(2, 1, 44100); var p = c.decodeAudioData(ab, res, function () { res(null); }); if (p && p.catch) p.catch(function () { res(null); }); }); })
      .then(function (b) { if (!b) return null; var a = Math.floor(start * b.sampleRate), n = Math.min(b.length - a, Math.ceil(len * b.sampleRate)); if (n <= 0) return null;
        return { L: b.getChannelData(0).subarray(a, a + n), R: b.getChannelData(b.numberOfChannels > 1 ? 1 : 0).subarray(a, a + n), sr: b.sampleRate }; });
  }
  function mixSound(music, orig, len) {
    var SR = 44100, n = Math.ceil(len * SR), OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext, out = new OAC(2, n, SR).createBuffer(2, n, SR);
    var mv = +$("mv").value, ov = +$("ov").value, L = out.getChannelData(0), R = out.getChannelData(1), i;
    if (music) { var mL = music.getChannelData(0), mR = music.getChannelData(1); for (i = 0; i < n && i < mL.length; i++) { L[i] += mL[i] * mv; R[i] += mR[i] * mv; } }
    if (orig && ov > 0) for (i = 0; i < n && i < orig.L.length; i++) { L[i] += orig.L[i] * ov; R[i] += orig.R[i] * ov; }
    var peak = 0; for (i = 0; i < n; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
    if (peak > 0.97) { var k = 0.97 / peak; for (i = 0; i < n; i++) { L[i] *= k; R[i] *= k; } }
    var f = Math.min(n, Math.round(0.4 * SR)); for (i = 0; i < f; i++) { L[n - 1 - i] *= i / f; R[n - 1 - i] *= i / f; }
    return out;
  }
  function makeWC(song, start, len) {
    var W = cv.width, H = cv.height, samples = [], avcC = null, failed = null;
    var enc = new VideoEncoder({ output: function (chunk, meta) {
        var b = new Uint8Array(chunk.byteLength); chunk.copyTo(b); samples.push({ data: b, ts: chunk.timestamp, key: chunk.type === "key" });
        if (meta && meta.decoderConfig && meta.decoderConfig.description && !avcC) { var d = meta.decoderConfig.description; avcC = new Uint8Array(d.buffer ? d.buffer.slice(d.byteOffset || 0, (d.byteOffset || 0) + d.byteLength) : d); } },
      error: function (e) { failed = e; } });
    enc.configure({ codec: "avc1.42001f", width: W, height: H, bitrate: 5000000, framerate: 30, avc: { format: "avc" } });
    status(song ? "Preparing the music…" : "Preparing…");
    return Promise.all([song ? X.render(song, len) : Promise.resolve(null), originalSound(start, len)]).then(function (pr) {
      var sound = mixSound(pr[0], pr[1], len);
      return new Promise(function (resolve, reject) {
        src.muted = true; src.currentTime = start;
        var go = function () {
          src.removeEventListener("seeked", go);
          src.play().then(function () {
            status("Making your video… keep this page open."); var last = -1, n = 0;
            (function frame() {
              if (failed) { src.pause(); reject(failed); return; }
              var el = src.currentTime - start;
              if (el >= len || src.ended) { src.pause(); finish(); return; }
              if (el - last >= 1 / 30 - 0.002 && enc.encodeQueueSize < 8) {
                draw(el); var vf = new VideoFrame(cv, { timestamp: Math.round(Math.max(0, el) * 1e6) });
                enc.encode(vf, { keyFrame: n % 60 === 0 }); vf.close(); n++; last = el;
              }
              $("prog").value = Math.min(99, el / len * 100); requestAnimationFrame(frame);
            })();
          }).catch(reject);
        };
        src.addEventListener("seeked", go);
        function finish() {
          status("Joining picture and sound…");
          enc.flush().then(function () { enc.close(); return X.aac(sound); }).then(function (a) {
            if (!avcC || !samples.length) throw new Error("the video encoder gave no frames");
            var mp4 = OceanMP4.mux({ width: W, height: H, avcC: avcC, samples: samples }, { sampleRate: 44100, channels: 2, asc: a.asc, frames: a.frames });
            resolve(new Blob([mp4], { type: "video/mp4" }));
          }).catch(reject);
        }
      });
    });
  }

  $("file").addEventListener("change", function () {
    var f = this.files && this.files[0]; if (!f) return; chosen = f;
    if (src.src) URL.revokeObjectURL(src.src);
    src.src = URL.createObjectURL(f); src.load(); result = null; $("save").disabled = true; $("out").hidden = true; cv.hidden = false;
    status("Opening your video on this device…");
  });
  src.addEventListener("loadedmetadata", function () {
    var d = src.duration || 0; $("ts").max = Math.max(0, d - 1).toFixed(1); $("tl").max = String(Math.max(3, Math.min(60, Math.floor(d))));
    $("tl").value = String(Math.min(+$("tl").max, 15)); $("tlv").textContent = $("tl").value; $("trimrow").hidden = false; $("make").disabled = TYPE === null;
    status("Your video is " + d.toFixed(1) + " seconds long. Choose the part to use, then press Make my video.");
    src.currentTime = 0.01; setFrame();
  });
  src.addEventListener("seeked", function () { if (!busy) draw(); });
  $("ts").addEventListener("input", function () { $("tsv").textContent = (+this.value).toFixed(1); src.currentTime = +this.value; });
  $("tl").addEventListener("input", function () { $("tlv").textContent = this.value; });
  $("frame").addEventListener("change", function () { setFrame(); draw(); });
  $("fit").addEventListener("change", draw);
  $("cap").addEventListener("input", draw);
  function setFrame() { var s = SIZES[$("frame").value]; cv.width = s[0]; cv.height = s[1]; }

  /* Draw one frame: the video in the frame, then the words. */
  var lyricLines = [];
  function draw(t) {
    var W = cv.width, H = cv.height, vw = src.videoWidth || 16, vh = src.videoHeight || 9;
    g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
    if (src.readyState >= 2) {
      var cover = Math.max(W / vw, H / vh), contain = Math.min(W / vw, H / vh);
      if ($("fit").value === "fit") {                     // soft edges: a dimmed, enlarged copy behind the whole video
        g.save(); g.globalAlpha = 0.35; g.drawImage(src, (W - vw * cover) / 2, (H - vh * cover) / 2, vw * cover, vh * cover); g.restore();
        g.drawImage(src, (W - vw * contain) / 2, (H - vh * contain) / 2, vw * contain, vh * contain);
      } else g.drawImage(src, (W - vw * cover) / 2, (H - vh * cover) / 2, vw * cover, vh * cover);
    }
    var text = $("cap").value.trim();
    if ($("uselyr").checked && lyricLines.length && t != null) { var song = currentSong(); if (song) { var beat = t * song.bpm / 60; text = lyricLines[Math.floor((beat % song.length) / 8)] || ""; } }
    if (text) {
      var fs = Math.round(Math.min(W, H) * 0.06); g.font = "700 " + fs + "px system-ui, -apple-system, Segoe UI, Roboto, sans-serif";
      g.textAlign = "center"; g.textBaseline = "bottom"; g.lineJoin = "round";
      var lines = wrap(text, W * 0.86), y = H * 0.88 - (lines.length - 1) * fs * 1.15;
      lines.forEach(function (ln, i) { g.lineWidth = fs * 0.18; g.strokeStyle = "rgba(0,0,0,.75)"; g.strokeText(ln, W / 2, y + i * fs * 1.15); g.fillStyle = "#fff"; g.fillText(ln, W / 2, y + i * fs * 1.15); });
    }
  }
  function wrap(text, max) {
    var words = text.split(/\s+/), lines = [], cur = "";
    words.forEach(function (w) { var t = cur ? cur + " " + w : w; if (g.measureText(t).width > max && cur) { lines.push(cur); cur = w; } else cur = t; });
    if (cur) lines.push(cur); return lines.slice(0, 3);
  }
  function currentSong() { return tunes[+$("music").value].song; }

  /* Make the reel: play the chosen part once, drawing and recording as it goes. */
  $("make").addEventListener("click", function () {
    if (busy || !src.src) return;
    if (wcOK) {
      var song0 = currentSong(), len0 = +$("tl").value, start0 = +$("ts").value; len0 = Math.min(len0, Math.max(1, (src.duration || len0) - start0));
      lyricLines = song0 && song0.lyrics ? song0.lyrics.filter(Boolean) : [];
      busy = true; $("make").disabled = true; $("save").disabled = true; $("out").hidden = true; cv.hidden = false; $("prog").hidden = false; $("prog").value = 0;
      makeWC(song0, start0, len0).then(function (blob) {
        result = blob; resultExt = "mp4"; busy = false; $("make").disabled = false; $("prog").hidden = true;
        var o = $("out"); if (o.src) URL.revokeObjectURL(o.src); o.src = URL.createObjectURL(result); o.hidden = false; cv.hidden = true; o.muted = false;
        $("save").disabled = false; status("Done: " + (result.size / 1048576).toFixed(1) + " MB true MP4 (H.264 and AAC). Watch it above, then press Save video.");
      }).catch(function (e) { busy = false; $("make").disabled = false; $("prog").hidden = true; wcOK = false; status("The MP4 maker stopped (" + (e && e.message || e) + "). Press Make my video again to use the browser's own recorder instead."); });
      return;
    }
    var AC = window.AudioContext || window.webkitAudioContext; if (!actx) { actx = new AC(); origNode = actx.createMediaElementSource(src); }
    var ctx = actx, song = currentSong(), len = +$("tl").value, start = +$("ts").value;
    len = Math.min(len, Math.max(1, (src.duration || len) - start));
    lyricLines = song && song.lyrics ? song.lyrics.filter(Boolean) : [];
    busy = true; $("make").disabled = true; $("save").disabled = true; $("out").hidden = true; cv.hidden = false; $("prog").hidden = false; $("prog").value = 0;
    status(song ? "Preparing the music…" : "Preparing…");
    (song ? X.render(song, len) : Promise.resolve(null)).then(function (music) {
      var dest = ctx.createMediaStreamDestination();
      var orig = origNode, og = ctx.createGain(); og.gain.value = +$("ov").value; orig.connect(og); og.connect(dest);
      if (music) { var ms = ctx.createBufferSource(), mg = ctx.createGain(); ms.buffer = music; mg.gain.value = +$("mv").value; ms.connect(mg); mg.connect(dest); }
      var stream = cv.captureStream(30); dest.stream.getAudioTracks().forEach(function (tr) { stream.addTrack(tr); });
      var opts = TYPE ? { mimeType: TYPE, videoBitsPerSecond: 5000000, audioBitsPerSecond: 128000 } : {};
      var rec = new MediaRecorder(stream, opts), chunks = [];
      rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      rec.onstop = function () {
        var type = rec.mimeType || TYPE || "video/webm"; resultExt = PICK && PICK.good && /mp4/.test(type) ? "mp4" : "webm";
        result = new Blob(chunks, { type: type.split(";")[0] }); busy = false; $("make").disabled = false; $("prog").hidden = true;
        try { orig.disconnect(); } catch (e) {}
        var o = $("out"); if (o.src) URL.revokeObjectURL(o.src); o.src = URL.createObjectURL(result); o.hidden = false; cv.hidden = true;
        $("save").disabled = false; status("Done: " + (result.size / 1048576).toFixed(1) + " MB " + resultExt.toUpperCase() + ". Watch it above, then press Save video.");
      };
      src.currentTime = start;
      var go = function () {
        src.removeEventListener("seeked", go);
        ctx.resume().then(function () {
          src.play().then(function () {
            var t0 = ctx.currentTime; rec.start(250); if (music) ms.start(t0);
            status("Making your video… keep this page open.");
            (function frame() {
              var el = ctx.currentTime - t0; draw(el); $("prog").value = Math.min(100, el / len * 100);
              if (el >= len || src.ended) { src.pause(); if (music) try { ms.stop(); } catch (e) {} if (rec.state !== "inactive") rec.stop(); return; }
              requestAnimationFrame(frame);
            })();
          }).catch(function () { busy = false; $("make").disabled = false; status("The video could not play here. Please try a different file."); });
        });
      };
      src.addEventListener("seeked", go);
    }).catch(function (e) { busy = false; $("make").disabled = false; status("Sorry: " + e.message); });
  });
  $("save").addEventListener("click", function () {
    if (!result) return;
    var name = "oceanofwisdom-music-lab-reel-" + $("frame").value + "-" + new Date().toISOString().slice(0, 10) + "." + resultExt;
    X.save(result, name).then(function () { status("Saved, with no watermark: " + name); }).catch(function (e) { status(e && e.code === "declined" ? "Saving was cancelled." : "Sorry, it could not be saved: " + (e && e.message)); });
  });
  document.addEventListener("visibilitychange", function () { if (document.hidden && busy) status("Please keep this page on screen while the video is being made."); });
  setFrame(); draw();
})();
