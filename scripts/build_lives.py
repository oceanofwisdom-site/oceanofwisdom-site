#!/usr/bin/env python3
"""Build the "Lives That Light the Way" series: /lives/<slug>.html and the hub /lives/index.html,
from the reviewed source files in audits/lives-sources/<slug>.json (see the README there).
Run from the repository root:  python3 scripts/build_lives.py
Then add each new page to sitemap.xml (and, if wanted, a short link in scripts/shortlinks.json).

Each life also has a "home": the one engine or tool page where its story fits best (owner's plan, 24 Dec 2026).
The life keeps its single address under /lives/; its home page shows a card that links to it, written between
<!--lives:start--> and <!--lives:end--> markers (added before </main> the first time). Safe to run repeatedly.
"""
import html, importlib.util, json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "audits" / "lives-sources"
OUT = ROOT / "lives"
_spec = importlib.util.spec_from_file_location("ask", ROOT / "scripts" / "build_ask_pages.py")
ask = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(ask)
SITE, esc, head, crumbs_ld, TAIL = ask.SITE, ask.esc, ask.head, ask.crumbs_ld, ask.TAIL

FIELDS = {"science": "Science & mathematics", "medicine": "Medicine & health", "arts": "Arts & literature",
          "service": "Leadership & service", "faith": "Faith & philosophy", "sport": "Exploration & sport",
          "work": "Invention & enterprise"}
REGIONS = {"south-asia": "South Asia", "east-asia": "East & South-East Asia", "middle-east": "West Asia & North Africa",
           "africa": "Africa", "europe": "Europe", "americas": "The Americas", "oceania": "Oceania"}

STYLE = """<style>
.life-meta{color:#5a5141;margin:.2em 0 1em}
.life-chip{display:inline-block;border:1px solid rgba(184,140,40,.5);border-radius:999px;padding:.12em .7em;margin:.15em .3em .15em 0;font-size:.88em;color:#6b5312;background:#fbf7ec}
.life-myths{display:grid;gap:.8em;margin:1em 0}
.life-myth{border:1px solid rgba(184,140,40,.4);border-radius:12px;padding:.8em 1em;background:#fffdf7}
.life-myth p{margin:.3em 0}.life-myth .m{color:#8a3b12;font-weight:700}.life-myth .f{color:#2f6b14}
.life-lesson{border-left:4px solid #b8892a;background:#fbf7ec;padding:.8em 1em;border-radius:0 12px 12px 0;margin:1.2em 0}
.lives-filters{display:flex;flex-wrap:wrap;gap:.4em;margin:.6em 0}
.lives-filters button{font:inherit;border:1px solid rgba(184,140,40,.55);background:#fffdf7;color:#6b5312;border-radius:999px;padding:.35em .9em;cursor:pointer;min-height:40px}
.lives-filters button[aria-pressed="true"]{background:#3c831b;border-color:#3c831b;color:#fff}
.lives-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:1em;margin:1.2em 0;padding:0;list-style:none}
.lives-card{border:1px solid rgba(184,140,40,.45);border-radius:14px;padding:1em;background:#fffdf7}
.lives-card a{text-decoration:none}.lives-card .life-meta a{text-decoration:underline;text-underline-offset:2px}.lives-card h3{margin:.1em 0 .2em}.lives-card p{margin:.4em 0}
.lives-empty{color:#5a5141}
</style>"""

def check(d):
    for k in ("slug", "name", "years", "field", "region", "card", "home", "title", "description", "answer", "sections", "myths", "lesson", "sources", "checked"):
        assert d.get(k), f"{d.get('slug')}: missing {k}"
    assert d["field"] in FIELDS and d["region"] in REGIONS, d["slug"]
    assert (ROOT / d["home"]["page"]).is_file() and d["home"]["page"].endswith(".html"), d["slug"] + ": home page missing"
    assert re.fullmatch(r"[a-z0-9-]+", d["slug"]), d["slug"]
    assert len(d["description"]) <= 160, d["slug"] + ": description over 160 characters"
    body = d["answer"] + "".join(s["html"] for s in d["sections"]) + json.dumps(d["myths"], ensure_ascii=False)
    assert "—" not in body and "<script" not in body.lower(), d["slug"] + ": em dash or script"
    for href in re.findall(r'href="(/[^"#]*)', body) + [r["href"] for r in d.get("related", [])]:
        f = ROOT / href.split("#")[0].lstrip("/")
        assert f.exists() or (f / "index.html").exists(), f"{d['slug']}: link to missing page {href}"

def chips(d):
    return f'<span class="life-chip">{esc(FIELDS[d["field"]])}</span><span class="life-chip">{esc(REGIONS[d["region"]])}</span>'

def page(d):
    url = f"{SITE}/lives/{d['slug']}.html"
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "Article", "@id": url + "#article", "headline": d["title"], "description": d["description"], "inLanguage": "en",
         "dateModified": d["checked"], "about": {"@type": "Person", "name": d["name"]},
         "isPartOf": {"@type": "WebSite", "name": "oceanofwisdom.site", "url": SITE + "/"},
         "publisher": {"@type": "Organization", "name": "oceanofwisdom.site", "url": SITE + "/"},
         "author": {"@type": "Person", "name": "Prashob Rajamohan"}, "mainEntityOfPage": url,
         "citation": [s["url"] for s in d["sources"] if s.get("url")]},
        crumbs_ld([("Home", "/"), ("Lives That Light the Way", "/lives/"), (d["name"], f"/lives/{d['slug']}.html")])]}
    out = [head(d["title"], d["description"], url, ld).replace("</head>", STYLE + "\n</head>", 1),
           '<main id="oow-page-content" class="oow-article">\n',
           '<nav class="oow-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">›</span> <a href="/lives/">Lives That Light the Way</a></nav>\n',
           f"<h1>{esc(d['name'])}</h1>\n", f'<p class="life-meta">{esc(d["years"])} · {chips(d)}</p>\n']
    if d.get("photo"):
        p = d["photo"]
        out.append(f'<figure class="life-photo"><img src="{esc(p["src"])}" alt="{esc(p["alt"])}" loading="lazy" style="max-width:320px;width:100%;height:auto;border-radius:10px">'
                   f'<figcaption>{esc(p["credit"])}</figcaption></figure>\n')
    out.append(f'<div class="ask-answer oow-lead">{d["answer"]}</div>\n')
    for s in d["sections"]:
        sid = re.sub(r"[^a-z0-9]+", "-", s["h2"].lower()).strip("-")
        out.append(f'<h2 id="{sid}">{esc(s["h2"])}</h2>\n{s["html"]}\n')
    out.append('<h2 id="myth-and-fact">Myth and fact</h2>\n<div class="life-myths">' + "".join(
        f'<div class="life-myth"><p class="m">Myth: {esc(m["myth"])}</p><p class="f">Fact: {esc(m["fact"])}</p></div>' for m in d["myths"]) + "</div>\n")
    out.append(f'<h2 id="the-lesson">The lesson, in our words</h2>\n<p class="life-lesson">{esc(d["lesson"])}</p>\n')
    if d.get("related"):
        out.append('<h2 id="related">Related on oceanofwisdom.site</h2>\n<ul>' +
                   "".join(f'<li><a href="{esc(r["href"])}">{esc(r["label"])}</a></li>' for r in d["related"]) +
                   '<li><a href="/lives/">More lives in this series</a></li></ul>\n')
    out.append('<h2 id="sources">Sources</h2>\n<ol class="ask-sources">' + "".join(
        f'<li>{esc(s["text"])}' + (f' <a href="{esc(s["url"])}" rel="noopener">{esc(s.get("link_label") or "link")}</a>' if s.get("url") else "") + "</li>"
        for s in d["sources"]) + "</ol>\n")
    out.append(f'<p class="ask-checked">Drafted with an AI assistant. Every claim was checked against the sources named above on {esc(d["checked"])}. '
               'Quotation marks are used only for names, titles and nicknames, or for words checked word for word in a source with its page. '
               'Found a mistake? <a href="/contact.html#reflection">Tell us</a> and we will correct it.</p>\n</main>\n')
    out.append(TAIL)
    return "".join(out)

def hub(ds):
    url = SITE + "/lives/"
    title = "Lives That Light the Way: True Stories, Sourced"
    desc = "True life stories of people from every part of the world: a hard time, a turn and a lasting achievement, each checked against named sources."
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "CollectionPage", "@id": url + "#page", "name": "Lives That Light the Way", "description": desc, "inLanguage": "en", "url": url,
         "isPartOf": {"@type": "WebSite", "name": "oceanofwisdom.site", "url": SITE + "/"},
         "hasPart": [{"@type": "Article", "headline": d["title"], "url": f"{SITE}/lives/{d['slug']}.html"} for d in ds]},
        crumbs_ld([("Home", "/"), ("Lives That Light the Way", "/lives/")])]}
    fields = [k for k in FIELDS if any(d["field"] == k for d in ds)]
    regions = [k for k in REGIONS if any(d["region"] == k for d in ds)]
    def bar(kind, keys, names):
        return (f'<div class="lives-filters" role="group" aria-label="Filter by {kind}"><button type="button" data-{kind}="all" aria-pressed="true">All</button>' +
                "".join(f'<button type="button" data-{kind}="{k}" aria-pressed="false">{esc(names[k])}</button>' for k in keys) + "</div>\n")
    out = [head(title, desc, url, ld).replace("</head>", STYLE + "\n</head>", 1), '<main id="oow-page-content" class="oow-article">\n',
           '<nav class="oow-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">›</span> <span aria-current="page">Lives That Light the Way</span></nav>\n',
           "<h1>Lives That Light the Way</h1>\n",
           '<p class="oow-lead">True stories of people from every part of the world who met a real hard time, found a turn and left something lasting. '
           'Each life is told from named sources, with a myth-and-fact section, and quotations only where a source records the words. '
           'Photographs are used only when they are in the public domain or openly licensed; we never make AI images of real people. '
           'New lives are added as the series grows.</p>\n',
           "<h2>Filter</h2>\n", bar("field", fields, FIELDS), bar("region", regions, REGIONS),
           '<ul class="lives-grid" id="lives-grid">\n']
    for d in sorted(ds, key=lambda x: x["name"]):
        out.append(f'<li class="lives-card" data-field="{d["field"]}" data-region="{d["region"]}"><a href="/lives/{d["slug"]}.html"><h3>{esc(d["name"])}</h3></a>'
                   f'<p class="life-meta">{esc(d["years"])}</p><p>{esc(d["card"])}</p><p>{chips(d)}</p>'
                   f'<p class="life-meta">Found on: <a href="/{esc(d["home"]["page"])}">{esc(d["home"]["label"])}</a></p></li>\n')
    out.append('</ul>\n<p class="lives-empty" id="lives-empty" hidden>No lives match both filters yet. More are on the way.</p>\n')
    out.append("""<script>(function(){var f={field:'all',region:'all'};
function apply(){var n=0;document.querySelectorAll('#lives-grid .lives-card').forEach(function(c){var ok=(f.field==='all'||c.dataset.field===f.field)&&(f.region==='all'||c.dataset.region===f.region);c.hidden=!ok;if(ok)n++;});document.getElementById('lives-empty').hidden=n>0;}
['field','region'].forEach(function(k){document.querySelectorAll('[data-'+k+']').forEach(function(b){if(b.tagName!=='BUTTON')return;b.addEventListener('click',function(){f[k]=b.dataset[k];document.querySelectorAll('button[data-'+k+']').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});apply();});});});})();</script>
</main>
""")
    out.append(TAIL)
    return "".join(out)

STRIP_CSS = ('<style>.oow-lives-strip{border:1px solid rgba(184,140,40,.45);border-radius:14px;padding:1em 1.2em;margin:2em 0;background:#fbf7ec}'
             '.oow-lives-strip h2{margin-top:0}.oow-lives-strip ul{list-style:none;padding:0;margin:.4em 0}.oow-lives-strip li{margin:.5em 0}</style>')

def strip(lives):
    items = "".join(f'<li><a href="/lives/{d["slug"]}.html"><strong>{esc(d["name"])}</strong></a> ({esc(d["years"])}): {esc(d["card"])}</li>' for d in lives)
    head = "A life connected to this page" if len(lives) == 1 else "Lives connected to this page"
    return (f'<!--lives:start-->{STRIP_CSS}<section class="oow-lives-strip" aria-labelledby="oow-lives-h"><h2 id="oow-lives-h">{head}</h2>'
            f'<ul>{items}</ul><p>From our series <a href="/lives/">Lives That Light the Way</a>: true stories told from named sources.</p></section><!--lives:end-->')

def homes(ds):
    by = {}
    for d in ds:
        by.setdefault(d["home"]["page"], []).append(d)
    for f in sorted(set(by) | {str(p.relative_to(ROOT)) for p in ROOT.rglob("*.html") if "<!--lives:start-->" in p.read_text(errors="ignore")}):
        path = ROOT / f; s = path.read_text(encoding="utf-8")
        block = strip(sorted(by[f], key=lambda x: x["name"])) if f in by else ""
        if "<!--lives:start-->" in s:
            s = re.sub(r"<!--lives:start-->.*?<!--lives:end-->", lambda m: block, s, count=1, flags=re.S)
        elif block:
            i = s.rindex("</main>"); s = s[:i] + block + "\n" + s[i:]
        path.write_text(s, encoding="utf-8")

def main():
    ds = [json.loads(p.read_text(encoding="utf-8")) for p in sorted(SRC.glob("*.json"))]
    OUT.mkdir(exist_ok=True)
    for d in ds:
        check(d)
        (OUT / f"{d['slug']}.html").write_text(page(d), encoding="utf-8")
    (OUT / "index.html").write_text(hub(ds), encoding="utf-8")
    homes(ds)
    print(f"built {len(ds)} lives and the hub")

if __name__ == "__main__":
    main()
