/* oceanofwisdom.site · Astrology Engine · works offline, installs like an app.
   On the engine pages: registers the site's service worker, asks it to keep the engine's own files on this
   device (about 3 MB, once; the Indian village lists stay online), shows whether the engine is ready to use offline, and offers "Install the app"
   (or, on iPhone and iPad, how to add it to the Home Screen). Nothing about the visitor is stored or sent. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function say(state) {
    var el = $('pe-offline'); if (!el) return;
    var T = {
      preparing: 'Getting ready to work offline…',
      ready: 'Ready to use offline: switch off your internet and try it',
      offline: 'You are offline: the engine still works',
      failed: 'Works offline after one full visit with internet',
      unsupported: 'Open in Chrome, Safari, Edge or Firefox to use it offline'
    };
    el.setAttribute('data-state', state);
    var t = el.querySelector('span'); if (t) t.textContent = T[state] || '';
  }
  function standalone() { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true; }
  function ios() { return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }

  function keepFiles(reg) {
    var sw = reg.active || reg.waiting || reg.installing;
    if (!sw) return;
    var ch = new MessageChannel(), done = false;
    ch.port1.onmessage = function (e) { done = true; say(e.data && e.data.ok ? (navigator.onLine ? 'ready' : 'offline') : 'failed'); };
    sw.postMessage({ type: 'cache-engine' }, [ch.port2]);
    setTimeout(function () { if (!done) say(navigator.onLine ? 'failed' : 'offline'); }, 60000);
  }

  function setup() {
    if (!('serviceWorker' in navigator) || !window.caches) { say('unsupported'); return; }
    say(navigator.onLine ? 'preparing' : 'offline');
    navigator.serviceWorker.register('/sw.js').catch(function () { say('failed'); });
    navigator.serviceWorker.ready.then(function (reg) { if (navigator.onLine) keepFiles(reg); });
    window.addEventListener('offline', function () { say('offline'); });
    window.addEventListener('online', function () { navigator.serviceWorker.ready.then(keepFiles); });

    // Install the app
    var btn = $('pe-install'), tip = $('pe-install-tip'), deferred = null;
    if (standalone()) { if (tip) { tip.textContent = 'You are using the Astrology Engine as an app.'; tip.hidden = false; } return; }
    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault(); deferred = e;
      if (btn) btn.hidden = false;
    });
    if (btn) btn.addEventListener('click', function () {
      if (!deferred) return;
      deferred.prompt();
      deferred.userChoice.then(function () { deferred = null; btn.hidden = true; });
    });
    window.addEventListener('appinstalled', function () { if (btn) btn.hidden = true; if (tip) { tip.textContent = 'Installed: open the Astrology Engine from your home screen.'; tip.hidden = false; } });
    if (ios() && tip) { tip.textContent = 'On iPhone or iPad: tap the Share button, then "Add to Home Screen", to use it like an app.'; tip.hidden = false; }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup); else setup();
})();
