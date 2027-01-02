#!/usr/bin/env python3
"""Build the state and union-territory pages, /states/<slug>.html, and the hub /states/,
from the reviewed source files in audits/state-sources/<slug>.json.
Run from the repository root:  python3 scripts/build_states.py   (then add new pages to sitemap.xml)

Rules (owner's plan, 24 Dec 2026): several community traditions side by side, never one "state dress";
every fact from a named source; any map of India must follow the Survey of India's official outline
(no map is drawn until that outline is used).
"""
import html, importlib.util, json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "audits" / "state-sources"
OUT = ROOT / "states"
_spec = importlib.util.spec_from_file_location("ask", ROOT / "scripts" / "build_ask_pages.py")
ask = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(ask)
SITE, esc, head, crumbs_ld, TAIL = ask.SITE, ask.esc, ask.head, ask.crumbs_ld, ask.TAIL
COLORS = ["#3c831b", "#2a7fb0", "#e0a92e", "#7a5ab0", "#d9443a", "#8a8170"]
SECTIONS = [("festivals", "Festivals"), ("clothing", "Clothing"), ("food", "Food"), ("weddings", "Weddings"), ("arts", "Dance, music and the arts")]

STYLE = """<style>
.st-glance{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:.6em;margin:1em 0}
.st-glance div{border:1px solid rgba(184,140,40,.45);border-radius:12px;padding:.6em .8em;background:#fbf7ec}
.st-glance b{display:block;font-size:.85em;color:#6b5312;text-transform:uppercase;letter-spacing:.06em}
.st-bars{margin:.8em 0 1.2em}.st-bar{display:grid;grid-template-columns:7.5em 1fr 4em;gap:.5em;align-items:center;margin:.35em 0}
.st-track{display:block;background:#efe7d2;border-radius:999px;height:14px;overflow:hidden}.st-fill{display:block;height:100%;border-radius:999px}
.st-pct{text-align:right;font-variant-numeric:tabular-nums}
.st-note{border-left:4px solid #b8892a;background:#fbf7ec;padding:.6em .9em;border-radius:0 10px 10px 0}
.st-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:1em;list-style:none;padding:0;margin:1.2em 0}
.st-card{border:1px solid rgba(184,140,40,.45);border-radius:14px;padding:1em;background:#fffdf7}.st-card h2{margin:.1em 0 .3em;font-size:1.25em}
</style>"""

def check(d):
    # Under HOW a section with no traceable source is left out, not filled: clothing, food and weddings are optional.
    for k in ("slug", "name", "short", "kind", "region", "capital", "official", "intro", "lang_note", "sources", "checked", "festivals", "arts"):
        assert d.get(k), f"{d.get('slug')}: missing {k}"
    # Census shares are shown only where a source gives them; otherwise the page says which language is main (lang_main).
    assert d.get("langs") or d.get("lang_main"), f"{d['slug']}: no language shares and no lang_main"
    if d.get("langs"):
        total = sum(v for _, v in d["langs"]); assert 99 <= total <= 101, f"{d['slug']}: language shares add to {total}"
    body = d["intro"] + "".join(d.get(k, "") for k, _ in SECTIONS)
    assert "—" not in body and "<script" not in body.lower(), d["slug"]
    for href in re.findall(r'href="(/[^"#]*)', body) + [p["href"].split("#")[0] for p in d.get("places", [])] + [r["href"] for r in d.get("related", [])]:
        f = ROOT / href.lstrip("/")
        assert f.exists() or (f / "index.html").exists() or href.startswith("/states/"), f"{d['slug']}: missing {href}"

def page(d, ds):
    url = f"{SITE}/states/{d['slug']}.html"
    pp = ", arts and pilgrim places" if d.get("places") else " and arts"
    unit = "union territory" if d["kind"].lower().startswith("union territory") else "state"
    have = [h for k, h in (("festivals", "Festivals"), ("clothing", "Clothing"), ("food", "Food"), ("weddings", "Weddings")) if d.get(k)]
    if all(d.get(k) for k in ("clothing", "food", "weddings")):
        title = f"{d['name']}: Languages, Festivals, Clothing, Food and Weddings"
        desc = f"{d['short']} at a glance: the languages people speak at home (Census 2011), its festivals, traditional clothing, food, weddings{pp}, with sources."
        if len(desc) > 160: desc = f"{d['short']}: languages (Census 2011), festivals, traditional clothing, food, weddings{pp}, with sources."
    else:
        title = f"{d['name']}: Languages, " + ", ".join(have[:-1]) + (" and " + have[-1] if len(have) > 1 else have[0])
        low = ", ".join(h.lower() for h in have)
        desc = f"{d['short']} at a glance: the languages people speak at home (Census 2011), its {low}{pp}, with sources."
        if len(desc) > 160: desc = f"{d['short']}: languages (Census 2011), {low} and arts, with sources."
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "Article", "@id": url + "#article", "headline": title, "description": desc, "inLanguage": "en", "dateModified": d["checked"],
         "about": {"@type": "AdministrativeArea", "name": d["short"], "containedInPlace": {"@type": "Country", "name": "India"}},
         "isPartOf": {"@type": "WebSite", "name": "oceanofwisdom.site", "url": SITE + "/"}, "mainEntityOfPage": url,
         "citation": [s["url"] for s in d["sources"] if s.get("url")]},
        crumbs_ld([("Home", "/"), ("States of India", "/states/"), (d["short"], f"/states/{d['slug']}.html")])]}
    bars = "".join(f'<div class="st-bar"><span>{esc(n)}</span><span class="st-track"><span class="st-fill" style="width:{v}%;background:{COLORS[i % len(COLORS)]}"></span></span><span class="st-pct">{v:.2f}%</span></div>'
                   for i, (n, v) in enumerate(d.get("langs", [])))
    out = [head(title, desc, url, ld).replace("</head>", STYLE + "\n</head>", 1), '<main id="oow-page-content" class="oow-article">\n',
           '<nav class="oow-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">›</span> <a href="/states/">States of India</a></nav>\n',
           f"<h1>{esc(d['name'])}</h1>\n", f'<div class="oow-lead">{d["intro"]}</div>\n',
           f'<div class="st-glance"><div><b>Type</b>{esc(d["kind"])}</div><div><b>Capital</b>{esc(d["capital"])}</div><div><b>Official language</b>{esc(d["official"])}</div><div><b>Region</b>{esc(d["region"])}</div></div>\n',
           (f'<h2 id="languages">Languages spoken at home</h2>\n<p>{esc(d.get("lang_caption", "Share of people by mother tongue, Census of India 2011."))}</p>\n<div class="st-bars" role="img" aria-label="{esc(", ".join(f"{n} {v:.2f} percent" for n, v in d["langs"]))}">{bars}</div>\n' if d.get("langs") else '<h2 id="languages">Languages spoken at home</h2>\n') + f'<p>{esc(d["lang_note"])}</p>\n']
    for k, h in SECTIONS:
        if d.get(k): out.append(f'<h2 id="{k}">{esc(h)}</h2>\n{d[k]}\n')
    if d.get("places"): out.append('<h2 id="pilgrim-places">Pilgrim places</h2>\n<p>From the site\'s Pilgrimage Atlas, across faiths:</p>\n<ul>' +
               "".join(f'<li><a href="{esc(p["href"])}">{esc(p["label"])}</a></li>' for p in d["places"]) + "</ul>\n")
    out.append(f'<p class="st-note">Many communities live in every state and union territory, and each keeps its own customs. This page shows several traditions side by side; none of them is the only tradition of the {unit}.</p>\n')
    others = [x for x in ds if x["slug"] != d["slug"]]
    out.append('<h2 id="related">Related on oceanofwisdom.site</h2>\n<ul>' +
               "".join(f'<li><a href="{esc(r["href"])}">{esc(r["label"])}</a></li>' for r in d.get("related", [])) +
               "".join(f'<li><a href="/states/{x["slug"]}.html">{esc(x["short"])}</a></li>' for x in others) +
               '<li><a href="/sacred-india-pilgrimage-map.html">The Pilgrimage Atlas</a></li><li><a href="/states/">All states</a></li></ul>\n')
    out.append('<h2 id="sources">Sources</h2>\n<ol class="ask-sources">' + "".join(
        f'<li>{esc(s["text"])}' + (f' <a href="{esc(s["url"])}" rel="noopener">{esc(s.get("link_label") or "link")}</a>' if s.get("url") else "") + "</li>" for s in d["sources"]) + "</ol>\n")
    out.append(f'<p class="ask-checked">Drafted with an AI assistant and checked against the sources above by the author on {esc(d["checked"])}. Found a mistake, or a tradition we should add? '
               '<a href="/contact.html#reflection">Tell us</a> and we will correct it.</p>\n</main>\n')
    out.append(TAIL)
    return "".join(out)

def hub(ds):
    url = SITE + "/states/"
    title = "States of India: Languages, Festivals, Clothing and Food"
    desc = "A page for each state and union territory of India: the languages spoken at home, festivals, traditional clothing, food, weddings and pilgrim places."
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "CollectionPage", "@id": url + "#page", "name": "States of India", "description": desc, "inLanguage": "en", "url": url,
         "hasPart": [{"@type": "Article", "headline": d["name"], "url": f"{SITE}/states/{d['slug']}.html"} for d in ds]},
        crumbs_ld([("Home", "/"), ("States of India", "/states/")])]}
    out = [head(title, desc, url, ld).replace("</head>", STYLE + "\n</head>", 1), '<main id="oow-page-content" class="oow-article">\n',
           '<nav class="oow-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">›</span> <span aria-current="page">States of India</span></nav>\n',
           "<h1>States of India</h1>\n",
           '<p class="oow-lead">India has 28 states and 8 union territories, each with many languages, faiths and communities. '
           'These pages bring together what people speak at home, their festivals, clothing, food, weddings, arts and pilgrim places, '
           'showing several traditions side by side and naming a source for every fact. More states will follow.</p>\n<ul class="st-grid">\n']
    for d in ds:
        top = d["langs"][0] if d.get("langs") else None
        out.append(f'<li class="st-card"><a href="/states/{d["slug"]}.html"><h2>{esc(d["name"])}</h2></a><p>{esc(d["kind"])} · {esc(d["region"])}</p>'
                   f'<p>Capital: {esc(d["capital"])}</p><p>Most spoken at home: {esc(d["lang_main"]) if d.get("lang_main") else esc(top[0]) + f" ({top[1]:.0f}%)"}</p></li>\n')
    out.append('</ul>\n<p class="st-note">A clickable map will be added once it can follow the official outline of India published by the Survey of India.</p>\n'
               '<p>See also the <a href="/sacred-india-pilgrimage-map.html">Pilgrimage Atlas</a> and <a href="/cultures-of-the-world.html">Cultures of the World</a>.</p>\n</main>\n')
    out.append(TAIL)
    return "".join(out)

ORDER = ["kerala", "tamil-nadu", "karnataka", "maharashtra", "gujarat", "punjab", "delhi", "west-bengal", "odisha", "assam", "rajasthan", "uttar-pradesh", "bihar", "andhra-pradesh", "telangana", "madhya-pradesh", "jharkhand", "chhattisgarh", "haryana", "himachal-pradesh", "uttarakhand", "goa", "sikkim", "arunachal-pradesh", "nagaland", "manipur", "mizoram", "tripura", "meghalaya", "jammu-and-kashmir", "ladakh", "chandigarh", "puducherry", "lakshadweep", "andaman-and-nicobar-islands", "dadra-and-nagar-haveli-and-daman-and-diu"]

def main():
    ds = [json.loads(p.read_text(encoding="utf-8")) for p in SRC.glob("*.json")]
    ds.sort(key=lambda d: (ORDER.index(d["slug"]) if d["slug"] in ORDER else 99, d["short"]))
    OUT.mkdir(exist_ok=True)
    for d in ds:
        check(d)
        (OUT / f"{d['slug']}.html").write_text(page(d, ds), encoding="utf-8")
    (OUT / "index.html").write_text(hub(ds), encoding="utf-8")
    print(f"built {len(ds)} state pages and the hub")

if __name__ == "__main__":
    main()
