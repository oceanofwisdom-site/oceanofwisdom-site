/* oceanofwisdom.site Music Lab sound engine.
   Every instrument here is made by this page from simple sound waves and maths (no recordings are used),
   so the same code can play live and render a downloadable file in an OfflineAudioContext.
   play(ctx, out, inst, midi, time, dur, vel) schedules one note. */
(function (G) {
  "use strict";
  var cache = typeof WeakMap !== "undefined" ? new WeakMap() : null;
  function f(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function store(ctx) {
    if (!cache) return {};
    var s = cache.get(ctx); if (!s) { s = {}; cache.set(ctx, s); } return s;
  }
  function noiseBuf(ctx) {
    var s = store(ctx); if (s.noise) return s.noise;
    var n = ctx.sampleRate, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), seed = 12345;
    for (var i = 0; i < n; i++) { seed = (seed * 1103515245 + 12345) & 0x7fffffff; d[i] = seed / 0x3fffffff - 1; }
    s.noise = b; return b;
  }
  function env(g, t, a, peak, hold, rel) {           // attack, hold until t+hold, then release
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.setValueAtTime(peak, Math.max(t + a, t + hold));
    g.gain.exponentialRampToValueAtTime(0.0001, Math.max(t + a, t + hold) + rel);
    return Math.max(t + a, t + hold) + rel;
  }
  function osc(ctx, type, fr, t, end) {
    var o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(fr, t); o.start(t); o.stop(end + 0.05); return o;
  }
  function vibrato(ctx, o, t, end, rate, cents, delay) {
    var l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = rate;
    lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(cents, t + (delay || 0.25));
    l.connect(lg); lg.connect(o.detune); l.start(t); l.stop(end + 0.05);
  }
  /* Plucked strings: the Karplus-Strong method, a short burst of noise fed round a delay line. */
  function pluckBuf(ctx, midi, kind) {
    var s = store(ctx), key = kind + midi; if (s[key]) return s[key];
    var sr = ctx.sampleRate, fr = f(midi), N = Math.max(2, Math.round(sr / fr));
    var secs = kind === "guitar" ? 2.2 : 3.2, len = Math.floor(sr * secs);
    var b = ctx.createBuffer(1, len, sr), d = b.getChannelData(0), ring = new Float32Array(N), seed = midi * 7919 + 17;
    for (var i = 0; i < N; i++) { seed = (seed * 1103515245 + 12345) & 0x7fffffff; ring[i] = seed / 0x3fffffff - 1; }
    if (kind !== "guitar") for (i = 0; i < N; i++) ring[i] = ring[i] * 0.6 + (i < N / 2 ? 0.4 : -0.4); // brighter, like a metal string
    var damp = kind === "guitar" ? 0.994 : kind === "veena" ? 0.9975 : 0.9965, p = 0, prev = 0;
    for (i = 0; i < len; i++) {
      var cur = ring[p], nx = ring[(p + 1) % N], v = damp * 0.5 * (cur + nx);
      ring[p] = v; p = (p + 1) % N;
      var y = cur;
      if (kind === "sitar") { y = cur + 0.35 * Math.tanh(4 * (cur - prev)); }      // the buzzing bridge (jawari)
      else if (kind === "veena") { y = cur + 0.12 * Math.tanh(3 * (cur - prev)); }
      prev = cur; d[i] = y * 0.6;
    }
    s[key] = b; return b;
  }
  function pluck(ctx, out, kind, midi, t, dur, vel) {
    var src = ctx.createBufferSource(); src.buffer = pluckBuf(ctx, midi, kind);
    var g = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = "lowpass";
    lp.frequency.value = kind === "guitar" ? 3200 : 6000;
    if (kind === "veena") {                          // a small slide into the note, like a veena player's meend
      src.detune.setValueAtTime(-60, t); src.detune.linearRampToValueAtTime(0, t + 0.07);
    }
    var hold = Math.min(dur + 0.6, src.buffer.duration - 0.2);
    g.gain.setValueAtTime(vel, t); g.gain.setValueAtTime(vel, t + hold); g.gain.exponentialRampToValueAtTime(0.0001, t + hold + 0.25);
    src.connect(lp); lp.connect(g); g.connect(out); src.start(t); src.stop(t + hold + 0.3);
  }
  function piano(ctx, out, midi, t, dur, vel) {
    var fr = f(midi), master = ctx.createGain(), decay = Math.max(0.8, 4.5 - (midi - 40) * 0.05);
    master.gain.value = vel * 0.55; master.connect(out);
    var end = t + Math.min(dur + 0.25, decay);
    var top = vel < 0.45 ? 4 : 8;                      // quiet chord notes need fewer overtones
    for (var n = 1; n <= top; n++) {
      var pf = fr * n * Math.sqrt(1 + 0.0004 * n * n); if (pf > 9000) break;
      var o = osc(ctx, "sine", pf, t, end + 0.3), g = ctx.createGain(), a = 1 / Math.pow(n, 1.3);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(a, t + 0.004);
      g.gain.exponentialRampToValueAtTime(a * 0.25, t + decay / (n * 0.7 + 0.6));
      g.gain.setValueAtTime(a * 0.25, end); g.gain.exponentialRampToValueAtTime(0.0001, end + 0.25);
      o.connect(g); g.connect(master);
    }
    var nb = ctx.createBufferSource(), ng = ctx.createGain(), bp = ctx.createBiquadFilter();  // the hammer's soft knock
    nb.buffer = noiseBuf(ctx); bp.type = "bandpass"; bp.frequency.value = Math.min(4000, fr * 3); bp.Q.value = 1.2;
    ng.gain.setValueAtTime(0.12, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
    nb.connect(bp); bp.connect(ng); ng.connect(master); nb.start(t); nb.stop(t + 0.06);
  }
  function synth(ctx, out, midi, t, dur, vel) {
    var fr = f(midi), g = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.Q.value = 6;
    lp.frequency.setValueAtTime(400, t); lp.frequency.exponentialRampToValueAtTime(4000, t + 0.05);
    lp.frequency.exponentialRampToValueAtTime(1200, t + 0.4);
    var end = env(g, t, 0.01, vel * 0.22, dur, 0.18);
    [-8, 8].forEach(function (c) { var o = osc(ctx, "sawtooth", fr, t, end); o.detune.value = c; o.connect(lp); });
    lp.connect(g); g.connect(out);
  }
  function strings(ctx, out, midi, t, dur, vel) {
    var fr = f(midi), g = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = Math.min(5000, fr * 6);
    var end = env(g, t, 0.18, vel * 0.13, dur, 0.35);
    (vel < 0.55 ? [-7, 7] : [-9, 0, 9]).forEach(function (c) { var o = osc(ctx, "sawtooth", fr, t, end); o.detune.value = c; if (vel >= 0.55) vibrato(ctx, o, t, end, 5.3, 7, 0.35); o.connect(lp); });
    lp.connect(g); g.connect(out);
  }
  function bansuri(ctx, out, midi, t, dur, vel) {
    var fr = f(midi), g = ctx.createGain(), end = env(g, t, 0.07, vel * 0.32, dur, 0.15);
    var o = osc(ctx, "triangle", fr, t, end), o2 = osc(ctx, "sine", fr * 2, t, end), g2 = ctx.createGain(); g2.gain.value = 0.18;
    o.detune.setValueAtTime(-25, t); o.detune.linearRampToValueAtTime(0, t + 0.06);
    vibrato(ctx, o, t, end, 4.8, 12, 0.3); o.connect(g); o2.connect(g2); g2.connect(g);
    var nb = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), ng = ctx.createGain();   // breath
    nb.buffer = noiseBuf(ctx); nb.loop = true; bp.type = "bandpass"; bp.frequency.value = Math.min(6000, fr * 2.5); bp.Q.value = 2;
    ng.gain.setValueAtTime(0.0001, t); ng.gain.linearRampToValueAtTime(0.05 * vel, t + 0.05); ng.gain.linearRampToValueAtTime(0.02 * vel, t + 0.2);
    ng.gain.setValueAtTime(0.02 * vel, end - 0.1); ng.gain.linearRampToValueAtTime(0.0001, end);
    nb.connect(bp); bp.connect(ng); ng.connect(out); nb.start(t); nb.stop(end + 0.05); g.connect(out);
  }
  function formants(ctx, src, out, list) {
    list.forEach(function (fq) { var bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = fq[0]; bp.Q.value = fq[1];
      var g = ctx.createGain(); g.gain.value = fq[2]; src.connect(bp); bp.connect(g); g.connect(out); });
  }
  function sarangi(ctx, out, midi, t, dur, vel) {
    var fr = f(midi), g = ctx.createGain(), end = env(g, t, 0.12, vel * 0.5, dur, 0.25);
    var o = osc(ctx, "sawtooth", fr, t, end); o.detune.setValueAtTime(-45, t); o.detune.linearRampToValueAtTime(0, t + 0.12);
    vibrato(ctx, o, t, end, 6, 18, 0.2);
    formants(ctx, o, g, [[650, 3, 0.9], [1500, 4, 0.6], [2900, 5, 0.35]]); g.connect(out);
  }
  function shehnai(ctx, out, midi, t, dur, vel) {
    var fr = f(midi), g = ctx.createGain(), end = env(g, t, 0.04, vel * 0.42, dur, 0.12);
    var o = osc(ctx, "square", fr, t, end); vibrato(ctx, o, t, end, 6.5, 14, 0.15);
    var hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 350; o.connect(hp);
    formants(ctx, hp, g, [[1200, 4, 0.8], [2600, 6, 0.5]]); g.connect(out);
  }
  function bass(ctx, out, midi, t, dur, vel) {
    var fr = f(midi), g = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 700;
    var end = env(g, t, 0.01, vel * 0.5, dur * 0.9, 0.1);
    var o = osc(ctx, "sine", fr, t, end), o2 = osc(ctx, "sawtooth", fr, t, end), g2 = ctx.createGain(); g2.gain.value = 0.25;
    o.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g); g.connect(out);
  }
  function drone(ctx, out, midi, t, dur, vel) {         // tanpura-like hum for the devotional style
    var fr = f(midi), g = ctx.createGain(), end = env(g, t, 0.6, vel * 0.07, dur, 0.8);
    [1, 2, 3, 4, 5].forEach(function (n) { var o = osc(ctx, "sine", fr * n, t, end), gg = ctx.createGain(); gg.gain.value = 1 / n; o.connect(gg); gg.connect(g); });
    g.connect(out);
  }
  /* Drums and Indian percussion, each made from a tuned tone and/or filtered noise. */
  function hit(ctx, out, t, fr0, fr1, glide, decay, level, type) {
    var o = ctx.createOscillator(), g = ctx.createGain(); o.type = type || "sine";
    o.frequency.setValueAtTime(fr0, t); o.frequency.exponentialRampToValueAtTime(fr1, t + glide);
    g.gain.setValueAtTime(level, t); g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + decay + 0.05);
  }
  function noise(ctx, out, t, type, fq, q, decay, level) {
    var nb = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    nb.buffer = noiseBuf(ctx); fl.type = type; fl.frequency.value = fq; fl.Q.value = q;
    g.gain.setValueAtTime(level, t); g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    nb.connect(fl); fl.connect(g); g.connect(out); nb.start(t); nb.stop(t + decay + 0.05);
  }
  var DRUMS = {
    kick: function (c, o, t, v) { hit(c, o, t, 150, 45, 0.12, 0.35, 0.9 * v); },
    snare: function (c, o, t, v) { hit(c, o, t, 220, 160, 0.05, 0.12, 0.3 * v); noise(c, o, t, "highpass", 1500, 0.7, 0.18, 0.4 * v); },
    hat: function (c, o, t, v) { noise(c, o, t, "highpass", 7000, 0.8, 0.05, 0.22 * v); },
    openhat: function (c, o, t, v) { noise(c, o, t, "highpass", 6500, 0.8, 0.25, 0.18 * v); },
    clap: function (c, o, t, v) { [0, 0.012, 0.024].forEach(function (d) { noise(c, o, t + d, "bandpass", 1200, 1.5, 0.12, 0.35 * v); }); },
    // tabla: the small right drum (dayan) rings at a pitch; the big left drum (bayan) booms and slides up
    na: function (c, o, t, v) { hit(c, o, t, 760, 740, 0.05, 0.35, 0.35 * v); hit(c, o, t, 1520, 1500, 0.05, 0.12, 0.12 * v); noise(c, o, t, "bandpass", 3000, 2, 0.03, 0.15 * v); },
    tin: function (c, o, t, v) { hit(c, o, t, 760, 750, 0.05, 0.18, 0.25 * v); },
    ge: function (c, o, t, v) { hit(c, o, t, 85, 120, 0.25, 0.5, 0.7 * v); },
    ke: function (c, o, t, v) { noise(c, o, t, "lowpass", 900, 1, 0.06, 0.35 * v); },
    dha: function (c, o, t, v) { DRUMS.na(c, o, t, v); DRUMS.ge(c, o, t, v); },
    dhin: function (c, o, t, v) { DRUMS.tin(c, o, t, v); DRUMS.ge(c, o, t, v * 0.8); },
    // dholak: a deep boom on one side, a sharp slap on the other
    dboom: function (c, o, t, v) { hit(c, o, t, 110, 70, 0.15, 0.4, 0.8 * v); },
    dslap: function (c, o, t, v) { hit(c, o, t, 420, 380, 0.03, 0.1, 0.25 * v); noise(c, o, t, "bandpass", 2500, 1.5, 0.05, 0.25 * v); },
    shaker: function (c, o, t, v) { noise(c, o, t, "bandpass", 6000, 1.2, 0.07, 0.12 * v); }
  };
  /* The instruments offered. "rec" names the real recording used (see sampler.js); "synth" is the page's own imitation,
     used for instruments with no free recording yet, and for a moment while a recording loads. */
  var pluckOf = function (k) { return function (c, o, m, t, d, v) { pluck(c, o, k, m, t, d, v); }; };
  var INSTRUMENTS = {
    piano:       { name: "Piano", fam: "keys", rec: "piano", play: piano },
    epiano:      { name: "Electric piano", fam: "keys", rec: "epiano", play: piano },
    guitar:      { name: "Guitar (nylon)", fam: "guitar", rec: "guitar", play: pluckOf("guitar") },
    steelguitar: { name: "Guitar (steel)", fam: "guitar", rec: "steelguitar", play: pluckOf("guitar") },
    strings:     { hide: true, name: "Strings", fam: "strings", rec: "strings", play: strings },
    violin:      { name: "Violin", fam: "strings", rec: "violin", play: strings },
    flute:       { name: "Flute", fam: "wind", rec: "flute", play: bansuri },
    bansuri:     { name: "Indian bansuri", fam: "indian", rec: "bansuri", play: bansuri },
    sitar:       { name: "Indian sitar", fam: "indian", rec: "sitar", play: pluckOf("sitar") },
    veena:       { hide: true, name: "Indian veena-like (made by this page)", fam: "indian", play: pluckOf("veena") },
    santoor:     { name: "Hammered dulcimer", fam: "strings", rec: "santoor", play: piano },
    sarangi:     { hide: true, name: "Indian sarangi-like (made by this page)", fam: "indian", play: sarangi },
    shehnai:     { name: "Indian shehnai", fam: "indian", rec: "shehnai", play: shehnai },
    harmonium:   { name: "Indian harmonium", fam: "indian", rec: "harmonium", play: strings },
    synth:       { hide: true, name: "Synth keys", fam: "keys", play: synth },
    bass:        { name: "Bass guitar", fam: "guitar", rec: "bass", play: bass },
    drone:       { hide: true, name: "Drone", fam: "keys", play: drone },
    /* drums played from the keys: each key is one real stroke, named on the key */
    mridangam: { name: "Indian mridangam", fam: "indian", rec: "mridangam", strokes: [["Thom", "bass"], ["Nam", "ring"], ["Ta", "bright"], ["Tham", "both"], ["Tha", "left slap"]] },
    tabla: { name: "Indian tabla", fam: "indian", rec: "tablakb", strokes: [["Ge", "bass"], ["Ke", "flat"], ["Na", "ring"], ["Tin", "soft ring"], ["Tun", "open"], ["Dha", "both"]] },
    dhol: { name: "Indian dhol", fam: "indian", rec: "dhol", strokes: [["Dagga", "bass stick"], ["Tilli", "thin stick"], ["Tilli", "soft"], ["Both", "both sides"]] },
    maddalam: { name: "Kerala maddalam", fam: "indian", rec: "maddalam", strokes: [["Long ring", "open"], ["Deep", "low"], ["Bright", "sharp"], ["Muted", "closed"]] },
    edakka: { name: "Kerala edakka", fam: "indian", rec: "edakka", range: [45, 69] },
    chenda: { name: "Kerala chenda", fam: "indian", rec: "chenda", strokes: [["Stroke", "stick"], ["Bright", "sharp stick"], ["Soft", "light stick"], ["Melam", "whole group"]] },
    nadaswaram: { name: "South Indian nadaswaram", fam: "indian", rec: "nadaswaram" },
    shankhu: { name: "Shankhu (conch)", fam: "indian", rec: "shankhu", strokes: [["Blow", "hold the pad"]] },
    /* recordings only: these have no imitation made by the page, so they wait for their recording to load */
    harpsichord: { name: "Harpsichord", fam: "keys", rec: "harpsichord" },
    clavinet: { name: "Clavinet", fam: "keys", rec: "clavinet" },
    celesta: { name: "Celesta", fam: "keys", rec: "celesta" },
    musicbox: { name: "Music box", fam: "keys", rec: "musicbox" },
    organ: { name: "Drawbar organ", fam: "keys", rec: "organ" },
    rockorgan: { hide: true, name: "Rock organ", fam: "keys", rec: "rockorgan" },
    churchorgan: { name: "Church pipe organ", fam: "keys", rec: "churchorgan" },
    accordion: { name: "Accordion", fam: "keys", rec: "accordion" },
    harmonica: { name: "Harmonica", fam: "wind", rec: "harmonica" },
    glockenspiel: { name: "Glockenspiel", fam: "percussion", rec: "glockenspiel" },
    vibraphone: { name: "Vibraphone", fam: "percussion", rec: "vibraphone" },
    marimba: { name: "Marimba", fam: "percussion", rec: "marimba" },
    xylophone: { name: "Xylophone", fam: "percussion", rec: "xylophone" },
    bells: { name: "Tubular bells", fam: "percussion", rec: "bells" },
    steeldrums: { name: "Steel drums", fam: "percussion", rec: "steeldrums" },
    timpani: { name: "Timpani", fam: "percussion", rec: "timpani" },
    kalimba: { name: "Kalimba", fam: "percussion", rec: "kalimba" },
    jazzguitar: { hide: true, name: "Electric guitar (jazz)", fam: "guitar", rec: "jazzguitar" },
    cleanguitar: { name: "Electric guitar", fam: "guitar", rec: "cleanguitar" },
    overdrive: { hide: true, name: "Electric guitar (overdriven)", fam: "guitar", rec: "overdrive" },
    distortion: { hide: true, name: "Electric guitar (distortion)", fam: "guitar", rec: "distortion" },
    banjo: { name: "Banjo", fam: "guitar", rec: "banjo" },
    acousticbass: { hide: true, name: "Double bass (plucked)", fam: "guitar", rec: "acousticbass" },
    fretless: { hide: true, name: "Fretless bass", fam: "guitar", rec: "fretless" },
    viola: { name: "Viola", fam: "strings", rec: "viola" },
    cello: { name: "Cello", fam: "strings", rec: "cello" },
    contrabass: { name: "Double bass", fam: "strings", rec: "contrabass" },
    pizzicato: { hide: true, name: "Strings plucked (pizzicato)", fam: "strings", rec: "pizzicato" },
    harp: { name: "Harp", fam: "strings", rec: "harp" },
    fiddle: { hide: true, name: "Fiddle", fam: "strings", rec: "fiddle" },
    trumpet: { name: "Trumpet", fam: "brass", rec: "trumpet" },
    mutedtrumpet: { hide: true, name: "Trumpet (muted)", fam: "brass", rec: "mutedtrumpet" },
    trombone: { name: "Trombone", fam: "brass", rec: "trombone" },
    tuba: { name: "Tuba", fam: "brass", rec: "tuba" },
    frenchhorn: { name: "French horn", fam: "brass", rec: "frenchhorn" },
    brass: { hide: true, name: "Brass section", fam: "brass", rec: "brass" },
    sopranosax: { name: "Soprano saxophone", fam: "wind", rec: "sopranosax" },
    altosax: { name: "Alto saxophone", fam: "wind", rec: "altosax" },
    tenorsax: { name: "Tenor saxophone", fam: "wind", rec: "tenorsax" },
    barisax: { name: "Baritone saxophone", fam: "wind", rec: "barisax" },
    clarinet: { name: "Clarinet", fam: "wind", rec: "clarinet" },
    oboe: { name: "Oboe", fam: "wind", rec: "oboe" },
    englishhorn: { name: "Cor anglais (English horn)", fam: "wind", rec: "englishhorn" },
    bassoon: { name: "Bassoon", fam: "wind", rec: "bassoon" },
    piccolo: { name: "Piccolo", fam: "wind", rec: "piccolo" },
    recorder: { name: "Recorder", fam: "wind", rec: "recorder" },
    panflute: { name: "Pan flute", fam: "wind", rec: "panflute" },
    shakuhachi: { name: "Japanese shakuhachi", fam: "wind", rec: "shakuhachi" },
    whistle: { name: "Tin whistle", fam: "wind", rec: "whistle" },
    ocarina: { name: "Ocarina", fam: "wind", rec: "ocarina" },
    bagpipe: { name: "Bagpipe", fam: "wind", rec: "bagpipe" },
    kickdrum: { name: "Bass drum (kick)", fam: "drums", rec: "kickdrum", strokes: [["Kick", "foot pedal"], ["Deep kick", "foot pedal"]] },
    snare: { name: "Snare drum", fam: "drums", rec: "snare", strokes: [["Snare", "stick"], ["Side stick", "rim click"], ["Bright snare", "stick"]] },
    hihat: { name: "Hi-hat", fam: "drums", rec: "hihat", strokes: [["Closed", "stick"], ["Pedal", "foot"], ["Open", "stick"]] },
    toms: { name: "Tom-toms", fam: "drums", rec: "toms", strokes: [["Floor low", "stick"], ["Floor high", "stick"], ["Low", "stick"], ["Low mid", "stick"], ["High mid", "stick"], ["High", "stick"]] },
    crash: { name: "Crash cymbal", fam: "drums", rec: "crash", strokes: [["Crash", "stick"], ["Crash 2", "stick"]] },
    ride: { name: "Ride cymbal", fam: "drums", rec: "ride", strokes: [["Ride", "stick"], ["Bell", "stick tip"], ["Ride 2", "stick"]] },
    chinacymbal: { name: "China cymbal", fam: "drums", rec: "chinacymbal", strokes: [["China", "stick"]] },
    splash: { name: "Splash cymbal", fam: "drums", rec: "splash", strokes: [["Splash", "stick"]] },
    tambourine: { name: "Tambourine", fam: "latin", rec: "tambourine", strokes: [["Shake", "hand"]] },
    cowbell: { name: "Cowbell", fam: "latin", rec: "cowbell", strokes: [["Hit", "stick"]] },
    vibraslap: { name: "Vibraslap", fam: "latin", rec: "vibraslap", strokes: [["Slap", "hand"]] },
    bongos: { name: "Bongos", fam: "latin", rec: "bongos", strokes: [["High", "hand"], ["Low", "hand"]] },
    congas: { name: "Congas", fam: "latin", rec: "congas", strokes: [["High muted", "hand"], ["High open", "hand"], ["Low", "hand"]] },
    timbales: { name: "Timbales", fam: "latin", rec: "timbales", strokes: [["High", "stick"], ["Low", "stick"]] },
    agogo: { name: "Agogo bells", fam: "latin", rec: "agogo", strokes: [["High", "stick"], ["Low", "stick"]] },
    cabasa: { name: "Cabasa", fam: "latin", rec: "cabasa", strokes: [["Turn", "hand"]] },
    maracas: { name: "Maracas", fam: "latin", rec: "maracas", strokes: [["Shake", "hand"]] },
    sambawhistle: { name: "Samba whistle", fam: "latin", rec: "sambawhistle", strokes: [["Short", "blow"], ["Long", "blow"]] },
    guiro: { name: "Guiro", fam: "latin", rec: "guiro", strokes: [["Short", "scrape"], ["Long", "scrape"]] },
    claves: { name: "Claves", fam: "latin", rec: "claves", strokes: [["Click", "sticks"]] },
    woodblock: { name: "Wood block", fam: "latin", rec: "woodblock", strokes: [["High", "stick"], ["Low", "stick"]] },
    cuica: { name: "Cuica", fam: "latin", rec: "cuica", strokes: [["Muted", "rub"], ["Open", "rub"]] },
    triangle: { name: "Triangle", fam: "latin", rec: "triangle", strokes: [["Muted", "beater"], ["Open", "beater"]] },
    taiko: { name: "Japanese taiko drum", fam: "world", rec: "taiko", strokes: [["Low", "bachi sticks"], ["Mid", "bachi sticks"], ["High", "bachi sticks"]] },
    erhu: { name: "Chinese erhu", fam: "world", rec: "erhu", range: [62, 88] },
    dizi: { name: "Chinese dizi (bamboo flute)", fam: "world", rec: "dizi", range: [67, 88] },
    ukulele: { name: "Ukulele", fam: "guitar", rec: "ukulele", range: [60, 84] },
    tanpura: { name: "Indian tanpura", fam: "indian", rec: "tanpura", range: [36, 52] },
    tonguedrum: { name: "Steel tongue drum", fam: "percussion", rec: "tonguedrum", range: [58, 78] },
    handbells: { name: "Handbells", fam: "percussion", rec: "handbells", range: [83, 98] },
    djembe: { name: "Djembe", fam: "latin", rec: "djembe", strokes: [["Bass", "palm, centre"], ["Tone", "fingers, edge"], ["Slap", "sharp, edge"], ["Tick", "rim"]] },
    windchimes: { name: "Wind chimes", fam: "latin", rec: "windchimes", strokes: [["Chime 1", "brush"], ["Chime 2", "brush"], ["Chime 3", "brush"], ["Chime 4", "brush"]] },
    singingbowl: { name: "Singing bowl", fam: "percussion", rec: "singingbowl", strokes: [["Strike", "wooden mallet"], ["Ring", "short ring"]] },
    gong: { name: "Gong", fam: "percussion", rec: "gong", strokes: [["Gong", "soft mallet"], ["Tam-tam", "orchestral gong"]] },
    didgeridoo: { name: "Didgeridoo", fam: "wind", rec: "didgeridoo", strokes: [["Drone", "hold the pad"]] },
    melodica: { name: "Melodica", fam: "wind", rec: "melodica", range: [55, 88] },
    musicalsaw: { name: "Musical saw", fam: "strings", rec: "musicalsaw", range: [62, 80] },
    jawharp: { name: "Jaw harp", fam: "wind", rec: "jawharp", strokes: [["Twang 1", "pluck"], ["Twang 2", "pluck"], ["Twang 3", "pluck"], ["Twang 4", "pluck"]] },
    castanets: { name: "Castanets", fam: "latin", rec: "castanets", strokes: [["Click", "fingers"], ["Click 2", "fingers"]] },
    bodhran: { name: "Irish bodhran", fam: "latin", rec: "bodhran", strokes: [["Low", "tipper, centre"], ["Open", "tipper"], ["Rim", "tipper, edge"]] },
    udu: { name: "Udu (clay pot drum)", fam: "latin", rec: "udu", strokes: [["Low", "hand on the hole"], ["Pong", "hand on the hole"], ["Medium", "fingers"], ["High", "fingers"]] },
    darbuka: { name: "Darbuka", fam: "latin", rec: "darbuka", strokes: [["Low (doum)", "centre"], ["High (tek)", "edge"], ["High soft (ka)", "edge, other hand"]] },
    shaker: { name: "Shaker", fam: "latin", rec: "shaker", strokes: [["Shake 1", "hand"], ["Shake 2", "hand"], ["Shake 3", "hand"]] },
    logdrum: { name: "Log drum (slit drum)", fam: "latin", rec: "logdrum", strokes: [["Low", "mallet"], ["High", "mallet"]] },
    madal: { name: "Nepali madal", fam: "indian", rec: "madal", strokes: [["Dhin", "both heads"], ["Taang", "right head"], ["Taak", "muted"], ["Kha", "left head, muted"], ["Naa", "right head, ringing"], ["Dhing", "both, ringing"]] },
    koto: { name: "Japanese koto", fam: "world", rec: "koto" },
    shamisen: { name: "Japanese shamisen", fam: "world", rec: "shamisen" },
    choir: { hide: true, name: "Choir (aah)", fam: "voices", rec: "choir" },
    oohs: { hide: true, name: "Voices (ooh)", fam: "voices", rec: "oohs" }
  };
  var S = function () { return G.OceanSampler; };
  G.OceanEngine = {
    INSTRUMENTS: INSTRUMENTS, DRUMS: DRUMS,
    play: function (ctx, out, inst, midi, t, dur, vel) {
      var I = INSTRUMENTS[inst] || INSTRUMENTS.piano, v = vel == null ? 0.8 : vel, d = Math.max(0.05, dur);
      if (I.strokes) { var n = I.strokes.length; midi = ((Math.round(midi) % n) + n) % n; }   // a drum: the note picks the stroke
      if (I.range) { while (midi > I.range[1]) midi -= 12; while (midi < I.range[0]) midi += 12; }   // kept within the instrument's own range
      if (I.rec && S() && S().has(I.rec) && S().play(ctx, out, I.rec, midi, t, d, v)) return;
      if (I.play) I.play(ctx, out, midi, t, d, v); else if (I.rec && S()) S().load(I.rec);   // no stand-in sound: silent until the recording is in
    },
    drum: function (ctx, out, name, t, vel) { var v = vel == null ? 0.8 : vel; if (S() && S().drum(ctx, out, name, t, v)) return; if (DRUMS[name]) DRUMS[name](ctx, out, t, v); },
    /* Load the recordings a song needs before it is played or saved. */
    ensure: function (insts) {
      if (!S()) return Promise.resolve();
      var need = {}; (insts || []).forEach(function (k) { var I = INSTRUMENTS[k]; if (I && I.rec) need[I.rec] = 1; else if (k === "drums") need.drums = 1; });
      return Promise.all(Object.keys(need).map(function (k) { return S().load(k); }));
    },
    FAMILIES: [["indian", "India and Nepal"], ["keys", "Keys and organs"], ["guitar", "Guitars and bass"], ["strings", "Strings"], ["wind", "Woodwind and pipes"],
      ["brass", "Brass"], ["percussion", "Bells and tuned percussion"], ["drums", "Drum kit"], ["latin", "Hand drums and percussion"], ["voices", "Voices"], ["world", "China and Japan"]],
    offered: function () { return Object.keys(INSTRUMENTS).filter(function (k) { return !INSTRUMENTS[k].hide; }); },
    recorded: function (inst) { var I = INSTRUMENTS[inst]; return !!(I && I.rec); }
  };
})(typeof window !== "undefined" ? window : this);
