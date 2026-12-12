# Obedience audit tool 3: classifies every row of audits/phase1_rules.csv as applied (its library entry read, or its
# cited code line run) or not, from the output of tools 1 and 2 and a V8 line-coverage file (linecov.js).
import json, csv, re, sys, collections
import os
O=os.environ.get('OUT','.')+'/'
seen=set(json.load(open(O+'seen.json')))
try: seen|=set(json.load(open(O+'seen_browser.json')))
except Exception: pass
cov=json.load(open(O+'linecov.json'))
R=json.load(open(os.path.join(os.path.dirname(__file__),'../../prophecy/data/reading.json')))
def exists(p):
    o=R
    for k in p.split('.'):
        if isinstance(o,dict) and k in o: o=o[k]
        elif isinstance(o,list) and k.isdigit() and int(k)<len(o): o=o[int(k)]
        else: return False
    return True
def readp(p): return p in seen or any(s.startswith(p+'.') for s in seen)
def path_for(rid):
    g,_,k=rid.partition('/')
    M={'lords':f'lords.placements.{k}','inHouse':f'inHouse.placements.{k}','pratyantar':f'pratyantar.pairs.{k}' if '-' in k else 'pratyantar.rule',
       'moon_nak':f'moon.nakshatras.{k}','moon':f'moon.signs.{k}','lagna':f'lagna.signs.{k}','functional':f'functional.{k}','yoga':f'yogas.{k}',
       'disease':f'disease.byPlanet.{k}','remedies':f'remedies.forms.{k}','maha':f'maha.{k}','maha_general':f'maha_general.{k}',
       'gochara_good':f'gochara.good.{k}','gochara_vedha':f'gochara.vedha.{k}','gochara_popular':f'gochara.saturn.{k}','kp_group':f'kp.groups.{k}','kp':f'kp.{k}',
       'match':f'match.{k}','karma':f'life2.karma.{k}','nadi':f'nadi.{k}'}
    if g=='antar': a,b=k.split('-'); return f'antar.{a}.{b}'
    if g=='gochara_fx':
        if '-' in k: a,b=k.split('-'); return f'gochara_fx.planets.{a}.{b}'
        if k.startswith('modifier'): return 'gochara_fx.modifiers.'+k[8:]
        return f'gochara_fx.{k}'
    if g=='life2':
        for c in (f'life2.verses.{k}',f'life2.{k}'):
            if exists(c): return c
    return M.get(g)
rows=list(csv.DictReader(open(os.path.join(os.path.dirname(__file__),'../../audits/phase1_rules.csv'))))
res=[]
for r in rows:
    rid=r['id']; where=r['where']; p=path_for(rid)
    m=re.match(r'(prophecy/js/[a-z0-9_-]+\.js):(\d+)(?:-(\d+))?',where)
    if p and exists(p):
        st='applied (data read)' if readp(p) else 'NOT APPLIED (data never read)'; how=p
    elif m:
        f=m.group(1); a=int(m.group(2)); b=int(m.group(3) or a)
        if f in cov: st='applied (code runs)' if any(cov[f][i-1] for i in range(a,b+1) if i-1<len(cov[f])) else 'NOT RUN (code line never ran)'
        else: st='code not exercised by the harness ('+f+')'
        how=where
    else:
        st='needs manual check'; how=where or '-'
    res.append((rid,r['status'],st,how))
c=collections.Counter(x[2] for x in res)
print(c, len(res))
json.dump(res,open(O+'classified.json','w'),indent=0)
for x in res:
    if not x[2].startswith('applied'): print(x)
