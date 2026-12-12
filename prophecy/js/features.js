/* Ocean of Wisdom · Prophecy Engine · face, palm and thumb page (/prophecy/features.html).
   Privacy, as the site promises:
   - the camera starts only when the visitor taps, and stops the moment the picture is taken;
   - pictures are drawn into in-page canvases and analysed in memory, never uploaded, never stored
     (no localStorage, IndexedDB, cookies, caches or URLs), and never put in the PDF;
   - the face model (MediaPipe Face Landmarker, Apache 2.0) is loaded from this site only; the page's
     Content-Security-Policy blocks every other website;
   - the face measurements are dropped as soon as the suggestions are made, and every picture, canvas,
     camera stream and measurement is erased as soon as the reading is shown ("self-destruct"), or at any
     time with "Erase everything", or when the page is closed. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var S = window.OOWSamudrika, D = null;
  var st = { set: 'both', level: 'reserved', route: null, chosen: {}, suggested: {}, print: null };
  var media = { stream: null, landmarker: null, which: null, used: false };   // the only places pictures or cameras live

  function h(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function err(id, t) { var e = $(id); e.textContent = t || ''; e.hidden = !t; }
  function radio(name) { return (document.querySelector('input[name="' + name + '"]:checked') || {}).value; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  /* ---------- Erasing ---------- */
  function stopCamera() {
    if (media.stream) { media.stream.getTracks().forEach(function (t) { t.stop(); }); media.stream = null; }
    var v = $('fx-video'); v.pause(); v.srcObject = null; v.removeAttribute('src'); v.hidden = true;
    $('fx-face-snap').hidden = true; $('fx-hand-snap').hidden = true;
  }
  function wipeCanvas(c) { var x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); c.width = 0; c.height = 0; c.hidden = true; }
  function wipeMedia() {
    stopCamera();
    wipeCanvas($('fx-face-shot')); wipeCanvas($('fx-hand-shot'));
    ['fx-face-file', 'fx-hand-file'].forEach(function (id) { $(id).value = ''; });
    if (media.landmarker) { try { media.landmarker.close(); } catch (e) { } media.landmarker = null; }
    media.which = null; media.used = false;
  }
  function eraseAll() {
    wipeMedia();
    st.chosen = {}; st.suggested = {}; st.print = null; st.route = null;
    ['fx-face-parts', 'fx-hand-parts', 'fx-more-parts', 'fx-areas', 'fx-items', 'fx-print-pattern', 'fx-prints'].forEach(function (id) { $(id).innerHTML = ''; });
    $('fx-erased').textContent = ''; $('fx-face-status').textContent = '';
    ['fx-face', 'fx-hand', 'fx-more', 'fx-result'].forEach(function (id) { $(id).hidden = true; });
    $('fx-hero').hidden = false; $('fx-start').hidden = false; $('fx-consent').checked = false;
    window.scrollTo({ top: 0 });
  }
  window.addEventListener('pagehide', wipeMedia);
  document.addEventListener('visibilitychange', function () { if (document.hidden) stopCamera(); });

  /* ---------- Choosing features ---------- */
  function toggle(pid, oid, on) {
    var a = st.chosen[pid] = st.chosen[pid] || [];
    var i = a.indexOf(oid);
    if (on && i < 0) a.push(oid); if (!on && i >= 0) a.splice(i, 1);
  }
  function partBlock(p) {
    var fs = h('fieldset', 'pe-fieldset fx-part'); fs.id = 'fx-part-' + p.id;
    var lg = h('legend', null, cap(p.part)); lg.appendChild(h('small', null, ' · ' + p.book + ' ' + p.verse)); fs.appendChild(lg);
    var box = h('div', 'fx-chips');
    p.options.forEach(function (o) {
      var b = h('button', 'pe-ask-chip fx-chip', o.option.split(':')[0] + (o.option.indexOf(':') > 0 ? ': ' + o.option.split(':')[1].trim() : ''));
      b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.dataset.part = p.id; b.dataset.opt = o.id;
      b.addEventListener('click', function () { var on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); toggle(p.id, o.id, on); });
      box.appendChild(b);
    });
    fs.appendChild(box);
    return fs;
  }
  function renderParts() {
    var face = S.partsFor(D, st.set, 'face'), hand = S.partsFor(D, st.set, 'hand').concat(S.partsFor(D, st.set, 'thumb')), more = S.partsFor(D, st.set, 'question');
    [['fx-face-parts', face], ['fx-hand-parts', hand], ['fx-more-parts', more]].forEach(function (x) { var el = $(x[0]); el.innerHTML = ''; x[1].forEach(function (p) { el.appendChild(partBlock(p)); }); });
    $('fx-hand-which').textContent = st.set === 'men' ? 'Brihat Samhita reads the right hand of a man: use your right hand.' : st.set === 'women' ? 'Brihat Samhita reads the left hand of a woman: use your left hand.' : 'Brihat Samhita reads the right hand of a man and the left hand of a woman; use the hand you prefer.';
    // Thumb print pattern: named only, no reading attached
    var pr = $('fx-prints'); pr.innerHTML = '';
    var DRAW = {
      loop: '<path d="M14 46 C14 18 46 18 46 46 M20 46 C20 26 40 26 40 46 M26 46 C26 34 34 34 34 46" />',
      whorl: '<circle cx="30" cy="32" r="18"/><circle cx="30" cy="32" r="11"/><circle cx="30" cy="32" r="4"/>',
      arch: '<path d="M6 46 C20 26 40 26 54 46 M6 38 C20 18 40 18 54 38 M10 30 C22 14 38 14 50 30" />',
      composite: '<path d="M12 40 C12 20 30 20 30 32 C30 44 48 44 48 24 M18 40 C18 28 26 28 26 34 M34 26 C34 34 42 34 42 26" />'
    };
    D.thumb_patterns.types.forEach(function (t) {
      var b = h('button', 'fx-print'); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
      b.innerHTML = '<svg viewBox="0 0 60 60" width="56" height="56" aria-hidden="true" fill="none" stroke="#f0d58d" stroke-width="2.2">' + DRAW[t.name] + '</svg>';
      b.appendChild(h('b', null, cap(t.name))); b.appendChild(h('span', null, t.note));
      b.addEventListener('click', function () {
        var on = b.getAttribute('aria-pressed') !== 'true';
        [].forEach.call(pr.querySelectorAll('.fx-print'), function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', String(on)); st.print = on ? t.name : null;
      });
      pr.appendChild(b);
    });
    $('fx-print-note').textContent = D.thumb_patterns.explainer;
  }
  function markSuggestions() {
    var n = 0;
    Object.keys(st.suggested).forEach(function (pid) {
      st.suggested[pid].forEach(function (oid) {
        var b = document.querySelector('.fx-chip[data-part="' + pid + '"][data-opt="' + oid + '"]'); if (!b) return;
        b.classList.add('fx-sug'); b.setAttribute('aria-pressed', 'true'); toggle(pid, oid, true); n++;
        if (!b.querySelector('.fx-sug-key')) b.appendChild(h('span', 'fx-sug-key', "camera's suggestion"));
      });
    });
    return n;
  }

  /* ---------- Camera and photos ---------- */
  function startCamera(facing, snapId, status) {
    stopCamera();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { status('This browser cannot open the camera here. You can choose a photo instead, or simply tap what matches.'); return; }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false }).then(function (s) {
      media.stream = s; var v = $('fx-video'); v.srcObject = s; v.hidden = false;
      var box = facing === 'user' ? $('fx-cam-face') : $('fx-cam-hand'); box.insertBefore(v, box.querySelector('.pe-actions'));
      // "Take the picture" appears only once the camera is really delivering pictures
      var ready = function () { if (v.videoWidth && media.stream === s) { $(snapId).hidden = false; status(''); } };
      v.onloadeddata = ready; v.onplaying = ready;
      v.play().catch(function () { }); ready();
    }, function () { status('The camera could not be opened (permission was not given, or there is no camera). You can choose a photo instead, or simply tap what matches.'); });
  }
  function drawTo(canvas, src, w, hgt) {
    var scale = Math.min(1, 960 / Math.max(w, hgt));
    canvas.width = Math.round(w * scale); canvas.height = Math.round(hgt * scale);
    canvas.getContext('2d').drawImage(src, 0, 0, canvas.width, canvas.height); canvas.hidden = false; media.used = true;
  }
  function snap(canvasId) {
    var v = $('fx-video'); if (!media.stream || !v.videoWidth) return false;
    drawTo($(canvasId), v, v.videoWidth, v.videoHeight);
    stopCamera();                                  // the camera stops the moment the picture is taken
    return true;
  }
  function fromFile(input, canvasId, then) {
    var f = input.files && input.files[0]; if (!f) return;
    createImageBitmap(f).then(function (bm) { drawTo($(canvasId), bm, bm.width, bm.height); bm.close(); input.value = ''; then(); },
      function () { input.value = ''; });
  }
  function faceStatus(t) { $('fx-face-status').textContent = t; }
  function loadModel() {
    if (media.landmarker) return Promise.resolve(media.landmarker);
    faceStatus('Getting the face reader ready: about 20 MB the first time, then it works offline…');
    var base = '/assets/vendor/mediapipe/';
    return import(base + 'vision_bundle.mjs').then(function (V) {
      return V.FilesetResolver.forVisionTasks(base + 'wasm').then(function (fs) {
        var opts = function (d) { return { baseOptions: { modelAssetPath: base + 'face_landmarker.task', delegate: d }, runningMode: 'IMAGE', numFaces: 1 }; };
        return V.FaceLandmarker.createFromOptions(fs, opts('GPU')).catch(function () { return V.FaceLandmarker.createFromOptions(fs, opts('CPU')); });
      });
    }).then(function (lm) { media.landmarker = lm; return lm; });
  }
  function readFace() {
    var c = $('fx-face-shot');
    loadModel().then(function (lm) {
      var res = lm.detect(c), pts = res && res.faceLandmarks && res.faceLandmarks[0];
      var m = pts ? S.measure(pts, c.width, c.height) : null;
      res = null; pts = null;                                      // landmark points dropped at once
      var found = !!m;
      st.suggested = m ? S.suggest(D, m, st.set) : {};
      m = null;                                                    // measurements dropped once the suggestions are made
      var n = markSuggestions();
      faceStatus(!found ? 'No face was found in the picture. Try again facing the camera in good light, or simply tap what matches.'
        : !n ? 'Your face was measured on this device. None of the proportions the camera can judge stands out, so nothing is suggested: please tap what matches.'
        : n + ' suggestion' + (n > 1 ? 's' : '') + ' from the camera are marked below. Please check them, and tap anything else that matches.');
    }, function () { faceStatus(navigator.onLine ? 'The face reader could not start on this device. Please tap what matches.' : 'The face reader needs the internet once, to fetch it (about 20 MB); after that it works offline. For now, please tap what matches.'); });
  }

  /* ---------- The reading ---------- */
  function make() {
    var n = Object.keys(st.chosen).reduce(function (a, k) { return a + st.chosen[k].length; }, 0);
    if (!n && !st.print) return err('fx-make-err', 'Please tap at least one feature that matches you.');
    err('fx-make-err', '');
    var hadMedia = media.used || !!media.stream;
    wipeMedia();                                                   // self-destruct: photos, cameras and measurements go first
    var R = S.reading(D, st.chosen, st.level);
    $('fx-erased').textContent = hadMedia ? 'Your photos and face measurements have been erased from this page.' : 'No photo was used.';
    var ar = $('fx-areas'); ar.innerHTML = '';
    R.areas.forEach(function (a) { var d = h('div', 'fx-area'); d.appendChild(h('b', null, cap(a.name))); d.appendChild(h('span', null, (a.plus ? a.plus + ' favourable' : '') + (a.plus && a.minus ? ' · ' : '') + (a.minus ? a.minus + (st.level === 'reserved' ? ' to nurture' : ' not') : ''))); ar.appendChild(d); });
    var it = $('fx-items'); it.innerHTML = '';
    if (R.items.length) it.appendChild(h('p', null, S.FRAME));
    [['face', 'Face'], ['hand', 'Palm and hand'], ['thumb', 'Thumb'], ['question', 'Voice and skin']].forEach(function (g) {
      var xs = R.items.filter(function (x) { return x.kind === g[0]; }); if (!xs.length) return;
      it.appendChild(h('h3', 'pe-rd-h', g[1])); var ul = h('ul', 'fx-list'); xs.forEach(function (x) { ul.appendChild(h('li', x.polarity === '+' ? 'good' : x.polarity === '-' ? 'mixed' : '', x.text)); }); it.appendChild(ul);
    });
    if (!R.items.length) it.appendChild(h('p', 'pe-rd-note', 'At this level, the features you chose carry no reading to show.'));
    var pp = $('fx-print-pattern'); pp.innerHTML = '';
    if (st.print) { pp.appendChild(h('h3', 'pe-rd-h', 'Thumb print')); pp.appendChild(h('p', null, 'Your thumb print: ' + st.print + '. ' + D.thumb_patterns.explainer)); }
    ['fx-face', 'fx-hand', 'fx-more', 'fx-start'].forEach(function (id) { $(id).hidden = true; });
    $('fx-result').hidden = false; $('fx-hero').hidden = true; window.scrollTo({ top: 0 });
  }

  /* ---------- Start ---------- */
  function begin(route) {
    if (!$('fx-consent').checked) return err('fx-start-err', 'Please confirm that this is your own face and hand and that you are 18 or older.');
    var lv = radio('fx-level') || 'reserved';
    if (lv === 'candid' && !$('fx-candid-ok').checked) return err('fx-start-err', 'Please read the Candid warning and tick it, or choose Reserved.');
    if (lv === 'explicit' && !$('fx-explicit-ok').checked) return err('fx-start-err', 'Please read the whole Explicit warning and tick it, or choose Reserved.');
    err('fx-start-err', '');
    st.set = radio('fx-set') || 'both'; st.level = radio('fx-level') || 'reserved'; st.route = route; st.chosen = {}; st.suggested = {}; st.print = null;
    renderParts();
    $('fx-cam-face').hidden = route !== 'camera'; $('fx-cam-hand').hidden = route !== 'camera';
    $('fx-start').hidden = true; $('fx-face').hidden = false; $('fx-hand').hidden = false; $('fx-more').hidden = false;
    $('fx-face').scrollIntoView({ block: 'start' });
  }
  function setup() {
    [].forEach.call(document.querySelectorAll('input[name="fx-level"]'), function (r) { r.addEventListener('change', function () { $('fx-warn-candid').hidden = this.value !== 'candid'; $('fx-warn-explicit').hidden = this.value !== 'explicit'; }); });
    wipeCanvas($('fx-face-shot')); wipeCanvas($('fx-hand-shot'));   // empty from the start (a new canvas is 300 pixels wide)
    $('fx-go-camera').addEventListener('click', function () { begin('camera'); });
    $('fx-go-manual').addEventListener('click', function () { begin('manual'); });
    $('fx-face-start').addEventListener('click', function () { startCamera('user', 'fx-face-snap', faceStatus); loadModel().then(function () { faceStatus('Ready. Look at the camera in good light, then take the picture.'); }, function () { }); });
    $('fx-face-snap').addEventListener('click', function () { if (snap('fx-face-shot')) readFace(); });
    $('fx-face-file').addEventListener('change', function () { fromFile(this, 'fx-face-shot', readFace); });
    $('fx-hand-start').addEventListener('click', function () { startCamera('environment', 'fx-hand-snap', function (t) { $('fx-hand-which').textContent = t || $('fx-hand-which').textContent; }); });
    $('fx-hand-snap').addEventListener('click', function () { snap('fx-hand-shot'); });
    $('fx-hand-file').addEventListener('change', function () { fromFile(this, 'fx-hand-shot', function () { }); });
    $('fx-make').addEventListener('click', make);
    $('fx-erase-1').addEventListener('click', eraseAll); $('fx-erase-2').addEventListener('click', eraseAll);
    $('fx-pdf').addEventListener('click', function () { window.print(); });
    fetch('/prophecy/data/samudrika.json').then(function (r) { return r.json(); }).then(function (d) { D = d; }, function () { err('fx-start-err', 'The rules could not be loaded. Please reload the page.'); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup); else setup();
  // For the tests: whether any picture, camera or measurement is still held by the page.
  window.OOWFeaturesHeld = function () { return { stream: !!media.stream, faceCanvas: $('fx-face-shot').width, handCanvas: $('fx-hand-shot').width, landmarker: !!media.landmarker, video: !!$('fx-video').srcObject }; };
})();
