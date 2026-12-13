/* Ocean of Wisdom · Astrology Engine · face, palm and thumb (Samudrika and Cheiro).
   Pure functions, no storage and no network: which features apply, rough suggestions from face measurements
   made on the visitor's device, and the reading in the visitor's chosen level. The rules come from
   prophecy/data/samudrika.json, compiled and filtered by scripts/build_samudrika.py.
   Readings describe what the texts associate with a feature; they are never verdicts on a person. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.OOWSamudrika = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // The verses for men (Brihat Samhita 68), for women (70), or both; Cheiro and the shared verses apply to everyone.
  function partsFor(D, set, kind) {
    return D.parts.filter(function (p) { return (p.for === 'all' || set === 'both' || p.for === set) && (!kind || p.kind === kind); });
  }

  /* ---------- Face measurements (MediaPipe Face Landmarker's 478 points) ----------
     Only proportions, in the image's own pixels; nothing absolute and nothing that identifies a person.
     The thresholds are an engine choice and deliberately rough, because the verses give no measurements: the camera only
     pre-ticks a suggestion, the visitor decides, and nothing is read until the visitor confirms each feature. */
  var P = { top: 10, chin: 152, cheekL: 234, cheekR: 454, templeL: 54, templeR: 284, browL: 105, browR: 334, nasion: 168, noseBase: 2,
    eyeLo: 33, eyeLi: 133, eyeRi: 362, eyeRo: 263, lidL: 159, lidR: 386, lipLowIn: 14, lipLowOut: 17 };
  function measure(lm, w, h) {
    if (!lm || lm.length < 468) return null;
    function pt(i) { return [lm[i].x * w, lm[i].y * h]; }
    function d(a, b) { var A = pt(a), B = pt(b); return Math.hypot(A[0] - B[0], A[1] - B[1]); }
    var L = d(P.top, P.chin), W = d(P.cheekL, P.cheekR);
    if (!L || !W) return null;
    var browMid = [(pt(P.browL)[0] + pt(P.browR)[0]) / 2, (pt(P.browL)[1] + pt(P.browR)[1]) / 2], top = pt(P.top);
    var eyeW = (d(P.eyeLo, P.eyeLi) + d(P.eyeRi, P.eyeRo)) / 2;
    var gapL = Math.abs(pt(P.browL)[1] - pt(P.lidL)[1]), gapR = Math.abs(pt(P.browR)[1] - pt(P.lidR)[1]);
    return {
      faceLength: L / W,                                                         // face length to width
      foreheadHeight: Math.hypot(top[0] - browMid[0], top[1] - browMid[1]) / L,  // forehead as a share of face length
      foreheadWidth: d(P.templeL, P.templeR) / W,                                // forehead width to face width
      eyeWidth: eyeW / W,                                                        // eye width to face width
      noseLength: d(P.nasion, P.noseBase) / L,                                   // nose length to face length
      lowerLip: d(P.lipLowIn, P.lipLowOut) / L,                                  // lower lip to face length
      browEvenness: Math.abs(gapL - gapR) / (eyeW || 1)                          // 0 when both brows sit equally high
    };
  }
  // Rough suggestions: [part name, option text, test]. Only proportions a photo can show at all.
  var RULES = [
    ['face shape', 'long', function (m) { return m.faceLength >= 1.42; }],
    // No forehead suggestions: the face mesh stops mid-forehead and cannot see the hairline.
    ['eyebrows', 'unequal', function (m) { return m.browEvenness >= 0.14; }],
    ['eyes', 'large', function (m) { return m.eyeWidth >= 0.24; }],
    ['nose', 'long', function (m) { return m.noseLength >= 0.35; }],
    ['lips', 'lower lip small', function (m) { return m.lowerLip <= 0.04; }]
  ];
  function suggest(D, m, set) {
    var out = {};
    if (!m) return out;
    var parts = partsFor(D, set, 'face');
    RULES.forEach(function (r) {
      if (!r[2](m)) return;
      parts.forEach(function (p) { if (p.part !== r[0]) return; p.options.forEach(function (o) { if (o.option === r[1]) (out[p.id] = out[p.id] || []).push(o.id); }); });
    });
    return out;
  }

  /* ---------- The reading ---------- */
  var AREA = { wealth: 'wealth', happiness: 'happiness and comfort', status: 'standing', learning: 'learning', character: 'character', temperament: 'temperament',
    career: 'work', relationships: 'relationships', children: 'children', health: 'health', spirituality: 'the spiritual life', travel: 'travel', support: 'support from others' };
  function sentence(p, o, level) {
    var t = o[level];
    if (t == null) return null;
    var name = o.option.split(':')[0];
    var what = p.part === 'hand type' ? name.charAt(0).toUpperCase() + name.slice(1) : p.part.charAt(0).toUpperCase() + p.part.slice(1) + ' (' + name + ')';
    if (level === 'reserved' && o.polarity === '-') return what + ': Samudrika suggests nurturing your ' + (AREA[o.area] || o.area) + '.';
    return what + ': ' + t.replace(/\.$/, '') + '.' + (level === 'explicit' ? ' (' + o.src + ')' : '');
  }
  // chosen: { partId: [optionId, …] }
  function reading(D, chosen, level) {
    level = level || 'reserved';
    var items = [], by = {}, order = [];
    D.parts.forEach(function (p) {
      (chosen[p.id] || []).forEach(function (id) {
        var o = p.options.filter(function (x) { return x.id === id; })[0]; if (!o) return;
        var text = sentence(p, o, level); if (!text) return;
        items.push({ part: p.part, kind: p.kind, book: p.book, verse: p.verse, polarity: o.polarity, area: o.area, text: text, src: o.src });
        // HOW (owner, 2026-12-12): no tally of favourable and unfavourable verses by area; each area lists the features
        // the texts tie to it, and each feature's own reading stays in the list of items
        var a = by[o.area]; if (!a) { a = by[o.area] = { area: o.area, name: AREA[o.area] || o.area, parts: [] }; order.push(o.area); }
        if (a.parts.indexOf(p.part) < 0) a.parts.push(p.part);
      });
    });
    var areas = order.map(function (k) { return by[k]; });
    return { level: level, items: items, areas: areas, count: items.length };
  }

  var FRAME = 'The texts associate each feature you chose with the following.';
  return { partsFor: partsFor, measure: measure, suggest: suggest, reading: reading, AREA: AREA, POINTS: P, FRAME: FRAME };
});
