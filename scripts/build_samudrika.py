#!/usr/bin/env python3
"""Compile the face, palm and thumb rules (prophecy/rules/samudrika/) into prophecy/data/samudrika.json for
/prophecy/features.html. Run: python3 scripts/build_samudrika.py

What reaches the website is filtered here, so excluded text is never published:
- readings of features, never verdicts on a person: every unfavourable reading about character, conduct or
  relationships is left out at every level, as is anything the library marks with a warning sign;
- never death, life span, imprisonment, accidents, blindness or a child's sex ('sons'/'daughters' become
  'children'); unfavourable readings about children are left out;
- health only as a tendency: Reserved never shows it, Candid as an area to look after, Explicit with a
  see-a-doctor note;
- every reading keeps its book and verse.
"""
import json, os, re

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(ROOT, 'prophecy', 'rules', 'samudrika')

# Words that make a reading a verdict on a person, or a prediction the site never makes
NEVER = re.compile(r"\b(selfish\w*|cruel\w*|brutal\w*|liar|lying|deceit\w*|dishonest\w*|cunning|thie(f|ves|vish)|cheat\w*|murder\w*|"
                   r"unchaste|lust\w*|sensual\w*|vicious|vice|greed\w*|miser|misers|miserly|miserliness|harsh\w*|glutton\w*|quarrel\w*|combative|aggress\w*|angry|"
                   r"temper|insan\w*|mad|madness|crim\w*|immoral\w*|vulgar|coarse|lazy|stupid|fool\w*|jealous\w*|inconstan\w*|flirt\w*|"
                   r"fidelity|unfaithful|affair\w*|adulter\w*|prison\w*|imprison\w*|captiv\w*|death|die|dies|dying|dead|longevity|"
                   r"life span|lifespan|widow\w*|suicide|accident\w*|blind\w*|fall|obstina\w*|self-centred|cold|hard nature|erratic|"
                   r"fertility|barren|impoten\w*|unfortunate|spendthrift)\b", re.I)
SEX = [(r"\bfew or no sons\b", 'few or no children'), (r"\b(sons|daughters)\b", 'children'), (r"\ban? (son|daughter)\b", 'a child')]
CANDID_SOFT = [(r"\bpoverty and unhappiness\b", 'money worries and unhappy times'), (r"\bpoverty and misery\b", 'money worries and hard times'),
               (r"\bpoverty\b", 'money worries'), (r"\bmiseries\b", 'hard times'), (r"\bgrief\b", 'sorrow')]


def sub_all(t, pairs):
    for a, b in pairs:
        t = re.sub(a, b, t, flags=re.I)
    return t


def keep(opt, area, polarity):
    """Is this reading one the site may show at all?"""
    text = opt + ' ' + area + ' ' + polarity
    if '⚠' in text or NEVER.search(text):
        return False
    if polarity == '-' and area in ('character', 'conduct', 'relationships', 'children'):
        return False
    return True


def item(fid, i, option, polarity, area, result, src):
    result = sub_all(result, SEX).strip()
    health = area == 'health'
    neg = polarity == '-'
    out = {'id': '%s.%d' % (fid, i), 'option': option, 'polarity': polarity, 'area': area, 'src': src}
    # Reserved: favourable readings as they are; unfavourable ones only as an area to nurture; never health worries
    out['reserved'] = None if (health and neg) else (result if not neg else 'an area to nurture: ' + area)
    out['candid'] = ('an area of health to look after' if health and neg else sub_all(result, CANDID_SOFT))
    out['explicit'] = result + (' (a tendency the text names, never a diagnosis: see a doctor for any health concern)' if health and neg else '')
    return out


def main():
    core = json.load(open(os.path.join(SRC, 'core.json')))
    ch = json.load(open(os.path.join(SRC, 'palmistry_cheiro.json')))
    nadi = json.load(open(os.path.join(ROOT, 'prophecy', 'rules', 'nadi', 'core.json')))
    dropped = []
    parts = []

    # Brihat Samhita 68 (men) and 70 (women): face, hands, palm, thumb, voice, skin
    for n, f in enumerate(core['features']):
        fid = 'bs%d' % n
        opts = []
        for i, o in enumerate(f['options']):
            if keep(o['option'] + ' ' + o['result'], o['area'], o['polarity']):
                opts.append(item(fid, i, o['option'], o['polarity'], o['area'], o['result'], 'Brihat Samhita ' + f['verse']))
            else:
                dropped.append('BS %s: %s -> %s' % (f['verse'], o['option'], o['result']))
        if not opts:
            continue
        kind = 'face' if f['capture'].startswith('camera') else 'question' if f['capture'] == 'question' else 'hand'
        if f['part'].startswith('thumb'):
            kind = 'thumb'
        if f['part'] in ('hair', 'head'):
            kind = 'face'
        parts.append({'id': fid, 'part': f['part'].replace('women: ', '').replace('hand: ', ''), 'kind': kind, 'for': f['applies_to'],
                      'book': 'Brihat Samhita', 'verse': f['verse'], 'options': opts})

    # Cheiro, The Language of the Hand: hand type, thumb, mounts and the five main lines (all genders)
    CH = 'Cheiro, The Language of the Hand'
    ht = []
    for i, t in enumerate(ch['hand_types']):
        traits = re.sub(r";?\s*'the most beautiful but the most unfortunate' type", '', t['traits']).strip()
        if NEVER.search(traits):
            dropped.append('Cheiro hand type %s: %s' % (t['type'], traits)); continue
        o = item('chh', i, t['type'] + ' hand: ' + t['shape'], '+', 'temperament', traits, CH + ', the seven types of hand')
        ht.append(o)
    parts.append({'id': 'chh', 'part': 'hand type', 'kind': 'hand', 'for': 'all', 'book': 'Cheiro', 'verse': 'the seven types of hand', 'options': ht})
    groups = [('cht', 'thumb', 'thumb', ch['thumb']['options'], CH + ', chapter "The Thumb"'),
              ('chm', 'mounts of the palm', 'hand', ch['mounts'], CH + ', the mounts')]
    for k in ('life', 'head', 'heart', 'fate', 'sun'):
        groups.append(('chl' + k, k + ' line', 'hand', ch['lines'][k]['options'], CH + ', the line of ' + k))
    for gid, name, kind, opts_in, src in groups:
        opts = []
        for i, o in enumerate(opts_in):
            pol = o.get('polarity', '0')
            if keep(o['option'] + ' ' + o['result'], o['area'], pol):
                opts.append(item(gid, i, o['option'], pol, o['area'], o['result'], src))
            else:
                dropped.append('Cheiro %s: %s -> %s' % (name, o['option'], o['result']))
        if opts:
            parts.append({'id': gid, 'part': name, 'kind': kind, 'for': 'all', 'book': 'Cheiro', 'verse': src.split(', ', 1)[1], 'options': opts})

    tp = nadi['thumb_patterns']
    out = {
        'built_by': 'scripts/build_samudrika.py from prophecy/rules/samudrika/ (core.json: Brihat Samhita 68 and 70, Iyer 1884 checked against Sastri 1946; palmistry_cheiro.json)',
        'which_hand': {'rule': core['which_hand']['rule'], 'source': core['which_hand']['source'], 'note': core['which_hand']['matches']},
        'never': 'Readings of features, never verdicts on a person: unfavourable readings about character, conduct or relationships, and any reading of death, life span, imprisonment, accidents, blindness or a child\'s sex, are left out at every level.',
        'thumb_patterns': {'types': tp['types'], 'source': tp['source'],
                           'explainer': 'At Vaitheeswaran Koil and other Nadi centres, readers take the thumb impression (the right thumb for men, the left for women) to find the bundle of palm leaves said to hold a person\'s reading. The leaves are private manuscripts, so the engine only names the pattern; it attaches no prediction to it.'},
        'parts': parts,
    }
    dst = os.path.join(ROOT, 'prophecy', 'data', 'samudrika.json')
    json.dump(out, open(dst, 'w'), ensure_ascii=False, separators=(',', ':'))
    n = sum(len(p['options']) for p in parts)
    print('%d parts, %d readings, %d left out; %d KB' % (len(parts), n, len(dropped), os.path.getsize(dst) // 1024))
    return dropped


if __name__ == '__main__':
    for d in main():
        print('  left out:', d)
