#!/usr/bin/env python3
"""Build /palmistry.html and /physiognomy.html: what Cheiro and the Samudrika Lakshanam texts say, as literature.

Owner, 2026-12-13: the site does no palm or face reading of anyone. These two pages only set out what the books say,
each passage with its book and chapter or verse. Sources (both public domain, both already checked line by line in
prophecy/rules/samudrika/):
  - Brihat Samhita (Varahamihira), tr. N. Chidambaram Iyer, 1884: chapter 68 (features of men), chapter 70 (of women),
    cross-checked against V. Subrahmanya Sastri's translation (1946);
  - Cheiro (William John Warner), Cheiro's Language of the Hand, 1897 edition;
  - the owner's sources for physiognomy (2026-12-13), summarised in our own words in prophecy/rules/samudrika/puranas.json:
    Garuda Purana, tr. Manmatha Nath Dutt (1908), chapters 63, 64 and 65; Skanda Purana, Kashi Khanda, Purvardha,
    chapter 37, tr. G. V. Tagare (still in copyright, so nothing of it is quoted).
What the library already left out stays out (death and life span, intimate body parts, accusations of crime,
ethnic stereotypes). Anything that names death, killing, rape, hanging, suicide or the loss of a child is dropped
here too, as on every other page of the site.
Run: python3 scripts/build_literature.py
"""
import html, json, os, re

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(ROOT, 'prophecy', 'rules', 'samudrika')
NEVER = re.compile(r"\b(death|die|dies|dying|dead|deaths|kill\w*|murder\w*|rape\w*|hang\w*|suicid\w*|stillbirth|miscarr\w*|"
                   r"widow\w*|life span|lifespan|longevity|drown\w*|assassin\w*)\b", re.I)
BS = 'Brihat Samhita (tr. Iyer 1884)'
CH = "Cheiro, The Language of the Hand (1897)"


def e(t):
    return html.escape(str(t), quote=True)


def clean(t):
    t = str(t).replace('⚠', '').strip()
    t = re.sub(r'\s*\((reference-only|risk factor)\)', '', t)
    # The site never names a child's sex (owner's rule): 'sons' and 'daughters' become 'children'
    t = re.sub(r'\bfew or no sons\b', 'few or no children', t)
    t = re.sub(r'\b(sons|daughters)\b', 'children', t)
    t = re.sub(r'\ban? (son|daughter)\b', 'a child', t)
    return t.strip(' ;')


def ok(*parts):
    return not any(NEVER.search(str(p)) for p in parts)


def human(k):
    return {'girdle_of_venus': 'Girdle of Venus', 'ring_of_saturn': 'Ring of Saturn', 'via_lasciva': 'Via lasciva',
            'other_marks': 'Other marks', 'line_of_mars': 'Line of Mars', 'head_line_by_type': 'The head line on each type of hand',
            'triangle_and_quadrangle': 'The great triangle and the quadrangle', 'nails_disposition': 'Nails and temperament',
            'nails_health': 'Nails and health'}.get(k, k.replace('_', ' ').capitalize())


SIGN = {'+': ('good', 'Favourable'), '-': ('hard', 'Unfavourable'), '0': ('mid', 'Neutral')}


def opts(options):
    rows = []
    for o in options:
        if not ok(o.get('option'), o.get('result')):
            continue
        cls, word = SIGN.get(str(o.get('polarity', '0')), SIGN['0'])
        ill = ''
        if o.get('illness'):
            ill = ' <span class="lt-ill">Illness named: ' + e(', '.join(o['illness'])) + '.</span>'
        rows.append('<li class="lt-%s"><b>%s</b>: %s.%s <span class="lt-pol" title="%s">%s</span></li>' % (
            cls, e(clean(o['option']).capitalize()), e(clean(o['result'])), ill, word, word))
    return '<ul class="lt-list">' + ''.join(rows) + '</ul>' if rows else ''


def pairs(d):
    rows = ''.join('<li><b>%s</b>: %s.</li>' % (e(clean(k).capitalize()), e(clean(v))) for k, v in d.items()
                   if isinstance(v, str) and ok(k, v))
    return '<ul class="lt-list">' + rows + '</ul>' if rows else ''


def src(t):
    return '<p class="lt-src">From: ' + e(t) + '</p>'


# ---------------------------------------------------------------- Samudrika (Brihat Samhita 68 and 70)
core = json.load(open(os.path.join(SRC, 'core.json')))
HAND = re.compile(r'^(hand|palm|children lines|thumb)|women: hands')


def bs_section(feats, title, sid, intro):
    out = ['<section class="lt-sec" id="%s"><h2>%s</h2><p class="lt-intro">%s</p>' % (sid, e(title), intro)]
    for f in feats:
        body = opts(f['options'])
        if not body:
            continue
        part = re.sub(r'^(women|hand): ', '', f['part'])
        note = '<p class="lt-note">%s</p>' % e(clean(f['note'])) if f.get('note') and ok(f['note']) else ''
        out.append('<article class="lt-card"><h3>%s</h3>%s%s%s</article>' % (e(part.capitalize()), note, body, src(BS + ', verse ' + f['verse'])))
    out.append('</section>')
    return ''.join(out)


face = [f for f in core['features'] if not HAND.search(f['part'])]
hand = [f for f in core['features'] if HAND.search(f['part'])]
men_face = [f for f in face if f['applies_to'] == 'men']
women_face = [f for f in face if f['applies_to'] == 'women']
both_face = [f for f in face if f['applies_to'] == 'all']
men_hand = [f for f in hand if f['applies_to'] in ('men', 'all')]
women_hand = [f for f in hand if f['applies_to'] == 'women']

# ---------------------------------------------------------------- Garuda and Skanda Puranas (owner's sources, 2026-12-13)
pur = json.load(open(os.path.join(SRC, 'puranas.json')))


def purana_section(sec):
    out = ['<section class="lt-sec" id="%s"><h2>%s</h2><p class="lt-intro">%s</p><div class="lt-grid">' % (
        sec['id'], e(sec['title']), e(sec['intro']))]
    for c in sec['cards']:
        opts_ = [{'option': m, 'result': r, 'polarity': pol} for m, r, pol in c['items']]
        body = opts(opts_)
        note = '<p class="lt-note">%s</p>' % e(clean(c['note'])) if c.get('note') and ok(c['note']) else ''
        if not body and not note:
            continue
        out.append('<article class="lt-card"><h3>%s</h3>%s%s%s</article>' % (e(c['part']), note, body, src(c['cite'])))
    out.append('</div></section>')
    return ''.join(out)


PUR = {s_['id']: purana_section(s_) for s_ in pur['sections']}

# ---------------------------------------------------------------- Cheiro
ch = json.load(open(os.path.join(SRC, 'palmistry_cheiro.json')))


def cheiro_sections():
    out = []
    # Which hand
    out.append('<article class="lt-card"><h3>Which hand to read</h3><p>%s</p>%s</article>' % (e(ch['which_hand']['cheiro']), src(CH)))
    # Hand types
    rows = ''.join('<li><b>%s hand</b>: %s. <i>%s.</i></li>' % (e(t['type'].capitalize()), e(clean(t['shape'])), e(clean(t['traits'])))
                   for t in ch['hand_types'] if ok(t['shape'], t['traits']))
    out.append('<article class="lt-card"><h3>The types of hand</h3><ul class="lt-list">%s</ul>%s</article>' % (rows, src(CH + ', Part I')))
    # Thumb
    t = ch['thumb']
    out.append('<article class="lt-card"><h3>The thumb</h3><p>%s</p>%s%s</article>' % (e(t['principle']), opts(t['options']), src(t['source'].replace('Cheiro,', CH + ',') if 'Cheiro' in t['source'] else t['source'])))
    # Fingers, palm and nails
    fp = ch['fingers_palm_nails']
    for k in ('joints', 'fingers', 'palm', 'nails_disposition'):
        out.append('<article class="lt-card"><h3>%s</h3>%s%s</article>' % (e(human(k) if k != 'palm' else 'The palm'), pairs(fp[k]), src(fp['source'])))
    out.append('<article class="lt-card"><h3>Nails and health</h3><p>%s</p>%s%s</article>' % (e(fp['note']), opts(fp['nails_health']), src(fp['source'])))
    # Mounts
    out.append('<article class="lt-card"><h3>The mounts</h3><p>%s</p>%s%s</article>' % (e(ch['mounts_leaning']), opts(ch['mounts']), src(CH + ', Part I, the mounts')))
    # Lines
    for k, L in ch['lines'].items():
        body = opts(L.get('options', []))
        extra = ''
        if L.get('principle') and ok(L['principle']):
            extra += '<p>%s</p>' % e(L['principle'])
        if isinstance(L.get('timing'), dict):
            extra += '<p class="lt-note">Ages Cheiro gives by position: ' + e('; '.join('%s, %s' % (a, b) for a, b in L['timing'].items())) + '.</p>'
        if not body and not extra:
            continue
        name = human(k) if k in ('girdle_of_venus', 'ring_of_saturn', 'via_lasciva') else 'The %s line' % k.replace('_', ' ')
        if k == 'bracelets':
            name = 'The bracelets'
        if k == 'children':
            name = 'Lines of children'
        if k == 'marriage':
            name = 'Lines of marriage'
        where = '<p class="lt-where">Where: %s.</p>' % e(L['where']) if L.get('where') else ''
        out.append('<article class="lt-card"><h3>%s</h3>%s%s%s%s</article>' % (e(name), where, extra, body, src(L.get('source', CH + ', Part II'))))
    # Signs
    sg = ch['signs']
    sign_rows = []
    for k, v in sg.items():
        if k in ('source', 'status', 'principle'):
            continue
        if isinstance(v, list):
            sign_rows.append('<h4>%s</h4>%s' % (e(human(k) if k == 'other_marks' else 'The ' + k), opts(v)))
        elif isinstance(v, dict):
            rule = '<p>%s</p>' % e(v['rule']) if v.get('rule') and ok(v['rule']) else ''
            sign_rows.append('<h4>%s</h4>%s%s' % (e('The ' + k), rule, opts(v.get('options', []))))
    out.append('<article class="lt-card lt-wide"><h3>Signs on the hand</h3><p>%s</p>%s%s</article>' % (e(sg['principle']), ''.join(sign_rows), src(sg['source'])))
    # Part II extras
    m = ch['more_cheiro_part_ii']
    for k in ('line_of_mars', 'head_line_by_type', 'triangle_and_quadrangle', 'travel'):
        v = m.get(k)
        if not isinstance(v, dict):
            continue
        rule = '<p>%s</p>' % e(v['rule']) if v.get('rule') else ''
        out.append('<article class="lt-card"><h3>%s</h3>%s%s%s</article>' % (e(human(k)), rule, pairs({a: b for a, b in v.items() if a != 'rule'}), src(m['source'])))
    # Timing
    out.append('<article class="lt-card"><h3>Dating the lines</h3><p>%s</p>%s</article>' % (e(ch['timing']['rule']), src(CH + ", 'Time: the system of seven'")))
    return ''.join(out)


# ---------------------------------------------------------------- page frame
CSS = """<style>
.lt{max-width:1180px;margin:0 auto;padding:clamp(22px,4vw,44px) clamp(16px,4vw,36px) 60px;color:#353027;font:16px/1.65 'Noto Sans',system-ui,sans-serif}
.lt h1{margin:0 0 10px;color:#876712;font:700 clamp(30px,4.4vw,46px)/1.15 'Noto Sans',sans-serif;text-wrap:balance}
.lt-lead{max-width:860px;margin:0 0 14px;font-size:17.5px;color:#3d362a}
.lt-line{max-width:860px;margin:0 0 22px;padding:10px 14px;border-left:4px solid #cb9c2a;background:rgba(252,249,240,0.55);border-radius:0 10px 10px 0;color:#3c362b;font-size:15px}
.lt-jump{display:flex;flex-wrap:wrap;gap:10px;margin:0 0 26px;padding:0;list-style:none}
.lt-jump a{display:inline-block;padding:8px 16px;border:1px solid #4e9b27;border-radius:999px;color:#3a7b19;text-decoration:none;font-weight:600}
.lt-jump a:hover,.lt-jump a:focus-visible{background:#66cc33;color:#201b10}
.lt-sec{margin:34px 0 0;scroll-margin-top:110px}
.lt-sec h2{margin:0 0 6px;color:#876712;font:700 clamp(23px,2.8vw,30px)/1.25 'Noto Sans',sans-serif}
.lt-intro{max-width:860px;margin:0 0 16px;color:#4a4232}
.lt-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.lt-card{margin:0;padding:18px 20px;border:1px solid rgba(216,165,28,0.25);border-radius:16px;background:rgba(252,249,240,0.55);min-width:0}
.lt-sec>.lt-card{margin-bottom:16px}
.lt-wide{grid-column:1 / -1}
.lt-card h3{margin:0 0 8px;color:#8e640b;font:700 19px/1.3 'Noto Sans',sans-serif}
.lt-card h4{margin:14px 0 4px;color:#8e640b;font:700 16px/1.3 'Noto Sans',sans-serif}
.lt-card p{margin:0 0 8px}
.lt-where,.lt-note{color:#544c3d;font-size:14.5px}
.lt-list{margin:0 0 8px;padding:0 0 0 18px}
.lt-list li{margin:0 0 6px}
.lt-list b{color:#997300}
.lt-pol{display:inline-block;margin-left:4px;padding:0 7px;border-radius:999px;font-size:11.5px;font-weight:700;vertical-align:1px}
.lt-good .lt-pol{background:rgba(70,210,121,0.192);color:#137742}
.lt-hard .lt-pol{background:rgba(255,55,26,0.192);color:#b11800}
.lt-mid .lt-pol{background:rgba(86,171,43,0.176);color:#443d31}
.lt-ill{color:#8e640b}
.lt-src{margin:8px 0 0!important;color:#625847;font-size:13px}
.lt-left{max-width:860px;margin:34px 0 0;color:#544c3d;font-size:14.5px}
.lt-left h2{color:#876712;font:700 20px/1.3 'Noto Sans',sans-serif;margin:0 0 6px}
.lt-cols{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px}
.lt-cols>.lt-sec{margin-top:20px}
.lt-part{margin:44px 0 0;padding-top:18px;border-top:2px solid rgba(216,165,28,0.35);color:#1f7fb8;font:700 15px/1.3 'Noto Sans',sans-serif;letter-spacing:.08em;text-transform:uppercase}
@media(max-width:860px){.lt-grid,.lt-cols{grid-template-columns:1fr}}
</style>"""

LINE = ("These pages set out what the books say, as literature. oceanofwisdom.site reads no one's palm or face. "
        "The texts are old, and nothing in them is proven.")

LEFT = ("<section class=\"lt-left\"><h2>What these pages leave out</h2><p>Readings of death or life span; Cheiro's "
        "'hands of nations' and other remarks on peoples, which are stereotypes; his chapters on suicide, murder and insanity; "
        "the Brihat Samhita's verses on intimate parts of the body, on height and weight, and those that accuse a person of "
        "crime or misconduct; and, from the Garuda and Skanda Puranas, the readings of widowhood, of harm to a husband or "
        "his family, of chastity, of intimate parts of the body and of bodily functions. Where the Puranas name a son or a "
        "daughter, these pages say a child. Every passage shown names its book and verse or chapter. The same library is described on "
        "<a href=\"/jyotish/sources.html\">every source we use</a>.</p></section>")


def page(slug, title, desc, h1, lead, jump, body):
    head = """<!doctype html><html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0e4d55">
<title>%(title)s | oceanofwisdom.site</title>
<meta name="description" content="%(desc)s">
<link rel="icon" href="/favicon-drop.png">
<link rel="canonical" href="https://www.oceanofwisdom.site/%(slug)s">
<meta property="og:type" content="article"><meta property="og:site_name" content="oceanofwisdom.site"><meta property="og:title" content="%(title)s | oceanofwisdom.site"><meta property="og:description" content="%(desc)s">
<script type="application/ld+json">{"@context":"https://schema.org","@type":"Article","headline":"%(title)s","description":"%(desc)s","inLanguage":"en","isPartOf":{"@type":"WebSite","name":"oceanofwisdom.site","url":"https://www.oceanofwisdom.site/"},"mainEntityOfPage":"https://www.oceanofwisdom.site/%(slug)s"}</script>
<link rel="stylesheet" href="/ocean-global.css">
<script src="/ocean-global.js" defer></script>
<link rel="manifest" href="/manifest.webmanifest">
%(css)s
</head>
<body>
<main class="lt" id="main">
<h1>%(h1)s</h1>
<p class="lt-lead">%(lead)s</p>
<p class="lt-line">%(line)s</p>
<ul class="lt-jump">%(jump)s</ul>
%(body)s
%(left)s
</main>
<!-- Built by scripts/build_literature.py from prophecy/rules/samudrika/. Edit the library or the script, not this file. -->
<script>if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){})});}</script>
<script src="/owl-guide.js" defer></script>
</body>
</html>
""" % dict(slug=slug, title=e(title), desc=e(desc), h1=e(h1), lead=lead, line=e(LINE), css=CSS,
           jump=''.join('<li><a href="#%s">%s</a></li>' % (a, e(b)) for a, b in jump), body=body, left=LEFT)
    open(os.path.join(ROOT, slug), 'w').write(head)


page('palmistry.html', 'Palmistry: what Cheiro and the Samudrika texts say about the hand',
     "What Cheiro's Language of the Hand (1897) and the Brihat Samhita's Samudrika verses say about hands, lines, mounts and marks, for men and for women, each passage with its source.",
     'Palmistry',
     "What two traditions say about the hand: Cheiro's <i>Language of the Hand</i> (1897), the best-known book of Western palmistry, and the Samudrika verses of Varahamihira's <i>Brihat Samhita</i> (6th century), which read the hand of a man and of a woman separately.",
     [('cheiro', 'Cheiro'), ('samudrika-men', 'Samudrika: the hand of a man'), ('samudrika-women', 'Samudrika: the hand of a woman')],
     '<section class="lt-sec" id="cheiro"><h2>Cheiro: The Language of the Hand</h2><p class="lt-intro">Cheiro (William John Warner, 1866 to 1936) read the shape of the hand first, then the mounts, the lines and the signs on them. In the Samudrika tradition the right hand of a man and the left hand of a woman are read (Iyer\'s note to Brihat Samhita 70.10).</p><div class="lt-grid">'
     + cheiro_sections() + '</div></section>'
     + '<div class="lt-cols">'
     + bs_section(men_hand, 'Samudrika: the hand of a man', 'samudrika-men', 'Brihat Samhita, chapter 68, on the features of men: the wrist, palm, nails, fingers, lines and marks.')
     + bs_section(women_hand, 'Samudrika: the hand of a woman', 'samudrika-women', 'Brihat Samhita, chapter 70, on the features of women.')
     + '</div>')

page('physiognomy.html', 'Physiognomy: Samudrika Lakshanam of men and women',
     "What the Brihat Samhita, the Garuda Purana and the Skanda Purana say about the marks of the body, for men and for women separately, each passage with its book and chapter or verse.",
     'Physiognomy',
     "Samudrika Lakshanam, the classical Indian study of the marks of the body, from three books: Varahamihira's <i>Brihat Samhita</i> (6th century; chapter 68 on men, chapter 70 on women, tr. N. Chidambaram Iyer, 1884), the <i>Garuda Purana</i> (chapters 63 to 65, tr. Manmatha Nath Dutt, 1908) and the <i>Skanda Purana</i> (Kashi Khanda, chapter 37, tr. G. V. Tagare). The Purana passages are summarised in our own words.",
     [('men', 'Brihat Samhita: men'), ('women', 'Brihat Samhita: women'), ('both', 'Voice and skin'),
      ('garuda-men', 'Garuda Purana: men'), ('garuda-women', 'Garuda Purana: women'), ('skanda-women', 'Skanda Purana: women')],
     '<div class="lt-cols">'
     + bs_section(men_face, 'Brihat Samhita: features of men', 'men', 'Brihat Samhita, chapter 68: face, forehead, brows, eyes, nose, lips, chin, cheeks, ears, teeth, head and hair.')
     + bs_section(women_face, 'Brihat Samhita: features of women', 'women', 'Brihat Samhita, chapter 70: lips and teeth, nose and eyes, brows and forehead, ears and hair, and neck.')
     + '</div>'
     + bs_section(both_face, 'For men and women: voice and skin', 'both', 'Verses of chapters 68 and 70 that apply to everyone.')
     + '<h2 class="lt-part">The Garuda Purana</h2>'
     + PUR['garuda-men'] + PUR['garuda-women']
     + '<h2 class="lt-part">The Skanda Purana</h2>'
     + PUR['skanda-women'])
print('built palmistry.html and physiognomy.html')
