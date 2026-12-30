/* Ocean Studio Reel Maker. The visitor's video is opened with a local object URL, drawn frame by frame onto a canvas
   in the chosen frame, mixed with a tune made on this page, and recorded with the browser's own MediaRecorder.
   Nothing is uploaded: the finished file is made and saved on the device. */
(function () {
  "use strict";
  var M = window.OceanMusic, X = window.OceanExport, $ = function (i) { return document.getElementById(i); };
  var src = $("src"), cv = $("cv"), g = cv.getContext("2d"), result = null, resultExt = "mp4", busy = false;
  var actx = null, origNode = null;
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
  $("fmtnote").textContent = PICK === null ? "This browser cannot record video, so reels cannot be made here. Please try Chrome or Safari."
    : PICK.good ? "This browser will make an MP4 file (H.264 video, AAC sound), which YouTube, Instagram, Facebook and WhatsApp accept."
    : "This browser can only make a WebM file. YouTube and Facebook accept WebM, but WhatsApp and Instagram may not; for those, please use Safari on iPhone or Mac, or a Chrome that can record MP4.";

  $("file").addEventListener("change", function () {
    var f = this.files && this.files[0]; if (!f) return;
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
    var name = "ocean-studio-reel-" + $("frame").value + "-" + new Date().toISOString().slice(0, 10) + "." + resultExt;
    X.save(result, name).then(function () { status("Saved, with no watermark: " + name); }).catch(function (e) { status(e && e.code === "declined" ? "Saving was cancelled." : "Sorry, it could not be saved: " + (e && e.message)); });
  });
  document.addEventListener("visibilitychange", function () { if (document.hidden && busy) status("Please keep this page on screen while the video is being made."); });
  setFrame(); draw();
})();
