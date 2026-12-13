#!/usr/bin/env python3
"""Give main action buttons the parrot green accent with white text (white-and-gold theme)."""
import re, sys
GOLD_BG = r'(?:#f0d58d|#d8ad43|#efc85c|#e4bd5c|#f6e2a6|#f3e4b8|#e8c766|#f2cf6e|#e9c46a|var\(--gold\)|var\(--oow-gold\))'
RULE = re.compile(r'([^{}]+)\{([^{}]*)\}')
def fix(m):
    sel, body = m.group(1), m.group(2)
    s = sel.lower()
    if not re.search(r'btn|button|cta|king-link a|\bsubmit', s) or 'ghost' in s or 'chips' in s:
        return m.group(0)
    if not re.search(r'background(?:-color)?\s*:\s*' + GOLD_BG + r'\s*(?:!important)?\s*(?:;|$)', body, re.I):
        return m.group(0)
    hover = re.search(r':hover|:focus|:active', s)
    new = re.sub(r'(background(?:-color)?\s*:\s*)' + GOLD_BG, lambda x: x.group(1) + ('#2f7d12' if hover else '#3f9a1c'), body, flags=re.I)
    if re.search(r'(?<![-\w])color\s*:', new):
        new = re.sub(r'((?<![-\w])color\s*:\s*)[^;!}]+', r'\1#ffffff', new)
    else:
        new = new.rstrip(';') + ';color:#ffffff'
    return sel + '{' + new + '}'
for p in sys.argv[1:]:
    src = open(p, encoding='utf-8').read()
    if p.endswith('.css'):
        out = RULE.sub(fix, src)
    else:
        out = re.sub(r'(<style\b[^>]*>)(.*?)(</style>)', lambda m: m.group(1) + RULE.sub(fix, m.group(2)) + m.group(3), src, flags=re.S | re.I)
    if out != src:
        open(p, 'w', encoding='utf-8').write(out)
        print('changed', p)
