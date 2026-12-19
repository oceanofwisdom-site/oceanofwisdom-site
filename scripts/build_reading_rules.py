#!/usr/bin/env python3
"""Build prophecy/data/reading.json: the part of the rule library the browser needs for a reading.

The dasha and antardasha files state their conditions in plain words ("in the 6th, 8th or 12th
from the lagna", "with or aspected by malefics"). This script turns each phrase into a small
condition tree the engine can check. A phrase it cannot read completely is kept out of the
reading (never guessed) and listed in prophecy/data/reading_unparsed.txt for review.

Condition atoms (all about the planet being judged, "P"):
  {"dig": [...]}           P's dignity is one of exalted / own / mt / friend / neutral / enemy / debilitated
  {"h": [..], "from": [..]} P sits in one of these houses counted from a reference
                            (lagna, dasha = the major-period lord, Moon, or a named planet); "kendra",
                            "trine" and "upachaya" are expanded to numbers
  {"with": T}              P shares a sign with target T
  {"asp": T}               P is aspected by target T (Parashari full aspects)
  {"nav": [...]}           P's navamsa is own / exalted / debilitated / benefic / malefic / friend
  {"sign": [...]}          P is in one of these signs (0 = Aries)
  {"benSign": true}        P is in a sign owned by a natural benefic
  {"comb": true}, {"weak": true}, {"strong": true}, {"waxing": true}, {"waning": true}, {"digbala": true}
  {"lordOf": [..]}         P owns one of these houses from the lagna
  {"yk": true}             P is a yoga karaka (owns both an angle and a trine, other than the lagna)
Targets T: {"kind": "malefic"|"benefic"|"yk"|"dasha"|"maraka"|"friendly"|"combust"|"debilitated"|"kendraLord"}
           or {"planets": [...], "all": bool} or {"lords": [...]}
Trees: {"or": [...]}, {"and": [...]}; a phrase's bracketed note is kept as "note".
"""
import json, re, glob, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RULES = os.path.join(ROOT, 'prophecy', 'rules')
PLANETS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu']
SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces']
KENDRA, TRINE, UPACHAYA = [1, 4, 7, 10], [1, 5, 9], [3, 6, 10, 11]

ORD = r'(?:\d{1,2}(?:st|nd|rd|th)|lagna|1st)'
HITEM = r'(?:(?:the|a|an) )?(?:kendra|trine|upachaya house(?: \(3, 6, 10, 11\))?|' + ORD + r')'
HLIST = HITEM + r'(?:(?:,| or|, or| and|, and) ' + HITEM + r')*'
REF = r'(?:the lagna|lagna|the dasha lord|the Moon|' + '|'.join(PLANETS) + r')'
REFS = REF + r'(?: or (?:from )?' + REF + r')*'
TGT_ONE = (r'(?:malefics|a malefic|benefics|a benefic|a strong yoga karaka|a yoga karaka|the dasha lord(?: \(\w+\))?|maraka planets|'
           r'a friendly planet|a combust planet|a debilitated planet|a kendra lord|a yoga karaka in exaltation|'
           r'(?:the )?(?:' + '|'.join(PLANETS) + r')|'
           r'the (?:lagna|' + ORD + r')(?:(?:,| or| and|, or|, and) (?:lagna|' + ORD + r'))* lords?|those houses\' lords)')
TGT = TGT_ONE + r'(?:(?:,| or| and|, or|, and) ' + TGT_ONE + r')*'

DIGW = {
    'exalted': ['exalted'], 'exaltation': ['exalted'], 'deep exaltation': ['exalted'], 'in deep exaltation': ['exalted'],
    'own sign': ['own', 'mt'], 'its own sign': ['own', 'mt'], 'moolatrikona': ['mt'],
    "a friend's sign": ['friend'], "own or a friend's sign": ['own', 'mt', 'friend'], "an enemy's sign": ['enemy'],
    'debilitated': ['debilitated'], 'debilitation': ['debilitated'], 'own varga': ['own', 'mt'],
}
NAVW = {
    'own navamsa': ['own'], 'exalted navamsa': ['exalted'], 'exalted or own navamsa': ['exalted', 'own'],
    'its own or exalted navamsa': ['own', 'exalted'], 'own or exalted navamsa': ['own', 'exalted'],
    'debilitated navamsa': ['debilitated'], 'a benefic navamsa': ['benefic'], 'a good navamsa': ['benefic'],
    'a friendly navamsa': ['friend', 'own'], "a malefic's sign or navamsa": None,
}


def ordnum(t):
    t = t.strip()
    for art in ('the ', 'a ', 'an '):
        if t.startswith(art):
            t = t[len(art):]
    if t == 'kendra': return KENDRA
    if t == 'trine': return TRINE
    if t.startswith('upachaya'): return UPACHAYA
    if t in ('lagna', '1st'): return [1]
    m = re.match(r'(\d+)', t)
    return [int(m.group(1))]


def houses(lst):
    out = []
    for item in re.split(r',? (?:or|and) |, ', lst):
        if item.strip():
            for n in ordnum(item):
                if n not in out: out.append(n)
    return sorted(out)


def refs(txt):
    out = []
    for r in re.split(r' or (?:from )?', txt):
        r = r.replace('the ', '').strip()
        out.append('lagna' if r == 'lagna' else 'dasha' if r == 'dasha lord' else r)
    return out


def target(txt):
    """'malefics' / 'the Sun, Mars and Rahu' / 'the 9th or 10th lord' -> target(s)."""
    txt = txt.strip()
    m = re.fullmatch(r'the ((?:lagna|' + ORD + r')(?:(?:,| or| and|, or|, and) (?:lagna|' + ORD + r'))*) lords?', txt)
    if m:
        return {'lords': houses(m.group(1)), 'all': ' and ' in m.group(1) and ' or ' not in m.group(1)}
    parts = [p for p in re.split(r',? (?:or|and) |, ', txt) if p]
    every = ' and ' in txt and ' or ' not in txt
    kinds, planets = [], []
    for p in parts:
        p = p.strip()
        q = p[4:] if p.startswith('the ') else p
        q = re.sub(r' \(\w+\)$', '', q)
        if q in PLANETS: planets.append(q); continue
        k = {'malefics': 'malefic', 'a malefic': 'malefic', 'benefics': 'benefic', 'a benefic': 'benefic',
             'a yoga karaka': 'yk', 'a strong yoga karaka': 'yk', 'a yoga karaka in exaltation': 'ykExalted',
             'dasha lord': 'dasha', 'maraka planets': 'maraka', 'a friendly planet': 'friendly',
             'a combust planet': 'combust', 'a debilitated planet': 'debilitated', 'a kendra lord': 'kendraLord'}.get(q)
        if k: kinds.append(k); continue
        if re.fullmatch(r'(?:lagna|' + ORD + r') lord', q):
            kinds.append(('lord', houses(q[:-5]))); continue
        return None
    ts = []
    if planets: ts.append({'planets': planets, 'all': every})
    for k in kinds:
        ts.append({'lords': k[1], 'all': False} if isinstance(k, tuple) else {'kind': k})
    if not ts: return None
    return ts[0] if len(ts) == 1 else {'anyOf': ts, 'all': every}


# Each segment: (regex, builder). Tried in order at the current position.
SEGMENTS = [
    (r'(?:with or aspected by|aspected by or with|joined or aspected by|joined with or aspected by) (' + TGT + ')',
     lambda m: {'or': [{'with': target(m.group(1))}, {'asp': target(m.group(1))}]} if target(m.group(1)) else None),
    (r'related to (' + TGT + ')',
     lambda m: {'or': [{'with': target(m.group(1))}, {'asp': target(m.group(1))}, {'exch': target(m.group(1))}]} if target(m.group(1)) else None),
    (r'(?:joined with|joined by|with) (' + TGT + ')', lambda m: {'with': target(m.group(1))} if target(m.group(1)) else None),
    (r'aspected by (' + TGT + ')', lambda m: {'asp': target(m.group(1))} if target(m.group(1)) else None),
    (r'(?:in )?(' + HLIST + r')(?: from (' + REFS + '))?',
     lambda m: {'h': houses(m.group(1)), 'from': refs(m.group(2)) if m.group(2) else ['lagna']}),
    (r'(?:in )?(?:a |an )?(' + '|'.join(re.escape(k) for k in sorted(NAVW, key=len, reverse=True)) + ')',
     lambda m: {'nav': NAVW[m.group(1)]} if NAVW[m.group(1)] else {'or': [{'nav': ['malefic']}, {'malSign': True}]}),
    (r'(?:in )?(' + '|'.join(re.escape(k) for k in sorted(DIGW, key=len, reverse=True)) + r')(?: \((?:' + '|'.join(SIGNS) + r')\))?',
     lambda m: {'dig': DIGW[m.group(1)]}),
    (r'in (' + '|'.join(SIGNS) + r')(?: \(exaltation\))?', lambda m: {'sign': [SIGNS.index(m.group(1))]}),
    (r'(' + '|'.join(SIGNS) + r')', lambda m: {'sign': [SIGNS.index(m.group(1))]}),
    (r'in a benefic sign', lambda m: {'benSign': True}),
    (r'in a bad house or sign', lambda m: {'or': [{'h': [6, 8, 12], 'from': ['lagna']}, {'dig': ['debilitated', 'enemy']}]}),
    (r'without dignity or strength', lambda m: {'and': [{'not': {'dig': ['exalted', 'own', 'mt']}}, {'weak': True}]}),
    (r'with positional strength', lambda m: {'digbala': True}),
    (r'well placed from (' + REFS + ')', lambda m: {'h': KENDRA + [5, 9, 11], 'from': refs(m.group(1))}),
    (r'(?:otherwise )?well placed', lambda m: {'h': KENDRA + [5, 9, 11], 'from': ['lagna']}),
    (r'lord of the (' + HLIST + ')', lambda m: {'lordOf': houses(m.group(1))}),
    (r'(?:a strong |a )?yoga karaka', lambda m: {'yk': True}),
    (r'combust', lambda m: {'comb': True}),
    (r'weak', lambda m: {'weak': True}),
    (r'strong', lambda m: {'strong': True}),
    (r'full', lambda m: {'waxing': True}),
    (r'waxing', lambda m: {'waxing': True}),
    (r'waning', lambda m: {'waning': True}),
]
CONNECT = [(r', or ', 'or'), (r', and ', 'and'), (r' or ', 'or'), (r' and ', 'and'), (r', ', 'or'), (r' ', 'and')]

# Phrases whose grammar is too loose for the general reader; written out by hand from the verse.
OVERRIDES = {
    # 56.39-43: '... if he be in kendra, trikona, the 11th from the Ascendant or be in his own sign, and be aspected by a
    # benefic or benefics' - the aspect is needed in both cases (corrected in the full audit).
    'in a kendra, trine or 11th from the lagna, or in own sign, aspected by benefics':
        {'and': [{'or': [{'h': KENDRA + [5, 9, 11], 'from': ['lagna']}, {'dig': ['own', 'mt']}]}, {'asp': {'kind': 'benefic'}}]},
    'in a kendra, trine or exaltation from the dasha lord':
        {'or': [{'h': sorted(set(KENDRA + TRINE)), 'from': ['dasha']}, {'dig': ['exalted']}]},
    'in a kendra, or the 9th, 4th, 10th or lagna with those houses\' lords':
        {'and': [{'h': [1, 4, 9, 10], 'from': ['lagna']}, {'with': {'lords': [1, 4, 9, 10], 'all': False}}]},
    'benefics in the 1st, 9th or a kendra from the dasha lord':
        {'benInFrom': [1, 4, 7, 9, 10], 'from': 'dasha'},
    'full and strong and well placed from Jupiter':
        {'and': [{'waxing': True}, {'strong': True}, {'h': KENDRA + [5, 9, 11], 'from': ['Jupiter']}]},
    'in a trine etc. from the dasha lord':
        {'h': KENDRA + [5, 9, 11], 'from': ['dasha']},
    'aspected by a benefic, in the 9th, or lord of the 10th':
        {'or': [{'asp': {'kind': 'benefic'}}, {'h': [9], 'from': ['lagna']}, {'lordOf': [10]}]},
    # 47.34-43: 'If Rahu be associated or aspected by benefices, be in a benefice sign and be in the 1st, the 4th, the 7th,
    # the 10th, the 11th or the 3rd house' - all three together (corrected in the full audit).
    'joined or aspected by benefics, in a benefic sign, in the 1st, 4th, 7th, 10th, 11th or 3rd':
        {'and': [{'or': [{'with': {'kind': 'benefic'}}, {'asp': {'kind': 'benefic'}}]}, {'benSign': True}, {'h': [1, 3, 4, 7, 10, 11], 'from': ['lagna']}]},
    'joined or aspected by a benefic, in a kendra or trine in Sagittarius or Pisces':
        {'or': [{'with': {'kind': 'benefic'}}, {'asp': {'kind': 'benefic'}}, {'and': [{'h': sorted(set(KENDRA + TRINE)), 'from': ['lagna']}, {'sign': [8, 11]}]}]},
    'in the 4th as lord of the 9th or 10th':
        {'and': [{'h': [4], 'from': ['lagna']}, {'lordOf': [9, 10]}]},
    'in the 2nd, exalted or in own sign, or with the 11th lord there':
        {'and': [{'h': [2], 'from': ['lagna']}, {'or': [{'dig': ['exalted', 'own', 'mt']}, {'with': {'lords': [11], 'all': False}}]}]},
    'with or aspected by a benefic in a friendly navamsa, in the 3rd, 6th or 11th':
        {'and': [{'or': [{'with': {'kind': 'benefic'}}, {'asp': {'kind': 'benefic'}}]}, {'nav': ['friend', 'own']}, {'h': [3, 6, 11], 'from': ['lagna']}]},
    'waning, with or aspected by malefics, debilitated or in a malefic\'s sign or navamsa':
        {'or': [{'waning': True}, {'with': {'kind': 'malefic'}}, {'asp': {'kind': 'malefic'}}, {'dig': ['debilitated']}, {'malSign': True}, {'nav': ['malefic']}]},
    'in a kendra, trine or 11th with the 10th and 11th lords':
        {'and': [{'h': KENDRA + [5, 9, 11], 'from': ['lagna']}, {'with': {'lords': [10, 11], 'all': True}}]},
    'with the 10th lord in a kendra or trine':
        {'and': [{'with': {'lords': [10], 'all': False}}, {'h': sorted(set(KENDRA + TRINE)), 'from': ['lagna']}]},
    'exalted, in own sign, own varga or a friend\'s sign':
        {'dig': ['exalted', 'own', 'mt', 'friend']},
    # 52.40-42: '... in a friendly sign and in conjunction with a friendly planet' (corrected in the full audit).
    'exalted, in own or a friend\'s sign, with a friendly planet':
        {'and': [{'dig': ['exalted', 'own', 'mt', 'friend']}, {'with': {'kind': 'friendly'}}]},
    'in exaltation (Taurus), moolatrikona (Gemini) or own sign (Aquarius)':
        {'dig': ['exalted', 'mt', 'own']},
    'strong in its divisions': None,
    'with a malefic without benefic aspect':
        {'and': [{'with': {'kind': 'malefic'}}, {'not': {'asp': {'kind': 'benefic'}}}]},
    'in a kendra, 11th or 2nd with strength':
        {'and': [{'h': KENDRA + [2, 11], 'from': ['lagna']}, {'strong': True}]},
    'with the 9th or 10th lord or benefics':
        {'or': [{'with': {'lords': [9, 10], 'all': False}}, {'with': {'kind': 'benefic'}}]},
}
HOUSE_SUBJECT_ORDER = None


def parse(phrase):
    note = None
    m = re.search(r'\s*\(([^()]*)\)\s*$', phrase)
    core = phrase
    if m and not re.fullmatch(r'(?:' + '|'.join(SIGNS) + r'|exaltation|3, 6, 10, 11)', m.group(1)):
        note = m.group(1); core = phrase[:m.start()]
    core = core.strip().rstrip('.')
    if core in OVERRIDES:
        tree = OVERRIDES[core]
        return (tree, note) if tree is not None else (None, note)
    # Santhanam's grammar (full audit, Phase 1, 2026-12-10): a final ', and ...' or a final qualifier after a comma
    # (', aspected by ...', ', with or aspected by ...', ', associated with ...') applies to everything before it -
    # 'in kendra, trikona, the 11th or the 2nd and be associated with or aspected by benefics' (56.67-68). Before this
    # the comma was read as 'or' and six dasha rules lost their qualifier. A qualifier introduced by 'or' stays an
    # alternative ('... or aspected by benefics', 57.43-45).
    q = re.match(r'^(.*\S), (?:and )?((?:with or |joined or )?(?:aspected|associated|joined|conjoined|with)\b.*|strong|and strong)$', core)
    if q and ', and ' not in q.group(1):
        head, tail = parse(q.group(1))[0], parse(re.sub(r'^and ', '', q.group(2)))[0]
        if head is not None and tail is not None:
            return {'and': [head, tail]}, note
    a = re.match(r'^(.*\S), and (.+)$', core)
    if a:
        head, tail = parse(a.group(1))[0], parse(a.group(2))[0]
        if head is not None and tail is not None:
            return {'and': [head, tail]}, note
    items, ops, pos = [], [], 0
    while pos < len(core):
        if items:
            for rx, op in CONNECT:
                mm = re.match(rx, core[pos:])
                if mm: ops.append(op); pos += mm.end(); break
            else:
                return None, note
        best = None
        for rx, fn in SEGMENTS:
            mm = re.match(rx, core[pos:])
            if mm and mm.end() > 0 and (best is None or mm.end() > best[0].end()):
                best = (mm, fn)
        if not best:
            return None, note
        node = best[1](best[0])
        if node is None:
            return None, note
        items.append(node); pos += best[0].end()
    if not items:
        return None, note
    # 'and' binds tighter than 'or'
    groups, cur = [], [items[0]]
    for op, it in zip(ops, items[1:]):
        if op == 'and': cur.append(it)
        else: groups.append(cur); cur = [it]
    groups.append(cur)
    terms = [g[0] if len(g) == 1 else {'and': g} for g in groups]
    tree = terms[0] if len(terms) == 1 else {'or': terms}
    # A house list followed only by 'from X' in a later item (e.g. "exalted, in own sign, a kendra or trine")
    return tree, note


# Verdicts on a person's character are left out at every level (rules README; levels.json). Some survived
# in the house texts; the compiler removes the phrase and keeps the rest of the line.
CHARACTER = re.compile(r"\b(miserly|crafty|jealous|fickle|spendthrift|bad habits|deceitful|dishonest|cruel|wicked|sinful|immoral|lustful)\b", re.I)


def drop_verdicts(text):
    out = []
    for clause in text.split('; '):
        parts = [p for p in re.split(r', (?:but )?|,? but ', clause) if p and not CHARACTER.search(p)]
        parts = [re.sub(r'^(?:but|and) ', '', p) for p in parts]
        if parts: out.append(', '.join(parts))
    return '; '.join(out)


def conds(phrases, unparsed, where):
    out = []
    for ph in phrases or []:
        tree, note = parse(ph)
        if tree is None:
            unparsed.append(f'{where}: {ph}')
            continue
        c = {'if': tree, 'text': ph}
        if note: c['note'] = note
        out.append(c)
    return out


def main():
    unparsed = []
    rd = lambda *p: json.load(open(os.path.join(RULES, *p)))
    levels = rd('levels.json')
    de = rd('parashara', 'dasha_effects.json')
    out = {'built_by': 'scripts/build_reading_rules.py', 'note': 'Generated from prophecy/rules. Do not edit by hand.'}

    out['maha'] = {}
    for p, v in de['planets'].items():
        out['maha'][p] = {'source': 'BPHS ' + v.get('source', ''), 'good': v.get('good_effects', []), 'bad': v.get('bad_effects', []),
                          'goodWhen': conds(v.get('good_when'), unparsed, f'maha {p} good'),
                          'badWhen': conds(v.get('bad_when'), unparsed, f'maha {p} bad'),
                          'timing': v.get('timing'), 'illness': (v.get('explicit') or {}).get('illness', [])}
    out['maha_general'] = de['general_rules']

    out['antar'] = {}
    for f in sorted(glob.glob(os.path.join(RULES, 'parashara', 'antardasha', '*.json'))):
        d = json.load(open(f))
        if 'subs' not in d: continue
        M = d['maha']; out['antar'][M] = {}
        for S, v in d['subs'].items():
            ex = v.get('explicit') or {}
            out['antar'][M][S] = {'source': 'BPHS ' + v.get('source', ''), 'good': v.get('good', []), 'bad': v.get('bad', []),
                                  'goodWhen': conds(v.get('good_when'), unparsed, f'antar {M}/{S} good'),
                                  'badWhen': conds(v.get('bad_when'), unparsed, f'antar {M}/{S} bad'),
                                  'illness': ex.get('illness', []), 'maraka': bool(ex.get('maraka')),
                                  'remedies': ex.get('remedies', [])}

    ls = rd('parashara', 'lagna_signs.json')
    out['lagna'] = {'source': ls['source'], 'signs': {k: drop_verdicts(v['description']) for k, v in ls['signs'].items()}}
    mn = rd('parashara', 'moon_nakshatra_sign.json')
    out['moon'] = {'source': mn['source'], 'signs': {k: drop_verdicts(v) for k, v in mn['signs'].items()}, 'nakshatras': {k: drop_verdicts(v) for k, v in mn['nakshatras'].items()}}
    pih = rd('parashara', 'planets_in_houses.json')
    out['inHouse'] = {'source': pih['source'],
                      'placements': {k: {'pol': v.get('polarity'), 'text': drop_verdicts(v['description']), 'areas': v.get('areas', []),
                                         'illness': (v.get('explicit') or {}).get('illness', [])}
                                     for k, v in pih['placements'].items() if v.get('description')}}
    bl = rd('parashara', 'bhava_lords.json')
    out['lords'] = {'source': bl['source'],
                    'placements': {k: {'pol': v.get('polarity'), 'text': drop_verdicts(v['effects']), 'illness': (v.get('explicit') or {}).get('illness', [])}
                                   for k, v in bl['placements'].items() if v.get('effects')}}
    ys = rd('parashara', 'yogas.json')
    out['yogas'] = {y['id']: {'name': y['name'], 'source': y['source'], 'meaning': y.get('meaning', ''), 'areas': y.get('areas', [])} for y in ys['yogas']}
    out['functional'] = ys['functional_nature']['by_lagna_bphs34']['table']
    dz = rd('parashara', 'diseases.json')
    out['disease'] = {'source': 'Phaladeepika ' + dz['by_planet']['source'], 'rule': dz['where_to_look']['engine'],
                      'byPlanet': {k: v['illness'] for k, v in dz['by_planet']['planets'].items()}}
    out['themes'] = {k: v for k, v in levels['health_themes_candid'].items() if k != 'note'}
    # Engine design: each Candid theme belongs to one or two broad body areas, so that indications can be
    # counted together (Phaladeepika XIV.1 asks for two or more agreeing indications before naming anything).
    AREA = {
        'abdomen': ['digestion and abdomen'], 'accidents and injuries': ['accidents and injuries'], 'arms and legs': ['limbs, joints and bones'],
        'arms and shoulders': ['limbs, joints and bones'], 'back': ['limbs, joints and bones'], 'balance and head': ['head'],
        'blood': ['blood and circulation'], 'blood and digestion': ['blood and circulation', 'digestion and abdomen'], 'blood circulation': ['blood and circulation'],
        'blood sugar': ['blood sugar'], 'bones': ['limbs, joints and bones'], 'chest': ['chest and breathing'], 'chest and breathing': ['chest and breathing'],
        'circulation': ['blood and circulation'], 'digestion': ['digestion and abdomen'], 'digestion (parasites)': ['digestion and abdomen'],
        'digestion and heat': ['digestion and abdomen', 'heat and fevers'], 'digestion and joints': ['digestion and abdomen', 'limbs, joints and bones'],
        'ears': ['eyes, ears and nose'], 'energy': ['energy and general strength'], 'eyes': ['eyes, ears and nose'], 'food and drink safety': ['food and drink safety'],
        'general strength': ['energy and general strength'], 'general wellbeing': ['energy and general strength'], 'growths': ['growths'], 'head': ['head'],
        'head and circulation': ['head', 'blood and circulation'], 'heart': ['heart'], 'heat': ['heat and fevers'], 'heat and fevers': ['heat and fevers'],
        'infections with skin eruptions': ['skin'], 'joints': ['limbs, joints and bones'], 'joints and fevers': ['limbs, joints and bones', 'heat and fevers'],
        'joints and nerves': ['limbs, joints and bones', 'nerves, mind and sleep'], 'kidneys and bladder': ['kidneys and fluids'], 'kidneys and fluids': ['kidneys and fluids'],
        'legs': ['limbs, joints and bones'], 'legs and injuries': ['limbs, joints and bones', 'accidents and injuries'], 'liver and digestion': ['digestion and abdomen'],
        'mind and stress': ['nerves, mind and sleep'], 'neck': ['limbs, joints and bones'], 'nerves': ['nerves, mind and sleep'], 'nose and sinuses': ['eyes, ears and nose'],
        'private health': ['reproductive and private health'], 'reproductive health': ['reproductive and private health'], 'skin': ['skin'], 'sleep': ['nerves, mind and sleep'],
        'speech and throat': ['throat, mouth and teeth'], 'teeth and mouth': ['throat, mouth and teeth'], 'throat': ['throat, mouth and teeth'],
    }
    missing_area = sorted(set(out['themes'].values()) - set(AREA))
    if missing_area: sys.exit('themes without a body area: ' + ', '.join(missing_area))
    out['areas'] = AREA
    rem = rd('parashara', 'remedies_bphs.json')['planet_worship_84']
    out['remedies'] = {'source': 'BPHS ' + rem['source'], 'forms': rem['forms'], 'homa': rem['homa_woods'], 'metal': rem['idols'],
                       'food': rem.get('food', {}), 'offerings': rem['offerings'], 'count': rem['homa_count']}
    tm = rd('parashara', 'timing.json')['gochara']
    out['gochara'] = {'source': tm['source'], 'good': tm['favourable_houses'], 'vedha': tm['vedha']['pairs_good_to_vedha']}

    # Verdicts on a real person's character, fidelity, health or looks, dropped from the partner descriptions
    PARTNER_DROP = {'careless', 'careless with debts', 'coarse hair', 'deceptions and disappointments', 'delicate health', 'disappointments in love',
        'discontented', 'extravagant', 'fond of disputes', 'idle', 'inactive', 'irregular', 'jealous', 'not always faithful', 'not always steady',
        'not easily satisfied in love', 'not orderly', 'pessimistic', 'plain', 'prone to low moods', 'quarrelsome', 'rash', 'self-indulgent', 'suspicious',
        'unhappy at home', 'unhappy marriage', 'unhealthy habits', 'unreliable', 'unsteady', 'unsteady in love', 'vain', 'vindictive', 'worried',
        'worried by romance', 'bony', 'big head'}
    # KP (Krishnamurti Paddhati): event house groups, the 1st and 2nd cusp sub-lord readings, ayanamsa
    kp = rd('kp', 'core.json'); k3 = rd('kp', 'reader_iii_predictive.json')
    def kp_text(t):
        t = re.split(r'\s*⚠', t)[0]                       # fidelity remarks belong to the marriage match only
        t = re.sub(r',? careless about hygiene', '', t)  # a verdict on the person
        t = re.sub(r"\s*\(Krishnamurti's [^)]*worded so\)", '', t)  # an editor's note, not part of the reading
        return t.strip(' ;,')
    out['kp'] = {
        'source_setup': kp['setup']['source'], 'ayanamsa': kp['setup']['ayanamsa']['coefficients_arcmin'],
        'groups': {k: {f: v[f] for f in ('cusp', 'favour', 'negate', 'property_favour', 'vehicle_favour', 'signifiers', 'source') if f in v}
                   for k, v in kp['event_house_groups'].items() if isinstance(v, dict)},
        'significators': kp['significators']['levels_strongest_first'], 'significators_source': kp['significators']['source'],
        'cusp_rule': kp['cuspal_sub_lord']['rule'], 'cusp_source': kp['cuspal_sub_lord']['source'],
        'timing': kp['timing']['rules'], 'timing_source': kp['timing']['source'],
        'ruling': kp['ruling_planets']['list'], 'ruling_source': kp['ruling_planets']['source'], 'ruling_strength': kp['ruling_planets']['strength'],
        'source_result': k3['source_result_rule']['rule'], 'reader3': k3['source'],
        # Partner descriptions (Reader IV): unkind words about a real person are dropped, the rest kept
        'partner': {pl: {sg: ', '.join(w for w in txt.split(', ') if w not in PARTNER_DROP)
                         for sg, txt in tbl.items()} for pl, tbl in rd('kp', 'reader_iv_marriage.json')['partner_description']['table'].items()},
        'asc': [{'houses': r['houses'], 'text': kp_text(r['result']), 'illness': r.get('illness', [])} for r in k3['ascendant_sub_lord']['readings']],
        'second': [{'houses': r['houses'], 'text': kp_text(r['result']), 'illness': r.get('illness', [])} for r in k3['second_cusp_sub_lord']['readings']],
    }

    # Nadi (Bhrigu Nandi Nadi, R.G. Rao): karaka-first reading and Jupiter/Saturn transit timing.
    # Items marked with a warning sign are marriage-match risk factors: the phrase is dropped here.
    bnn = rd('nadi', 'bhrigu_nandi_nadi.json'); con = rd('nadi', 'core_of_nadi.json')
    def nadi_text(t):
        t = re.split(r';?\s*⚠', t)[0].strip(' ;,')
        t = re.sub(r';?\s*may need surgery[^;]*', '', t)          # a health remark about the partner
        t = re.sub(r'\s*\(Candid theme[^)]*\)', '', t)            # an editor's note
        return t.strip(' ;,')
    def table(d):
        return {k: nadi_text(v) for k, v in d.items() if isinstance(v, str) and nadi_text(v)}
    out['nadi'] = {
        'source': bnn['source'], 'honesty': bnn['honesty_note'], 'principles': bnn['principles'],
        'friendship': {k: v for k, v in bnn['friendship_nadi'].items() if k != 'note'},
        'enmity_rao': {k: v for k, v in rd('nadi', 'essence_of_nadi.json')['enmity_rao'].items() if k != 'note'},
        'strict_textual_mode': rd('decisions.json')['strict_textual_mode']['value'],   # owner, 2026-12-10
        'karakas': {k: v for k, v in bnn['karakas'].items() if k != 'gender_note'},
        'contacts': bnn['jupiter_transit_timing']['contacts'], 'jupiter_rule': bnn['jupiter_transit_timing']['rule'],
        'saturn_rule': bnn['jupiter_transit_timing']['saturn'],
        'planet_fields': bnn['career']['planet_fields'], 'sign_fields': bnn['career']['sign_fields'], 'saturn_in_sign': bnn['career']['saturn_in_sign'],
        'wife': table(con['wife_from_venus_male_chart']), 'husband': table(con['husband_from_mars_female_chart']),
        'partner_source': con['source'],
    }

    # The coming months: pratyantar effects (BPHS 61) and transit effects by house from the Moon (Phaladeepika XXVI)
    pr = rd('parashara', 'pratyantar.json'); gf = rd('parashara', 'gochara_effects.json')
    # Imprisonment and captivity are never predicted (as with the Jaimini sutras' bandhana yogas)
    def no_captivity(t):
        t = re.sub(r'the text speaks of imprisonment and risk of injury', 'risk of injury; take care', t)
        t = re.sub(r'the text speaks of captivity by rivals;?\s*', 'pressure from rivals; ', t)
        return t.strip(' ;')
    out['pratyantar'] = {'source': pr['source'], 'rule': pr['general_rule']['rule'],
        'pairs': {k: {'pol': v.get('polarity'), 'text': no_captivity(drop_verdicts(v['effects'])), 'illness': (v.get('explicit') or {}).get('illness', [])} for k, v in pr['pairs'].items()}}
    # Ashtakavarga (BPHS 66; Brihat Jataka IX; Phaladeepika XXIII-XXIV): the favourable places by contributor, compiled so
    # the transit rule of Phaladeepika XXVI.41 can be applied (obedience audit, 2026-12-12).
    av = rd('parashara', 'ashtakavarga.json')
    out['ashtakavarga'] = {'source': av['source'], 'places': av['favourable_places'], 'points_in_transit': av['phaladeepika']['points_in_transit']['rule'],
                           'scale': {k: {'text': v['text'], 'pol': v['polarity']} for k, v in av['phaladeepika']['points_in_transit']['scale'].items()},
                           'points_source': 'Phaladeepika ' + av['phaladeepika']['points_in_transit']['source'],
                           # Saravali 54, the natal points (owner's choice, 2026-12-12)
                           'natal54': {'source': av['saravali_54_natal_bindus']['source'].split(' - ')[0], 'general': av['saravali_54_natal_bindus']['rule'].split('General (54.2): ')[1].rstrip('.'),
                                       'per_planet': av['saravali_54_natal_bindus']['per_planet'], 'grave': av['saravali_54_natal_bindus']['grave'],
                                       'illness': {k: [i for i in v if i != 'illness (not named)'] for k, v in av['saravali_54_natal_bindus']['illness'].items()}}}
    def limb_tables(nl):
        t = {}
        for key, rows in nl.items():
            if not isinstance(rows, list): continue
            parsed = []
            for r in rows:
                a, _, b = r['stars'].replace('\u2013', '-').partition('-')
                parsed.append({'a': int(a), 'b': int(b or a), 'limb': r['limb'], 'text': r['effect'], 'pol': r['polarity'], 'never': 'not predicted' in r['effect']})
            assert sum(x['b'] - x['a'] + 1 for x in parsed) == 27, key
            for pl in key.split(', '): t[pl] = parsed
        return t
    out['gochara_fx'] = {'source': gf['effects_by_house']['source'] if 'source' in gf['effects_by_house'] else gf['source'],
        'planets': {pl: {h: {'pol': x.get('polarity'), 'text': drop_verdicts(x['effect']), 'illness': [i for i in x.get('illness', []) if i != 'illness (not named)']}
                         for h, x in hs.items()} for pl, hs in gf['effects_by_house']['planets'].items()},
        'when': gf['when_in_the_sign']['rule'], 'when_source': 'Phaladeepika ' + gf['when_in_the_sign']['source'],
        'modifiers': [{'rule': m['rule'], 'source': 'Phaladeepika ' + m['source']} for m in gf['modifiers']],
        # XXVI.33-34, the hard transits, without the danger to life the verses add (owner's choice, 2026-12-12)
        # XXVI.35-40, the stars from the birth star laid on the limbs (owner's choice, 2026-12-12); a row whose reading is
        # danger to life is marked 'never' and its reading is not shown
        'limbs': limb_tables(gf['nakshatra_limbs']),
        # XXVI.42-47, the lattas (owner's choice, 2026-12-12)
        'latta': {'counts': gf['latta']['counts'], 'general': gf['latta']['general']},
        'hard': {'xxvi33': gf['serious_transits']['xxvi33'], 'xxvi34': gf['serious_transits']['xxvi34'], 'level': gf['serious_transits']['level']}}

    # The Match report: the matching tables as stored (Muhurta Chintamani, Raman, KP Reader IV), with the
    # 'never' wording kept out (no partner's death is ever shown)
    mk = rd('match', 'marriage_kuta.json'); hz = rd('kp', 'reader_vi_horary.json')['business_partnership']
    ak = mk['ashtakoota_MC']['kutas']; dp = mk['dasa_porutham_Raman']
    out['match'] = {
        'varna': ak['varna']['groups'], 'vashya_raman': {k: v for k, v in ak['vashya']['Raman_list'].items() if k != 'source'},
        'yoni': ak['yoni']['animals'], 'yoni_enemies': ak['yoni']['great_enemies'], 'gana': ak['gana']['groups'], 'nadi': ak['nadi']['groups'],
        'rajju': dp['rajju']['groups'], 'vedha': dp['vedha']['pairs'], 'dina': {k: dp['dina'][k] for k in ('best', 'moderate', 'bad')},
        'mahendra': dp['mahendra']['good'],
        'kuja_kp_cancel': mk['kuja_dosha_KP']['cancellations'], 'kuja_weight': mk['kuja_dosha_Raman']['weight'],
        'harmony': mk['cross_chart_harmony_Raman_HTJ2']['rules'], 'each': mk['marriage_harmony_in_each_chart_Raman']['rules'],
        'business_continue': hz['continue_or_break'], 'business_find': hz['have_a_partner'],
        'sources': {'kuta': mk['ashtakoota_MC']['source'], 'porutham': dp['source'], 'kuja': mk['kuja_dosha_KP']['source'] + '; ' + mk['kuja_dosha_Raman']['source'],
                    'harmony': mk['cross_chart_harmony_Raman_HTJ2']['source'], 'business': 'KP Reader VI (business partnership); KP Reader III (houses 2, 7, 10)'}
    }

    # Life questions, second set: home, kind of work, fields, fame, honours and power, vehicles, abroad,
    # spiritual life. Only the rules used are copied, with their sources; 'long-lived' and similar phrases
    # are already marked not_predicted in the rule files and are not copied.
    pf = rd('parashara', 'profession.json'); be = rd('parashara', 'bhava_effects.json')
    hd = rd('parashara', 'houses_detail.json'); ys2 = rd('parashara', 'yogas.json')
    def nat(src):
        r = [x for x in be['natal'] if x.get('source') == src][0]
        return {'source': 'Phaladeepika ' + src, 'text': r['rule']}
    def hdr(src):
        r = [x for x in hd['rules'] if x.get('source') == src][0]
        return {'source': src, 'text': r['condition'] + ': ' + r['effect']}
    asc_y = ys2['ascetic_yogas_phaladeepika']
    out['life2'] = {
        'work': {'source': ', '.join(pf['sources']), 'rule': pf['kind_of_work']['rule'],
                 'by': {k: {'text': v['text'], 'modern': v['modern']} for k, v in pf['kind_of_work']['by_navamsa_lord'].items()},
                 'place': pf['place_of_earning'], 'strength': pf['strength']['rule']},
        'verses': {k: v for k, v in {
            'XVI.2': nat('XVI.2'), 'XVI.3': nat('XVI.3'), 'XVI.13': nat('XVI.13'), 'XVI.14': nat('XVI.14'), 'XVI.27': nat('XVI.27'),
            'BPHS 15.3': hdr('BPHS 15.3'), 'BPHS 15.4': hdr('BPHS 15.4'), 'BPHS 21.8': hdr('BPHS 21.8'),
            'BPHS 23.10': hdr('BPHS 23.10'), 'BPHS 23.11–12': hdr('BPHS 23.11–12'), 'BPHS 20.29': hdr('BPHS 20.29'),
        }.items()},
        'ascetic': {'source': 'Phaladeepika XXVII; Brihat Jataka XV', 'rules': [r['rule'] for r in asc_y['rules'][:2]] + [asc_y['rules'][6]['rule'], asc_y['rules'][7]['rule']]},
        'kp3': {'career': k3['career_changes'], 'home': k3['house_and_vehicle'], 'study': k3['study'], 'source': k3['source']},
        'karma': {k: v for k, v in rd('parashara', 'karma.json').items() if k not in ('title', 'status', 'uses')},
    }

    # Every remaining illness name must have a Candid theme, or it cannot be shown at Candid level.
    names = set()
    for m in out['antar'].values():
        for s in m.values(): names.update(s['illness'])
    for v in out['pratyantar']['pairs'].values(): names.update(v['illness'])
    for hs in out['gochara_fx']['planets'].values():
        for v in hs.values(): names.update(v['illness'])
    for v in out['disease']['byPlanet'].values(): names.update(v)
    missing = sorted(n for n in names if n not in out['themes'])

    # A child's sex is never predicted (owner's rule): clauses that forecast it are dropped, and the rest
    # say "child" or "children" instead of son or daughter.
    def no_child_sex(t):
        t = re.sub(r";?\s*daughters more than sons", '', t)
        t = re.sub(r";?\s*an? (son|daughter) is likely", '', t)
        t = re.sub(r"\ban? (son|daughter)'s birth", "a child's birth", t)
        t = re.sub(r"\bfew sons\b", 'few children', t)
        t = re.sub(r"\ban? (son|daughter)\b", 'a child', t)
        t = re.sub(r"\b(sons|daughters)\b", 'children', t)
        return re.sub(r'\s*([,;])\s*(?=[,;]|$)', '', t).strip(' ;,')
    def scrub(o):
        if isinstance(o, str): return no_child_sex(o)
        if isinstance(o, list): return [scrub(x) for x in o]
        if isinstance(o, dict): return {k: scrub(v) for k, v in o.items()}
        return o
    out = scrub(out)

    # The switches for the disputed choices (decisions.json) go to prophecy/js/config.js, read by every module.
    sw = {k: v['value'] for k, v in rd('decisions.json')['switches'].items() if isinstance(v, dict) and 'value' in v}
    sw['strict_textual_mode'] = rd('decisions.json')['strict_textual_mode']['value']
    out['config'] = sw
    with open(os.path.join(ROOT, 'prophecy', 'js', 'config.js'), 'w') as fh:
        fh.write('/* oceanofwisdom.site · Astrology Engine · the switches for the disputed choices.\n'
                 '   GENERATED by scripts/build_reading_rules.py from prophecy/rules/decisions.json (switches): edit there and rebuild. */\n'
                 "(function (root, factory) {\n  if (typeof module === 'object' && module.exports) module.exports = factory();\n  else root.OOWConfig = factory();\n"
                 "})(typeof self !== 'undefined' ? self : this, function () {\n  'use strict';\n  var C = " + json.dumps(sw, indent=2).replace('\n', '\n  ') + ";\n"
                 '  return { get: function (k) { return C[k]; }, set: function (k, v) { C[k] = v; }, all: C };\n});\n')
    dst = os.path.join(ROOT, 'prophecy', 'data', 'reading.json')
    # "What the texts also say" (owner, 2026-12-12): the reference-only library, shown at the Explicit level as the
    # books' general statements, each with its source, never applied to the visitor's chart. Loaded only when asked for.
    # Lines that name suicide, caste (or a varna verdict) or a child's sex stay out (the site's standing rules).
    META = {'report_use', 'why', 'status', 'title', 'source', 'wording', 'report_wording', 'reportable_use', 'tagging'}
    BAR = re.compile(r'suicid|\bcaste|outcast|\b(sons?|daughters?)\b|sex of (the )?(child|children)|\b(sudra|shudra|kshatriya|vaishya|chandala)\b', re.I)
    def flat(o, key=''):
        if isinstance(o, str): return [] if BAR.search(o) or 'omitted_verdicts' in o or 'reportable' in o else [(key + ': ' if key else '') + o]
        if isinstance(o, list): return [x for v in o for x in flat(v, key)]
        if isinstance(o, dict):
            if 'rules' in o and isinstance(o['rules'], list):
                head = (key + (' (' + o['source'] + ')' if isinstance(o.get('source'), str) else '')).strip()
                return [x for v in o['rules'] for x in flat(v, head)]
            return [x for k, v in o.items() if k not in META for x in flat(v, k if not key else key)]
        return []
    also = []
    for fn in sorted(os.listdir(os.path.join(RULES, 'reference_only'))):
        d = json.load(open(os.path.join(RULES, 'reference_only', fn), encoding='utf-8'))
        sections = []
        for k, v in d.items():
            if k in META: continue
            lines = [l for l in flat(v) if l.strip()]
            if lines: sections.append({'name': k.replace('_', ' '), 'lines': lines})
        if fn == 'omitted_verdicts.json': d['title'] = 'Verdicts on character and conduct, from several books'
        also.append({'title': d.get('title', fn), 'source': d.get('source', ''), 'sections': sections})
    json.dump({'note': 'The classical texts\' general statements, from the reference-only library, each with its source. They are not applied to anyone\'s chart.',
               'books': also}, open(os.path.join(ROOT, 'prophecy', 'data', 'texts_also_say.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    json.dump(out, open(dst, 'w'), ensure_ascii=False, separators=(',', ':'))
    rep = os.path.join(ROOT, 'prophecy', 'data', 'reading_unparsed.txt')
    with open(rep, 'w') as f:
        f.write('Condition phrases the compiler could not read; they are left out of readings.\n\n')
        f.write('\n'.join(unparsed) + '\n')
        if missing:
            f.write('\nIllness names without a Candid body-area theme (shown only at Explicit level):\n' + '\n'.join(missing) + '\n')
    total = sum(len(s['goodWhen']) + len(s['badWhen']) for m in out['antar'].values() for s in m.values()) + \
        sum(len(v['goodWhen']) + len(v['badWhen']) for v in out['maha'].values())
    print(f'conditions compiled: {total}; unparsed: {len(unparsed)}; illness names without a theme: {len(missing)}; '
          f'{os.path.getsize(dst) // 1024} KB')


if __name__ == '__main__':
    main()
