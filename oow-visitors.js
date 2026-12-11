/* Ocean of Wisdom — live + total visitor counter.
   Powered by a free Firebase Realtime Database (no server to run).
   Paste your Firebase web config into CFG below. Until databaseURL is set,
   the badge does not appear and nothing on the site is affected. */
(function () {
  'use strict';

  // ── 1. PASTE YOUR FIREBASE CONFIG HERE ──────────────────────────────
  var CFG = {
    apiKey: "AIzaSyBXrX13NPmOD7HvWoulhPS5cvU-R3u5NCE",
    authDomain: "ocean-of-wisdom-10873.firebaseapp.com",
    databaseURL: "https://ocean-of-wisdom-10873-default-rtdb.firebaseio.com",
    projectId: "ocean-of-wisdom-10873"
  };
  // ────────────────────────────────────────────────────────────────────

  if (!CFG.databaseURL) return; // not configured yet → no badge, site unaffected

  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = src; s.onload = res; s.onerror = rej;
      document.head.appendChild(s);
    });
  }
  function fmt(n) { try { return (n || 0).toLocaleString(); } catch (e) { return String(n || 0); } }

  function makeBadge() {
    var b = document.createElement('div');
    b.id = 'oow-visitors'; b.className = 'oow-visitors'; b.setAttribute('aria-label', 'Visitor count');
    b.innerHTML = '<span class="ov-dot" aria-hidden="true"></span>' +
      '<span class="ov-online" id="ov-online">—</span> online' +
      '<span class="ov-sep">·</span>' +
      '<span class="ov-total" id="ov-total">—</span> visits';
    b.hidden = true;
    document.body.appendChild(b);
    return b;
  }

  // Load compat SDKs in dependency order: database-compat requires app-compat.
  loadScript('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js')
  .then(function () {
    return loadScript('https://www.gstatic.com/firebasejs/10.12.2/firebase-database-compat.js');
  }).then(function () {
    try {
      firebase.initializeApp(CFG);
      var db = firebase.database();
      // Shared with the "Was this useful?" box (ocean-global.js), so the page opens one database connection.
      window.OOWDB = db;
      try { window.dispatchEvent(new Event('oow-db')); } catch (e) {}
      var badge = makeBadge();

      // Total visits — count once per browser session.
      if (!sessionStorage.getItem('oow_counted')) {
        db.ref('stats/totalVisits').transaction(function (c) { return (c || 0) + 1; });
        sessionStorage.setItem('oow_counted', '1');
      }
      db.ref('stats/totalVisits').on('value', function (snap) {
        var el = document.getElementById('ov-total');
        if (el) el.textContent = fmt(snap.val() || 0);
        badge.hidden = false;
      });

      // Online now — real presence via onDisconnect.
      var meRef = db.ref('presence').push();
      db.ref('.info/connected').on('value', function (s) {
        if (s.val()) { meRef.onDisconnect().remove(); meRef.set(Date.now()); }
      });
      db.ref('presence').on('value', function (snap) {
        var el = document.getElementById('ov-online');
        if (el) el.textContent = fmt(snap.numChildren());
        badge.hidden = false;
      });
    } catch (e) { /* silent — never break the page over a counter */ }
  }).catch(function () { /* offline or blocked → no badge */ });
})();
