// Readings locked on the visitor's own device. Run: node prophecy/tests/vault_test.js
const V = require('../js/vault.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
// A stand-in for the browser's localStorage
const mem = {}; global.localStorage = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } };
const answers = { name: 'Testname Visitor', date: '1990-02-20', time: '06:30', acc: '0', place: { city: 'Madurai', lat: 9.92, lon: 78.12, tz: 'Asia/Kolkata' }, gender: 'male', status: 'single', level: 'candid', remedies: false };

(async () => {
  ok(V.available(), 'the encryption API is available');
  const box = await V.lock(answers, 'lotus-2026');
  const raw = JSON.stringify(box);
  ok(box.v === 1 && box.iter >= 310000 && box.salt && box.iv && box.ct, 'a locked box carries only version, rounds, salt, IV and ciphertext');
  ok(!/Testname|Madurai|1990|06:30|Asia|candid|male/.test(raw), 'nothing readable in the locked box: no name, place, date, time, gender or level');
  ok(JSON.stringify(await V.unlock(box, 'lotus-2026')) === JSON.stringify(answers), 'the right passcode opens it exactly');
  let wrong = null; try { await V.unlock(box, 'lotus-2025'); } catch (e) { wrong = e.message; }
  ok(/does not open/.test(wrong || ''), 'a wrong passcode is refused: ' + wrong);
  const box2 = await V.lock(answers, 'lotus-2026');
  ok(box2.salt !== box.salt && box2.iv !== box.iv && box2.ct !== box.ct, 'each save uses a fresh salt and IV, so two saves of the same answers look different');
  let short = null; try { await V.lock(answers, '12345'); } catch (e) { short = e.message; }
  ok(/at least 6/.test(short || ''), 'a passcode shorter than six characters is refused');

  // Storage on the device
  const e1 = await V.save(answers, 'lotus-2026', Date.UTC(2026, 11, 9, 13));
  const e2 = await V.save(Object.assign({}, answers, { name: 'Second Person' }), 'another-code');
  ok(V.list().length === 2 && Object.keys(e1).sort().join() === 'box,id,savedAt', 'two readings saved; each entry is only an id, the time saved and the locked box');
  ok(!/Testname|Second Person|Madurai|1990/.test(mem[V.KEY]), 'the device storage holds nothing readable');
  ok((await V.open(e2.id, 'another-code')).name === 'Second Person', 'each saved reading opens with its own passcode');
  let cross = null; try { await V.open(e2.id, 'lotus-2026'); } catch (e) { cross = e.message; }
  ok(!!cross, 'one person\'s passcode does not open another\'s reading');
  V.remove(e1.id);
  ok(V.list().length === 1 && V.list()[0].id === e2.id, 'deleting one leaves the other');
  V.clear();
  ok(V.list().length === 0 && !(V.KEY in mem), '"Delete all" leaves nothing behind in storage');
  for (let i = 0; i < V.MAX; i++) await V.save(answers, 'lotus-2026');
  let full = null; try { await V.save(answers, 'lotus-2026'); } catch (e) { full = e.message; }
  ok(/already holds/.test(full || ''), 'at most ' + V.MAX + ' saved readings on one phone');
  V.clear();
  console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); process.exit(fails ? 1 : 0);
})();
