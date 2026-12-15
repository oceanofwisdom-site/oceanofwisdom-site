/* oceanofwisdom.site · Astrology Engine · readings saved on the visitor's own device, locked with their passcode.
   Nothing is ever sent anywhere: there is no account and no server. A saved reading keeps only the answers
   to the questionnaire (never the report, the intention, photos or anything else), encrypted in the browser
   with AES-256-GCM. The key is derived from the visitor's passcode with PBKDF2-SHA-256 (310,000 rounds,
   a fresh random salt per save), so without the passcode the saved answers cannot be read, by anyone.
   If the passcode is forgotten, the saved reading cannot be recovered; it can only be deleted. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.OOWVault = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var KEY = 'oowEngine.saved', ITER = 310000, MAX = 10, MIN_PASS = 6;
  var cryptoApi = (typeof globalThis !== 'undefined' && globalThis.crypto) || (typeof self !== 'undefined' && self.crypto);
  var subtle = cryptoApi && cryptoApi.subtle;

  function b64(buf) { var s = '', b = new Uint8Array(buf); for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s); }
  function unb64(s) { var bin = atob(s), b = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i); return b; }
  function rand(n) { var a = new Uint8Array(n); cryptoApi.getRandomValues(a); return a; }

  function available() { return !!(subtle && cryptoApi.getRandomValues); }
  function deriveKey(pass, salt, iter) {
    return subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']).then(function (base) {
      return subtle.deriveKey({ name: 'PBKDF2', salt: salt, iterations: iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    });
  }
  // Lock an object with a passcode: { v, iter, salt, iv, ct }, all base64; nothing readable in it.
  function lock(obj, pass) {
    if (!available()) return Promise.reject(new Error('This browser cannot encrypt.'));
    if (!pass || pass.length < MIN_PASS) return Promise.reject(new Error('Please choose a passcode of at least ' + MIN_PASS + ' characters.'));
    var salt = rand(16), iv = rand(12);
    return deriveKey(pass, salt, ITER).then(function (key) {
      return subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, new TextEncoder().encode(JSON.stringify(obj)));
    }).then(function (ct) { return { v: 1, iter: ITER, salt: b64(salt), iv: b64(iv), ct: b64(ct) }; });
  }
  // Unlock: resolves to the object, or rejects if the passcode is wrong (AES-GCM refuses to decrypt).
  function unlock(box, pass) {
    if (!available()) return Promise.reject(new Error('This browser cannot decrypt.'));
    return deriveKey(pass || '', unb64(box.salt), box.iter || ITER).then(function (key) {
      return subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, key, unb64(box.ct));
    }).then(function (pt) { return JSON.parse(new TextDecoder().decode(pt)); }, function () { throw new Error('That passcode does not open this reading.'); });
  }

  // Storage on this device only. Each entry shows only when it was saved: no name, date of birth or place.
  function store() { try { return typeof localStorage !== 'undefined' ? localStorage : null; } catch (e) { return null; } }
  function list() { var s = store(); if (!s) return []; try { var a = JSON.parse(s.getItem(KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function write(a) { var s = store(); if (!s) throw new Error('This browser does not allow saving (private mode?).'); if (a.length) s.setItem(KEY, JSON.stringify(a)); else s.removeItem(KEY); }
  function save(obj, pass, now) {
    var a = list(); if (a.length >= MAX) return Promise.reject(new Error('This phone already holds ' + MAX + ' saved readings. Please delete one first.'));
    return lock(obj, pass).then(function (box) {
      var e = { id: b64(rand(9)).replace(/[^A-Za-z0-9]/g, ''), savedAt: now || Date.now(), box: box };
      a.push(e); write(a); return e;
    });
  }
  function open(id, pass) { var e = list().filter(function (x) { return x.id === id; })[0]; return e ? unlock(e.box, pass) : Promise.reject(new Error('That saved reading is no longer on this phone.')); }
  function remove(id) { write(list().filter(function (x) { return x.id !== id; })); }
  function clear() { write([]); }

  return { available: available, lock: lock, unlock: unlock, list: list, save: save, open: open, remove: remove, clear: clear, KEY: KEY, MIN_PASS: MIN_PASS, MAX: MAX };
});
