// Face, palm and thumb: what is published, and how it is read. Run: node prophecy/tests/samudrika_test.js
const fs = require('fs'), path = require('path');
const S = require('../js/samudrika.js'), D = require('../data/samudrika.json');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const all = JSON.stringify(D);

// 1. What is published
ok(D.parts.length >= 30 && D.parts.reduce((n, p) => n + p.options.length, 0) >= 140, 'the face, palm and thumb rules are compiled (' + D.parts.length + ' features)');
const readings = JSON.stringify(D.parts);
ok(!/\b(selfish|cruel|liar|deceit|dishonest|thie(f|vish)|cheat|murder|unchaste|lust|sensual|vicious|miserl|harsh|glutton|quarrel|combative|aggress|angry|insan|criminal|jealous|inconstan|flirt|fidelity|unfaithful|affair|adulter|prison|imprison|captiv|death|die|dies|dying|longevity|life span|widow|suicide|accident|blind|obstina|fertility|impoten)\w*|\btemper\b/i.test(readings), 'no verdicts on a person, and no death, prison, accident, blindness or fertility readings among the published readings');
ok(!/\b(sons|daughters|son|daughter)\b/i.test(all), 'never a child\'s sex: sons and daughters become children');
ok(!all.includes('⚠'), 'nothing the library marks as harsh is published');
ok(D.parts.every(p => p.options.every(o => !(o.polarity === '-' && ['character', 'conduct', 'relationships', 'children'].includes(o.area)))), 'no unfavourable reading about character, conduct, relationships or children');
ok(D.parts.every(p => p.options.every(o => o.src && /Brihat Samhita|Cheiro/.test(o.src))), 'every reading names its book and verse');
ok(D.parts.every(p => p.options.every(o => o.area !== 'health' || o.polarity !== '-' || (o.reserved === null && /look after/.test(o.candid) && /see a doctor/.test(o.explicit)))), 'health worries: never at Reserved; an area to look after at Candid; a doctor\'s note at Explicit');
ok(/right hand of a man and the left hand of a woman/.test(D.which_hand.rule), 'which hand: the right for men, the left for women (Brihat Samhita)');
ok(D.thumb_patterns.types.length === 4 && /no prediction/.test(D.thumb_patterns.explainer), 'the Nadi thumb pattern is named and explained, with no prediction attached');
const cfg = fs.readFileSync(path.join(__dirname, '../../_config.yml'), 'utf8');
ok(!/samudrika\.json|prophecy\/data\/\s*$/m.test(cfg) && /prophecy\/rules\//.test(cfg), 'the compiled file is published; the raw rule files are not');

// 2. Which features apply
const men = S.partsFor(D, 'men'), women = S.partsFor(D, 'women'), both = S.partsFor(D, 'both');
ok(men.every(p => p.for !== 'women') && women.every(p => p.for !== 'men') && both.length === D.parts.length, 'the verses for men, for women, or both for a visitor who chooses both');
ok(S.partsFor(D, 'women', 'face').length >= 4 && S.partsFor(D, 'men', 'face').length >= 10, 'face features for both sets of verses');
ok(S.partsFor(D, 'men', 'thumb').length >= 2 && S.partsFor(D, 'men', 'hand').length >= 8, 'thumb and palm features');

// 3. Measurements and suggestions (a synthetic set of 478 points: a long face)
function face({ L = 1.5, fh = 0.32, eye = 0.25, nose = 0.36, lip = 0.06, brow = 0 } = {}) {
  const lm = Array.from({ length: 478 }, () => ({ x: 0.5, y: 0.5, z: 0 })), W = 0.3, H = W * L, cx = 0.5, top = 0.15;
  const set = (i, x, y) => { lm[i] = { x, y, z: 0 }; };
  const P = S.POINTS;
  set(P.top, cx, top); set(P.chin, cx, top + H); set(P.cheekL, cx - W / 2, top + H * 0.45); set(P.cheekR, cx + W / 2, top + H * 0.45);
  set(P.templeL, cx - W * 0.4, top + H * 0.1); set(P.templeR, cx + W * 0.4, top + H * 0.1);
  set(P.browL, cx - W * 0.2, top + H * fh); set(P.browR, cx + W * 0.2, top + H * fh + brow * W);
  set(P.lidL, cx - W * 0.2, top + H * (fh + 0.07)); set(P.lidR, cx + W * 0.2, top + H * (fh + 0.07));
  set(P.eyeLo, cx - W * 0.2 - W * eye / 2, top + H * (fh + 0.09)); set(P.eyeLi, cx - W * 0.2 + W * eye / 2, top + H * (fh + 0.09));
  set(P.eyeRi, cx + W * 0.2 - W * eye / 2, top + H * (fh + 0.09)); set(P.eyeRo, cx + W * 0.2 + W * eye / 2, top + H * (fh + 0.09));
  set(P.nasion, cx, top + H * (fh + 0.06)); set(P.noseBase, cx, top + H * (fh + 0.06 + nose));
  set(P.lipLowIn, cx, top + H * 0.82); set(P.lipLowOut, cx, top + H * (0.82 + lip));
  return lm;
}
const m = S.measure(face(), 640, 640);
ok(Math.abs(m.faceLength - 1.5) < 0.01 && Math.abs(m.foreheadHeight - 0.32) < 0.01 && Math.abs(m.noseLength - 0.36) < 0.01, 'measurements are proportions of the face itself');
const sg = S.suggest(D, m, 'men'), names = Object.keys(sg).map(id => D.parts.find(p => p.id === id).part + ':' + sg[id].map(o => D.parts.find(p => p.id === id).options.find(x => x.id === o).option).join('/'));
ok(names.includes('face shape:long') && names.includes('eyes:large') && names.includes('nose:long') && !names.some(n => /^forehead/.test(n)), 'a long face with large eyes and a long nose is suggested as such; the forehead never (the mesh cannot see the hairline): ' + names.join(', '));
ok(Object.keys(S.suggest(D, S.measure(face({ L: 1.25, fh: 0.24, eye: 0.2, nose: 0.3, lip: 0.06 }), 640, 640), 'men')).length === 0, 'an average face gets no suggestions: the visitor chooses');
ok(Object.keys(S.suggest(D, m, 'women')).length === 0, 'no suggestions where the verses for women name no measurable feature');
ok(S.measure([], 640, 640) === null, 'no face, no measurements');

// 4. The reading
const pick = (part, opt, set = 'men') => { const p = S.partsFor(D, set).find(x => x.part === part); const o = p.options.find(x => x.option === opt); return [p.id, o.id]; };
const ch = {}; [pick('face shape', 'long'), pick('eyes', 'large'), pick('thumb', 'long and well formed'), pick('mounts of the palm', 'Venus small'), pick('heart line', 'rising from the centre of Jupiter')].forEach(([p, o]) => { (ch[p] = ch[p] || []).push(o); });
const R = S.reading(D, ch, 'reserved'), C = S.reading(D, ch, 'candid'), E = S.reading(D, ch, 'explicit');
ok(R.items.every(i => /^[A-Z][^:]+: /.test(i.text)) && /texts associate each feature/.test(S.FRAME), 'every line names the feature, under one sentence saying these are what the texts associate');
ok(R.items.some(i => /nurturing your wealth/.test(i.text)) && !R.items.some(i => /health/.test(i.area) && i.polarity === '-'), 'Reserved: worries become "nurturing"; health worries are not shown');
ok(C.items.some(i => /money worries/.test(i.text)) && C.items.some(i => /area of health to look after/.test(i.text)), 'Candid: plain words, health only as an area to look after');
ok(E.items.every(i => /\((Brihat Samhita|Cheiro)/.test(i.text)) && E.items.some(i => /see a doctor/.test(i.text)), 'Explicit: every line with its book and verse; health with a doctor\'s note');
ok(C.areas.length >= 3 && C.areas.every(a => a.parts.length >= 1 && a.plus === undefined && a.minus === undefined), 'each area of life lists its features, with no tally of favourable and unfavourable verses (HOW)');
console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); process.exit(fails ? 1 : 0);
