#!/usr/bin/env python3
"""Turn the site's dark navy-and-gold styles into the white-and-gold theme.

Colours are mapped by the role they play in each CSS declaration:
  text   (color, fill, ...)        light text becomes dark ink; pale gold becomes deep gold;
                                   cyan/teal accents become parrot green; blue stays as sky blue.
  ground (background, ...)         dark grounds become white or a soft cream; light overlays
                                   become faint gold tints; teal buttons become parrot green.
  line   (border, outline, ...)    lines keep their hue, darkened enough to show on white.
  shadow (box-shadow, text-shadow) dark shadows are softened; glows become faint gold.
Print styles (@media print) are left alone, since they were already written for paper.

Usage: python3 scripts/light_theme.py FILE...   (rewrites files in place, prints a count)
"""
import colorsys
import re
import sys

HEX = r'#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})\b'
FUNC = r'(?:rgba?|hsla?)\(\s*[^()]*\)'
NAMED = r'\b(?:white|black)\b'
COLOR_RE = re.compile('(' + HEX + '|' + FUNC + '|' + NAMED + ')')

GOLD_DEEP = 0.30     # lightness of gold text on white
GREEN_HUE = 100 / 360  # parrot green


def parse(tok):
    t = tok.strip().lower()
    if t == 'white':
        return (1.0, 1.0, 1.0, 1.0, 'hex')
    if t == 'black':
        return (0.0, 0.0, 0.0, 1.0, 'hex')
    if t.startswith('#'):
        h = t[1:]
        if len(h) in (3, 4):
            h = ''.join(c * 2 for c in h)
        r, g, b = (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
        a = int(h[6:8], 16) / 255 if len(h) == 8 else 1.0
        return (r, g, b, a, 'hex')
    m = re.match(r'(rgba?|hsla?)\((.*)\)', t)
    if not m:
        return None
    kind, body = m.group(1), m.group(2)
    if 'var(' in body or 'calc(' in body:
        return None
    parts = [p for p in re.split(r'[\s,/]+', body.strip()) if p]
    if len(parts) < 3:
        return None
    try:
        if kind.startswith('rgb'):
            vals = []
            for p in parts[:3]:
                vals.append(float(p[:-1]) / 100 if p.endswith('%') else float(p) / 255)
            r, g, b = vals
        else:
            hh = float(parts[0].replace('deg', '')) / 360
            ss = float(parts[1].rstrip('%')) / 100
            ll = float(parts[2].rstrip('%')) / 100
            r, g, b = colorsys.hls_to_rgb(hh % 1, ll, ss)
        a = 1.0
        if len(parts) >= 4:
            p = parts[3]
            a = float(p[:-1]) / 100 if p.endswith('%') else float(p)
        return (r, g, b, a, 'func')
    except ValueError:
        return None


def fmt(r, g, b, a):
    r, g, b = (max(0, min(255, round(x * 255))) for x in (r, g, b))
    if a >= 0.999:
        return '#%02x%02x%02x' % (r, g, b)
    a = round(max(0.0, min(1.0, a)), 3)
    return 'rgba(%d,%d,%d,%s)' % (r, g, b, ('%g' % a))


def hls(r, g, b):
    h, l, s = colorsys.rgb_to_hls(r, g, b)
    return h, l, s


def rgb(h, l, s):
    return colorsys.hls_to_rgb(h % 1, max(0, min(1, l)), max(0, min(1, s)))


def family(h, s, l):
    deg = h * 360
    if s < 0.16 or l > 0.97 or l < 0.03:
        return 'neutral'
    if 25 <= deg < 68:
        return 'gold'
    if 150 <= deg < 200:
        return 'teal'
    if 200 <= deg < 255:
        return 'blue'
    if 68 <= deg < 150:
        return 'green'
    return 'warm'  # reds, pinks, purples, oranges


def map_text(r, g, b, a):
    h, l, s = hls(r, g, b)
    fam = family(h, s, l)
    if l < 0.45:
        # dark text (usually on a gold or light button): keep it dark, warm it
        if fam in ('neutral', 'teal', 'blue'):
            return rgb(40 / 360, min(l, 0.16), 0.35) + (a,)
        return (r, g, b, a)
    nl = 0.10 + (1 - l) * 0.55
    if fam == 'blue' or (fam != 'gold' and (s < 0.35 or l > 0.88) and fam in ('neutral', 'teal', 'green')):
        fam = 'neutral'
    if fam == 'neutral':
        return rgb(38 / 360, min(nl + 0.04, 0.36), 0.16) + (a,)
    if fam == 'gold':
        return rgb(h, GOLD_DEEP, max(s, 0.72)) + (a,)
    if fam == 'teal':
        return rgb(GREEN_HUE, 0.29, 0.66) + (a,)
    if fam == 'green':
        return rgb(h, 0.27, max(s, 0.55)) + (a,)
    if fam == 'blue':
        return rgb(h, 0.33, max(s, 0.6)) + (a,)
    return rgb(h, min(nl + 0.12, 0.38), max(s, 0.55)) + (a,)


def map_ground(r, g, b, a):
    h, l, s = hls(r, g, b)
    fam = family(h, s, l)
    if l < 0.5:
        nl = 0.985 - l * 0.22
        if fam in ('neutral', 'teal', 'blue'):
            if l < 0.06:
                return (1.0, 1.0, 1.0, a)
            return rgb(45 / 360, nl, 0.62) + (a,)
        return rgb(h, max(nl - 0.02, 0.9), min(max(s, 0.45), 0.75)) + (a,)
    # light grounds
    if a < 0.5:
        # a soft lightening overlay on the old dark page: becomes a faint tint on white
        if fam == 'teal':
            return rgb(GREEN_HUE, 0.42, 0.6) + (min(a * 1.1, 0.3),)
        if fam in ('neutral', 'blue'):
            return rgb(43 / 360, 0.45, 0.7) + (min(a * 1.2, 0.3),)
        return rgb(h, min(l, 0.55), max(s, 0.6)) + (min(a * 1.2, 0.35),)
    if fam == 'teal':
        return rgb(GREEN_HUE, 0.5, 0.6) + (a,)
    return (r, g, b, a)


def map_line(r, g, b, a):
    h, l, s = hls(r, g, b)
    fam = family(h, s, l)
    if l >= 0.5:
        if fam == 'teal':
            return rgb(GREEN_HUE, 0.38, 0.6) + (a,)
        if fam in ('neutral', 'blue') and s < 0.3:
            return rgb(40 / 360, 0.38, 0.45) + (min(1, a * 1.1),)
        return rgb(h, min(l, 0.48), max(s, 0.6)) + (a,)
    if a < 0.999:
        return (r, g, b, a * 0.35)
    # opaque dark line on the old dark page: a soft cream line now
    if fam in ('neutral', 'teal', 'blue'):
        return rgb(43 / 360, 0.8, 0.5) + (a,)
    return rgb(h, 0.78, min(max(s, 0.4), 0.7)) + (a,)


def map_shadow(r, g, b, a):
    h, l, s = hls(r, g, b)
    if l < 0.5:
        return rgb(35 / 360, 0.25, 0.3) + (min(a * 0.35, 0.2),)
    fam = family(h, s, l)
    if fam == 'teal':
        return rgb(GREEN_HUE, 0.45, 0.6) + (a * 0.4,)
    return rgb(43 / 360, 0.55, 0.75) + (a * 0.45,)


MAPS = {'text': map_text, 'ground': map_ground, 'line': map_line, 'shadow': map_shadow}

TEXT_PROPS = {'color', 'fill', 'stroke', 'caret-color', '-webkit-text-fill-color', 'text-decoration-color',
              'text-emphasis-color', 'column-rule-color', 'accent-color', 'stop-color', 'flood-color',
              'lighting-color', 'scrollbar-color', '-webkit-text-stroke-color', '-webkit-text-stroke'}
GROUND_PROPS = {'background', 'background-color', 'background-image', 'border-image', 'mask'}
SHADOW_PROPS = {'box-shadow', 'text-shadow', 'filter', 'drop-shadow'}


def role_for(prop, value, rule_text):
    p = prop.strip().lower()
    if p.startswith('--'):
        n = p
        if re.search(r'bg|back|surface|panel|card|base|deep|navy|night|dark|paper|sheet|tile|well|field|pane|fill|ground', n):
            return 'ground'
        if re.search(r'line|border|rule|edge|stroke|hair|outline|divider', n):
            return 'line'
        if re.search(r'shadow|glow', n):
            return 'shadow'
        if re.search(r'ink|text|fg|muted|soft|dim|faint|gold|accent|cyan|teal|link|head|title|label|hi|cream|ivory|pale|light|white|star', n):
            return 'text'
        return 'auto'
    if p in TEXT_PROPS:
        return 'text'
    if p in GROUND_PROPS or p.startswith('background'):
        if re.search(r'background-clip\s*:\s*text|-webkit-background-clip\s*:\s*text', rule_text):
            return 'text'
        return 'ground'
    if p in SHADOW_PROPS:
        return 'shadow'
    if p.startswith('border') or p.startswith('outline') or p in ('column-rule',):
        return 'line'
    return None


def convert_value(prop, value, rule_text, counter):
    role = role_for(prop, value, rule_text)
    if role is None:
        return value

    def rep(m):
        tok = m.group(1)
        c = parse(tok)
        if c is None:
            return tok
        r, g, b, a, _ = c
        use = role
        if use == 'auto':
            _, l, _ = hls(r, g, b)
            use = 'ground' if l < 0.45 else 'text'
        nr, ng, nb, na = MAPS[use](r, g, b, a)
        counter[0] += 1
        return fmt(nr, ng, nb, na)

    return COLOR_RE.sub(rep, value)


DECL_RE = re.compile(r'(?P<prop>(?:--)?[A-Za-z-][\w-]*)\s*:\s*(?P<val>[^;{}]*)')


def convert_block(body, rule_text, counter):
    out, pos = [], 0
    for m in DECL_RE.finditer(body):
        out.append(body[pos:m.start('val')])
        out.append(convert_value(m.group('prop'), m.group('val'), rule_text, counter))
        pos = m.end('val')
    out.append(body[pos:])
    return ''.join(out)


def convert_css(css, counter):
    """Walk a stylesheet, converting declarations, skipping @media print blocks."""
    out, i, n = [], 0, len(css)
    while i < n:
        # comments
        if css.startswith('/*', i):
            j = css.find('*/', i + 2)
            j = n if j < 0 else j + 2
            out.append(css[i:j]); i = j; continue
        j = css.find('{', i)
        if j < 0:
            out.append(css[i:]); break
        selector = css[i:j]
        # find matching close brace
        depth, k = 1, j + 1
        while k < n and depth:
            if css.startswith('/*', k):
                e = css.find('*/', k + 2); k = n if e < 0 else e + 2; continue
            if css[k] == '{': depth += 1
            elif css[k] == '}': depth -= 1
            k += 1
        inner = css[j + 1:k - 1]
        sel = selector.strip().lower()
        if sel.startswith('@media') and 'print' in sel and 'screen' not in sel:
            out.append(css[i:k])
        elif sel.startswith('@') and '{' in inner:
            out.append(selector + '{' + convert_css(inner, counter) + '}')
        elif sel.startswith('@keyframes') or sel.startswith('@-webkit-keyframes'):
            out.append(selector + '{' + convert_css(inner, counter) + '}')
        else:
            body = convert_block(inner, inner, counter)
            body = re.sub(r'color-scheme\s*:\s*dark', 'color-scheme:light', body)
            out.append(selector + '{' + body + '}')
        i = k
    return ''.join(out)


STYLE_TAG = re.compile(r'(<style\b[^>]*>)(.*?)(</style>)', re.S | re.I)
STYLE_ATTR = re.compile(r'(\sstyle\s*=\s*)(["\'])(.*?)\2', re.S | re.I)
THEME_META = re.compile(r'(<meta\s+name=["\']theme-color["\']\s+content=["\'])#[0-9a-fA-F]{3,8}(["\'])', re.I)
SCHEME_META = re.compile(r'(<meta\s+name=["\']color-scheme["\']\s+content=["\'])[^"\']*(["\'])', re.I)


def convert_html(text, counter):
    text = STYLE_TAG.sub(lambda m: m.group(1) + convert_css(m.group(2), counter) + m.group(3), text)

    def attr(m):
        v = m.group(3)
        if '{' in v or '}' in v:
            return m.group(0)
        return m.group(1) + m.group(2) + convert_block(v, v, counter) + m.group(2)

    # only style attributes inside markup, not inside <script>
    parts = re.split(r'(<script\b.*?</script>)', text, flags=re.S | re.I)
    for idx in range(0, len(parts), 2):
        parts[idx] = STYLE_ATTR.sub(attr, parts[idx])
        parts[idx] = convert_svg_attrs(parts[idx], counter)
    text = ''.join(parts)
    text = THEME_META.sub(lambda m: m.group(1) + '#ffffff' + m.group(2), text)
    text = SCHEME_META.sub(lambda m: m.group(1) + 'light' + m.group(2), text)
    return text


SVG_TAG = re.compile(r'<(text|tspan|textPath|rect|path|circle|ellipse|polygon|polyline|line|g|use|stop)\b([^<>]*)>', re.I)
SVG_ATTR = re.compile(r'\b(fill|stroke|stop-color)=(["\'])([^"\']*)\2')


def convert_svg_attrs(markup, counter):
    def tag(m):
        name = m.group(1).lower()

        def attr(a):
            which, q, val = a.group(1).lower(), a.group(2), a.group(3)
            c = parse(val)
            if c is None:
                return a.group(0)
            r, g, b, al, _ = c
            h, l, s = hls(r, g, b)
            fam = family(h, s, l)
            new = None
            if which == 'fill' and name in ('text', 'tspan', 'textpath'):
                if l >= 0.45 and fam != 'warm':
                    new = map_text(r, g, b, al)
            elif which in ('fill', 'stop-color'):
                if l < 0.4 and fam in ('neutral', 'teal', 'blue'):
                    new = map_ground(r, g, b, al)
            else:  # stroke
                if l < 0.4 and fam in ('neutral', 'teal', 'blue'):
                    new = rgb(43 / 360, 0.62, 0.55) + (al,)
                elif l >= 0.6 and fam in ('neutral', 'teal', 'gold', 'blue'):
                    new = map_line(r, g, b, al)
            if new is None:
                return a.group(0)
            counter[0] += 1
            return which + '=' + q + fmt(*new) + q
        return '<' + m.group(1) + SVG_ATTR.sub(attr, m.group(2)) + '>'

    out, pos = [], 0
    for m in re.finditer(r'<svg\b.*?</svg>', markup, re.S | re.I):
        out.append(markup[pos:m.start()])
        out.append(SVG_TAG.sub(tag, m.group(0)))
        pos = m.end()
    out.append(markup[pos:])
    return ''.join(out)


def main(paths):
    total = 0
    for p in paths:
        with open(p, encoding='utf-8') as fh:
            src = fh.read()
        counter = [0]
        if p.endswith('.css'):
            new = convert_css(src, counter)
        else:
            new = convert_html(src, counter)
        if new != src:
            with open(p, 'w', encoding='utf-8') as fh:
                fh.write(new)
        total += counter[0]
        print('%5d  %s' % (counter[0], p))
    print('total', total)


if __name__ == '__main__':
    main(sys.argv[1:])
