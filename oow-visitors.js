/* oceanofwisdom.site — live + total visitor counter (from 14 Dec 2026: real clicks only).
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

  // ── The owner's own devices ─────────────────────────────────────────
  // Opening any page once with ?owner-device=skip marks this browser as the owner's: from then on its visits
  // are not counted anywhere (not in the visits, not in "online", not in the people-and-bots tally).
  // ?owner-device=count takes the mark off. The mark lives only in this browser's storage, so clearing the
  // browser's data (or a private tab) removes it. Nothing is sent anywhere when the mark is set.
  var OWNER_KEY = 'oow_owner_device';
  var ownerNote = '';
  try {
    var q = new URLSearchParams(location.search), od = q.get('owner-device');
    if (od === 'skip') { localStorage.setItem(OWNER_KEY, '1'); ownerNote = 'Done. Visits from this browser are no longer counted.'; }
    else if (od === 'count') { localStorage.removeItem(OWNER_KEY); ownerNote = 'Done. Visits from this browser are counted again.'; }
    if (od) { q.delete('owner-device'); var qs = q.toString(); history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash); }
  } catch (e) {}
  var ownerDevice = false;
  try { ownerDevice = localStorage.getItem(OWNER_KEY) === '1'; } catch (e) {}
  if (ownerNote) {
    var showNote = function () {
      var n = document.createElement('div');
      n.setAttribute('role', 'status');
      n.textContent = ownerNote;
      n.style.cssText = 'position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:99999;background:#fcf9f0;color:#3b2f1e;border:1px solid #cb9c2a;border-radius:12px;padding:10px 16px;font:15px/1.4 system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.15);max-width:calc(100vw - 32px)';
      document.body.appendChild(n);
      setTimeout(function () { n.remove(); }, 6000);
    };
    if (document.body) showNote(); else document.addEventListener('DOMContentLoaded', showNote, { once: true });
  }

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
      '<span class="ov-total" id="ov-total">—</span> visits since 14 Dec 2026';
    b.title = 'A visit is counted once per browser session, and only when someone clicks, taps or types on a page; known bots are left out.';
    b.hidden = true;
    document.body.appendChild(b);
    return b;
  }

  var BASE = 66881; // stats/totalVisits when counting changed to real clicks only (14 Dec 2026)

  // ── Behind the scenes, for the owner only (not shown on the site, and not readable by the public): stats/split ──
  //  - visits:    every visit on the real site (once per browser session)
  //  - botAgents: visits from a known bot, crawler, link previewer or automated browser
  //  - people:    visits where someone clicked, tapped or pressed a key (these are the visits the site counts)
  // visits − people − botAgents = visits with no click (quiet bots, or people who only read or left at once).
  var BOT = /bot|crawl|spider|slurp|mediapartners|headless|lighthouse|pagespeed|gtmetrix|pingdom|uptime|monitor|preview|prerender|facebookexternalhit|facebot|embedly|whatsapp|vkshare|quora link|outbrain|python|curl|wget|java\/|okhttp|axios|node-fetch|go-http|libwww|httpclient|phantom|puppeteer|playwright|selenium|scrapy|semrush|ahrefs|mj12|petalbot|bytespider|claude|anthropic|perplexity|ccbot|bingpreview|google-|googleother|feedfetcher/i;
  function watchVisit(db) {
    if (!/(^|\.)oceanofwisdom\.site$/.test(location.hostname)) return; // test runs and local copies never count
    if (ownerDevice) return; // the owner's own browser: never counted
    function add(path) { db.ref(path).transaction(function (c) { return (c || 0) + 1; }); }
    // The people-and-bots tally is locked: the site may only add one to it and cannot read it back,
    // so it is counted with a server-side +1 that needs no read (database.rules.json).
    function tally(k) { db.ref('stats/split/' + k).set(firebase.database.ServerValue.increment(1)); }
    var counted = false;
    try { counted = !!sessionStorage.getItem('oow_click_counted'); } catch (e) {}
    var bot = !!navigator.webdriver || BOT.test(navigator.userAgent || '');
    if (!counted) {
      try { if (!sessionStorage.getItem('oow_split_seen')) { sessionStorage.setItem('oow_split_seen', '1'); tally('visits'); if (bot) tally('botAgents'); } } catch (e) {}
    }
    if (bot) return;
    var EV = ['pointerdown', 'touchstart', 'keydown', 'click'], done = false;
    function person(e) {
      if (done || !e || e.isTrusted !== true) return;
      done = true;
      EV.forEach(function (t) { window.removeEventListener(t, person, true); });
      if (!counted) {
        try { sessionStorage.setItem('oow_click_counted', '1'); } catch (err) {}
        add('stats/totalVisits');
        tally('people');
      }
      var meRef = db.ref('presence').push();
      db.ref('.info/connected').on('value', function (st) {
        if (st.val()) { meRef.onDisconnect().remove(); meRef.set(Date.now()); }
      });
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

      // Visits: from 14 Dec 2026, a visit counts only when a person clicks, taps or presses a key on the page,
      // on the real site, in a browser that is not a known bot or automated browser; once per browser session.
      // The database total still holds the old count (bots, link previews and the site's own test runs included),
      // so the site shows only what was added after BASE, the total at the moment the change went live.
      db.ref('stats/totalVisits').on('value', function (snap) {
        show('total', Math.max(0, (snap.val() || 0) - BASE), badge);
      });
      // Online now: only people who have clicked, tapped or typed on the page they have open.
      db.ref('presence').on('value', function (snap) {
        show('online', snap.numChildren(), badge);
      });
      watchVisit(db);
    } catch (e) { /* silent — never break the page over a counter */ }
  }).catch(function () { /* offline or blocked → no badge */ });
})();
