// Birthplace search (prophecy/js/places.js) over the real data files.
// Run: node prophecy/tests/places_test.js
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
global.fetch = url => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(JSON.parse(fs.readFileSync(path.join(ROOT, url), 'utf8'))) });
const PL = require('../js/places.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };

(async () => {
  const list = await PL.load();
  ok(list.length > 15000, `the main list holds ${list.length} places`);
  const kerala = list.filter(c => c.country === 'India' && c.prov === 'Kerala');
  ok(kerala.length > 400, `${kerala.length} towns in Kerala (there were 5)`);
  const pk = PL.search('Palakkad')[0];
  ok(pk && pk.city === 'Palakkad' && pk.prov === 'Kerala' && Math.abs(pk.lat - 10.77) < 0.05 && Math.abs(pk.lon - 76.65) < 0.05 && pk.tz === 'Asia/Kolkata', 'Palakkad, Kerala: 10.77 N, 76.65 E, Asia/Kolkata');
  ok(PL.search('Palghat')[0] === pk && PL.search('Trivandrum').some(c => c.city === 'Thiruvananthapuram') && PL.search('Calicut').some(c => c.prov === 'Kerala'), 'old names find the town: Palghat, Trivandrum, Calicut');
  ok(PL.search('Shoranur').some(c => c.prov === 'Kerala') && PL.search('Ottapalam').some(c => c.prov === 'Kerala'), 'accents are ignored: Shoranur finds Shōranūr; Ottapalam is listed');
  ok(PL.search('Mumbai')[0].city === 'Mumbai' && PL.search('London').some(c => c.country === 'United Kingdom'), 'the rest of the world is still there, biggest first');
  const v = await PL.villages('Kollengode');
  ok(v.some(c => c.city === 'Kollengode' && c.district === 'Palakkad' && c.prov === 'Kerala' && c.tz === 'Asia/Kolkata'), 'a village is found with its district: Kollengode, Palakkad district, Kerala');
  ok(PL.label(v[0]) === 'Kollengode, Palakkad district, Kerala, India', 'the label names the district so villages of the same name can be told apart');
  ok((await PL.villages('ko')).length === 0, 'villages are fetched only after three letters');
  const files = fs.readdirSync(path.join(ROOT, 'prophecy/data/places/in')), big = files.filter(f => fs.statSync(path.join(ROOT, 'prophecy/data/places/in', f)).size > 160000);
  ok(big.length === 0, `no village file is over 160 KB (${files.length} files)`);
  // Offline first, online later: a failed fetch is not remembered.
  const real = global.fetch; delete require.cache[require.resolve('../js/places.js')];
  const PL2 = require('../js/places.js'); global.fetch = () => Promise.reject(new Error('offline'));
  const off = await PL2.villages('Kollengode'); global.fetch = real;
  const on = await PL2.villages('Kollengode');
  ok(off.length === 0 && on.some(c => c.city === 'Kollengode'), 'villages load once the connection is back (a failed fetch is not cached)');
  console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); process.exit(fails ? 1 : 0);
})();
