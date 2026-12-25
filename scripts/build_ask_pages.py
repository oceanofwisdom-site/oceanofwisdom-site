#!/usr/bin/env python3
"""Build the "Ask the Owl" answer pages (/ask/<slug>.html) and their hub (/ask/index.html)
from the reviewed source files in audits/ask-sources/<slug>.json.

Each source file holds one question, a short direct answer, a few sections, the engine page to go deeper,
related site pages and the named sources every claim rests on (see audits/ask-sources/README.md).
Run from the repository root:  python3 scripts/build_ask_pages.py
"""
import html, json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "audits" / "ask-sources"
OUT = ROOT / "ask"
SITE = "https://www.oceanofwisdom.site"
IMG = SITE + "/images/share/ocean-of-wisdom-share.jpg"

ENGINES = [
    ("astrology", "Astrology", "/prophecy/"),
    ("economy", "Economy", "/world-economic-power.html"),
    ("languages", "Languages", "/world-ancient-languages.html"),
    ("building", "Building", "/millennial-building-simulator.html"),
    ("environment", "Environment", "/environmental-industrial-microbiology.html"),
    ("metals", "Metals", "/metallurgy-minerals.html"),
    ("healing", "Healing", "/healing-traditions.html"),
    ("music", "Music", "/world-music-scales.html"),
    ("philosophy", "Philosophy and sacred places", "/hinduism.html"),
]
ENG = {k: (n, u) for k, n, u in ENGINES}

ADS = '<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4412677031512976" crossorigin="anonymous"></script>'
APP = """<link rel="manifest" href="/manifest.webmanifest">
<link rel="apple-touch-icon" href="/icons/drop-apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="oceanofwisdom.site">
<meta name="mobile-web-app-capable" content="yes">"""
TAIL = """<script>if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){})});}</script>
<script src="/owl-guide.js" defer></script>
</body>
</html>
"""
STYLE = """<style>
.ask-answer{font-size:1.08em;border-left:4px solid #3f8a1c;padding:.2em 0 .2em 1em;margin:1.2em 0}
.ask-deeper{border:1px solid rgba(184,140,40,.45);border-radius:14px;padding:1em 1.2em;margin:2em 0;background:#fbf7ec}
.ask-deeper h2{margin-top:0}
.ask-deeper a.go{display:inline-block;background:#3f8a1c;color:#fff;text-decoration:none;border-radius:999px;padding:.45em 1.1em;font-weight:600}
.ask-sources li{margin:.35em 0;overflow-wrap:anywhere}
.ask-checked{color:#5a5141;font-size:.92em}
.ask-owl{display:inline-block;margin:.5em 0;background:none;border:1px solid rgba(184,140,40,.55);border-radius:999px;padding:.45em 1em;cursor:pointer;font:inherit;color:#8a6814}
.ask-list li{margin:.4em 0}
table{border-collapse:collapse}td,th{border:1px solid rgba(184,140,40,.35);padding:.35em .6em;text-align:left}
</style>"""

def esc(s):
    return html.escape(s, quote=True)

def head(title, desc, url, ld):
    return f"""<!doctype html><html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="color-scheme" content="light"><meta name="theme-color" content="#ffffff">
<meta name="description" content="{esc(desc)}">
<meta name="robots" content="max-image-preview:large">
<title>{esc(title)}</title>
<link rel="icon" href="/favicon-drop.png">
<link rel="canonical" href="{url}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="oceanofwisdom.site">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{IMG}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{esc(title)}">
<meta name="twitter:description" content="{esc(desc)}">
<meta name="twitter:image" content="{IMG}">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False, separators=(',', ':'))}</script>
<link rel="stylesheet" href="/ocean-global.css">
<script src="/ocean-global.js" defer></script>
{APP}
{STYLE}
  {ADS}
</head>
<body>
"""

def crumbs_ld(items):
    return {"@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": n, "item": SITE + u} for i, (n, u) in enumerate(items)]}

def check(d):
    for k in ("slug", "engine", "question", "title", "description", "answer", "sections", "go_deeper", "sources", "checked"):
        assert d.get(k), f"{d.get('slug')}: missing {k}"
    assert d["engine"] in ENG, d["engine"]
    assert re.fullmatch(r"[a-z0-9-]+", d["slug"]), d["slug"]
    body = d["answer"] + "".join(s["html"] for s in d["sections"])
    assert "—" not in body and "<script" not in body.lower(), d["slug"] + ": em dash or script"
    for href in re.findall(r'href="(/[^"#]*)', body) + [d["go_deeper"]["href"]] + [r["href"] for r in d.get("related", [])]:
        p = href.split("#")[0]
        if p.startswith("/ask/"):
            assert (SRC / (p[5:].replace(".html", "") + ".json")).exists() or p == "/ask/", href
            continue
        f = ROOT / p.lstrip("/")
        assert f.exists() or (f / "index.html").exists(), f"{d['slug']}: link to missing page {href}"

def full(title):
    """Add the site name only where the title stays short enough to show whole in search results."""
    return title if len(title) > 40 else title + " | oceanofwisdom.site"

def page(d, ds):
    slug = d["slug"]; url = f"{SITE}/ask/{slug}.html"
    title = full(d["title"])
    ename, eurl = ENG[d["engine"]]
    crumbs = [("Home", "/"), ("Ask the Owl", "/ask/"), (d["question"], f"/ask/{slug}.html")]
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "Article", "@id": url + "#article", "headline": d["question"], "description": d["description"],
         "inLanguage": "en", "dateModified": d["checked"],
         "isPartOf": {"@type": "WebSite", "name": "oceanofwisdom.site", "url": SITE + "/"},
         "publisher": {"@type": "Organization", "name": "oceanofwisdom.site", "url": SITE + "/"},
         "author": {"@type": "Person", "name": "Prashob Rajamohan"},
         "mainEntityOfPage": url,
         "citation": [s["url"] for s in d["sources"] if s.get("url")]},
        crumbs_ld(crumbs)]}
    out = [head(title, d["description"], url, ld)]
    out.append('<main id="oow-page-content" class="oow-article">\n')
    out.append('<nav class="oow-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">›</span> '
               '<a href="/ask/">Ask the Owl</a> <span aria-hidden="true">›</span> '
               f'<a href="{eurl}">{esc(ename)}</a></nav>\n')
    out.append(f"<h1>{esc(d['question'])}</h1>\n")
    out.append(f'<div class="ask-answer oow-lead">{d["answer"]}</div>\n')
    for s in d["sections"]:
        sid = re.sub(r"[^a-z0-9]+", "-", s["h2"].lower()).strip("-")
        out.append(f'<h2 id="{sid}">{esc(s["h2"])}</h2>\n{s["html"]}\n')
    g = d["go_deeper"]
    out.append(f'<aside class="ask-deeper"><h2>Go deeper</h2><p>{esc(g.get("why", ""))}</p>'
               f'<p><a class="go" href="{esc(g["href"])}">{esc(g["label"])} →</a></p>'
               '<p>Or ask the owl in the corner: it reads the whole site and answers from it, in your language. '
               '<button type="button" class="ask-owl" onclick="window.OwlGuide&&OwlGuide.open()">Ask the owl 🦉</button></p></aside>\n')
    if d.get("related"):
        out.append('<h2 id="related">Related on oceanofwisdom.site</h2>\n<ul>' +
                   "".join(f'<li><a href="{esc(r["href"])}">{esc(r["label"])}</a></li>' for r in d["related"]) + "</ul>\n")
    more = [x for x in ds if x["engine"] == d["engine"] and x["slug"] != d["slug"]
            and not any(r["href"].endswith(f"/{x['slug']}.html") for r in d.get("related", []))]
    if more:
        out.append('<h2 id="more-questions">More questions like this</h2>\n<ul>' +
                   "".join(f'<li><a href="/ask/{x["slug"]}.html">{esc(x["question"])}</a></li>' for x in more) + "</ul>\n")
    out.append('<h2 id="sources">Sources</h2>\n<ol class="ask-sources">' +
               "".join(f'<li>{esc(s["text"])}' + (f' <a href="{esc(s["url"])}" rel="noopener">{esc(s.get("link_label") or re.sub(r"^https?://(www\.)?", "", s["url"]).split("/")[0])}</a>' if s.get("url") else "") + "</li>"
                       for s in d["sources"]) + "</ol>\n")
    out.append(f'<p class="ask-checked">Drafted with an AI assistant. Every claim on this page was checked against the sources above and the site pages linked in the text on {esc(d["checked"])}. '
               'Found a mistake? <a href="/contact.html#reflection">Tell us</a> and we will correct it.</p>\n')
    out.append("</main>\n")
    out.append(TAIL)
    return "".join(out)

def hub(ds):
    url = SITE + "/ask/"
    title = "Ask the Owl: Questions Answered with Named Sources"
    desc = "Plain answers to questions people search for, on gold, UPI, ragas, yoga, karma, nakshatras, Varanasi and more. Every claim traced to a named source."
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "CollectionPage", "@id": url + "#page", "name": "Ask the Owl", "description": desc, "inLanguage": "en", "url": url,
         "isPartOf": {"@type": "WebSite", "name": "oceanofwisdom.site", "url": SITE + "/"},
         "hasPart": [{"@type": "Article", "headline": d["question"], "url": f"{SITE}/ask/{d['slug']}.html"} for d in ds]},
        crumbs_ld([("Home", "/"), ("Ask the Owl", "/ask/")])]}
    out = [head(title, desc, url, ld), '<main id="oow-page-content" class="oow-article">\n',
           '<nav class="oow-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">›</span> <span aria-current="page">Ask the Owl</span></nav>\n',
           "<h1>Ask the Owl</h1>\n",
           '<p class="oow-lead">Short, honest answers to questions people search for, each traced to a named source and each leading to the engine where you can go deeper. '
           'For anything else, ask the owl in the corner: it reads the whole site and answers from it, free and in your language.</p>\n'
           '<p><button type="button" class="ask-owl" onclick="window.OwlGuide&&OwlGuide.open()">Ask the owl a question 🦉</button></p>\n']
    for k, n, u in ENGINES:
        group = [d for d in ds if d["engine"] == k]
        if not group:
            continue
        if k == "philosophy":
            # So far every question here is from Hindu texts and places; say so, and do not imply wider coverage.
            out.append('<h2 id="philosophy">Hindu texts and sacred places</h2>\n'
                       '<p>So far the questions in this section come only from Hindu texts and places. '
                       'Ask the Owl does not yet answer questions on other faiths; the site has its own pages on each of them.</p>\n'
                       '<ul class="ask-list">' +
                       "".join(f'<li><a href="/ask/{d["slug"]}.html">{esc(d["question"])}</a></li>' for d in group) +
                       f'</ul>\n<p><a href="{u}">Open the Sanatana Dharma (Hinduism) page →</a></p>\n')
            continue
        out.append(f'<h2 id="{k}">{esc(n)}</h2>\n<ul class="ask-list">' +
                   "".join(f'<li><a href="/ask/{d["slug"]}.html">{esc(d["question"])}</a></li>' for d in group) +
                   f'</ul>\n<p><a href="{u}">Open the {esc(n)} engine →</a></p>\n')
    out.append("</main>\n")
    out.append(TAIL)
    return "".join(out)

def main():
    ds = [json.loads(p.read_text(encoding="utf-8")) for p in sorted(SRC.glob("*.json"))]
    OUT.mkdir(exist_ok=True)
    for d in ds:
        check(d)
        (OUT / f"{d['slug']}.html").write_text(page(d, ds), encoding="utf-8")
    (OUT / "index.html").write_text(hub(ds), encoding="utf-8")
    print(f"built {len(ds)} pages and the hub")

if __name__ == "__main__":
    main()
