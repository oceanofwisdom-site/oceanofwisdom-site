#!/usr/bin/env python3
"""Infographics for the Jyotish Reference Guide, drawn with exact geometry and inserted between
<!--fig:NAME--> and <!--/fig:NAME--> markers in the guide pages. Safe to run repeatedly.
Usage: python3 scripts/jyotish_figures.py
"""
import math, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "jyotish"
GOLD, TEAL, INK, SOFT, CARD = "#f0d58d", "#6fe0d4", "#e6edf3", "#a9c3cf", "#0e3d45"

SIGNS = [("Mesha", "Aries"), ("Vrishabha", "Taurus"), ("Mithuna", "Gemini"), ("Karka", "Cancer"), ("Simha", "Leo"),
         ("Kanya", "Virgo"), ("Tula", "Libra"), ("Vrishchika", "Scorpio"), ("Dhanu", "Sagittarius"),
         ("Makara", "Capricorn"), ("Kumbha", "Aquarius"), ("Mina", "Pisces")]
NAKS = ["Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha", "Magha",
        "P. Phalguni", "U. Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha", "Mula",
        "P. Ashadha", "U. Ashadha", "Shravana", "Dhanishta", "Shatabhisha", "P. Bhadrapada", "U. Bhadrapada", "Revati"]
# Vimshottari order and years (BPHS 46.12-15); nakshatra lords repeat in this order from Ashwini.
VIM = [("Ketu", 7, "#8a4b25"), ("Venus", 20, "#e9d3a0"), ("Sun", 6, "#f39a1e"), ("Moon", 10, "#c9ced8"),
       ("Mars", 7, "#d4572d"), ("Rahu", 18, "#5b4b95"), ("Jupiter", 16, "#c99a6b"), ("Saturn", 19, "#6f87a6"),
       ("Mercury", 17, "#8fb79a")]


def pol(cx, cy, r, deg):
    """Point on a circle; 0 deg = 9 o'clock (the eastern horizon, where Aries starts), counter-clockwise."""
    a = math.radians(180 - deg)
    return cx + r * math.cos(a), cy - r * math.sin(a)


def arc(cx, cy, r1, r2, d1, d2, fill, stroke="#072529"):
    p1, p2 = pol(cx, cy, r2, d1), pol(cx, cy, r2, d2)
    p3, p4 = pol(cx, cy, r1, d2), pol(cx, cy, r1, d1)
    large = 1 if d2 - d1 > 180 else 0
    return (f'<path d="M{p1[0]:.1f} {p1[1]:.1f}A{r2} {r2} 0 {large} 1 {p2[0]:.1f} {p2[1]:.1f}'
            f'L{p3[0]:.1f} {p3[1]:.1f}A{r1} {r1} 0 {large} 0 {p4[0]:.1f} {p4[1]:.1f}Z" fill="{fill}" stroke="{stroke}" stroke-width="1.2"/>')


def text_at(cx, cy, r, deg, s, size, fill, weight=400, rotate=True):
    x, y = pol(cx, cy, r, deg)
    rot = ""
    if rotate:
        ang = (deg - 90) % 360  # along the circle, kept upright
        if ang > 90:
            ang -= 180
        if ang > 90:
            ang -= 180
        rot = f' transform="rotate({ang:.1f} {x:.1f} {y:.1f})"'
    return (f'<text x="{x:.1f}" y="{y:.1f}" text-anchor="middle" dominant-baseline="central" font-size="{size}" '
            f'font-weight="{weight}" fill="{fill}"{rot}>{s}</text>')


def zodiac_wheel():
    cx = cy = 320
    o = ['<svg viewBox="0 0 640 640" role="img" aria-labelledby="zw-t zw-d" font-family="Noto Sans, sans-serif">',
         '<title id="zw-t">The zodiac of Jyotish</title>',
         '<desc id="zw-d">Twelve signs of 30 degrees each, from Mesha (Aries) to Mina (Pisces), inside a ring of 27 nakshatras '
         'of 13 degrees 20 minutes each, from Ashwini to Revati. Nine nakshatra quarters make one sign.</desc>',
         f'<circle cx="{cx}" cy="{cy}" r="312" fill="#072529"/>']
    for i, n in enumerate(NAKS):
        d1, d2 = i * 360 / 27, (i + 1) * 360 / 27
        o.append(arc(cx, cy, 236, 306, d1, d2, "#0b3a41" if i % 2 else "#0e4d55"))
        o.append(text_at(cx, cy, 284, (d1 + d2) / 2, str(i + 1), 12, GOLD, 700, rotate=False))
        o.append(text_at(cx, cy, 256, (d1 + d2) / 2, n, 7.4 if len(n) > 10 else 8.6, INK))
    for i, (sa, en) in enumerate(SIGNS):
        d1, d2 = i * 30, (i + 1) * 30
        o.append(arc(cx, cy, 150, 232, d1, d2, CARD if i % 2 else "#114a54", GOLD))
        o.append(text_at(cx, cy, 206, d1 + 15, sa, 13, GOLD, 700))
        o.append(text_at(cx, cy, 182, d1 + 15, en, 11, SOFT))
        o.append(text_at(cx, cy, 160, d1 + 15, str(i + 1), 10, TEAL, 700, rotate=False))
    o.append(f'<circle cx="{cx}" cy="{cy}" r="146" fill="#072529" stroke="{GOLD}" stroke-width="1.5"/>')
    o.append(f'<text x="{cx}" y="{cy - 14}" text-anchor="middle" font-family="Cinzel, serif" font-size="26" fill="{GOLD}">Bhachakra</text>')
    o.append(f'<text x="{cx}" y="{cy + 14}" text-anchor="middle" font-size="13" fill="{SOFT}">12 signs × 30°</text>')
    o.append(f'<text x="{cx}" y="{cy + 34}" text-anchor="middle" font-size="13" fill="{SOFT}">27 nakshatras × 13°20′</text>')
    o.append("</svg>")
    return ('<figure class="jy-fig">' + "".join(o) +
            '<figcaption>The zodiac as Jyotish divides it (sidereal). The inner ring holds the twelve signs (rashis) of 30° '
            'each; the outer ring the 27 nakshatras of 13°20′ each, numbered from Ashwini. Each nakshatra has four quarters '
            '(padas) of 3°20′, so nine padas fill one sign and every three signs hold exactly four nakshatras.</figcaption></figure>')


def vimshottari_ring():
    cx = cy = 300
    o = ['<svg viewBox="0 0 600 600" role="img" aria-labelledby="vr-t vr-d" font-family="Noto Sans, sans-serif">',
         '<title id="vr-t">The 120-year Vimshottari cycle</title>',
         '<desc id="vr-d">Nine periods in fixed order: Ketu 7 years, Venus 20, Sun 6, Moon 10, Mars 7, Rahu 18, Jupiter 16, '
         'Saturn 19, Mercury 17, totalling 120 years.</desc>',
         '<style>@keyframes vr-sweep{to{transform:rotate(-360deg)}}.vr-hand{transform-origin:300px 300px;animation:vr-sweep 120s linear infinite}'
         '@media (prefers-reduced-motion:reduce){.vr-hand{animation:none}}</style>']
    start = 0.0
    for name, yrs, col in VIM:
        span = yrs * 3
        o.append(arc(cx, cy, 150, 262, start, start + span, col))
        mid = start + span / 2
        o.append(text_at(cx, cy, 222, mid, name, 15 if yrs > 8 else 12, "#0b2d33", 700))
        o.append(text_at(cx, cy, 188, mid, f"{yrs} yrs", 12 if yrs > 8 else 10.5, "#0b2d33"))
        start += span
    o.append(f'<circle cx="{cx}" cy="{cy}" r="146" fill="#072529" stroke="{GOLD}" stroke-width="1.5"/>')
    o.append(f'<circle cx="{cx}" cy="{cy}" r="268" fill="none" stroke="{GOLD}" stroke-width="1.2"/>')
    hx, hy = pol(cx, cy, 276, 0)
    o.append(f'<g class="vr-hand"><line x1="{cx}" y1="{cy}" x2="{hx:.1f}" y2="{hy:.1f}" stroke="{GOLD}" stroke-width="2.5" stroke-linecap="round"/>'
             f'<circle cx="{hx:.1f}" cy="{hy:.1f}" r="6" fill="{GOLD}"/></g>')
    o.append(f'<circle cx="{cx}" cy="{cy}" r="8" fill="{GOLD}"/>')
    o.append(f'<text x="{cx}" y="{cy - 22}" text-anchor="middle" font-family="Cinzel, serif" font-size="40" fill="{GOLD}">120</text>')
    o.append(f'<text x="{cx}" y="{cy + 22}" text-anchor="middle" font-size="15" fill="{SOFT}">years in one cycle</text>')
    o.append("</svg>")
    return ('<figure class="jy-fig">' + "".join(o) +
            '<figcaption>Vimshottari runs through the nine grahas in this fixed order, each for a fixed number of years '
            '(BPHS 46.12–15). The cycle starts with the lord of the Moon\'s birth nakshatra, part-way through that period. '
            'The gold hand sweeps the whole cycle in two minutes, one second for each year.</figcaption></figure>')


def house_kinds():
    # North Indian layout: houses fixed, House 1 at the top centre.
    H = {1: "120,120 240,0 360,120 240,240", 2: "0,0 240,0 120,120", 3: "0,0 120,120 0,240",
         4: "0,240 120,120 240,240 120,360", 5: "0,240 120,360 0,480", 6: "0,480 120,360 240,480",
         7: "120,360 240,240 360,360 240,480", 8: "240,480 360,360 480,480", 9: "480,480 360,360 480,240",
         10: "240,240 360,120 480,240 360,360", 11: "480,240 360,120 480,0", 12: "480,0 360,120 240,0"}
    C = {1: (240, 120), 2: (120, 42), 3: (42, 120), 4: (120, 240), 5: (42, 360), 6: (120, 438), 7: (240, 360),
         8: (360, 438), 9: (438, 360), 10: (360, 240), 11: (438, 120), 12: (360, 42)}
    kind = {1: "both", 4: "k", 7: "k", 10: "k", 5: "t", 9: "t", 6: "d", 8: "d", 12: "d"}
    fill = {"both": "url(#hk-both)", "k": "#d9bd6e", "t": "#4fc2b6", "d": "#22394a"}
    o = ['<svg viewBox="-10 -10 500 500" role="img" aria-labelledby="hk-t hk-d" font-family="Noto Sans, sans-serif">',
         '<title id="hk-t">Kendras, trikonas and dusthanas</title>',
         '<desc id="hk-d">A North Indian chart. Houses 1, 4, 7 and 10 are kendras (angles); houses 1, 5 and 9 are trikonas '
         '(trines); house 1 is both. Houses 6, 8 and 12 are dusthanas. The others are 2, 3 and 11.</desc>',
         '<defs><linearGradient id="hk-both" x1="0" y1="0" x2="1" y2="0"><stop offset="50%" stop-color="#d9bd6e"/>'
         '<stop offset="50%" stop-color="#4fc2b6"/></linearGradient></defs>',
         '<rect x="0" y="0" width="480" height="480" fill="#0b3a41"/>']
    for h, pts in H.items():
        o.append(f'<polygon points="{pts}" fill="{fill.get(kind.get(h), "transparent")}" stroke="{GOLD}" stroke-width="1.6"/>')
        x, y = C[h]
        dark = kind.get(h) in ("both", "k", "t")
        o.append(f'<text x="{x}" y="{y}" text-anchor="middle" dominant-baseline="central" font-size="20" font-weight="700" fill="{"#0b2d33" if dark else INK}">{h}</text>')
    o.append("</svg>")
    legend = ('<ul class="jy-legend"><li><span class="jy-swatch" style="background:#d9bd6e"></span>Kendras (angles): 1, 4, 7, 10</li>'
              '<li><span class="jy-swatch" style="background:#4fc2b6"></span>Trikonas (trines): 1, 5, 9</li>'
              '<li><span class="jy-swatch" style="background:#22394a;border:1px solid #6b8597"></span>Dusthanas: 6, 8, 12</li></ul>')
    return ('<figure class="jy-fig">' + "".join(o) + legend +
            '<figcaption>Raja yogas join the lord of a kendra with the lord of a trikona, and the 1st house counts as both '
            '(BPHS 34.11–13). The 6th, 8th and 12th are the dusthanas; their lords placed in one another\'s houses give the '
            'viparita raja yogas (Phaladeepika VI.57–69).</figcaption></figure>')


def aspect_wheels():
    """Four small wheels: houses counted from the planet (1 at the top, counting anticlockwise); aspected houses glow."""
    sets = [("All planets", "#e6edf3", [7], "pl-sun"), ("Mars", "#d4572d", [4, 7, 8], "pl-mars"),
            ("Jupiter", "#c99a6b", [5, 7, 9], "pl-jupiter"), ("Saturn", "#e2c07c", [3, 7, 10], "pl-saturn")]
    cards = []
    for title, col, hs, _ in sets:
        cx = cy = 110
        o = [f'<svg viewBox="0 0 220 250" role="img" aria-label="{title}: aspects the {", ".join(str(h) for h in hs)} house(s) counted from itself" font-family="Noto Sans, sans-serif">',
             '<defs><marker id="ah-%s" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10Z" fill="%s"/></marker></defs>' % (title[:3], GOLD)]
        for h in range(1, 13):
            d1 = 90 - (h - 1) * 30 + 15  # house 1 centred at the top, then clockwise
            d2 = d1 - 30
            on = h in hs
            o.append(arc(cx, cy, 58, 100, d2, d1, GOLD if on else ("#0e4d55" if h % 2 else "#0b3a41"), "#072529"))
            o.append(text_at(cx, cy, 80, d1 - 15, str(h), 13, "#0b2d33" if on else SOFT, 700, rotate=False))
        o.append(f'<circle cx="{cx}" cy="{cy}" r="54" fill="#072529"/>')
        px, py = pol(cx, cy, 34, 90)
        for h in hs:
            tx, ty = pol(cx, cy, 50, 90 - (h - 1) * 30)
            o.append(f'<line x1="{px:.1f}" y1="{py:.1f}" x2="{tx:.1f}" y2="{ty:.1f}" stroke="{GOLD}" stroke-width="2" marker-end="url(#ah-{title[:3]})"/>')
        o.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="9" fill="{col}" stroke="#072529" stroke-width="1.5"/>')
        o.append(f'<text x="{cx}" y="236" text-anchor="middle" font-family="Cinzel, serif" font-size="17" fill="{GOLD}">{title}</text>')
        o.append("</svg>")
        cards.append("".join(o))
    grid = '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px">' + "".join(f"<div>{c}</div>" for c in cards) + "</div>"
    return ('<figure class="jy-fig">' + grid +
            '<figcaption>Aspects (drishti), counting houses anticlockwise from the planet itself, which sits in house 1 at the top. '
            'Every planet aspects the 7th fully; Mars also the 4th and 8th, Jupiter the 5th and 9th, Saturn the 3rd and 10th '
            '(BPHS 26.2–5). Partial aspects on other houses are left out of the picture.</figcaption></figure>')


def house_names():
    H = {1: "120,120 240,0 360,120 240,240", 2: "0,0 240,0 120,120", 3: "0,0 120,120 0,240",
         4: "0,240 120,120 240,240 120,360", 5: "0,240 120,360 0,480", 6: "0,480 120,360 240,480",
         7: "120,360 240,240 360,360 240,480", 8: "240,480 360,360 480,480", 9: "480,480 360,360 480,240",
         10: "240,240 360,120 480,240 360,360", 11: "480,240 360,120 480,0", 12: "480,0 360,120 240,0"}
    C = {1: (240, 110), 2: (120, 38), 3: (40, 120), 4: (120, 230), 5: (40, 360), 6: (120, 442), 7: (240, 350),
         8: (360, 442), 9: (440, 360), 10: (360, 230), 11: (440, 120), 12: (360, 38)}
    N = {1: ("Tanu", "self"), 2: ("Dhana", "wealth"), 3: ("Sahaja", "courage"), 4: ("Sukha", "home"),
         5: ("Putra", "children"), 6: ("Ari", "rivals"), 7: ("Yuvati", "partner"), 8: ("Randhra", "obstacles"),
         9: ("Dharma", "fortune"), 10: ("Karma", "career"), 11: ("Labha", "gains"), 12: ("Vyaya", "expenses")}
    kind = {1: "#d9bd6e", 4: "#d9bd6e", 7: "#d9bd6e", 10: "#d9bd6e"}
    o = ['<svg viewBox="-10 -10 500 500" role="img" aria-labelledby="hn-t hn-d" font-family="Noto Sans, sans-serif">',
         '<title id="hn-t">The twelve houses</title>',
         '<desc id="hn-d">A North Indian chart with each house named: 1 Tanu (self), 2 Dhana (wealth), 3 Sahaja (courage), '
         '4 Sukha (home), 5 Putra (children), 6 Ari (rivals), 7 Yuvati (partner), 8 Randhra (obstacles), 9 Dharma (fortune), '
         '10 Karma (career), 11 Labha (gains), 12 Vyaya (expenses). The four angles are shaded gold.</desc>',
         '<rect x="0" y="0" width="480" height="480" fill="#0b3a41"/>']
    for h, pts in H.items():
        o.append(f'<polygon points="{pts}" fill="{kind.get(h, "transparent")}" fill-opacity="{0.9 if h in kind else 0}" stroke="{GOLD}" stroke-width="1.6"/>')
        x, y = C[h]
        dark = h in kind
        small = h in (2, 3, 5, 6, 8, 9, 11, 12)
        o.append(f'<text x="{x}" y="{y - (9 if small else 14)}" text-anchor="middle" font-size="{12 if small else 15}" font-weight="700" fill="{"#0b2d33" if dark else GOLD}">{h} · {N[h][0]}</text>')
        o.append(f'<text x="{x}" y="{y + (7 if small else 10)}" text-anchor="middle" font-size="{11 if small else 13}" fill="{"#0b2d33" if dark else SOFT}">{N[h][1]}</text>')
    o.append("</svg>")
    return ('<figure class="jy-fig">' + "".join(o) +
            '<figcaption>The twelve houses (bhavas) on a North Indian chart, where the houses stay fixed and the signs move. '
            'Names from BPHS 11; the one-word glosses are only reminders, and each house governs much more (see the table below). '
            'Gold marks the four angles (kendras).</figcaption></figure>')


def rashi_drishti():
    """Jaimini sign aspects: movable signs aspect the fixed signs except the adjacent one (and vice versa);
    dual signs aspect each other (BPHS 8.1-3)."""
    cx = cy = 260
    MOV, FIX, DUAL = [0, 3, 6, 9], [1, 4, 7, 10], [2, 5, 8, 11]
    def pt(i, r):
        return pol(cx, cy, r, i * 30 + 15)
    o = ['<svg viewBox="0 0 520 520" role="img" aria-labelledby="rd-t rd-d" font-family="Noto Sans, sans-serif">',
         '<title id="rd-t">Jaimini sign aspects (rashi drishti)</title>',
         '<desc id="rd-d">Each movable sign aspects the three fixed signs that are not next to it, and each fixed sign the three movable signs '
         'not next to it; each dual sign aspects the other three dual signs. For example Aries aspects Leo, Scorpio and Aquarius.</desc>']
    lines = set()
    for m in MOV:
        for f in FIX:
            if (f - m) % 12 not in (1, 11):
                lines.add((min(m, f), max(m, f), TEAL))
    for a in DUAL:
        for b in DUAL:
            if a < b:
                lines.add((a, b, GOLD))
    for a, b, col in sorted(lines):
        x1, y1 = pt(a, 178); x2, y2 = pt(b, 178)
        o.append(f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{col}" stroke-width="1.6" stroke-opacity=".75"/>')
    kind_col = {**{i: "#6fe0d4" for i in MOV}, **{i: "#9fb2c8" for i in FIX}, **{i: GOLD for i in DUAL}}
    for i, (sa, en) in enumerate(SIGNS):
        x, y = pt(i, 205)
        o.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="38" fill="#0e3d45" stroke="{kind_col[i]}" stroke-width="2"/>')
        o.append(f'<text x="{x:.1f}" y="{y - 5:.1f}" text-anchor="middle" font-size="12.5" font-weight="700" fill="{INK}">{en}</text>')
        k = "movable" if i in MOV else "fixed" if i in FIX else "dual"
        o.append(f'<text x="{x:.1f}" y="{y + 12:.1f}" text-anchor="middle" font-size="10.5" fill="{kind_col[i]}">{k}</text>')
    o.append("</svg>")
    legend = ('<ul class="jy-legend"><li><span class="jy-swatch" style="background:#6fe0d4"></span>Movable and fixed signs aspect each other, except neighbours</li>'
              '<li><span class="jy-swatch" style="background:#f0d58d"></span>Dual signs aspect one another</li></ul>')
    return ('<figure class="jy-fig">' + "".join(o) + legend +
            '<figcaption>In Jaimini astrology signs aspect signs, and a graha aspects through the sign it occupies (BPHS 8.1–3). '
            'Aries, for example, aspects Leo, Scorpio and Aquarius but not its neighbour Taurus.</figcaption></figure>')


def kp_subs():
    """One nakshatra (Ashwini, ruled by Ketu) cut into nine subs in proportion to the Vimshottari years."""
    W, X0, Y0, H = 600, 20, 60, 70
    total = 120
    o = ['<svg viewBox="0 0 640 182" role="img" aria-labelledby="kp-t kp-d" font-family="Noto Sans, sans-serif">',
         '<title id="kp-t">The nine subs of a nakshatra</title>',
         '<desc id="kp-d">Ashwini, 0 to 13 degrees 20 minutes of Aries, is ruled by Ketu. Its nine subs follow the Vimshottari order from Ketu: '
         'Ketu, Venus, Sun, Moon, Mars, Rahu, Jupiter, Saturn, Mercury, each as long as its years out of 120.</desc>',
         f'<text x="{X0}" y="34" font-family="Cinzel, serif" font-size="20" fill="{GOLD}">Ashwini · ruled by Ketu · 0° to 13°20′ of Aries</text>']
    x = X0
    acc_min = 0.0
    for name, yrs, col in VIM:
        w = W * yrs / total
        o.append(f'<rect x="{x:.1f}" y="{Y0}" width="{w:.1f}" height="{H}" fill="{col}" stroke="#072529" stroke-width="1.5"/>')
        label = name if w > 44 else name[:2]
        o.append(f'<text x="{x + w / 2:.1f}" y="{Y0 + 30}" text-anchor="middle" font-size="{13 if w > 44 else 11}" font-weight="700" fill="#0b2d33">{label}</text>')
        span = 800 * yrs / 120  # minutes of arc (13 deg 20 min = 800 min)
        dm = f"{int(span // 60)}°{int(round(span % 60)):02d}′" if span >= 60 else f"{span:.0f}′"
        o.append(f'<text x="{x + w / 2:.1f}" y="{Y0 + 50}" text-anchor="middle" font-size="{10.5 if w > 44 else 9}" fill="#0b2d33">{dm}</text>')
        acc_min += span
        x += w
    o.append(f'<line x1="{X0}" y1="{Y0 + H + 14}" x2="{X0 + W}" y2="{Y0 + H + 14}" stroke="{SOFT}" stroke-width="1"/>')
    for deg, lbl in [(0, "0°"), (800, "13°20′")]:
        xx = X0 + W * deg / 800
        o.append(f'<line x1="{xx}" y1="{Y0 + H + 8}" x2="{xx}" y2="{Y0 + H + 20}" stroke="{SOFT}"/>')
        o.append(f'<text x="{xx}" y="{Y0 + H + 38}" text-anchor="{"start" if deg == 0 else "end"}" font-size="12" fill="{SOFT}">{lbl}</text>')
    o.append(f'<text x="{X0 + W / 2}" y="{Y0 + H + 38}" text-anchor="middle" font-size="12" fill="{SOFT}">each sub = 13°20′ × years ÷ 120</text>')
    o.append("</svg>")
    return ('<figure class="jy-fig">' + "".join(o) +
            '<figcaption>KP divides every nakshatra into nine unequal subs, starting with the nakshatra\'s own lord and following the '
            'Vimshottari order, each in proportion to that lord\'s years (KP Reader I). Venus\'s sub is the longest, 2°13′20″; the Sun\'s '
            'the shortest, 40′. Across the zodiac this gives the familiar table of 249 sub-divisions once the subs that cross a sign boundary are split.</figcaption></figure>')


def nadi_directions():
    """R.G. Rao's four 'directions': signs grouped by element; planets in one direction (trines) form one combination."""
    cx = cy = 260
    DIRS = [("East", "fire", "#e8894a", [0, 4, 8]), ("South", "earth", "#b9a36a", [1, 5, 9]),
            ("West", "air", "#7fb0d6", [2, 6, 10]), ("North", "water", "#4fc2b6", [3, 7, 11])]
    o = ['<svg viewBox="0 0 520 520" role="img" aria-labelledby="nd-t nd-d" font-family="Noto Sans, sans-serif">',
         '<title id="nd-t">The four directions of Nadi astrology</title>',
         '<desc id="nd-d">East: Aries, Leo, Sagittarius (fire). South: Taurus, Virgo, Capricorn (earth). West: Gemini, Libra, Aquarius (air). '
         'North: Cancer, Scorpio, Pisces (water). Planets in signs of the same direction are read together.</desc>']
    colour = {}
    for name, el, col, signs in DIRS:
        for i in signs:
            colour[i] = col
    for i, (sa, en) in enumerate(SIGNS):
        o.append(arc(cx, cy, 150, 236, i * 30, (i + 1) * 30, colour[i], "#072529"))
        o.append(text_at(cx, cy, 204, i * 30 + 15, en, 13, "#0b2d33", 700))
        o.append(text_at(cx, cy, 176, i * 30 + 15, sa, 11, "#0b2d33"))
    for name, el, col, signs in DIRS:
        pts = [pol(cx, cy, 146, i * 30 + 15) for i in signs]
        o.append('<polygon points="' + " ".join(f"{x:.1f},{y:.1f}" for x, y in pts) + f'" fill="none" stroke="{col}" stroke-width="2.4"/>')
    o.append(f'<circle cx="{cx}" cy="{cy}" r="58" fill="#072529" stroke="{GOLD}" stroke-width="1.2"/>')
    o.append(f'<text x="{cx}" y="{cy - 4}" text-anchor="middle" font-family="Cinzel, serif" font-size="18" fill="{GOLD}">Four</text>')
    o.append(f'<text x="{cx}" y="{cy + 18}" text-anchor="middle" font-family="Cinzel, serif" font-size="18" fill="{GOLD}">directions</text>')
    o.append("</svg>")
    legend = '<ul class="jy-legend">' + "".join(
        f'<li><span class="jy-swatch" style="background:{col}"></span>{name} ({el})</li>' for name, el, col, _ in DIRS) + "</ul>"
    return ('<figure class="jy-fig">' + "".join(o) + legend +
            '<figcaption>In R.G. Rao\'s Nadi method the signs fall into four "directions" by element. Planets anywhere in one direction, '
            'that is in trine to one another, are read as a single combination, as if joined (Essence of Nadi Astrology).</figcaption></figure>')


def kalapurusha():
    """BPHS 4.4: the twelve signs laid on the body, head to feet."""
    parts = [("Aries", "head", 52), ("Taurus", "face", 84), ("Gemini", "arms", 128), ("Cancer", "heart", 158),
             ("Leo", "belly", 196), ("Virgo", "hips", 228), ("Libra", "below the navel", 250), ("Scorpio", "private parts", 276),
             ("Sagittarius", "thighs", 318), ("Capricorn", "knees", 368), ("Aquarius", "ankles", 422), ("Pisces", "feet", 446)]
    cx = 260
    o = ['<svg viewBox="0 0 520 470" role="img" aria-labelledby="kp2-t kp2-d" font-family="Noto Sans, sans-serif">',
         '<title id="kp2-t">Kalapurusha: the signs on the body</title>',
         '<desc id="kp2-d">Aries the head, Taurus the face, Gemini the arms, Cancer the heart, Leo the belly, Virgo the hips, Libra below the navel, '
         'Scorpio the private parts, Sagittarius the thighs, Capricorn the knees, Aquarius the ankles, Pisces the feet (BPHS 4.4).</desc>',
         f'<g fill="#0e4d55" stroke="{GOLD}" stroke-width="2">'
         f'<circle cx="{cx}" cy="52" r="30"/>'
         f'<path d="M{cx - 46} 110 Q{cx} 92 {cx + 46} 110 L{cx + 40} 238 Q{cx} 252 {cx - 40} 238 Z"/>'
         f'<path d="M{cx - 46} 112 L{cx - 78} 214 L{cx - 64} 218 L{cx - 38} 136 Z"/>'
         f'<path d="M{cx + 46} 112 L{cx + 78} 214 L{cx + 64} 218 L{cx + 38} 136 Z"/>'
         f'<path d="M{cx - 40} 238 L{cx - 32} 440 L{cx - 10} 440 L{cx - 2} 262 Z"/>'
         f'<path d="M{cx + 40} 238 L{cx + 32} 440 L{cx + 10} 440 L{cx + 2} 262 Z"/>'
         f'<path d="M{cx - 34} 440 L{cx - 50} 454 L{cx - 6} 454 L{cx - 10} 440 Z"/>'
         f'<path d="M{cx + 34} 440 L{cx + 50} 454 L{cx + 6} 454 L{cx + 10} 440 Z"/></g>']
    for i, (sign, limb, y) in enumerate(parts):
        left = i % 2 == 0
        lx = 150 if left else 370
        bx = cx - 20 if left else cx + 20
        o.append(f'<line x1="{lx + (6 if left else -6)}" y1="{y}" x2="{bx}" y2="{y}" stroke="{TEAL}" stroke-width="1" stroke-dasharray="3 3"/>')
        o.append(f'<circle cx="{bx}" cy="{y}" r="3.5" fill="{TEAL}"/>')
        anchor = "end" if left else "start"
        o.append(f'<text x="{lx}" y="{y - 3}" text-anchor="{anchor}" font-size="14" font-weight="700" fill="{GOLD}">{i + 1} · {sign}</text>')
        o.append(f'<text x="{lx}" y="{y + 13}" text-anchor="{anchor}" font-size="12" fill="{SOFT}">{limb}</text>')
    o.append("</svg>")
    return ('<figure class="jy-fig">' + "".join(o) +
            '<figcaption>Kalapurusha, the "Time Person": the twelve signs from Aries at the head to Pisces at the feet (BPHS 4.4). '
            'In a birth chart the map starts from the rising sign.</figcaption></figure>')


FIGS = {"zodiac": zodiac_wheel, "vimshottari": vimshottari_ring, "houses-kinds": house_kinds, "aspects": aspect_wheels, "house-names": house_names, "rashi-drishti": rashi_drishti, "kp-subs": kp_subs, "nadi-directions": nadi_directions, "kalapurusha": kalapurusha}

def light(markup):
    """Recolour a figure for the white-and-gold theme (see scripts/light_theme.py)."""
    import sys as _sys
    _sys.path.insert(0, str(Path(__file__).resolve().parent))
    import light_theme
    return light_theme.convert_html(markup, [0])


if __name__ == "__main__":
    for page in sorted(ROOT.glob("*.html")):
        s = page.read_text(encoding="utf-8")
        new = s
        for name, fn in FIGS.items():
            new = re.sub(rf"<!--fig:{name}-->.*?<!--/fig:{name}-->",
                         lambda m, fn=fn, name=name: f"<!--fig:{name}-->" + light(fn()) + f"<!--/fig:{name}-->", new, flags=re.S)
        if new != s:
            page.write_text(new, encoding="utf-8")
            print("updated", page.name)
