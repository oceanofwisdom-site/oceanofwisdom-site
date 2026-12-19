/* oceanofwisdom.site — ambience sound (2026-12-19)
   ---------------------------------------------------------------------------------------------
   Off by default. The note button in the header switches it on; the sound fades in quietly, and
   the choice is remembered in this browser (localStorage "oow-ambience") as the visitor moves
   around the site. Nothing is sent anywhere.

   Every page has its own theme, made live by the visitor's own browser with the Web Audio API,
   using the same methods as the World Music Lab's harmonium: a plucked-string model for the
   tanpura, veena, guqin, lyre and the other strings; reed oscillators for the harmonium; sine
   partials for bells, gamelan and the bamboo flute; filtered noise for waves, wind, water and
   fire. There are no recordings and no audio files, so every note is the site's own. Melodies are
   made fresh each time from the notes of the named raga or scale; they are not copies of any
   composition.

   Pages in one part of the site share a family of sounds, and each page has its own mix, raga or
   scale, instrument and pitch (see PAGES below). Pages not listed get gentle ocean waves.
   Hard rules:
     - Astrology Engine pages: near-silence, with a soft bell now and then, so nothing distracts
       from the reading.
     - Sikhism: instrumental only (harmonium and soft tabla in the style of shabad kirtan); no
       words, no Gurbani.
     - Islam: no instruments; a soft desert wind only, since many Muslims regard instruments as
       unsuitable around worship.

   Browsers allow sound only after a tap or a key press, so on each new page the sound starts
   with the visitor's first tap or key press there. It also pauses while the page is hidden,
   while a recording plays on the page, while the owl speaks, and while the Music Lab is played.
   --------------------------------------------------------------------------------------------- */
(function () {
  'use strict';
  var W = window, D = document;
  if (W.OOWAmbience) return;
  if (D.documentElement.classList.contains('oow-embed')) return;

  var KEY = 'oow-ambience';
  var LEVEL = 0.5;          /* master level once faded in; each layer is mixed quietly below this */
  var FADE_IN = 4.5;        /* seconds */
  var FADE_OUT = 1.2;
  var BASE_SA = 138.59;     /* C#3 */

  /* ---------------- scales (cents above Sa) ---------------- */
  var SCALES = {
    yaman: [0, 204, 386, 590, 702, 884, 1088], bhupali: [0, 204, 386, 702, 884], bhairav: [0, 112, 386, 498, 702, 814, 1088],
    kafi: [0, 204, 316, 498, 702, 884, 996], durga: [0, 204, 498, 702, 884], malkauns: [0, 316, 498, 814, 996],
    hamsadhwani: [0, 204, 386, 702, 1088], bilawal: [0, 204, 386, 498, 702, 884, 1088], todi: [0, 112, 294, 590, 702, 792, 1088],
    marwa: [0, 112, 386, 590, 884, 1088], khamaj: [0, 204, 386, 498, 702, 884, 996], bhairavi: [0, 112, 316, 498, 702, 814, 996],
    asavari: [0, 204, 316, 498, 702, 814, 996], shivaranjani: [0, 204, 316, 702, 884], megh: [0, 204, 498, 702, 996],
    vedic: [-204, 0, 204], gong: [0, 204, 386, 702, 884], zhi: [0, 204, 498, 702, 884], yo: [0, 204, 498, 702, 884],
    insen: [0, 112, 498, 702, 996], dorian: [0, 204, 316, 498, 702, 884, 996], phrygian: [0, 112, 316, 498, 702, 814, 996],
    lydian: [0, 204, 386, 590, 702, 884, 1088], freygish: [0, 112, 386, 498, 702, 814, 996], rast: [0, 204, 350, 498, 702, 904, 1050],
    bayati: [0, 150, 294, 498, 702, 814, 996], shur: [0, 150, 316, 498, 702, 814, 996], slendro: [0, 240, 480, 720, 960],
    pelog: [0, 120, 270, 540, 670, 785, 950], major: [0, 204, 386, 498, 702, 884, 1088], minor: [0, 204, 316, 498, 702, 814, 996],
    penta: [0, 204, 386, 702, 884], minpenta: [0, 316, 498, 702, 996]
  };
  var SCALE_NAMES = {
    yaman: 'Raga Yaman', bhupali: 'Raga Bhupali', bhairav: 'Raga Bhairav', kafi: 'Raga Kafi', durga: 'Raga Durga', malkauns: 'Raga Malkauns',
    hamsadhwani: 'Raga Hamsadhwani', bilawal: 'Raga Bilawal', todi: 'Raga Todi', marwa: 'Raga Marwa', khamaj: 'Raga Khamaj', bhairavi: 'Raga Bhairavi',
    asavari: 'Raga Asavari', shivaranjani: 'Raga Shivaranjani', megh: 'Raga Megh', vedic: 'three tones, like Vedic recitation',
    gong: 'the Chinese gong mode', zhi: 'the Chinese zhi mode', yo: 'the Japanese yo scale', insen: 'the Japanese in scale',
    dorian: 'the ancient Greek Dorian mode', phrygian: 'the Phrygian mode', lydian: 'the Lydian mode', freygish: 'the Ahava Rabbah mode',
    rast: 'Maqam Rast', bayati: 'Maqam Bayati', shur: 'Dastgah Shur', slendro: 'the gamelan slendro scale', pelog: 'the gamelan pelog scale',
    major: 'a major scale', minor: 'a minor scale', penta: 'a five-note scale', minpenta: 'a five-note minor scale'
  };
  var INST_NAMES = {
    flute: 'bansuri flute', ney: 'ney flute', veena: 'veena', sitar: 'sitar', santoor: 'santoor', harmonium: 'harmonium', nadaswaram: 'nadaswaram-like reed',
    dotara: 'dotara', guqin: 'guqin', koto: 'koto', lyre: 'lyre', oud: 'oud', harp: 'harp', gamelan: 'gamelan metallophone', piano: 'soft piano', glock: 'small bells'
  };

  /* ---------------- every page and its theme ----------------
     Layers: t = tanpura drone; p = quiet pad of pure tones; h = harmonium drone; m:inst:scale = melody;
     b:pitch = temple bell now and then; B = bells only (near-silence); w = ocean waves; W = wind;
     y = birds; s = stream; d = water drops; f = fire; r = frame drum; T = soft tabla; S = stars;
     o = organ chords. Pitch "+n" moves Sa n semitones. */
  var PAGES = {
    '/': 'w p', '/index.html': 'w p',
    /* Astrology Engine: near-silence */
    '/prophecy/': 'B:3', '/prophecy/index.html': 'B:3', '/prophecy/match.html': 'B:4 +2',
    /* Jyotish reference guide: tanpura, with a different raga and instrument on each page */
    '/jyotish/': 't m:flute:yaman', '/jyotish/index.html': 't m:flute:yaman',
    '/jyotish/books.html': 't m:veena:bhupali +2', '/jyotish/dashas.html': 't m:sitar:kafi -1', '/jyotish/health.html': 't m:flute:durga +1',
    '/jyotish/houses.html': 't m:santoor:bilawal', '/jyotish/jaimini.html': 't m:veena:malkauns -2', '/jyotish/kp.html': 't m:sitar:hamsadhwani +1',
    '/jyotish/longevity-maraka.html': 't m:flute:bhairavi -2', '/jyotish/matching.html': 't m:santoor:khamaj +2', '/jyotish/muhurta.html': 't m:flute:bhairav',
    '/jyotish/nadi.html': 't m:veena:todi -1', '/jyotish/planets.html': 't m:sitar:yaman S +1', '/jyotish/remedies.html': 't m:flute:shivaranjani b:2',
    '/jyotish/sources.html': 't m:veena:asavari', '/jyotish/transits.html': 't m:santoor:marwa S -1', '/jyotish/yogas.html': 't m:sitar:bhupali +3',
    /* Hinduism and Indian thought */
    '/hinduism.html': 't m:flute:bhairav b:2', '/sanatana-dharma.html': 't m:flute:bhairav b:2',
    '/ajivika.html': 't m:veena:todi -2', '/charvaka.html': 't m:sitar:kafi W',
    '/palmistry.html': 't m:veena:khamaj +1', '/physiognomy.html': 't m:santoor:durga +2',
    '/sacred-india-pilgrimage-map.html': 't m:nadaswaram:bilawal b:2 +1', '/sacred-calendar.html': 't m:flute:yaman S',
    /* faiths of the world */
    '/buddhism.html': 'b:1 p', '/jainism.html': 'p m:flute:bhupali b:5', '/sikhism.html': 'h m:harmonium:bilawal T',
    '/islam.html': 'W', '/sufism.html': 'W m:ney:bayati', '/christianity.html': 'o', '/judaism.html': 'p m:lyre:freygish',
    '/taoism.html': 'm:guqin:gong s', '/confucianism.html': 'm:guqin:zhi b:6', '/zoroastrianism.html': 'f p', '/bahai-faith.html': 'p m:harp:major',
    /* the great questions */
    '/who-am-i.html': 'b:1 p -2', '/what-is-truth.html': 'p m:flute:yaman +1', '/what-is-bliss.html': 'p m:harp:lydian b:5', '/what-is-all-this.html': 'S p -3',
    '/am-i-connected.html': 'y s p', '/i-am-that.html': 't p b:2 -1',
    /* the eight engines and their pages */
    '/world-music-scales.html': 'raga', '/world-economic-power.html': 'r p m:santoor:khamaj', '/world-ancient-languages.html': 'p m:lyre:dorian r',
    '/millennial-building-simulator.html': 'y W m:piano:penta', '/environmental-industrial-microbiology.html': 'd s p', '/metallurgy-minerals.html': 'm:gamelan:pelog p',
    '/healing-traditions.html': 'p m:flute:shivaranjani s',
    '/ancient-cosmology.html': 'S p m:glock:lydian -2', '/ancient-water-engineering.html': 's d p', '/architectural-marvels.html': 'r p m:oud:rast',
    '/lapis-lazuli.html': 'm:gamelan:slendro p -1', '/cultures-of-the-world.html': 'r p m:koto:yo', '/calendar/': 'S p m:flute:marwa', '/calendar/index.html': 'S p m:flute:marwa',
    '/classical-languages.html': 't m:veena:kalyani', '/classical-languages/translator.html': 'p m:santoor:bilawal',
    '/classical-languages/connections.html': 'p m:harp:penta',
    /* Bharata Bhasha: each language with an instrument and raga heard in its region; culture pages vary it */
    '/classical-languages/tamil.html': 't m:veena:bhupali', '/classical-languages/culture/tamil.html': 't m:nadaswaram:bilawal b:2',
    '/classical-languages/malayalam.html': 't m:flute:bhupali +2', '/classical-languages/culture/malayalam.html': 't m:veena:bhairavi r +2',
    '/classical-languages/telugu.html': 't m:veena:bilawal +1', '/classical-languages/culture/telugu.html': 't m:flute:hamsadhwani +1',
    '/classical-languages/kannada.html': 't m:veena:malkauns -1', '/classical-languages/culture/kannada.html': 't m:flute:kafi -1',
    '/classical-languages/marathi.html': 'h m:harmonium:kafi', '/classical-languages/culture/marathi.html': 'h m:harmonium:yaman r',
    '/classical-languages/bengali.html': 't m:dotara:bhairavi', '/classical-languages/culture/bengali.html': 'p m:dotara:khamaj r',
    '/classical-languages/odia.html': 't m:flute:khamaj +1', '/classical-languages/culture/odia.html': 't m:veena:yaman +1',
    '/classical-languages/assamese.html': 'p m:flute:durga y +3', '/classical-languages/culture/assamese.html': 'p m:flute:durga r +3',
    '/classical-languages/sanskrit.html': 't m:flute:vedic', '/classical-languages/culture/sanskrit.html': 't m:veena:vedic b:2',
    '/classical-languages/pali.html': 'b:1 p +1', '/classical-languages/culture/pali.html': 'b:1 p m:flute:bhupali +1',
    '/classical-languages/prakrit.html': 'p m:flute:durga -1', '/classical-languages/culture/prakrit.html': 'p m:flute:bhupali b:5 -1',
    /* Ask the Owl: each answer with a sound that fits its subject */
    '/ask/': 'w p m:flute:bhupali', '/ask/index.html': 'w p m:flute:bhupali',
    '/ask/gold-24k-22k-18k.html': 'm:gamelan:slendro p +2', '/ask/why-is-gold-valuable.html': 'm:gamelan:pelog p +1', '/ask/why-does-silver-tarnish.html': 'm:glock:penta p +3',
    '/ask/iron-pillar-of-delhi-rust.html': 'm:gamelan:pelog W -2', '/ask/hanuman-in-valmiki-ramayana.html': 't m:flute:bilawal +1',
    '/ask/ramayana-valmiki-seven-books.html': 't m:veena:yaman', '/ask/how-brihadeeswarar-temple-built.html': 't m:nadaswaram:bhupali b:2',
    '/ask/how-many-solar-panels-home.html': 'p m:piano:lydian y', '/ask/how-much-co2-tree-absorbs.html': 'y W p', '/ask/how-stepwells-work.html': 'd s t',
    '/ask/rainwater-harvesting-how-it-works.html': 'd s p +1', '/ask/india-share-of-world-economy-history.html': 'r t m:sitar:khamaj',
    '/ask/karma-meaning.html': 't m:flute:bhairav -1', '/ask/namaste-meaning.html': 't m:flute:bhupali b:2 +2', '/ask/om-meaning.html': 't p b:1 -2',
    '/ask/lakh-and-crore.html': 'p m:santoor:bilawal', '/ask/what-is-upi.html': 'p m:santoor:hamsadhwani +2', '/ask/next-kumbh-mela.html': 's t b:2',
    '/ask/rahu-and-ketu.html': 't S m:sitar:marwa -1', '/ask/what-is-a-nakshatra.html': 'S t m:flute:yaman', '/ask/what-is-lagna-rising-sign.html': 'S t m:veena:bhupali +1',
    '/ask/sa-re-ga-ma-and-do-re-mi.html': 't m:harmonium:bilawal', '/ask/what-is-a-raga.html': 't m:sitar:yaman', '/ask/why-twelve-notes-octave.html': 'p m:piano:major',
    '/ask/three-doshas-ayurveda.html': 's p m:flute:durga', '/ask/turmeric-haldi-tradition-and-research.html': 'y p m:santoor:bhupali',
    '/ask/what-is-pranayama.html': 'p b:1 W -3', '/ask/yoga-for-beginners-yoga-sutras.html': 't p m:flute:shivaranjani -2',
    '/ask/what-is-vastu-shastra.html': 't m:veena:bilawal r', '/ask/why-varanasi-is-sacred.html': 's t b:2 m:flute:bhairav',
    /* tools of the ancient world, and the everyday calculators */
    '/tools.html': 'r p m:santoor:penta', '/tools/archimedes-lever.html': 'p m:lyre:dorian', '/tools/aryabhatas-kuttaka.html': 't m:veena:bhupali',
    '/tools/babylonian-base-60.html': 'r p m:oud:phrygian', '/tools/julian-gregorian-calendar.html': 'S p m:glock:major', '/tools/maya-long-count.html': 'r y p',
    '/tools/soroban-abacus.html': 'p m:koto:insen', '/tools/sulbasutra-geometry.html': 't m:flute:vedic', '/tools/amount-in-words-indian.html': 'p m:santoor:durga',
    '/tools/carbon-footprint-estimator.html': 'y W p', '/tools/construction-material-estimator.html': 'p m:piano:penta r', '/tools/electricity-bill-calculator.html': 'p m:glock:penta',
    '/tools/evaporative-cooling-potential.html': 'W d p', '/tools/land-unit-converter.html': 'y p m:flute:penta', '/tools/rainwater-harvesting.html': 'd s p -1',
    '/tools/rooftop-solar-sizing.html': 'p m:piano:lydian +2', '/tools/trees-co2.html': 'y W p +2', '/tools/trip-distance-fuel-cost.html': 'w p m:piano:major',
    '/tools/water-footprint.html': 's d p +2',
    /* about the site */
    '/about.html': 'w p m:piano:penta', '/contact.html': 'w p', '/privacy.html': 'w', '/image-credits.html': 'w p m:harp:penta', '/search.html': 'p m:piano:penta'
  };
  SCALES.kalyani = SCALES.yaman; SCALE_NAMES.kalyani = 'Raga Kalyani';

  /* ---------------- small helpers (shared with the offline preview) ---------------- */
  function cents(c) { return Math.pow(2, c / 1200); }
  function mulberry(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  function normPath(p) {
    p = (p || '/').toLowerCase().replace(/\/index\.html$/, '/');
    if (PAGES[p]) return p;
    if (PAGES[p + '.html']) return p + '.html'; /* pretty addresses without .html */
    return p;
  }
  function specFor(path) {
    var p = normPath(path), s = PAGES[p];
    if (!s) {
      if (/^\/prophecy\//.test(p)) s = 'B:3';
      else if (/^\/jyotish\//.test(p)) s = 't m:flute:yaman';
      else if (/^\/classical-languages\//.test(p)) s = 't m:veena:bhupali';
      else if (/^\/ask\//.test(p)) s = 'w p m:flute:bhupali';
      else if (/^\/tools\//.test(p)) s = 'p m:piano:penta';
      else s = 'w p';
    }
    return { path: p, spec: s, listed: !!PAGES[p] };
  }
  function parse(spec) {
    var out = { layers: [], shift: 0 };
    spec.split(/\s+/).forEach(function (tok) {
      if (!tok) return;
      if (/^[+-]\d+$/.test(tok)) { out.shift = parseInt(tok, 10); return; }
      var parts = tok.split(':');
      out.layers.push({ kind: parts[0], a: parts[1], b: parts[2] });
    });
    return out;
  }
  /* plain words for a theme, shown in the button's label and the short note when it is switched on */
  function describe(spec) {
    if (spec === 'raga') return 'a tanpura with flute phrases in Raga Yaman';
    var P = parse(spec), bits = [];
    P.layers.forEach(function (L) {
      var w = {
        t: 'a tanpura drone', p: 'a soft low hum', h: 'a harmonium drone', w: 'gentle ocean waves', W: 'a soft wind', y: 'birdsong',
        s: 'a flowing stream', d: 'water drops', f: 'a crackling fire', r: 'a soft frame drum', T: 'soft tabla', S: 'twinkling stars', o: 'slow organ chords',
        b: 'a temple bell now and then', B: 'near-silence, with a soft bell now and then'
      }[L.kind];
      if (L.kind === 'm') w = (INST_NAMES[L.a] || L.a) + ' phrases in ' + (SCALE_NAMES[L.b] || L.b);
      if (L.kind === 'b' && L.a === '1') w = 'a soft temple bell';
      if (w) bits.push(w);
    });
    if (!bits.length) return 'near-silence';
    if (bits.length === 1) return bits[0];
    return bits.slice(0, -1).join(', ') + ' and ' + bits[bits.length - 1];
  }

  function Kit(c, rnd) {
    var k = { c: c, rnd: rnd || Math.random, ks: {}, shaper: null, noise: null };
    k.pluck = function (f, dur, damp, bright, variant) { /* Karplus-Strong plucked string, as in the World Music Lab */
      var key = f.toFixed(2) + '|' + dur + '|' + damp + '|' + bright + '|' + (variant || 0);
      if (k.ks[key]) return k.ks[key];
      var sr = c.sampleRate, N = Math.max(2, Math.floor(sr / f - 0.5)), len = Math.floor(sr * dur);
      var b = c.createBuffer(1, len, sr), d = b.getChannelData(0), r = new Float32Array(N), last = 0, i;
      for (i = 0; i < N; i++) { var w = k.rnd() * 2 - 1; last = bright * w + (1 - bright) * last; r[i] = last; }
      var idx = 0, peak = 0;
      for (i = 0; i < len; i++) { var nx = idx + 1 === N ? 0 : idx + 1, v = r[idx]; r[idx] = damp * 0.5 * (v + r[nx]); d[i] = v; var a = v < 0 ? -v : v; if (a > peak) peak = a; idx = nx; }
      if (peak > 0) for (i = 0; i < len; i++) d[i] /= peak;
      var keys = Object.keys(k.ks); if (keys.length > 60) k.ks = {};
      return (k.ks[key] = { buf: b, rate: f * (N + 0.5) / sr });
    };
    k.buzz = function () { /* the tanpura's and sitar's jawari bridge */
      if (!k.shaper) { var n = 1024; k.shaper = new Float32Array(n); for (var i = 0; i < n; i++) { var x = i / (n - 1) * 2 - 1; k.shaper[i] = Math.tanh(2.6 * x + 0.25 * x * x); } }
      var s = c.createWaveShaper(); s.curve = k.shaper; return s;
    };
    k.noiseBuf = function () {
      if (!k.noise) { var len = c.sampleRate * 4; k.noise = c.createBuffer(2, len, c.sampleRate); for (var ch = 0; ch < 2; ch++) { var d = k.noise.getChannelData(ch); for (var i = 0; i < len; i++) d[i] = k.rnd() * 2 - 1; } }
      return k.noise;
    };
    k.noiseSrc = function (t, loop) { var n = c.createBufferSource(); n.buffer = k.noiseBuf(); n.loop = !!loop; return n; };
    k.reverb = function (sec) {
      var len = Math.floor(c.sampleRate * sec), ir = c.createBuffer(2, len, c.sampleRate);
      for (var ch = 0; ch < 2; ch++) { var d = ir.getChannelData(ch); for (var i = 0; i < len; i++) d[i] = (k.rnd() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
      var cv = c.createConvolver(); cv.buffer = ir; return cv;
    };
    k.env = function (g, t, peak, att, hold, rel) {
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + att);
      g.gain.setValueAtTime(peak, t + att + hold); g.gain.exponentialRampToValueAtTime(0.0001, t + att + hold + rel);
    };
    k.osc = function (type, f) { var o = c.createOscillator(); o.type = type; o.frequency.value = f; return o; };
    k.filt = function (type, f, q) { var b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q !== undefined) b.Q.value = q; return b; };
    k.gain = function (v, to) { var g = c.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
    k.pan = function (v, to) { if (!c.createStereoPanner) return k.gain(1, to); var p = c.createStereoPanner(); p.pan.value = v; if (to) p.connect(to); return p; };
    return k;
  }

  /* ---------------- voices ---------------- */
  var PLUCKS = {
    veena: { dur: 2.6, damp: 0.9968, bright: 0.75, gain: 0.5 }, sitar: { dur: 2.6, damp: 0.9975, bright: 0.95, gain: 0.4, buzz: true },
    santoor: { dur: 1.8, damp: 0.9945, bright: 1, gain: 0.34, chorus: true }, dotara: { dur: 1.8, damp: 0.994, bright: 0.7, gain: 0.5 },
    guqin: { dur: 3, damp: 0.9965, bright: 0.32, gain: 0.62 }, koto: { dur: 1.9, damp: 0.993, bright: 0.62, gain: 0.5 },
    lyre: { dur: 2.4, damp: 0.9958, bright: 0.48, gain: 0.5 }, oud: { dur: 1.7, damp: 0.991, bright: 0.55, gain: 0.55 },
    harp: { dur: 2.8, damp: 0.9972, bright: 0.55, gain: 0.48 }
  };
  function pluckNote(k, out, t, f, amp, V, v) {
    var c = k.c, srcs = [];
    function mk(det) { var p = k.pluck(f * det, V.dur, V.damp, V.bright, v); var s = c.createBufferSource(); s.buffer = p.buf; s.playbackRate.value = p.rate; srcs.push(s); return s; }
    var g = k.gain(V.gain * amp, out); mk(1); if (V.chorus) mk(1.0025);
    if (V.buzz) { var sh = k.buzz(), hs = k.filt('highshelf', 2500); hs.gain.value = 3; srcs.forEach(function (s) { s.connect(sh); }); sh.connect(hs); hs.connect(g); }
    else srcs.forEach(function (s) { s.connect(g); });
    srcs.forEach(function (s) { s.start(t); s.stop(t + V.dur); });
  }
  function tanpuraPluck(k, out, t, f, gain, v) {
    var c = k.c, p = k.pluck(f, 5.5, 0.9993, 0.82, v), s = c.createBufferSource();
    s.buffer = p.buf; s.playbackRate.value = p.rate;
    var sh = k.buzz(), bp = k.filt('bandpass', Math.min(3000, f * 7), 0.7), lp = k.filt('lowpass', 2600);
    var dry = k.gain(gain, out), wet = k.gain(gain * 0.55, out);
    s.connect(lp); lp.connect(dry); s.connect(sh); sh.connect(bp); bp.connect(wet);
    s.start(t); s.stop(t + 5.6);
  }
  function bell(k, out, t, f, amp, length) { /* inharmonic partials, each with a detuned twin so it shimmers as it fades */
    var c = k.c, ratios = [1, 2.76, 5.04, 8.2], amps = [1, 0.38, 0.16, 0.06], decs = [1, 0.62, 0.36, 0.2], L = length || 11, g = k.gain(amp, out);
    ratios.forEach(function (r, i) {
      [0, 1].forEach(function (twin) {
        var o = k.osc('sine', f * r * (twin ? 1.0016 + 0.0008 * i : 1)), e = c.createGain();
        e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(amps[i] * 0.5, t + 0.012 + 0.004 * i);
        e.gain.exponentialRampToValueAtTime(0.0001, t + L * decs[i]);
        o.connect(e); e.connect(g); o.start(t); o.stop(t + L * decs[i] + 0.05);
      });
    });
    var n = k.noiseSrc(), bp = k.filt('bandpass', f * 3, 1.2), ng = c.createGain(); k.env(ng, t, 0.05, 0.003, 0, 0.09);
    n.connect(bp); bp.connect(ng); ng.connect(g); n.start(t, k.rnd() * 3); n.stop(t + 0.15);
  }
  function metalNote(k, out, t, f, amp, kind) { /* gamelan bars and small bells: sine partials */
    var c = k.c, g = k.gain(amp, out);
    var ratios = kind === 'glock' ? [1, 2.76, 5.4] : [1, 1, 2.76, 5.4, 8.93], amps = kind === 'glock' ? [0.6, 0.2, 0.06] : [0.5, 0.32, 0.18, 0.08, 0.035];
    var decs = kind === 'glock' ? [2.2, 0.9, 0.4] : [3.4, 3.0, 1.2, 0.6, 0.3];
    ratios.forEach(function (r, i) {
      var o = k.osc('sine', f * r + (kind !== 'glock' && i === 1 ? 3.2 : 0)), e = c.createGain();
      e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(0.5 * amps[i], t + 0.004); e.gain.exponentialRampToValueAtTime(0.0001, t + decs[i]);
      o.connect(e); e.connect(g); o.start(t); o.stop(t + decs[i] + 0.05);
    });
  }
  function pianoNote(k, out, t, f, amp) {
    var c = k.c, g = k.gain(amp, out), parts = [1, 2, 3, 4], amps = [1, 0.36, 0.14, 0.06], base = Math.max(1.4, 3.6 - f / 380);
    parts.forEach(function (p, i) {
      var o = k.osc('sine', f * p * (1 + 0.0004 * p * p)), e = c.createGain();
      e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(0.3 * amps[i], t + 0.012); e.gain.exponentialRampToValueAtTime(0.0001, t + base / (1 + 0.35 * i));
      o.connect(e); e.connect(g); o.start(t); o.stop(t + base + 0.1);
    });
  }
  function reed(k, out, t, f, amp, dur, att, rel, bright) { /* harmonium reed, as in the World Music Lab */
    var c = k.c, g = k.gain(0, out), lp = k.filt('lowpass', Math.min(bright ? 3800 : 2600, f * (bright ? 8 : 5)), 0.5);
    var o1 = k.osc('sawtooth', f), o2 = k.osc('sawtooth', f * 1.0035), o3 = k.osc('square', f / 2), g2 = k.gain(0.55), g3 = k.gain(bright ? 0.05 : 0.18);
    o1.connect(lp); o2.connect(g2); g2.connect(lp); o3.connect(g3); g3.connect(lp); lp.connect(g);
    if (bright) { var l = k.osc('sine', 5.4), lg = k.gain(f * 0.006); l.connect(lg); lg.connect(o1.frequency); lg.connect(o2.frequency); l.start(t); l.stop(t + dur + (rel || 0.35) + 0.05); }
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(amp, t + (att || 0.12));
    g.gain.setValueAtTime(amp, t + dur); g.gain.linearRampToValueAtTime(0.0001, t + dur + (rel || 0.35));
    [o1, o2, o3].forEach(function (o) { o.start(t); o.stop(t + dur + (rel || 0.35) + 0.05); });
  }
  function flutePhrase(k, out, t, sa, notes, amp, ney) { /* sine tone, a breath of noise, a growing vibrato; glides between notes */
    var c = k.c, f0 = sa * cents(notes[0][0]);
    var o = k.osc('sine', f0), o2 = k.osc('sine', f0 * 2), o3 = k.osc('sine', f0 * 3), g = k.gain(0, out), g2 = k.gain(ney ? 0.2 : 0.13, g), g3 = k.gain(0.035, g);
    var lfo = k.osc('sine', ney ? 4.2 : 5.1), lg = k.gain(0); lfo.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency); lg.connect(o3.frequency);
    var nb = k.noiseSrc(t, true), bp = k.filt('bandpass', sa * 2.5, ney ? 0.9 : 1.6), ng = k.gain(ney ? 0.11 : 0.045, g);
    nb.connect(bp); bp.connect(ng); o.connect(g); o2.connect(g2); o3.connect(g3);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(amp, t + 0.35);
    var at = t;
    notes.forEach(function (n, i) {
      var f = sa * cents(n[0]);
      if (i > 0) { [o, o2, o3].forEach(function (x, h) { x.frequency.setTargetAtTime(f * (h + 1), at, 0.07); }); g.gain.setTargetAtTime(amp * 0.72, at - 0.06, 0.03); g.gain.setTargetAtTime(amp, at + 0.02, 0.08); }
      lg.gain.setValueAtTime(0, at); lg.gain.linearRampToValueAtTime(f * 0.004, at + Math.min(1.2, n[1] * 0.7));
      at += n[1];
    });
    g.gain.setTargetAtTime(0.0001, at - 0.25, 0.25);
    [o, o2, o3, lfo, nb].forEach(function (x) { x.start(t, x === nb ? k.rnd() * 3 : undefined); x.stop(at + 1.6); });
    return at - t;
  }
  function tabla(k, out, t, stroke, amp, sa) { /* the right drum rings at Sa; the left is a low, bending boom */
    var c = k.c;
    if (stroke === 'dha' || stroke === 'ge' || stroke === 'dhi') {
      var b = k.osc('sine', 82), bg = c.createGain();
      b.frequency.setValueAtTime(70, t); b.frequency.linearRampToValueAtTime(96, t + 0.09); b.frequency.exponentialRampToValueAtTime(74, t + 0.5);
      k.env(bg, t, amp * 0.9, 0.006, 0, 0.55); b.connect(bg); bg.connect(out); b.start(t); b.stop(t + 0.62);
    }
    if (stroke === 'dha' || stroke === 'na' || stroke === 'dhi') {
      var d1 = k.osc('sine', sa * 2), d2 = k.osc('sine', sa * 4.02), dg = c.createGain(), dg2 = c.createGain();
      k.env(dg, t, amp * 0.6, 0.003, 0, stroke === 'dhi' ? 0.45 : 0.32); k.env(dg2, t, amp * 0.18, 0.002, 0, 0.16);
      d1.connect(dg); d2.connect(dg2); dg.connect(out); dg2.connect(out); d1.start(t); d2.start(t); d1.stop(t + 0.5); d2.stop(t + 0.2);
    }
    if (stroke === 'ti' || stroke === 'ke') {
      var n = k.noiseSrc(), bp = k.filt('bandpass', stroke === 'ti' ? 1900 : 900, 2.2), ng = c.createGain();
      k.env(ng, t, amp * 0.5, 0.002, 0, 0.06); n.connect(bp); bp.connect(ng); ng.connect(out); n.start(t, k.rnd() * 3); n.stop(t + 0.1);
    }
  }
  function frameDrum(k, out, t, strong, amp) {
    var c = k.c, o = k.osc('sine', strong ? 62 : 90), g = c.createGain();
    o.frequency.setValueAtTime(strong ? 92 : 130, t); o.frequency.exponentialRampToValueAtTime(strong ? 58 : 84, t + 0.2);
    k.env(g, t, amp * (strong ? 1 : 0.55), 0.004, 0, strong ? 0.6 : 0.3); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.7);
    var n = k.noiseSrc(), bp = k.filt('bandpass', strong ? 400 : 1100, 1), ng = c.createGain();
    k.env(ng, t, amp * 0.22, 0.002, 0, 0.08); n.connect(bp); bp.connect(ng); ng.connect(out); n.start(t, k.rnd() * 3); n.stop(t + 0.12);
  }
  function pad(k, out, t, freqs, amp, rate) { /* a very quiet floor of pure tones */
    var c = k.c, nodes = [], g = k.gain(0, out);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(amp, t + 3);
    freqs.forEach(function (f, i) {
      var o = k.osc('sine', f), og = k.gain(1 / freqs.length, g), l = k.osc('sine', (rate || 0.07) * (1 + i * 0.37)), lg = k.gain(0.45 / freqs.length);
      l.connect(lg); lg.connect(og.gain); o.connect(og); o.start(t); l.start(t); nodes.push(o, l);
    });
    return function (at) { g.gain.cancelScheduledValues(at); g.gain.setTargetAtTime(0.0001, at, 0.3); nodes.forEach(function (n) { try { n.stop(at + 2); } catch (e) {} }); };
  }

  /* melodies: made fresh from the scale, moving mostly by step and coming to rest on Sa, Pa or the octave */
  function makePhrase(rnd, scale, slow) {
    var low = scale.filter(function (x) { return x >= 702; }).map(function (x) { return x - 1200; });
    var notes = low.concat(scale, [1200]), rest = [0, 1200]; if (scale.indexOf(702) >= 0) rest.push(702); if (scale.length <= 3) rest = [0];
    var i = notes.indexOf(scale[Math.floor(rnd() * Math.min(scale.length, 5))]), len = 3 + Math.floor(rnd() * 4), ph = [], durs = [0.9, 1.1, 1.3, 1.6];
    for (var n = 0; n < len; n++) {
      ph.push([notes[i], durs[Math.floor(rnd() * durs.length)] * (slow || 1)]);
      var step = rnd() < 0.75 ? (rnd() < 0.5 ? -1 : 1) : (rnd() < 0.5 ? -2 : 2);
      i = Math.max(0, Math.min(notes.length - 1, i + step));
    }
    var best = rest[0], bd = 1e9; rest.forEach(function (r) { var dd = Math.abs(r - ph[ph.length - 1][0]); if (dd < bd) { bd = dd; best = r; } });
    ph.push([best, (2.4 + rnd()) * (slow || 1)]);
    return ph;
  }
  var YAMAN = [ /* the Music Lab's own phrases, written for this site in the notes of Raga Yaman */
    [[-112, 1.4], [204, 1.6], [386, 2.6], [204, 1.1], [0, 3.2]],
    [[-112, 1.0], [204, 1.2], [386, 1.4], [590, 2.2], [386, 1.2], [204, 1.0], [0, 3.0]],
    [[386, 1.2], [590, 1.2], [884, 2.0], [1088, 1.4], [884, 1.2], [702, 3.0]],
    [[590, 1.0], [884, 1.2], [1088, 1.6], [1200, 3.2], [1088, 1.2], [884, 1.2], [702, 2.8]],
    [[702, 1.4], [590, 1.2], [386, 1.8], [204, 1.2], [-112, 1.0], [204, 1.2], [0, 3.4]]
  ];
  var KEHERWA = ['dha', 'ge', 'na', 'ti', 'na', 'ke', 'dhi', 'na'];

  /* ---------------- layers ----------------
     Each layer has start(t) for what plays all the time, and tick(from, to) that schedules the
     events falling in that window, so the same code serves the live page and an offline render. */
  var LAYERS = {
    t: function (k, out, sa) {
      var seq = [[sa * 0.75, 1.15], [sa, 1.0], [sa, 1.0], [sa / 2, 1.7]], i = 0, next = 0;
      return { start: function (t) { next = t + 0.2; }, tick: function (f, to) { while (next < to) { var s = seq[i % 4]; tanpuraPluck(k, out, next + (k.rnd() - 0.5) * 0.05, s[0], 0.095 * (0.9 + k.rnd() * 0.2), i % 2); next += s[1]; i++; } } };
    },
    p: function (k, out, sa) { var stop = null; return { start: function (t) { stop = pad(k, out, t, [sa * 0.75, sa * 1.125], 0.04, 0.05); }, tick: function () {}, stop: function (t) { if (stop) stop(t); } }; },
    h: function (k, out, sa) {
      var until = 0;
      return { start: function (t) { until = t; }, tick: function (f, to) { while (until < to) { reed(k, out, until, sa, 0.036, 7.6, 0.8, 0.8); reed(k, out, until, sa * 1.5, 0.022, 7.6, 0.8, 0.8); until += 8; } } };
    },
    o: function (k, out, sa) { /* slow organ chords: I, IV, I, V, vi, IV, I */
      var prog = [[0, 386, 702], [498, 884, 1200], [0, 386, 702], [702, 1088, 1404], [884, 1200, 1586], [498, 884, 1200], [0, 386, 702]], i = 0, next = 0;
      return {
        start: function (t) { next = t + 0.5; },
        tick: function (f, to) {
          while (next < to) {
            var ch = prog[i % prog.length], t0 = next, len = 7;
            [sa * 0.5].concat(ch.map(function (cc) { return sa * cents(cc); })).forEach(function (fr, j) {
              var g = k.gain(0, out); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(j ? 0.03 : 0.04, t0 + 1.6); g.gain.setValueAtTime(j ? 0.03 : 0.04, t0 + len - 1.2); g.gain.linearRampToValueAtTime(0.0001, t0 + len + 0.6);
              [1, 2, 4].forEach(function (h, hi) { var o = k.osc('sine', fr * h), hg = k.gain([1, 0.4, 0.15][hi], g); o.connect(hg); o.start(t0); o.stop(t0 + len + 0.7); });
            });
            next += len - 0.8; i++;
          }
        }
      };
    },
    m: function (k, out, sa, L, opts) {
      var inst = L.a || 'flute', scale = SCALES[L.b] || SCALES.bhupali, next = 0, last = -1, v = 0;
      var fsa = sa * 2, slow = inst === 'guqin' || inst === 'harp' ? 1.25 : 1;
      if (inst === 'gamelan' || inst === 'glock' || inst === 'piano' || inst === 'santoor') fsa = sa * (inst === 'glock' ? 8 : 4);
      if (inst === 'veena' || inst === 'sitar' || inst === 'guqin' || inst === 'lyre' || inst === 'oud' || inst === 'dotara' || inst === 'koto' || inst === 'harp') fsa = sa * 2;
      if (inst === 'harmonium') fsa = sa * 2;
      return {
        start: function (t) { next = t + (opts.delay || 4); },
        tick: function (f, to) {
          while (next < to) {
            var ph;
            if (opts.yaman) { var p; do { p = Math.floor(k.rnd() * YAMAN.length); } while (p === last); last = p; ph = YAMAN[p]; }
            else ph = makePhrase(k.rnd, scale, slow);
            var dur = 0, at = next;
            if (inst === 'flute' || inst === 'ney') dur = flutePhrase(k, out, next, fsa, ph, 0.085, inst === 'ney');
            else {
              ph.forEach(function (n) {
                var fr = fsa * cents(n[0]);
                if (PLUCKS[inst]) pluckNote(k, out, at, fr, 0.42, PLUCKS[inst], (v++) % 2);
                else if (inst === 'gamelan' || inst === 'glock') metalNote(k, out, at, fr, inst === 'glock' ? 0.26 : 0.28, inst);
                else if (inst === 'piano') pianoNote(k, out, at, fr, 0.27);
                else if (inst === 'harmonium' || inst === 'nadaswaram') reed(k, out, at, fr, inst === 'nadaswaram' ? 0.045 : 0.065, n[1] * (opts.beat || 0.9) - 0.05, 0.06, 0.25, inst === 'nadaswaram');
                at += n[1] * (opts.beat || 0.9);
              });
              dur = at - next;
            }
            next += dur + (opts.rest || 5) + k.rnd() * 4;
          }
        }
      };
    },
    b: function (k, out, sa, L) { /* a temple bell now and then; b:1 is the main voice, others are rarer accents */
      var main = L.a === '1', pitch = [0, 1.5, 3, 4.5, 6, 2.25, 3.37][+L.a || 0] || 1.5, next = 0, n = 0;
      return {
        start: function (t) { next = t + (main ? 1.5 : 20 + k.rnd() * 20); },
        tick: function (f, to) { while (next < to) { bell(k, out, next, sa * (main ? (n % 3 === 2 ? 1.12 : 1.5) : pitch), main ? 0.22 : 0.07, main ? 13 : 7); n++; next += main ? 16 + k.rnd() * 10 : 40 + k.rnd() * 25; } }
      };
    },
    B: function (k, out, sa, L) { /* near-silence: only a soft bell now and then */
      var next = 0, pitch = +L.a || 3;
      return { start: function (t) { next = t + 1.5; }, tick: function (f, to) { while (next < to) { bell(k, out, next, sa * pitch, 0.16, 9); next += 38 + k.rnd() * 24; } } };
    },
    w: function (k, out, sa) {
      var c = k.c, next = 0;
      function wave(t) {
        var len = 7 + k.rnd() * 5, rise = len * (0.36 + k.rnd() * 0.1), n = k.noiseSrc(t, true), lp = k.filt('lowpass', 220, 0.4), hp = k.filt('highpass', 70), g = c.createGain();
        lp.frequency.setValueAtTime(220, t); lp.frequency.linearRampToValueAtTime(820 + k.rnd() * 500, t + rise); lp.frequency.exponentialRampToValueAtTime(180, t + len);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.24 + k.rnd() * 0.08, t + rise); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
        n.connect(lp); lp.connect(hp); hp.connect(g); g.connect(k.pan((k.rnd() - 0.5) * 0.8, out)); n.start(t, k.rnd() * 3); n.stop(t + len + 0.1);
        return len;
      }
      return { start: function (t) { next = t + 0.3; }, tick: function (f, to) { while (next < to) next += wave(next) * (0.55 + k.rnd() * 0.15); } };
    },
    W: function (k, out) { /* a soft wind: noise through a slowly moving band, in long gusts */
      var c = k.c, next = 0;
      function gust(t) {
        var len = 9 + k.rnd() * 7, n = k.noiseSrc(t, true), bp = k.filt('bandpass', 400, 0.8), g = c.createGain(), top = 0.16 + k.rnd() * 0.08;
        bp.frequency.setValueAtTime(300 + k.rnd() * 200, t); bp.frequency.linearRampToValueAtTime(600 + k.rnd() * 500, t + len * 0.5); bp.frequency.linearRampToValueAtTime(280, t + len);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(top, t + len * 0.45); g.gain.linearRampToValueAtTime(0.0001, t + len);
        n.connect(bp); bp.connect(g); g.connect(k.pan((k.rnd() - 0.5) * 1.2, out)); n.start(t, k.rnd() * 3); n.stop(t + len + 0.1);
        return len;
      }
      return { start: function (t) { next = t + 0.2; }, tick: function (f, to) { while (next < to) next += gust(next) * 0.6; } };
    },
    y: function (k, out) { /* birdsong: short rising and falling chirps from a few invented birds */
      var c = k.c, next = 0, birds = [[2600, 3800, 0.07], [3200, 2400, 0.1], [1900, 2700, 0.13], [4200, 3600, 0.05]];
      function call(t) {
        var b = birds[Math.floor(k.rnd() * birds.length)], reps = 2 + Math.floor(k.rnd() * 4), gap = b[2] + 0.04 + k.rnd() * 0.05, pan = k.pan((k.rnd() - 0.5) * 1.4, out);
        for (var i = 0; i < reps; i++) {
          var t0 = t + i * gap, o = k.osc('sine', b[0]), g = c.createGain();
          o.frequency.setValueAtTime(b[0], t0); o.frequency.exponentialRampToValueAtTime(b[1], t0 + b[2]);
          g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.045, t0 + b[2] * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t0 + b[2]);
          o.connect(g); g.connect(pan); o.start(t0); o.stop(t0 + b[2] + 0.02);
        }
        return reps * gap;
      }
      return { start: function (t) { next = t + 2; }, tick: function (f, to) { while (next < to) next += call(next) + 2.5 + k.rnd() * 7; } };
    },
    s: function (k, out) { /* a stream: steady, gently moving water noise */
      var c = k.c, srcs = [], g = null;
      return {
        start: function (t) {
          g = k.gain(0, out); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.1, t + 3);
          [[900, -0.4], [1500, 0.4]].forEach(function (p) {
            var n = k.noiseSrc(t, true), bp = k.filt('bandpass', p[0], 0.9), l = k.osc('sine', 0.3 + k.rnd() * 0.3), lg = k.gain(p[0] * 0.25);
            l.connect(lg); lg.connect(bp.frequency); n.connect(bp); bp.connect(k.pan(p[1], g)); n.start(t, k.rnd() * 3); l.start(t); srcs.push(n, l);
          });
        },
        tick: function () {},
        stop: function (t) { if (g) { g.gain.setTargetAtTime(0.0001, t, 0.3); srcs.forEach(function (s) { try { s.stop(t + 2); } catch (e) {} }); } }
      };
    },
    d: function (k, out) { /* water drops: short rising tones, like drops into a still pool */
      var c = k.c, next = 0;
      return {
        start: function (t) { next = t + 1; },
        tick: function (f, to) {
          while (next < to) {
            var fr = 500 + k.rnd() * 900, o = k.osc('sine', fr), g = c.createGain();
            o.frequency.setValueAtTime(fr, next); o.frequency.exponentialRampToValueAtTime(fr * 2.2, next + 0.05);
            g.gain.setValueAtTime(0.0001, next); g.gain.linearRampToValueAtTime(0.09, next + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, next + 0.13);
            o.connect(g); g.connect(k.pan((k.rnd() - 0.5) * 1.2, out)); o.start(next); o.stop(next + 0.15);
            next += 0.6 + k.rnd() * 2.6;
          }
        }
      };
    },
    f: function (k, out) { /* a fire: a low rumble and small crackles */
      var c = k.c, next = 0, rumble = null, g = null;
      return {
        start: function (t) {
          g = k.gain(0, out); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.14, t + 3);
          rumble = k.noiseSrc(t, true); var lp = k.filt('lowpass', 260, 0.7); rumble.connect(lp); lp.connect(g); rumble.start(t, k.rnd() * 3); next = t + 0.5;
        },
        tick: function (f, to) {
          while (next < to) {
            var n = k.noiseSrc(), hp = k.filt('highpass', 1500 + k.rnd() * 2500), cg = c.createGain(), a = 0.06 + k.rnd() * 0.09;
            k.env(cg, next, a, 0.001, 0, 0.02 + k.rnd() * 0.04); n.connect(hp); hp.connect(cg); cg.connect(k.pan((k.rnd() - 0.5), out)); n.start(next, k.rnd() * 3); n.stop(next + 0.08);
            next += k.rnd() < 0.3 ? 0.04 + k.rnd() * 0.08 : 0.2 + k.rnd() * 0.9;
          }
        },
        stop: function (t) { if (g) { g.gain.setTargetAtTime(0.0001, t, 0.3); try { rumble.stop(t + 2); } catch (e) {} } }
      };
    },
    r: function (k, out) { /* a soft frame drum in a slow four-beat pattern */
      var beat = 60 / 68, next = 0, i = 0, pat = [1, 0, 0.5, 0, 1, 0.5, 0.5, 0];
      return { start: function (t) { next = t + 1; }, tick: function (f, to) { while (next < to) { var s = pat[i % 8]; if (s) frameDrum(k, out, next, s === 1, 0.14); i++; next += beat / 2; } } };
    },
    T: function (k, out, sa) {
      var beat = 60 / 66, next = 0, b = 0;
      return { start: function (t) { next = t + 1.2; }, tick: function (f, to) { while (next < to) { tabla(k, out, next, KEHERWA[b % 8], 0.11, sa); b++; next += beat; } } };
    },
    S: function (k, out, sa) { /* twinkling stars: high, faint, slowly fading tones */
      var c = k.c, next = 0, sc = SCALES.lydian;
      return {
        start: function (t) { next = t + 1; },
        tick: function (f, to) {
          while (next < to) {
            var fr = sa * 8 * cents(sc[Math.floor(k.rnd() * sc.length)]) * (k.rnd() < 0.3 ? 2 : 1), o = k.osc('sine', fr), g = c.createGain();
            g.gain.setValueAtTime(0.0001, next); g.gain.linearRampToValueAtTime(0.035, next + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, next + 3.5);
            o.connect(g); g.connect(k.pan((k.rnd() - 0.5) * 1.6, out)); o.start(next); o.stop(next + 3.6);
            next += 1.2 + k.rnd() * 3.5;
          }
        }
      };
    }
  };

  /* Build the whole sound chain for one page on any audio context (live, or offline for previews) */
  function chain(c, spec, seed, rnd) {
    var r = rnd || Math.random, k = Kit(c, r);
    var comp = c.createDynamicsCompressor(); comp.threshold.value = -20; comp.ratio.value = 3; comp.connect(c.destination);
    var master = k.gain(0.0001, comp), duck = k.gain(1, master), bus = k.gain(1, duck), send = k.gain(0.28, null);
    bus.connect(send);
    var quiet = spec.indexOf('B:') === 0, rv = k.reverb(quiet || /b:1/.test(spec) ? 3.4 : 2.4); send.connect(rv); rv.connect(duck);
    var layers = [];
    if (spec === 'raga') {
      layers.push(LAYERS.t(k, bus, BASE_SA), LAYERS.m(k, bus, BASE_SA, { a: 'flute', b: 'yaman' }, { yaman: true, delay: 5 }));
    } else {
      var P = parse(spec), sa = BASE_SA * Math.pow(2, P.shift / 12);
      var hasDrone = P.layers.some(function (L) { return /^[tph]$/.test(L.kind); });
      P.layers.forEach(function (L) {
        var make = LAYERS[L.kind]; if (!make) return;
        var opts = {};
        if (L.kind === 'm') { opts.rest = hasDrone ? 5 : 3.5; opts.delay = hasDrone ? 4 : 1.5; if (L.a === 'harmonium' && /T/.test(spec)) { opts.beat = 60 / 66; opts.rest = 4; } }
        layers.push(make(k, bus, sa, L, opts));
      });
    }
    return {
      master: master, duck: duck,
      start: function (t) { layers.forEach(function (l) { l.start(t); }); },
      tick: function (f, to) { layers.forEach(function (l) { l.tick(f, to); }); },
      stop: function (t) { layers.forEach(function (l) { if (l.stop) l.stop(t); }); }
    };
  }

  /* ---------------- the live player ---------------- */
  var page = specFor(location.pathname), spec = page.spec, about = describe(spec);
  var ctx = null, live = null, timer = null, playing = false, wantOn = false, fadingOut = null;
  var btn = null, toastEl = null, ducks = { media: 0, lab: 0, voice: false };

  function stored() { try { return localStorage.getItem(KEY) === 'on'; } catch (e) { return false; } }
  function store(on) { try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) {} }

  function getCtx() {
    if (!ctx) {
      var AC = W.AudioContext || W.webkitAudioContext; if (!AC) return null;
      try { if (navigator.audioSession && navigator.audioSession.type === 'auto') navigator.audioSession.type = 'ambient'; } catch (e) {}
      try { ctx = new AC({ latencyHint: 'playback' }); } catch (e) { try { ctx = new AC(); } catch (e2) { return null; } }
    }
    return ctx;
  }
  function unlock(c) { /* phones: a silent blip inside the tap lets later sound through */
    try { var b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0); } catch (e) {}
    try { var r = c.resume(); if (r && r.catch) r.catch(function () {}); } catch (e) {}
  }
  function duckLevel() { if (ducks.media > 0 || Date.now() < ducks.lab) return 0.0001; return ducks.voice ? 0.25 : 1; }
  function loop() {
    if (!live || !ctx) return;
    var now = ctx.currentTime;
    try { ducks.voice = !!(W.speechSynthesis && W.speechSynthesis.speaking); } catch (e) {}
    live.duck.gain.setTargetAtTime(duckLevel(), now, 0.25);
    live.tick(now, now + 3);
  }
  function startSound() {
    var c = getCtx(); if (!c) { setBtn(); return; }
    unlock(c);
    if (fadingOut) { clearTimeout(fadingOut); fadingOut = null; }
    if (!live) { live = chain(c, spec, hash(page.path)); live.start(c.currentTime + 0.05); }
    var t = c.currentTime;
    live.master.gain.cancelScheduledValues(t);
    live.master.gain.setValueAtTime(Math.max(0.0001, live.master.gain.value), t);
    live.master.gain.linearRampToValueAtTime(LEVEL, t + FADE_IN);
    if (!timer) { loop(); timer = setInterval(loop, 500); }
    playing = true; setBtn();
  }
  function stopSound(pauseOnly) {
    playing = false;
    if (ctx && live) {
      var t = ctx.currentTime;
      live.master.gain.cancelScheduledValues(t);
      live.master.gain.setValueAtTime(Math.max(0.0001, live.master.gain.value), t);
      live.master.gain.linearRampToValueAtTime(0.0001, t + FADE_OUT);
      if (fadingOut) clearTimeout(fadingOut);
      fadingOut = setTimeout(function () {
        fadingOut = null; if (playing) return;
        if (timer) { clearInterval(timer); timer = null; }
        if (!pauseOnly && live) { try { live.stop(ctx.currentTime); } catch (e) {} live = null; }
        try { ctx.suspend(); } catch (e) {}
      }, FADE_OUT * 1000 + 150);
    }
    setBtn();
  }

  /* first tap or key press on a new page, when the visitor left the ambience on */
  var GESTURES = ['pointerup', 'touchend', 'keydown', 'click'];
  function onGesture(e) {
    if (!wantOn || playing) return disarm();
    if (btn && e && e.target && btn.contains(e.target)) return; /* the button's own click decides */
    if (e && e.type === 'keydown' && /^(Tab|Shift|Alt|Control|Meta)$/.test(e.key)) return;
    startSound();
    if (ctx && ctx.state === 'running') disarm(); else setTimeout(function () { if (ctx && ctx.state === 'running') disarm(); }, 300);
  }
  function arm() { GESTURES.forEach(function (ev) { D.addEventListener(ev, onGesture, true); }); }
  function disarm() { GESTURES.forEach(function (ev) { D.removeEventListener(ev, onGesture, true); }); }

  function toast(msg) {
    if (!toastEl) { toastEl = D.createElement('div'); toastEl.className = 'oow-amb-toast'; toastEl.setAttribute('role', 'status'); toastEl.setAttribute('aria-live', 'polite'); D.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastEl._t); toastEl._t = setTimeout(function () { toastEl.classList.remove('show'); }, 4500);
  }
  function setBtn() {
    if (!btn) return;
    var waiting = wantOn && !playing;
    btn.setAttribute('aria-pressed', wantOn ? 'true' : 'false');
    btn.classList.toggle('is-on', wantOn && playing);
    btn.classList.toggle('is-waiting', waiting);
    btn.setAttribute('aria-label', !wantOn ? 'Ambience sound is off. Switch on this page\'s sound: ' + about
      : waiting ? 'Ambience sound is on and starts with your first tap or key press. Switch off'
      : 'Ambience sound is on: ' + about + '. Switch off');
    btn.title = !wantOn ? 'Ambience sound: off' : 'Ambience sound: ' + about + (waiting ? ' (starts with your first tap)' : '');
  }
  function toggle() {
    if (wantOn && !playing) { startSound(); disarm(); return; } /* on but waiting: this tap starts it */
    wantOn = !wantOn; store(wantOn);
    if (wantOn) { disarm(); startSound(); toast('Ambience on: ' + about + '. Every page has its own sound, made live in your browser. Tap the note again to switch it off.'); }
    else { stopSound(false); toast('Ambience off.'); }
  }

  /* pause for recordings on the page, the Music Lab's own instruments and the owl's voice */
  function watchPage() {
    var playingMedia = [];
    D.addEventListener('play', function (e) { var m = e.target; if (m && /^(AUDIO|VIDEO)$/.test(m.tagName) && !m.muted && playingMedia.indexOf(m) < 0) { playingMedia.push(m); ducks.media = playingMedia.length; loop(); } }, true);
    ['pause', 'ended', 'emptied'].forEach(function (ev) {
      D.addEventListener(ev, function (e) { var i = playingMedia.indexOf(e.target); if (i >= 0) { playingMedia.splice(i, 1); ducks.media = playingMedia.length; loop(); } }, true);
    });
    if (spec === 'raga') {
      D.addEventListener('pointerdown', function (e) {
        var el = e.target; if (!el || !el.closest) return;
        if (el.closest('#oow-global-brand') || el.closest('.oow-amb-toast')) return;
        if (el.closest('#kb, button, [role="button"], select, input[type="range"]')) { ducks.lab = Date.now() + 12000; loop(); }
      }, true);
    }
    D.addEventListener('visibilitychange', function () {
      if (!wantOn) return;
      if (D.hidden) { if (playing) stopSound(true); }
      else if (ctx && live) startSound();
    });
  }

  function init() {
    btn = D.querySelector('#oow-global-brand .oow-ico-amb');
    if (!btn) return;
    btn.dataset.theme = page.path;
    if (!(W.AudioContext || W.webkitAudioContext)) { btn.hidden = true; return; }
    btn.addEventListener('click', function (e) { e.stopPropagation(); toggle(); });
    wantOn = stored();
    watchPage();
    setBtn();
    if (wantOn) {
      arm();
      /* some browsers allow sound straight away on a site the visitor has used before; try quietly */
      var c = getCtx();
      if (c) { try { var r = c.resume(); if (r && r.then) r.then(function () { if (c.state === 'running' && wantOn && !playing) { startSound(); disarm(); } }).catch(function () {}); } catch (e) {} }
    }
  }

  W.OOWAmbience = {
    page: page.path, spec: spec, about: about, pages: PAGES, specFor: specFor, describe: describe,
    isOn: function () { return wantOn; }, isPlaying: function () { return playing; }, toggle: toggle,
    /* offline render for the site's own tests and previews: one page's theme as an AudioBuffer */
    render: function (path, seconds, seed) {
      var OAC = W.OfflineAudioContext || W.webkitOfflineAudioContext; if (!OAC) return Promise.reject(new Error('no OfflineAudioContext'));
      var s = specFor(path).spec, c = new OAC(2, Math.floor(44100 * seconds), 44100), ch = chain(c, s, 0, mulberry(seed || hash(path)));
      ch.master.gain.setValueAtTime(0.0001, 0); ch.master.gain.linearRampToValueAtTime(LEVEL, FADE_IN);
      ch.start(0); ch.tick(0, seconds);
      return c.startRendering();
    }
  };

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init); else init();
})();
