// Obedience audit tool 4: turns NODE_V8_COVERAGE output into 'did this line run' per engine file.
// Turns V8 block coverage into "did this line run" for each engine file.
const fs = require('fs'), path = require('path');
const dir = process.argv[2], out = {};
for (const f of fs.readdirSync(dir)) {
  const j = JSON.parse(fs.readFileSync(path.join(dir, f)));
  for (const s of j.result) {
    if (!/prophecy\/js\//.test(s.url)) continue;
    const file = s.url.replace('file://', ''), src = fs.readFileSync(file, 'utf8');
    const lineStart = [0]; for (let i = 0; i < src.length; i++) if (src[i] === '\n') lineStart.push(i + 1);
    const ranges = []; s.functions.forEach(fn => fn.ranges.forEach(r => ranges.push(r)));
    const ran = [];
    for (let L = 0; L < lineStart.length; L++) {
      const a = lineStart[L], b = (lineStart[L + 1] || src.length) - 1;
      // a line ran if some position on it is covered by an innermost range with count > 0
      let any = false;
      for (let p = a; p <= b && !any; p += Math.max(1, Math.floor((b - a) / 8))) {
        let best = null; for (const r of ranges) if (r.startOffset <= p && p < r.endOffset && (!best || r.endOffset - r.startOffset < best.endOffset - best.startOffset)) best = r;
        if (best && best.count > 0) any = true;
      }
      ran.push(any);
    }
    out[path.relative(path.join(__dirname, '../..'), file)] = ran;
  }
}
fs.writeFileSync(path.join(process.env.OUT || '.', 'linecov.json'), JSON.stringify(out));
console.log(Object.keys(out).map(k => k + ' ' + out[k].filter(Boolean).length + '/' + out[k].length).join('\n'));
