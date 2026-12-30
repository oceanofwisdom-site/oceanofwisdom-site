/* oceanofwisdom.site Music Lab sampler: plays real recordings of instruments.
   Most recordings are notes from the MuseScore_General soundfont (MIT licence; see samples/NOTICE.txt and
   samples/CREDITS.txt; bansuri, tabla and dholak are CC0 recordings from Freesound), mostly one recording every four semitones; the notes between are played by speeding up or slowing down the nearest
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
    harmonium:   { name: "Indian harmonium", mode: "hold", rel: 0.15 },
    santoor:     { name: "Santoor-like (hammered dulcimer)", mode: "ring", rel: 0.4 },
    bass:        { name: "Bass", mode: "ring", rel: 0.15 },
    bansuri:     { name: "Bansuri", mode: "hold", rel: 0.2, list: [59, 63, 67, 70, 74, 77, 82], tuned: true },
    /* Indian drums played from the keys: each key is one recorded stroke (numbered in the order shown on the keys) */
    mridangam: { name: "Indian mridangam", mode: "ring", rel: 0.06 },
    dhol: { name: "Indian dhol", mode: "ring", rel: 0.06 },
    maddalam: { name: "Kerala maddalam", mode: "ring", rel: 0.06 },
    edakka: { name: "Kerala edakka", mode: "ring", rel: 0.08 },
    shankhu: { name: "Shankhu (conch)", mode: "ring", rel: 0.3 },
    nadaswaram: { name: "Nadaswaram", mode: "hold", rel: 0.15 },
    kickdrum: { name: "Bass drum (kick)", mode: "ring", rel: 0.08 },
    snare: { name: "Snare drum", mode: "ring", rel: 0.08 },
    hihat: { name: "Hi-hat", mode: "ring", rel: 0.4 },
    toms: { name: "Tom-toms", mode: "ring", rel: 0.08 },
    crash: { name: "Crash cymbal", mode: "ring", rel: 0.4 },
    ride: { name: "Ride cymbal", mode: "ring", rel: 0.4 },
    chinacymbal: { name: "China cymbal", mode: "ring", rel: 0.4 },
    splash: { name: "Splash cymbal", mode: "ring", rel: 0.4 },
    tambourine: { name: "Tambourine", mode: "ring", rel: 0.08 },
    cowbell: { name: "Cowbell", mode: "ring", rel: 0.08 },
    vibraslap: { name: "Vibraslap", mode: "ring", rel: 0.4 },
    bongos: { name: "Bongos", mode: "ring", rel: 0.08 },
    congas: { name: "Congas", mode: "ring", rel: 0.08 },
    timbales: { name: "Timbales", mode: "ring", rel: 0.08 },
    agogo: { name: "Agogo bells", mode: "ring", rel: 0.08 },
    cabasa: { name: "Cabasa", mode: "ring", rel: 0.08 },
    maracas: { name: "Maracas", mode: "ring", rel: 0.08 },
    sambawhistle: { name: "Samba whistle", mode: "ring", rel: 0.08 },
    guiro: { name: "Guiro", mode: "ring", rel: 0.08 },
    claves: { name: "Claves", mode: "ring", rel: 0.08 },
    woodblock: { name: "Wood block", mode: "ring", rel: 0.08 },
    cuica: { name: "Cuica", mode: "ring", rel: 0.4 },
    triangle: { name: "Triangle", mode: "ring", rel: 0.4 },
    taiko: { name: "Japanese taiko drum", mode: "ring", rel: 0.08 },
    erhu: { name: "Chinese erhu", mode: "hold", rel: 0.2 },
    dizi: { name: "Chinese dizi (bamboo flute)", mode: "hold", rel: 0.12 },
    ukulele: { name: "Ukulele", mode: "ring", rel: 0.25 },
    tanpura: { name: "Indian tanpura", mode: "ring", rel: 0.8 },
    tonguedrum: { name: "Steel tongue drum", mode: "ring", rel: 0.6 },
    handbells: { name: "Handbells", mode: "ring", rel: 0.8 },
    djembe: { name: "Djembe", mode: "ring", rel: 0.06 },
    windchimes: { name: "Wind chimes", mode: "ring", rel: 0.6 },
    singingbowl: { name: "Singing bowl", mode: "ring", rel: 1.0 },
    gong: { name: "Gong", mode: "ring", rel: 1.0 },
    didgeridoo: { name: "Didgeridoo", mode: "ring", rel: 0.3 },
    melodica: { name: "Melodica", mode: "hold", rel: 0.12 },
    musicalsaw: { name: "Musical saw", mode: "hold", rel: 0.3 },
    jawharp: { name: "Jaw harp", mode: "ring", rel: 0.1 },
    castanets: { name: "Castanets", mode: "ring", rel: 0.05 },
    bodhran: { name: "Irish bodhran", mode: "ring", rel: 0.06 },
    udu: { name: "Udu (clay pot drum)", mode: "ring", rel: 0.06 },
    darbuka: { name: "Darbuka", mode: "ring", rel: 0.05 },
    shaker: { name: "Shaker", mode: "ring", rel: 0.05 },
    logdrum: { name: "Log drum (slit drum)", mode: "ring", rel: 0.05 },
    madal: { name: "Nepali madal", mode: "ring", rel: 0.06 },
    chenda: { name: "Kerala chenda", mode: "ring", rel: 0.05 },
    tablakb: { name: "Indian tabla", mode: "ring", rel: 0.06, bundle: "tabla", order: ["ge", "ke", "na", "tin", "tun", "dha"] },
    /* more instruments from the same MuseScore_General soundfont */
    harpsichord: { name: "Harpsichord", mode: "ring", rel: 0.2 },
    clavinet: { name: "Clavinet", mode: "ring", rel: 0.15 },
    celesta: { name: "Celesta", mode: "ring", rel: 0.4 },
    musicbox: { name: "Music box", mode: "ring", rel: 0.5 },
    organ: { name: "Drawbar organ", mode: "hold", rel: 0.1 },
    rockorgan: { name: "Rock organ", mode: "hold", rel: 0.1 },
    churchorgan: { name: "Church pipe organ", mode: "hold", rel: 0.4 },
    accordion: { name: "Accordion", mode: "hold", rel: 0.12 },
    harmonica: { name: "Harmonica", mode: "hold", rel: 0.1 },
    glockenspiel: { name: "Glockenspiel", mode: "ring", rel: 0.5 },
    vibraphone: { name: "Vibraphone", mode: "ring", rel: 0.5 },
    marimba: { name: "Marimba", mode: "ring", rel: 0.3 },
    xylophone: { name: "Xylophone", mode: "ring", rel: 0.2 },
    bells: { name: "Tubular bells", mode: "ring", rel: 0.8 },
    steeldrums: { name: "Steel drums", mode: "ring", rel: 0.4 },
    timpani: { name: "Timpani", mode: "ring", rel: 0.6 },
    kalimba: { name: "Kalimba", mode: "ring", rel: 0.4 },
    jazzguitar: { name: "Electric guitar (jazz)", mode: "ring", rel: 0.25 },
    cleanguitar: { name: "Electric guitar (clean)", mode: "ring", rel: 0.25 },
    overdrive: { name: "Electric guitar (overdriven)", mode: "ring", rel: 0.2 },
    distortion: { name: "Electric guitar (distortion)", mode: "ring", rel: 0.2 },
    banjo: { name: "Banjo", mode: "ring", rel: 0.25 },
    acousticbass: { name: "Double bass (plucked)", mode: "ring", rel: 0.2 },
    fretless: { name: "Fretless bass", mode: "ring", rel: 0.2 },
    viola: { name: "Viola", mode: "hold", rel: 0.25 },
    cello: { name: "Cello", mode: "hold", rel: 0.3 },
    contrabass: { name: "Double bass (bowed)", mode: "hold", rel: 0.3 },
    pizzicato: { name: "Strings plucked (pizzicato)", mode: "ring", rel: 0.2 },
    harp: { name: "Harp", mode: "ring", rel: 0.5 },
    fiddle: { name: "Fiddle", mode: "hold", rel: 0.2 },
    trumpet: { name: "Trumpet", mode: "hold", rel: 0.12 },
    mutedtrumpet: { name: "Trumpet (muted)", mode: "hold", rel: 0.12 },
    trombone: { name: "Trombone", mode: "hold", rel: 0.15 },
    tuba: { name: "Tuba", mode: "hold", rel: 0.15 },
    frenchhorn: { name: "French horn", mode: "hold", rel: 0.2 },
    brass: { name: "Brass section", mode: "hold", rel: 0.2 },
    sopranosax: { name: "Soprano saxophone", mode: "hold", rel: 0.12 },
    altosax: { name: "Alto saxophone", mode: "hold", rel: 0.12 },
    tenorsax: { name: "Tenor saxophone", mode: "hold", rel: 0.12 },
    barisax: { name: "Baritone saxophone", mode: "hold", rel: 0.12 },
    clarinet: { name: "Clarinet", mode: "hold", rel: 0.12 },
    oboe: { name: "Oboe", mode: "hold", rel: 0.12 },
    englishhorn: { name: "Cor anglais (English horn)", mode: "hold", rel: 0.12 },
    bassoon: { name: "Bassoon", mode: "hold", rel: 0.12 },
    piccolo: { name: "Piccolo", mode: "hold", rel: 0.1 },
    recorder: { name: "Recorder", mode: "hold", rel: 0.1 },
    panflute: { name: "Pan flute", mode: "hold", rel: 0.15 },
    shakuhachi: { name: "Shakuhachi", mode: "hold", rel: 0.15 },
    whistle: { name: "Tin whistle", mode: "hold", rel: 0.1 },
    ocarina: { name: "Ocarina", mode: "hold", rel: 0.1 },
    bagpipe: { name: "Bagpipe", mode: "hold", rel: 0.15 },
    koto: { name: "Koto", mode: "ring", rel: 0.4 },
    shamisen: { name: "Shamisen", mode: "ring", rel: 0.25 },
    choir: { name: "Choir (aah)", mode: "hold", rel: 0.35 },
    oohs: { name: "Voices (ooh)", mode: "hold", rel: 0.35 }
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
  /* Each instrument's notes come in one file (samples/<instrument>.mp3): the original note recordings joined byte for byte.
     samples/index.json says where each note starts; each note is decoded from its own bytes, exactly as recorded. */
  var index = null;
  function getIndex() { if (!index) index = fetch(BASE + "index.json").then(function (r) { if (!r.ok) throw new Error("no index"); return r.json(); }).catch(function (e) { index = null; throw e; }); return index; }
  function bundle(name) {
    return Promise.all([getIndex(), fetch(BASE + name + ".mp3").then(function (r) { if (!r.ok) throw new Error("missing " + name); return r.arrayBuffer(); })]).then(function (x) {
      var e = x[0][name], ab = x[1]; if (!e) throw new Error("not in index: " + name);
      return Promise.all(Object.keys(e.notes).map(function (k) { var p = e.notes[k]; return decode(ab.slice(p[0], p[0] + p[1])).then(function (b) { return [k, b]; }); }))
        .then(function (l) { return { notes: l, tuning: e.tuning || {} }; });
    });
  }
  function load(inst) {
    if (bufs[inst]) return Promise.resolve(true);
    if (loading[inst]) return loading[inst];
    if (inst === "drums") {
      var kits = {}; Object.keys(DRUMS).forEach(function (k) { kits[DRUMS[k].split("/")[0]] = 1; });
      loading.drums = Promise.all(Object.keys(kits).map(function (kit) { return bundle(kit).then(function (r) { return [kit, r.notes]; }); }))
        .then(function (list) {
          var got = {}, m = {}; list.forEach(function (x) { x[1].forEach(function (n) { got[x[0] + "/" + n[0]] = n[1]; }); });
          Object.keys(DRUMS).forEach(function (k) { if (got[DRUMS[k]]) m[k] = got[DRUMS[k]]; });
          bufs.drums = m; return true;
        }).catch(function () { delete loading.drums; return false; });
      return loading.drums;
    }
    if (!SET[inst]) return Promise.resolve(false);
    var set = SET[inst];
    loading[inst] = bundle(set.bundle || inst).then(function (r) {     // a recording slightly sharp or flat is corrected here (tuning, in cents)
        if (set.order) { var by = {}; r.notes.forEach(function (n) { by[n[0]] = n[1]; }); bufs[inst] = set.order.map(function (k, i) { return [i, by[k]]; }).filter(function (x) { return x[1]; }); return true; }
        bufs[inst] = r.notes.map(function (n) { return [+n[0] + (r.tuning[n[0]] || 0) / 100, set.mode === "hold" ? extend(n[1], 8) : n[1]]; });
        return true;
      }).catch(function () { delete loading[inst]; return false; });
    return loading[inst];
  }
  function has(inst) { return !!bufs[inst]; }
  function play(ctx, out, inst, midi, t, dur, vel) {
    var l = bufs[inst]; if (!l) return false;
    var best = l[0]; for (var i = 1; i < l.length; i++) if (Math.abs(l[i][0] - midi) < Math.abs(best[0] - midi)) best = l[i];
    var s = ctx.createBufferSource(), g = ctx.createGain(), set = SET[inst];
    g.gain.value = 0;                                  // silent before its start time (a gain node starts at 1, which can let one loud sample through)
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
  function notes(inst) { return bufs[inst] || null; }                // [[midi, AudioBuffer], ...] for the performance engine (perform.js)
  G.OceanSampler = { SET: SET, DRUMS: DRUMS, load: load, has: has, play: play, drum: drum, notes: notes };
})(typeof window !== "undefined" ? window : this);
