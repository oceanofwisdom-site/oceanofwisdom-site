/* oceanofwisdom.site Music Lab music rules: moods and scales, Magic Assist, chords and rhythm styles.
   Everything here is plain music theory written as rules; no AI is used. */
(function (G) {
  "use strict";
  var SCALES = {
    happy:      { name: "Happy (major scale, Bilawal)", notes: [0, 2, 4, 5, 7, 9, 11] },
    romantic:   { name: "Romantic (Khamaj)", notes: [0, 2, 4, 5, 7, 9, 10] },
    sad:        { name: "Sad (natural minor, Asavari)", notes: [0, 2, 3, 5, 7, 8, 10] },
    devotional: { name: "Devotional (raga Bhairav)", notes: [0, 1, 4, 5, 7, 8, 11] },
    folk:       { name: "Folk (five-note scale, Bhupali)", notes: [0, 2, 4, 7, 9] },
    yaman:      { name: "Raga Yaman", notes: [0, 2, 4, 6, 7, 9, 11] },
    japanese:   { name: "Japanese (In scale)", notes: [0, 1, 5, 7, 8] },
    arabic:     { name: "Arabic (Hijaz)", notes: [0, 1, 4, 5, 7, 8, 10] },
    all:        { name: "All twelve notes (free play)", notes: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] }
  };
  var SARGAM = ["Sa", "re", "Re", "ga", "Ga", "Ma", "Ma♯", "Pa", "dha", "Dha", "ni", "Ni"];
  var WEST = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
  var KEYS = [["C", 60], ["C♯", 61], ["D", 62], ["E♭", 63], ["E", 64], ["F", 65], ["F♯", 66], ["G", 55], ["A♭", 56], ["A", 57], ["B♭", 58], ["B", 59]];

  function inScale(m, sa, scale) { return SCALES[scale].notes.indexOf(((m - sa) % 12 + 12) % 12) >= 0; }
  function nearest(m, sa, scale) {
    if (inScale(m, sa, scale)) return m;
    for (var d = 1; d < 7; d++) { if (inScale(m - d, sa, scale)) return m - d; if (inScale(m + d, sa, scale)) return m + d; }
    return m;
  }
  /* Magic Assist, step 1: put every note on the scale and on a clean beat. Returns a report of what changed. */
  function tidy(notes, sa, scale, grid) {
    grid = grid || 0.5; var moved = 0, timed = 0, out = [];
    notes.slice().sort(function (a, b) { return a.t - b.t; }).forEach(function (n) {
      var m = nearest(n.m, sa, scale), t = Math.max(0, Math.round(n.t / grid) * grid), d = Math.max(grid, Math.round(n.d / grid) * grid);
      if (m !== n.m) moved++;
      if (Math.abs(t - n.t) > 0.03 || Math.abs(d - n.d) > 0.03) timed++;
      out.push({ t: t, d: d, m: m, v: n.v });
    });
    // two notes that now start together on the same pitch become one
    var seen = {}; out = out.filter(function (n) { var k = n.t + ":" + n.m; if (seen[k]) return false; seen[k] = 1; return true; });
    return { notes: out, moved: moved, timed: timed };
  }
  /* Chords: the triads that can be built on each note of the scale, using only the scale's own notes. */
  function triads(scale) {
    var s = SCALES[scale].notes, list = [];
    if (s.length === 7) {
      for (var i = 0; i < 7; i++) list.push({ root: s[i], tones: [s[i], s[(i + 2) % 7], s[(i + 4) % 7]], degree: i });
    } else if (scale === "folk") {
      list = [{ root: 0, tones: [0, 4, 7], degree: 0 }, { root: 7, tones: [7, 11, 2], degree: 4 }, { root: 9, tones: [9, 0, 4], degree: 5 }, { root: 2, tones: [2, 7, 9], degree: 1 }];
    } else if (scale === "japanese") {
      list = [{ root: 0, tones: [0, 7], degree: 0 }, { root: 5, tones: [5, 0], degree: 3 }, { root: 8, tones: [8, 0], degree: 5 }, { root: 1, tones: [1, 5], degree: 1 }];
    } else {
      list = [{ root: 0, tones: [0, 4, 7], degree: 0 }, { root: 5, tones: [5, 9, 0], degree: 3 }, { root: 7, tones: [7, 11, 2], degree: 4 }, { root: 9, tones: [9, 0, 4], degree: 5 }];
    }
    return list;
  }
  /* Magic Assist, step 2: for each bar, choose the chord whose notes best match the melody in that bar. */
  function chords(notes, sa, scale, bars) {
    var cands = triads(scale), out = [];
    for (var b = 0; b < bars; b++) {
      var best = cands[0], bestScore = -1e9;
      cands.forEach(function (c) {
        var sc = 0;
        notes.forEach(function (n) {
          var s0 = Math.max(n.t, b * 4), s1 = Math.min(n.t + n.d, b * 4 + 4); if (s1 <= s0) return;
          var pc = ((n.m - sa) % 12 + 12) % 12, w = s1 - s0;
          if (c.tones.indexOf(pc) >= 0) sc += w * (pc === c.root ? 1.3 : 1); else sc -= w * 0.4;
          if (Math.abs(n.t - b * 4) < 0.01 && c.tones.indexOf(pc) >= 0) sc += 0.5;   // the note on the first beat counts more
        });
        if (c.degree === 0 && (b === 0 || b === bars - 1)) sc += 0.8;               // begin and end at home
        if (out.length && out[out.length - 1].root === c.root) sc -= 0.7;            // prefer a change of chord from bar to bar
        if (out.length > 1 && out[out.length - 2].root === c.root) sc -= 0.3;
        if (sc > bestScore) { bestScore = sc; best = c; }
      });
      out.push(best);
    }
    return out;
  }
  /* Rhythm styles: what the drums, bass and chord instrument play in each 4-beat bar. Beats are counted 0 to 3.99. */
  var STYLES = {
    none:       { name: "No backing", drums: [], chord: null, bass: null },
    film:       { name: "Film song (dholak, keherwa)", chordInst: "strings", chord: "pad", bass: [0, 2],
                  drums: [[0, "dboom"], [0.5, "dslap"], [1, "dslap"], [1.5, "dboom"], [2, "dslap"], [2.5, "dslap"], [3, "dboom"], [3.5, "dslap"], [0, "shaker"], [1, "shaker"], [2, "shaker"], [3, "shaker"]] },
    folk:       { name: "Folk (dholak and guitar)", chordInst: "guitar", chord: "strum", bass: [0, 2],
                  drums: [[0, "dboom"], [1, "dslap"], [1.5, "dslap"], [2, "dboom"], [2.5, "dboom"], [3, "dslap"]] },
    devotional: { name: "Devotional (tabla, drone)", chordInst: "strings", chord: "pad", bass: null, drone: true,
                  drums: [[0, "dha"], [1, "ge"], [1.5, "na"], [2, "tin"], [3, "na"], [3.5, "ke"]] },
    lofi:       { name: "Lo-fi (soft beat, electric piano)", chordInst: "epiano", chord: "lofi", bass: [0, 2.5],
                  drums: [[0, "kick"], [1, "snare"], [1.75, "kick"], [2.5, "kick"], [3, "snare"], [0, "hat"], [0.66, "hat"], [1, "hat"], [1.66, "hat"], [2, "hat"], [2.66, "hat"], [3, "hat"], [3.66, "hat"]] },
    dance:      { name: "Dance (four on the floor)", chordInst: "synth", chord: "stabs", bass: [0.5, 1.5, 2.5, 3.5],
                  drums: [[0, "kick"], [1, "kick"], [2, "kick"], [3, "kick"], [1, "clap"], [3, "clap"], [0.5, "openhat"], [1.5, "openhat"], [2.5, "openhat"], [3.5, "openhat"]] },
    rock:       { name: "Rock (drums, guitar)", chordInst: "guitar", chord: "power", bass: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5],
                  drums: [[0, "kick"], [1, "snare"], [2, "kick"], [2.5, "kick"], [3, "snare"], [0, "hat"], [0.5, "hat"], [1, "hat"], [1.5, "hat"], [2, "hat"], [2.5, "hat"], [3, "hat"], [3.5, "hat"]] },
    theka:      { name: "Tabla theka (keherwa)", chordInst: "strings", chord: "pad", bass: null, drone: true,
                  drums: [[0, "dha"], [0.5, "ge"], [1, "na"], [1.5, "tin"], [2, "na"], [2.5, "ke"], [3, "dhin"], [3.5, "na"]] }
  };
  /* Build the full list of things to play: melody, chords, bass, drums, drone. Times are in beats. */
  function arrange(song) {
    var bars = Math.max(1, Math.ceil(song.length / 4)), st = STYLES[song.style] || STYLES.none, ev = [];
    song.notes.forEach(function (n) { ev.push({ kind: "note", track: "melody", inst: song.inst, t: n.t, d: n.d, m: n.m, v: n.v == null ? 0.8 : n.v }); });
    if (song.style && song.style !== "none") {
      var ch = song.chords && song.chords.length >= bars ? song.chords : chords(song.notes, song.sa, song.scale, bars);
      for (var b = 0; b < bars; b++) {
        var c = ch[b], base = song.sa - 12, t0 = b * 4;
        var tones = c.tones.map(function (pc) { var m = base + pc; while (m < song.sa - 7) m += 12; return m; });
        if (st.chord === "pad") tones.forEach(function (m) { ev.push({ kind: "note", track: "chords", inst: st.chordInst, t: t0, d: 3.9, m: m, v: 0.5 }); });
        if (st.chord === "strum") [0, 1, 2, 3].forEach(function (k) { tones.forEach(function (m, j) { ev.push({ kind: "note", track: "chords", inst: "guitar", t: t0 + k + j * 0.02, d: 0.9, m: m, v: k % 2 ? 0.35 : 0.5 }); }); });
        if (st.chord === "lofi") [0, 2.5].forEach(function (k) { tones.forEach(function (m) { ev.push({ kind: "note", track: "chords", inst: "epiano", t: t0 + k, d: 1.4, m: m, v: 0.35 }); }); });
        if (st.chord === "power") [0, 1, 2, 3].forEach(function (k) { [tones[0], tones[0] + 7, tones[0] + 12].forEach(function (mm, j) { ev.push({ kind: "note", track: "chords", inst: "guitar", t: t0 + k + j * 0.015, d: 0.8, m: mm - 12, v: 0.55 }); }); });
        if (st.chord === "stabs") [0.5, 1.5, 2.5, 3.5].forEach(function (k) { tones.forEach(function (m) { ev.push({ kind: "note", track: "chords", inst: "synth", t: t0 + k, d: 0.3, m: m + 12, v: 0.35 }); }); });
        if (st.bass) st.bass.forEach(function (k) { ev.push({ kind: "note", track: "bass", inst: "bass", t: t0 + k, d: st.chord === "stabs" ? 0.4 : 0.9, m: song.sa - 24 + c.root, v: 0.7 }); });
        st.drums.forEach(function (dr) { ev.push({ kind: "drum", track: "drums", name: dr[1], t: t0 + dr[0], v: 0.8 }); });
        if (st.drone && b % 2 === 0) { ev.push({ kind: "note", track: "chords", inst: "drone", t: t0, d: 7.8, m: song.sa - 12, v: 0.8 }); ev.push({ kind: "note", track: "chords", inst: "drone", t: t0 + 0.05, d: 7.8, m: song.sa - 5, v: 0.6 }); }
      }
    }
    return ev;
  }
  /* ---------- The tune helper: makes a new tune from music rules, for visitors who would rather not play ----------
     A small random-number generator with a seed, so "Try another" gives a new tune and the same seed gives the same tune. */
  function rng(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  var RHYTHMS = [                                     // one bar each, lengths in beats; every one adds up to 4
    [1, 1, 1, 1], [1, 0.5, 0.5, 1, 1], [0.5, 0.5, 1, 0.5, 0.5, 1], [1.5, 0.5, 1, 1], [1, 1, 2], [0.5, 0.5, 0.5, 0.5, 2],
    [2, 1, 1], [1, 0.5, 0.5, 2], [0.75, 0.25, 1, 1, 1], [1.5, 0.5, 2]
  ];
  function compose(scale, sa, seed, opts) {
    opts = opts || {};
    var r = rng(seed), S = SCALES[scale].notes, n = S.length, notes = [];
    function pitch(deg) { var o = Math.floor(deg / n); return sa + S[((deg % n) + n) % n] + 12 * o; }
    function pick(a) { return a[Math.floor(r() * a.length)]; }
    function phrase(startDeg, endDeg, t0, bars) {
      var deg = startDeg, out = [], t = t0;
      for (var b = 0; b < bars; b++) {
        var rh = pick(b === bars - 1 ? [[1, 1, 2], [2, 2], [1, 0.5, 0.5, 2], [1.5, 0.5, 2]] : RHYTHMS);
        for (var i = 0; i < rh.length; i++) {
          var last = b === bars - 1 && i === rh.length - 1;
          if (last) deg = endDeg;
          else if (out.length) {                          // mostly small steps, sometimes a leap, a little pull back to the middle
            var step = pick([-1, -1, 1, 1, 1, -2, 2, 0, 3, -3]);
            if (deg > n + 3) step = -Math.abs(step); if (deg < 0) step = Math.abs(step);
            deg += step;
          }
          out.push({ t: t, d: rh[i] * 0.95, m: pitch(deg), v: i === 0 ? 0.9 : 0.78 }); t += rh[i];
        }
      }
      return out;
    }
    // A shape that sounds like a song: phrase A, an answer that ends away from home, A again, and a last line that comes home to Sa.
    var a = phrase(pick([0, 2, 4]), pick([1, 3, 4]), 0, 2);
    var b = phrase(pick([2, 4, 5]), pick([4, 1]), 8, 2);
    var a2 = a.map(function (x) { return { t: x.t + 16, d: x.d, m: x.m, v: x.v }; });
    var c = phrase(pick([4, 5, 7]), 0, 24, 2);
    notes = a.concat(b, a2, c);
    if (opts.syllables && opts.syllables > 0) {        // fit the number of notes to the visitor's words, roughly
      var want = Math.min(48, Math.max(12, opts.syllables));
      while (notes.length < want) { var k = Math.floor(r() * notes.length), x = notes[k]; if (x.d >= 0.9) { x.d = x.d / 2 - 0.02; notes.splice(k + 1, 0, { t: x.t + x.d + 0.02, d: x.d, m: x.m, v: x.v * 0.95 }); } else if (notes.every(function (y) { return y.d < 0.9; })) break; }
    }
    return notes;
  }
  /* Polish: the finishing rules applied to any tune, the visitor's own or the helper's. */
  function polish(notes, sa, scale) {
    var r = tidy(notes, sa, scale, 0.5), out = r.notes, leaps = 0, ended = false;
    for (var i = 1; i < out.length; i++) {             // a jump of more than an octave is folded back
      while (out[i].m - out[i - 1].m > 12) { out[i].m -= 12; leaps++; }
      while (out[i - 1].m - out[i].m > 12) { out[i].m += 12; leaps++; }
    }
    out.forEach(function (n) { n.v = (Math.abs(n.t % 4) < 0.01 ? 0.9 : Math.abs(n.t % 2) < 0.01 ? 0.82 : 0.74); });   // a natural accent on the strong beats
    if (out.length) {                                    // finish at home: the last note becomes the nearest Sa
      var L = out[out.length - 1], pc = ((L.m - sa) % 12 + 12) % 12;
      if (pc !== 0) { L.m = L.m - pc + (pc > 6 ? 12 : 0); ended = true; }
      L.d = Math.max(L.d, 2);
    }
    return { notes: out, moved: r.moved, timed: r.timed, leaps: leaps, ended: ended };
  }
  function syllables(text) { var m = (text || "").toLowerCase().match(/[aeiouyāīūēō\u0900-\u0dff]+/g); return m ? m.length : 0; }

  /* Every instrument a song uses, so their recordings can be loaded first. */
  function instruments(song) { var s = {}; arrange(song).forEach(function (e) { s[e.kind === "drum" ? "drums" : e.inst] = 1; }); s[song.inst] = 1; return Object.keys(s); }
  G.OceanMusic = { instruments: instruments, compose: compose, polish: polish, syllables: syllables, SCALES: SCALES, SARGAM: SARGAM, WEST: WEST, KEYS: KEYS, STYLES: STYLES, inScale: inScale, nearest: nearest, tidy: tidy, chords: chords, arrange: arrange };
})(typeof window !== "undefined" ? window : this);
