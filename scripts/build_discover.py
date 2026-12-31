#!/usr/bin/env python3
"""Builds /discover.html (one page that shelves every public page by topic, with a fresh
"today's picks" row each day) and /llms.txt (the same map in plain text for AI assistants).

Run from anywhere:  python3 -I scripts/build_discover.py
It reads each page listed in sitemap.xml and uses only that page's own title and description,
so the hub never says anything the pages themselves don't. Run it again after adding pages.
"""
import html, json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = "https://www.oceanofwisdom.site"
TODAY = "2026-12-22"

SHELVES = [  # (id, heading, one line, path patterns in order of first match)
 ("questions", "The big questions", "What every tradition asks: the self, truth, bliss and how it all connects.",
  [r"^who-am-i", r"^what-is-(all-this|truth|bliss)", r"^am-i-connected", r"^i-am-that", r"^ask/(karma|om)-meaning"]),
 ("lives", "Lives That Light the Way", "True life stories from every part of the world, each told from named sources.",
  [r"^lives/"]),
 ("stories", "Short Stories Around the Globe", "Classic short stories to read in full, free: world masters in English, Indian masters in their own script.",
  [r"^short-stories/"]),
 ("kids", "Kids' Corner", "Free games for children from India's traditional games and great stories. No ads, no sign-up.",
  [r"^kids/"]),
 ("faiths", "Faiths and philosophies", "Twelve faiths and India's lost schools, each in its own words and with its sources.",
  [r"^(hinduism|buddhism|jainism|sikhism|islam|christianity|judaism|zoroastrianism|taoism|confucianism|sufism|bahai-faith|ajivika|charvaka)\.html",
   r"^ask/(hanuman|ramayana|why-varanasi|next-kumbh)"]),
 ("astrology", "Astrology: what the classical texts say", "A free kundli, the Jyotish guide and plain answers, every rule traced to its book.",
  [r"^prophecy/", r"^jyotish/", r"^ask/(rahu|what-is-a-nakshatra|what-is-lagna)", r"^(palmistry|physiognomy)\.html"]),
 ("heritage", "India's heritage, sky and calendar", "Pilgrim places, festivals, monuments and the engineering behind them.",
  [r"^sacred-", r"^states/", r"^calendar/", r"^architectural-marvels", r"^ancient-(water|cosmology)", r"^ask/(how-stepwells|how-brihadeeswarar|iron-pillar|what-is-vastu|why-makar-sankranti)"]),
 ("languages", "Languages and cultures", "India's eleven classical languages, world scripts and the cultures that carry them.",
  [r"^classical-languages", r"^world-ancient-languages", r"^cultures-of-the-world", r"^ask/namaste"]),
 ("science", "Metals, nature and building", "Gold, silver and iron, trees and water, and how buildings last.",
  [r"^metallurgy", r"^lapis", r"^environmental", r"^millennial", r"^ask/(gold|why-does-silver|why-is-gold|how-much-co2|how-many-solar|rainwater)"]),
 ("healing", "Healing, yoga and breath", "The world's healing traditions, and what the old texts and new research say.",
  [r"^healing-traditions", r"^ask/(three-doshas|turmeric|what-is-pranayama|yoga)"]),
 ("music", "Music", "Sa Re Ga Ma across civilisations, ragas and why an octave has twelve notes.",
  [r"^world-music", r"^ask/(sa-re-ga-ma|what-is-a-raga|why-twelve)"]),
 ("money", "Money, numbers and free tools", "Economic history, UPI, lakh and crore, and 18 tools that work in your browser.",
  [r"^world-economic", r"^ask/(what-is-upi|lakh-and-crore|india-share)", r"^tools"]),
]
ABOUT = [r"^(about|how|contact|privacy|image-credits|editorial-policy|methodology|index|discover)\.html$", r"^ask/index\.html$", r"^books/index\.html$"]

def page_path(url):
    p = url.replace(SITE, "").lstrip("/")
    return p + "index.html" if p == "" or p.endswith("/") else p

def meta(s, name):
    m = re.search(r'<meta\s+name="%s"\s+content="([^"]*)"' % name, s)
    return html.unescape(m.group(1)) if m else ""

def title(s):
    m = re.search(r"<title>(.*?)</title>", s, re.S)
    t = html.unescape(m.group(1)).strip() if m else ""
    return re.sub(r"\s*[|—]\s*oceanofwisdom\.site$", "", t)

def collect():
    urls = re.findall(r"<loc>(.*?)</loc>", (ROOT / "sitemap.xml").read_text())
    shelves = {sid: [] for sid, *_ in SHELVES}; about = []; more = []
    for u in urls:
        p = page_path(u); f = ROOT / p
        if not f.exists() or p == "discover.html": continue
        if p.startswith("stories/"): continue  # the reading pages are listed on the collection page
        s = f.read_text(errors="ignore")
        if 'content="noindex' in s: continue
        item = {"url": u, "path": "/" + p.replace("index.html", ""), "title": title(s), "desc": meta(s, "description")}
        if any(re.search(r, p) for r in ABOUT): about.append(item); continue
        for sid, _h, _l, pats in SHELVES:
            if any(re.search(r, p) for r in pats): shelves[sid].append(item); break
        else: more.append(item)
    return shelves, about, more

def e(s): return html.escape(s, quote=True)

def build_html(shelves, more):
    n = sum(len(v) for v in shelves.values()) + len(more)
    desc = f"Every page of oceanofwisdom.site on one shelf: {n} pages on faiths, the big questions, astrology texts, languages, heritage, metals, healing, music and free tools, with new picks each day."
    head = (ROOT / "ask/index.html").read_text().split("<style>")[0]
    head = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{e(desc)}">', head)
    head = re.sub(r"<title>.*?</title>", "<title>Discover: Every Topic on oceanofwisdom.site, New Picks Daily</title>", head)
    head = head.replace(f'{SITE}/ask/"', f'{SITE}/discover.html"').replace('<meta property="og:type" content="article">', '<meta property="og:type" content="website">')
    for k in ("og:title", "twitter:title"):
        head = re.sub(r'(<meta (?:property|name)="%s" content=")[^"]*' % k, r"\1Discover: Every Topic on oceanofwisdom.site", head)
    for k in ("og:description", "twitter:description"):
        head = re.sub(r'(<meta (?:property|name)="%s" content=")[^"]*' % k, lambda m: m.group(1) + e(desc), head)
    items = [it for sid, *_ in SHELVES for it in shelves[sid]] + more
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "CollectionPage", "@id": f"{SITE}/discover.html#page", "name": "Discover", "url": f"{SITE}/discover.html",
         "description": desc, "inLanguage": "en", "isPartOf": {"@id": f"{SITE}/#website"},
         "mainEntity": {"@type": "ItemList", "numberOfItems": len(items),
                        "itemListElement": [{"@type": "ListItem", "position": i + 1, "url": it["url"], "name": it["title"]} for i, it in enumerate(items)]}},
        {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Home", "item": f"{SITE}/"},
                                                       {"@type": "ListItem", "position": 2, "name": "Discover", "item": f"{SITE}/discover.html"}]}]}
    head = re.sub(r'<script type="application/ld\+json">.*?</script>', lambda m: '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + "</script>", head, flags=re.S)
    out = [head, """<style>
.dc-shelf{margin:2.2em 0 0}.dc-shelf>p{color:#5a5141;margin:.2em 0 .8em}
.dc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:.8em;list-style:none;padding:0;margin:0}
.dc-grid li{border:1px solid rgba(184,140,40,.35);border-radius:12px;padding:.75em .9em;background:#fffdf7}
.dc-grid a{font-weight:600;color:#3f6f1a;text-decoration:none}.dc-grid a:hover{text-decoration:underline}
.dc-grid small{display:block;color:#5a5141;margin-top:.3em;line-height:1.4}
.dc-today{border:2px solid #b88c28;border-radius:16px;padding:1em 1.2em;margin:1.5em 0;background:#fbf7ec}
.dc-today h2{margin-top:0}.dc-today[hidden]{display:none}
.dc-jump{display:flex;flex-wrap:wrap;gap:.4em;margin:1em 0;padding:0;list-style:none}
.dc-jump a{display:inline-block;border:1px solid rgba(184,140,40,.55);border-radius:999px;padding:.3em .8em;text-decoration:none;color:#8a6814}
</style>
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1230299395709402" crossorigin="anonymous"></script>
</head>
<body>
<main id="oow-page-content" class="oow-article">
<nav class="oow-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">›</span> <span aria-current="page">Discover</span></nav>
<h1>Discover: every topic on oceanofwisdom.site</h1>
""", f'<p class="oow-lead">All {n} pages of the site on one shelf, from the big questions every tradition asks to a free kundli, the Iron Pillar of Delhi, Sa Re Ga Ma and a land unit converter. Every page names its sources. Come back tomorrow for a new set of picks.</p>\n',
           '<section class="dc-today" id="dc-today" hidden aria-live="polite"><h2>Today\'s picks</h2><p>One page from each shelf, chosen by today\'s date. Tomorrow brings a new set.</p><ul class="dc-grid" id="dc-today-list"></ul></section>\n',
           '<ul class="dc-jump">' + "".join(f'<li><a href="#{sid}">{e(h)}</a></li>' for sid, h, *_ in SHELVES if shelves[sid]) + "</ul>\n"]
    def shelf(sid, h, line, its):
        lis = "".join(f'<li><a href="{e(it["path"])}">{e(it["title"])}</a><small>{e(it["desc"])}</small></li>' for it in its)
        return f'<section class="dc-shelf" id="{sid}" data-shelf="{sid}"><h2>{e(h)}</h2><p>{e(line)}</p><ul class="dc-grid">{lis}</ul></section>\n'
    for sid, h, line, _ in SHELVES:
        if shelves[sid]: out.append(shelf(sid, h, line, shelves[sid]))
    if more: out.append(shelf("more", "More", "Other pages of the site.", more))
    out.append(f"""<p class="ask-checked">This shelf is built from each page's own title and description. Last built {TODAY}.</p>
<p><a href="/ask/">Ask the Owl: plain answers with named sources →</a></p>
</main>
<script>
(function(){{var d=new Date(),day=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5),box=document.getElementById('dc-today'),list=document.getElementById('dc-today-list');
if(!box||!list)return;var shelves=document.querySelectorAll('.dc-shelf[data-shelf]');
for(var i=0;i<shelves.length;i++){{var li=shelves[i].querySelectorAll('li');if(!li.length)continue;var pick=li[(day*7+i*13)%li.length].cloneNode(true);list.appendChild(pick);}}
box.hidden=!list.children.length;}})();
</script>
<script>if('serviceWorker' in navigator){{window.addEventListener('load',function(){{navigator.serviceWorker.register('/sw.js').catch(function(){{}})}});}}</script>
<script src="/owl-guide.js" defer></script>
</body>
</html>
""")
    (ROOT / "discover.html").write_text("".join(out))
    return n

def build_llms(shelves, about, more):
    L = ["# oceanofwisdom.site", "",
         "> A free, independent knowledge site by Prashob Rajamohan on the wisdom traditions of India and the world: twelve faiths and their big questions, classical Jyotish texts with a free kundli engine, India's classical languages, heritage and pilgrim places, metals, healing traditions, music and 18 working tools. Every page names its sources.", "",
         "Core values (HOW): Honesty, Originality, Wisdom. Astrology pages describe what the classical texts say, with book and verse; they are not forecasts or advice. Corrections are welcome at https://www.oceanofwisdom.site/contact.html.", "",
         "Hub of every page by topic: https://www.oceanofwisdom.site/discover.html", ""]
    for sid, h, _l, _p in SHELVES:
        if not shelves[sid]: continue
        L += [f"## {h}", ""] + [f"- [{it['title']}]({it['url']}): {it['desc']}" for it in shelves[sid]] + [""]
    if more: L += ["## More", ""] + [f"- [{it['title']}]({it['url']}): {it['desc']}" for it in more] + [""]
    L += ["## Optional", ""] + [f"- [{it['title']}]({it['url']}): {it['desc']}" for it in about] + [""]
    (ROOT / "llms.txt").write_text("\n".join(L))

if __name__ == "__main__":
    s, a, m = collect()
    n = build_html(s, m); build_llms(s, a, m)
    print("discover.html:", n, "pages;", {k: len(v) for k, v in s.items()}, "more:", [x["path"] for x in m], "about:", len(a))
