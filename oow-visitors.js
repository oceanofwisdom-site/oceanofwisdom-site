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

  // ── Behind the scenes: how many visits are people and how many are bots (since 14 Dec 2026) ──
  // Not shown anywhere on the site; the owner reads the totals from the database (stats/split).
  // Only on the real site, once per browser session, alongside the public total:
  //  - visits:    every visit counted in the public total from now on
  //  - botAgents: visits from a known bot, crawler, link previewer or automated browser
  //  - people:    visits where someone scrolled, tapped, clicked or pressed a key (bots rarely do)
  // visits − people − botAgents = visits that did nothing (quiet bots, or people who left at once).
  var SPLIT_BOT = /bot|crawl|spider|slurp|mediapartners|headless|lighthouse|pagespeed|gtmetrix|pingdom|uptime|monitor|preview|prerender|facebookexternalhit|facebot|embedly|whatsapp|vkshare|quora link|outbrain|python|curl|wget|java\/|okhttp|axios|node-fetch|go-http|libwww|httpclient|phantom|puppeteer|playwright|selenium|scrapy|semrush|ahrefs|mj12|petalbot|bytespider|claude|anthropic|perplexity|ccbot|bingpreview|google-|googleother|feedfetcher/i;
  function splitVisit(db) {
    if (!/(^|\.)oceanofwisdom\.site$/.test(location.hostname)) return;
    function add(k) { db.ref('stats/split/' + k).transaction(function (c) { return (c || 0) + 1; }); }
    add('visits');
    if (navigator.webdriver || SPLIT_BOT.test(navigator.userAgent || '')) { add('botAgents'); return; }
    var EV = ['scroll', 'pointerdown', 'touchstart', 'keydown', 'wheel'], done = false;
    function person(e) {
      if (done || (e && e.isTrusted === false)) return;
      done = true;
      EV.forEach(function (t) { window.removeEventListener(t, person, true); });
      add('people');
    }
    EV.forEach(function (t) { window.addEventListener(t, person, { capture: true, passive: true }); });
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
        splitVisit(db);
      }
      db.ref('stats/totalVisits').on('value', function (snap) {
        show('total', snap.val() || 0, badge);
      });

      // Online now — real presence via onDisconnect.
      var meRef = db.ref('presence').push();
      db.ref('.info/connected').on('value', function (s) {
        if (s.val()) { meRef.onDisconnect().remove(); meRef.set(Date.now()); }
      });
      db.ref('presence').on('value', function (snap) {
        show('online', snap.numChildren(), badge);
      });
    } catch (e) { /* silent — never break the page over a counter */ }
  }).catch(function () { /* offline or blocked → no badge */ });
})();
