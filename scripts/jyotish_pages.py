#!/usr/bin/env python3
"""Keep the Jyotish Reference Guide pages consistent.

For every page in jyotish/: link the guide and planet stylesheets, mark <main> with the guide class,
and write the shared topic bar (only pages that exist are listed). Safe to run repeatedly.
Usage: python3 scripts/jyotish_pages.py
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "jyotish"
TOPICS = [  # (file, label) in reading order; a page appears once its file exists
    ("index.html", "Guide home"),
    ("houses.html", "Houses and lords"),
    ("planets.html", "Planets and their states"),
    ("dashas.html", "Dashas"),
    ("transits.html", "Transits"),
    ("yogas.html", "Yogas"),
    ("jaimini.html", "Jaimini"),
    ("kp.html", "KP"),
    ("nadi.html", "Nadi"),
    ("matching.html", "Marriage matching"),
    ("health.html", "Health tendencies"),
    ("muhurta.html", "Muhurta"),
    ("remedies.html", "Remedies"),
    ("longevity-maraka.html", "Longevity and maraka"),
    ("books.html", "Books at a glance"),
    ("sources.html", "Sources"),
]
LINKS = ('<link rel="stylesheet" href="/assets/sky/planets.css">\n'
         '<link rel="stylesheet" href="/jyotish/guide.css">\n')


def topic_bar(current):
    items = []
    for f, label in TOPICS:
        if not (ROOT / f).exists():
            continue
        href = "/jyotish/" if f == "index.html" else "/jyotish/" + f
        cur = ' aria-current="page"' if f == current else ""
        items.append(f'<li><a href="{href}"{cur}>{label}</a></li>')
    return ('<!--jy-topics--><nav aria-label="Guide topics"><ul class="jy-topics">'
            + "".join(items) + "</ul></nav><!--/jy-topics-->")


def fix(path):
    s = path.read_text(encoding="utf-8")
    if "/jyotish/guide.css" not in s:
        s = s.replace('<link rel="stylesheet" href="/ocean-global.css">\n',
                      '<link rel="stylesheet" href="/ocean-global.css">\n' + LINKS, 1)
    s = s.replace('<main id="oow-page-content" class="oow-article">',
                  '<main id="oow-page-content" class="oow-article jy">', 1)
    bar = topic_bar(path.name)
    if "<!--jy-topics-->" in s:
        s = re.sub(r"<!--jy-topics-->.*?<!--/jy-topics-->", lambda m: bar, s, flags=re.S)
    else:  # first run: put the bar right after the breadcrumb
        s = re.sub(r"(<nav class=\"oow-breadcrumb\".*?</nav>\n)", lambda m: m.group(1) + bar + "\n", s, count=1, flags=re.S)
    path.write_text(s, encoding="utf-8")
    return "/jyotish/guide.css" in s and "<!--jy-topics-->" in s


if __name__ == "__main__":
    for p in sorted(ROOT.glob("*.html")):
        print(("ok   " if fix(p) else "FAIL ") + p.name)
