// The engine works offline: every file it needs is kept by the service worker. Run: node prophecy/tests/offline_test.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..', '..');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

// The service worker's lists, read by running its top part
const swSrc = read('sw.js');
const sandbox = { self: { addEventListener() {} }, caches: {}, fetch() {}, URL, Response: {} };
vm.runInNewContext(swSrc + ';this.__E = ENGINE_ASSETS; this.__C = CORE_ASSETS; this.__V = CACHE_VERSION;', sandbox);
const E = sandbox.__E, CORE = sandbox.__C, keep = new Set(E.concat(CORE));
ok(Array.isArray(E) && E.length > 40, 'the service worker lists the engine\'s files (' + E.length + ')');

// Every same-site file the two engine pages load
const need = new Set();
for (const page of ['prophecy/index.html', 'prophecy/match.html', 'prophecy/features.html']) {
  const s = read(page);
  for (const m of s.matchAll(/<(?:script|img|link)\b[^>]*?(?:src|href)="(\/[^"#?]*)"/g)) {
    const u = m[1];
    if (/rel="canonical"/.test(m[0])) continue;
    need.add(u);
  }
}
// Files the scripts and styles load themselves
for (const f of fs.readdirSync(path.join(ROOT, 'prophecy/js'))) {
  for (const m of read('prophecy/js/' + f).matchAll(/['"](\/prophecy\/data\/[^'"]+\.json)['"]/g)) need.add(m[1]);
}
for (const m of read('assets/sky/planets.css').matchAll(/url\(['"]?(?:\.\/)?planets\/([^'")]+)['"]?\)/g)) need.add('/assets/sky/planets/' + m[1]);
for (const f of fs.readdirSync(path.join(ROOT, 'assets/sky/planets'))) need.add('/assets/sky/planets/' + f);
const missing = [...need].filter(u => !keep.has(u) && !(u.endsWith('/') && keep.has(u)));
ok(missing.length === 0, 'every file the engine and Match pages load is kept for offline use' + (missing.length ? ': missing ' + missing.join(', ') : ''));

// Every listed file exists and is published (not left out by _config.yml)
const cfg = read('_config.yml'), excl = [...cfg.matchAll(/^\s*-\s*(.+)$/gm)].map(m => m[1].trim());
const gone = E.filter(u => { const f = u.endsWith('/') ? u + 'index.html' : u; return !fs.existsSync(path.join(ROOT, f)); });
ok(gone.length === 0, 'every listed file exists' + (gone.length ? ': ' + gone.join(', ') : ''));
const hidden = E.filter(u => excl.some(x => u.slice(1).startsWith(x.replace(/\/$/, '') + (x.endsWith('/') ? '/' : '')) || u.slice(1) === x));
ok(hidden.length === 0, 'no listed file is left out of the published site' + (hidden.length ? ': ' + hidden.join(', ') : ''));
const kb = E.reduce((a, u) => { const f = u.endsWith('/') ? u + 'index.html' : u; return a + (fs.existsSync(path.join(ROOT, f)) ? fs.statSync(path.join(ROOT, f)).size : 0); }, 0) / 1024;
ok(kb < 4096, 'the offline download stays small: ' + Math.round(kb) + ' KB');

// The worker never handles photos or anything a visitor sends
ok(/if \(request\.method !== 'GET'\) return;/.test(swSrc), 'only GET requests are handled (nothing a visitor sends is ever stored)');
ok(/url\.protocol !== 'https:' && url\.protocol !== 'http:'\) return;/.test(swSrc), 'blob: and data: addresses (photos, generated files) are never handled');
ok(/k !== ENGINE_CACHE/.test(swSrc), 'the engine\'s offline copy survives the worker\'s clean-up');

// The app manifest
const M = JSON.parse(read('prophecy/manifest.webmanifest'));
ok(M.start_url.startsWith(M.scope) && M.display === 'standalone' && M.name && M.short_name.length <= 15, 'the engine installs as its own app, opening on the engine');
ok(M.icons.every(i => fs.existsSync(path.join(ROOT, i.src))) && M.icons.some(i => i.purpose === 'maskable'), 'its icons exist, including maskable ones');
ok(['prophecy/index.html', 'prophecy/match.html', 'prophecy/features.html'].every(p => /rel="manifest" href="\/prophecy\/manifest\.webmanifest"/.test(read(p)) && /\/prophecy\/js\/offline\.js/.test(read(p))), 'all three engine pages link the app manifest and the offline script');
console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); process.exit(fails ? 1 : 0);
