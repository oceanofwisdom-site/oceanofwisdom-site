// Every browser script of the engine must at least parse: a stray quote in one file silently stops the whole page.
// Run: node prophecy/tests/syntax_test.js
'use strict';
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '../js');
let fails = 0;
for (const f of fs.readdirSync(dir).filter(n => n.endsWith('.js')).sort()) {
  try { new Function(fs.readFileSync(path.join(dir, f), 'utf8')); console.log('PASS ' + f + ' parses'); }
  catch (e) { console.log('FAIL ' + f + ': ' + e.message); fails++; }
}
console.log(fails ? fails + ' FAILED' : 'ALL PASSED');
process.exit(fails ? 1 : 0);
