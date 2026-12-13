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

  // Count only real visitors on the live site: not automated test browsers, not copies of the site on other
  // addresses, and not the owner's own browser once he opens any page with ?owner=1 (undo with ?owner=0).
  try {
    var q = new URLSearchParams(location.search).get('owner');
    if (q === '1') localStorage.setItem('oow_owner', '1');
    if (q === '0') localStorage.removeItem('oow_owner');
  } catch (e) {}
  var isOwner = false; try { isOwner = localStorage.getItem('oow_owner') === '1'; } catch (e) {}
  var countMe = /(^|\.)oceanofwisdom\.site$/.test(location.hostname) && !navigator.webdriver && !isOwner;

  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = src; s.onload = res; s.onerror = rej;
      document.head.appendChild(s);
    });
  }
  function fmt(n) { try { return (n || 0).toLocaleString(); } catch (e) { return String(n || 0); } }
  // Fill every copy of a number: the corner badge and any panel on the page marked data-ov="online" or data-ov="total"
  // (the home page shows them large). The page hears an 'oow-visitors' event once a number is in.
  function show(kind, n, badge) {
    var el = document.getElementById('ov-' + kind);
    if (el) el.textContent = fmt(n);
    [].forEach.call(document.querySelectorAll('[data-ov="' + kind + '"]'), function (x) { x.textContent = fmt(n); });
    badge.hidden = false;
    try { window.dispatchEvent(new CustomEvent('oow-visitors', { detail: { kind: kind, value: n } })); } catch (e) {}
  }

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
      if (countMe && !sessionStorage.getItem('oow_counted')) {
        db.ref('stats/totalVisits').transaction(function (c) { return (c || 0) + 1; });
        sessionStorage.setItem('oow_counted', '1');
      }
      db.ref('stats/totalVisits').on('value', function (snap) {
        show('total', snap.val() || 0, badge);
      });

      // Online now — real presence via onDisconnect.
      if (countMe) {
        var meRef = db.ref('presence').push();
        db.ref('.info/connected').on('value', function (s) {
          if (s.val()) { meRef.onDisconnect().remove(); meRef.set(Date.now()); }
        });
      }
      db.ref('presence').on('value', function (snap) {
        show('online', snap.numChildren(), badge);
      });
    } catch (e) { /* silent — never break the page over a counter */ }
  }).catch(function () { /* offline or blocked → no badge */ });
})();
