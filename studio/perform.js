/* oceanofwisdom.site Music Lab performance engine: plays a melody the way a player would on a real instrument, using the
   recorded notes (sampler.js) as the sound and adding the playing on top:
   - notes in one breath or one bow stroke are joined (legato), and the pitch glides between them (meend);
   - grace notes (kan) are short touches of a neighbouring note before the main one;
   - a new syllable is a new attack (tonguing on a flute, a new bow stroke, a new pluck);
   - long held notes get a gentle, slowly starting vibrato, as wind and bowed players do;
   - each phrase swells and relaxes a little, and the sound sits in a small room.
   Written for this site. Grace notes and joined notes are read from the written melody itself (akarmatrik and
   sargam notation mark them); every number below is a setting chosen by ear, not a measurement. */
(function (G) {
  "use strict";
  var SW = { S: 0, R: 2, G: 4, M: 5, m: 6, P: 7, D: 9, N: 11, r: 1, g: 3, d: 8, n: 10 };   // capital = shuddha, small = komal (m = tivra ma)

  /* Parse a melody written as lines of cells (see the test notes for the format):
     "S' - NS' | (G)R - -" ; returns [{t, d, midi, attack, kan:[midi...]}] in matras. */
  function parse(lines, sa) {
    var out = [], t = 0, last = null;
    lines.forEach(function (line) {
      var parts = line.split("::"), cells = parts[0].replace(/\|/g, " ").trim().split(/\s+/),
          syl = (parts[1] || "").replace(/\|/g, " ").trim().split(/\s+/);
      cells.forEach(function (cell, ci) {
        var s = syl[ci] || ".", attack = s !== "." && !/^(m|n|ng|t|l|r)$/.test(s);   // a closing consonant is not a new attack
        if (cell === "-") { if (last) last.d += 1; t += 1; return; }
        var toks = [], kan = [], re = /\(([^)]*)\)|([SRGMPDNrgdnm])([',]*)\??/g, mt;
        while ((mt = re.exec(cell))) {
          if (mt[1] !== undefined) { var kr = /([SRGMPDNrgdnm])([',]*)/g, k; while ((k = kr.exec(mt[1]))) kan.push(pitch(k[1], k[2], sa)); }
          else toks.push(pitch(mt[2], mt[3], sa));
        }
        var step = 1 / toks.length;
        toks.forEach(function (m, i) {
          last = { t: t + i * step, d: step, midi: m, attack: attack && i === 0, kan: i === 0 ? kan : [] };
          out.push(last);
        });
        t += 1;
      });
    });
    return out;
  }
  function pitch(ch, marks, sa) { var m = sa + SW[ch]; for (var i = 0; i < marks.length; i++) m += marks[i] === "'" ? 12 : -12; return m; }

  /* How each family of instrument is played. */
  var STYLE = {
    flute:  { glide: 0.055, kanLen: 0.07, vibRate: 5.0, vibDepth: 14, vibDelay: 0.45, gap: 0.035, swell: 0.18, offset: 0.22, room: 0.16, tongue: true },
    bowed:  { glide: 0.075, kanLen: 0.08, vibRate: 5.6, vibDepth: 22, vibDelay: 0.25, gap: 0.015, swell: 0.25, offset: 0.30, room: 0.20, tongue: false },
    reed:   { glide: 0.045, kanLen: 0.06, vibRate: 5.4, vibDepth: 12, vibDelay: 0.40, gap: 0.03,  swell: 0.15, offset: 0.20, room: 0.16, tongue: true },
    brass:  { glide: 0.04,  kanLen: 0.06, vibRate: 5.2, vibDepth: 9,  vibDelay: 0.55, gap: 0.03,  swell: 0.15, offset: 0.20, room: 0.18, tongue: true },
    voice:  { glide: 0.09,  kanLen: 0.08, vibRate: 5.3, vibDepth: 18, vibDelay: 0.35, gap: 0.02,  swell: 0.22, offset: 0.30, room: 0.24, tongue: false },
    pluck:  { glide: 0.0,   kanLen: 0.06, vibRate: 0,   vibDepth: 0,  vibDelay: 1,    gap: 0,     swell: 0.0,  offset: 0,    room: 0.14, tongue: false, pluck: true },
    keys:   { glide: 0.0,   kanLen: 0.05, vibRate: 0,   vibDepth: 0,  vibDelay: 1,    gap: 0,     swell: 0.0,  offset: 0,    room: 0.14, tongue: false, pluck: true }
  };

  function nearest(list, midi) { var b = list[0]; for (var i = 1; i < list.length; i++) if (Math.abs(list[i][0] - midi) < Math.abs(b[0] - midi)) b = list[i]; return b; }
  function room(ctx, secs) {                                 // a small room: decaying noise, a little darker as it fades
    var n = Math.round(secs * ctx.sampleRate), ir = ctx.createBuffer(2, n, ctx.sampleRate);
    for (var c = 0; c < 2; c++) { var d = ir.getChannelData(c), lp = 0; for (var i = 0; i < n; i++) { var k = i / n; lp += (Math.random() * 2 - 1 - lp) * (0.5 - 0.42 * k); d[i] = lp * Math.pow(1 - k, 2.6); } }
    var cv = ctx.createConvolver(); cv.buffer = ir; return cv;
  }

  /* Play parsed notes on a recorded instrument into ctx (an OfflineAudioContext or a live one). */
  function perform(ctx, out, inst, notes, spm, family, startAt) {
    var S = G.OceanSampler, list = S && S.notes(inst); if (!list) throw new Error("instrument not loaded: " + inst);
    var st = STYLE[family] || STYLE.flute, t0 = startAt || 0.3;
    var dry = ctx.createGain(), wet = ctx.createGain(), rv = room(ctx, 1.8); dry.gain.value = 1; wet.gain.value = st.room;
    dry.connect(out); dry.connect(rv); rv.connect(wet); wet.connect(out);
    // group into phrases: a phrase breaks at every attack
    var phrases = [], cur = null;
    notes.forEach(function (n) { if (!cur || n.attack) { cur = []; phrases.push(cur); } cur.push(n); });
    phrases.forEach(function (ph) {
      var pStart = t0 + ph[0].t * spm, last = ph[ph.length - 1], pEnd = t0 + (last.t + last.d) * spm - st.gap;
      var pg = ctx.createGain(); pg.gain.value = 0; pg.connect(dry);
      // phrase envelope: quick onset, a small swell to the middle, relax at the end
      var peak = 0.62 * (ph[0].v == null ? 1 : Math.min(1.2, ph[0].v / 0.85)), mid = pStart + (pEnd - pStart) * 0.45;
      pg.gain.setValueAtTime(0.0001, pStart); pg.gain.linearRampToValueAtTime(peak * (1 - st.swell * 0.5), pStart + 0.03);
      if (pEnd - pStart > 0.8) pg.gain.linearRampToValueAtTime(peak, mid);
      pg.gain.setValueAtTime(peak * (pEnd - pStart > 0.8 ? 1 : 1 - st.swell * 0.5), Math.max(pStart + 0.04, pEnd - 0.12));
      pg.gain.linearRampToValueAtTime(0.0001, pEnd + (st.pluck ? 0.6 : 0.09));
      // the notes of the phrase, each with its grace notes, joined by short glides
      var seq = [];
      ph.forEach(function (n) {
        var s = pStart + (n.t - ph[0].t) * spm, d = n.d * spm, ks = n.kan.length ? Math.min(st.kanLen, d * 0.3) : 0;
        n.kan.forEach(function (k, i) { seq.push({ s: s + i * ks / n.kan.length, d: ks / n.kan.length, midi: k, grace: true }); });
        seq.push({ s: s + ks, d: d - ks, midi: n.midi });
      });
      var prevMidi = null;
      seq.forEach(function (q, i) {
        var smp = nearest(list, q.midi), src = ctx.createBufferSource(), g = ctx.createGain();
        g.gain.value = 0;                                    // silent until its own start, so no stray sample sounds early
        src.buffer = smp[1];
        var cents = (q.midi - smp[0]) * 100, glide = st.glide && prevMidi !== null ? Math.min(st.glide, q.d * 0.5) : 0;
        if (st.pluck) {                                      // plucked or struck: every note is a fresh strike; the phrase envelope is not used
          src.detune.setValueAtTime(cents, q.s);
          var lvl = q.grace ? 0.35 : 0.6; g.gain.setValueAtTime(lvl, q.s);
          var ringEnd = q.s + Math.min(smp[1].duration, Math.max(q.d + 0.5, 0.6));
          g.gain.setValueAtTime(lvl, Math.max(q.s + 0.01, ringEnd - 0.25)); g.gain.exponentialRampToValueAtTime(0.0001, ringEnd);
          src.connect(g); g.connect(dry); src.start(q.s); src.stop(ringEnd + 0.05); prevMidi = q.midi; return;
        }
        if (glide) { src.detune.setValueAtTime(cents + (prevMidi - q.midi) * 100, q.s); src.detune.linearRampToValueAtTime(cents, q.s + glide); }
        else src.detune.setValueAtTime(cents, q.s);
        // vibrato on longer notes, starting gently after a moment
        if (!q.grace && st.vibDepth && q.d > st.vibDelay + 0.25) {
          var lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = st.vibRate * (0.94 + Math.random() * 0.12);
          lg.gain.setValueAtTime(0, q.s); lg.gain.setValueAtTime(0, q.s + st.vibDelay); lg.gain.linearRampToValueAtTime(st.vibDepth, q.s + st.vibDelay + 0.5);
          lfo.connect(lg); lg.connect(src.detune); lfo.start(q.s); lfo.stop(q.s + q.d + 0.2);
        }
        var xf = 0.03, first = i === 0, off = first ? 0 : st.offset;   // later notes of a phrase start past the recorded attack, so they join smoothly
        g.gain.setValueAtTime(first ? 1 : 0.0001, q.s); if (!first) g.gain.linearRampToValueAtTime(1, q.s + xf);
        var end = q.s + q.d + (i === seq.length - 1 ? 0.12 : xf);
        g.gain.setValueAtTime(1, end - xf); g.gain.linearRampToValueAtTime(0.0001, end);
        src.connect(g); g.connect(pg); src.start(q.s, off); src.stop(end + 0.02);
        prevMidi = q.midi;
      });
    });
    var lastN = notes[notes.length - 1];
    return t0 + (lastN.t + lastN.d) * spm + 2.2;              // seconds needed, room tail included
  }
  /* Which instruments are played with joined notes (held, sustained sounds); plucked and struck ones are not. */
  var FAMILY = {};
  "flute bansuri piccolo recorder panflute shakuhachi whistle ocarina dizi".split(" ").forEach(function (k) { FAMILY[k] = "flute"; });
  "shehnai nadaswaram oboe englishhorn clarinet bassoon sopranosax altosax tenorsax barisax harmonica bagpipe melodica".split(" ").forEach(function (k) { FAMILY[k] = "reed"; });
  "trumpet mutedtrumpet trombone tuba frenchhorn brass".split(" ").forEach(function (k) { FAMILY[k] = "brass"; });
  "strings violin viola cello contrabass fiddle erhu musicalsaw".split(" ").forEach(function (k) { FAMILY[k] = "bowed"; });
  "choir oohs".split(" ").forEach(function (k) { FAMILY[k] = "voice"; });
  function family(inst) { var S = G.OceanSampler; return FAMILY[inst] && S && S.has(inst) ? FAMILY[inst] : null; }

  /* A tune made on the studio's keys or by the tune helper, written in beats, becomes notes a player would phrase:
     notes that follow straight on are joined; a gap, a repeated note, or a long run (a breath or a new bow) starts afresh. */
  function fromSong(songNotes) {
    var ns = songNotes.slice().sort(function (a, b) { return a.t - b.t; }), out = [], phraseStart = 0;
    ns.forEach(function (n, i) {
      var p = out[out.length - 1], gap = p ? n.t - (p.t + p.d) : 99;
      var attack = !p || gap > 0.12 || n.m === p.midi || (n.t - phraseStart >= 6 && Math.abs(n.t - Math.round(n.t)) < 0.01);
      if (p && !attack) p.d = Math.max(0.05, n.t - p.t);              // joined: the note lasts until the next one begins
      else if (p && gap < 0) p.d = Math.max(0.05, n.t - p.t);
      if (attack) phraseStart = n.t;
      out.push({ t: n.t, d: n.d, midi: n.m, attack: attack, kan: [], v: n.v });
    });
    return out;
  }

  /* Live playing on the keys: one voice per key. A key pressed while another is still held glides from it in the
     same breath or bow, as a player would; a held note gets its vibrato after a moment. */
  var rooms = typeof WeakMap !== "undefined" ? new WeakMap() : null;
  function liveRoom(ctx, out) {
    var r = rooms && rooms.get(out); if (r) return r;
    var dry = ctx.createGain(), wet = ctx.createGain(), rv = room(ctx, 1.6); dry.connect(out); dry.connect(rv); rv.connect(wet); wet.connect(out); wet.gain.value = 0.16;
    if (rooms) rooms.set(out, dry); return dry;
  }
  function live(ctx, out, inst, midi, vel, from) {
    var fam = family(inst), st = STYLE[fam], list = G.OceanSampler.notes(inst), now = ctx.currentTime + 0.005;
    var smp = nearest(list, midi), src = ctx.createBufferSource(), g = ctx.createGain(), lvl = 0.55 * Math.max(0.1, vel == null ? 0.85 : vel);
    g.gain.value = 0; src.buffer = smp[1];
    var cents = (midi - smp[0]) * 100, glide = from && st.glide ? st.glide : 0;
    if (glide) { src.detune.setValueAtTime(cents + (from.midi - midi) * 100, now); src.detune.linearRampToValueAtTime(cents, now + glide); }
    else src.detune.setValueAtTime(cents, now);
    if (from) { g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(lvl, now + 0.03); from.fade(0.04); }
    else { g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(lvl, now + 0.006); }
    var lfo = null;
    if (st.vibDepth) {
      lfo = ctx.createOscillator(); var lg = ctx.createGain(); lfo.frequency.value = st.vibRate; lg.gain.value = 0;
      lg.gain.setValueAtTime(0, now + st.vibDelay); lg.gain.linearRampToValueAtTime(st.vibDepth, now + st.vibDelay + 0.6);
      lfo.connect(lg); lg.connect(src.detune); lfo.start(now);
    }
    src.connect(g); g.connect(liveRoom(ctx, out)); src.start(now, from ? st.offset : 0);
    var done = false;
    function end(rel) { if (done) return; done = true; var t = ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + rel);
      try { src.stop(t + rel + 0.05); if (lfo) lfo.stop(t + rel + 0.05); } catch (e) {} }
    return { midi: midi, fade: function (s) { end(s); }, stop: function () { end(st.gap > 0.02 ? 0.12 : 0.2); } };
  }
  G.OceanPerform = { parse: parse, perform: perform, STYLE: STYLE, family: family, fromSong: fromSong, live: live };
})(typeof window !== "undefined" ? window : this);
