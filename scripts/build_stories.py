#!/usr/bin/env python3
"""Build "Short Stories Around the Globe": the collection page and one reading page per story.

Inputs (all in the repository):
  scripts/stories/catalog.json   the 108 records (number, titles, author, country, language, year, slug, note)
  scripts/stories/sources.json   for each published story: where the text came from (and translator, if any)
  audits/story-texts/<slug>.txt  the story text, taken from that source (paragraphs separated by blank lines)

A story is published only if it has a sources.json entry with "status": "published" and a text file.
Stories held back for copyright reasons carry "status": "held" and a reason; they are listed, not published.

Outputs:
  short-stories/index.html            the collection
  stories/<slug>/index.html           the reading pages (one shared template)

Run from the repository root:  python3 scripts/build_stories.py
"""
import html, json, math, re, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = "https://www.oceanofwisdom.site"
CAT = json.loads((ROOT / "scripts/stories/catalog.json").read_text(encoding="utf-8"))
SRC = json.loads((ROOT / "scripts/stories/sources.json").read_text(encoding="utf-8"))
TEXTS = ROOT / "audits/story-texts"
esc = lambda s: html.escape(str(s), quote=True)

SCRIPT = {"Bengali": "bn", "Hindi": "hi", "Urdu": "ur", "Tamil": "ta", "Malayalam": "ml"}
LANG_NAME = {"bn": "Bengali", "hi": "Hindi", "ur": "Urdu", "ta": "Tamil", "ml": "Malayalam"}
FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
         '<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400..600&family=Spectral:ital,wght@0,400;0,500;0,600;1,400'
         '&family=Noto+Serif+Bengali:wght@400;600&family=Noto+Serif+Devanagari:wght@400;600&family=Noto+Nastaliq+Urdu:wght@400;700&family=Noto+Serif+Tamil:wght@400;600&family=Noto+Serif+Malayalam:wght@400;600&display=swap" rel="stylesheet">')

# Shared palette (light, dark by system setting, or chosen with the theme button).
PALETTE = """:root{--paper:#F1EBDD;--surface:#FBF7EE;--surface-2:#F6F0E2;--ink:#232033;--muted:#6C6578;--faint:#6b6576;
--line:#DED3BE;--line-strong:#CBBFA6;--indigo:#38408C;--indigo-ink:#2B3170;--indigo-soft:#E4E3F2;--brass:#805f1e;--brass-soft:#F0E4CB;
--shadow:0 1px 2px rgba(40,34,20,.05),0 8px 24px rgba(40,34,20,.07);color-scheme:light}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--paper:#12121E;--surface:#1B1B2C;--surface-2:#202033;--ink:#ECE6D8;--muted:#A49DB2;--faint:#8F88A0;
--line:#2E2E45;--line-strong:#3A3A55;--indigo:#9AA3EE;--indigo-ink:#AEB6F2;--indigo-soft:#262A4A;--brass:#D7B16A;--brass-soft:#2A2516;
--shadow:0 1px 2px rgba(0,0,0,.3),0 10px 28px rgba(0,0,0,.35);color-scheme:dark}}
:root[data-theme="dark"]{--paper:#12121E;--surface:#1B1B2C;--surface-2:#202033;--ink:#ECE6D8;--muted:#A49DB2;--faint:#8F88A0;
--line:#2E2E45;--line-strong:#3A3A55;--indigo:#9AA3EE;--indigo-ink:#AEB6F2;--indigo-soft:#262A4A;--brass:#D7B16A;--brass-soft:#2A2516;
--shadow:0 1px 2px rgba(0,0,0,.3),0 10px 28px rgba(0,0,0,.35);color-scheme:dark}
*{box-sizing:border-box}html,body{margin:0}
body{background:var(--paper);color:var(--ink);font-family:"Spectral",Georgia,"Times New Roman",serif;font-size:17px;line-height:1.55;-webkit-font-smoothing:antialiased}
a{color:var(--indigo-ink)}
.wrap{max-width:1180px;margin:0 auto;padding:0 24px}
.topbar{border-bottom:1px solid var(--line);background:var(--surface)}
.topbar .wrap{display:flex;align-items:center;justify-content:space-between;gap:14px;min-height:56px;flex-wrap:wrap}
.wordmark{display:inline-flex;align-items:center;gap:10px;text-decoration:none;color:var(--ink);font-family:"Fraunces",Georgia,serif;font-weight:600;font-size:1.08rem;letter-spacing:.01em}
.wordmark img{width:30px;height:30px;border-radius:50%}
.topnav{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.topnav a,.topnav button{font:inherit;font-size:.92rem;color:var(--indigo-ink);text-decoration:none;padding:6px 10px;border-radius:8px;background:none;border:1px solid transparent;cursor:pointer}
.topnav a:hover,.topnav button:hover{border-color:var(--line-strong)}
.topnav button{border-color:var(--line-strong);min-width:40px}
:focus-visible{outline:2.5px solid var(--indigo);outline-offset:2px}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}"""

THEME_JS = """(function(){var r=document.documentElement,k='oow-story-theme';try{var t=localStorage.getItem(k);if(t)r.setAttribute('data-theme',t)}catch(e){}
window.oowToggleTheme=function(){var dark=r.getAttribute('data-theme')?r.getAttribute('data-theme')==='dark':matchMedia('(prefers-color-scheme:dark)').matches;
var t=dark?'light':'dark';r.setAttribute('data-theme',t);try{localStorage.setItem(k,t)}catch(e){}}})();"""


def published():
    out = []
    for d in CAT:
        s = SRC.get(d["slug"])
        if s and s.get("status") == "published" and (TEXTS / f"{d['slug']}.txt").exists():
            out.append(d)
    return out


def held():
    return [(d, SRC[d["slug"]]) for d in CAT if SRC.get(d["slug"], {}).get("status") == "held"]


def script_of(d):
    return SCRIPT.get(d["l"], "") if d["c"].startswith("India") else ""


def head(title, desc, url, ld, extra_css):
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{url}">
<link rel="icon" href="/favicon-drop.png">
<meta property="og:type" content="article"><meta property="og:site_name" content="oceanofwisdom.site">
<meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(desc)}"><meta property="og:url" content="{url}">
<meta property="og:image" content="https://www.oceanofwisdom.site/images/share/ocean-of-wisdom-share.jpg">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="https://www.oceanofwisdom.site/images/share/ocean-of-wisdom-share.jpg">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False, separators=(',', ':'))}</script>
<script>{THEME_JS}</script>
{FONTS}
<style>{PALETTE}
{extra_css}</style>
</head>
"""


def topbar(back=True):
    links = '<a href="/short-stories/">All stories</a>' if back else '<a href="/">Home</a><a href="/discover.html">Discover</a><a href="/books/">Books</a>'
    return (f'<nav class="topbar" aria-label="Site"><div class="wrap"><a class="wordmark" href="/"><img src="/drop-logo-96.webp" alt="" width="30" height="30">Ocean of Wisdom</a>'
            f'<div class="topnav">{links}<button type="button" onclick="oowToggleTheme()" aria-label="Switch between light and dark"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" style="display:block"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg></button></div></div></nav>\n')


# ---------------------------------------------------------------- reading pages
def paragraphs(text):
    """Story text -> HTML. Blank lines separate paragraphs; a paragraph of short lines keeps its line breaks
    (letters, verses); a line that is only '* * *' or similar becomes a section break; _x_ marks italics."""
    out = []
    for block in re.split(r"\n\s*\n", text.strip()):
        lines = [l.strip() for l in block.strip().split("\n") if l.strip()]
        if not lines:
            continue
        if len(lines) == 1 and re.fullmatch(r"[\*\s\.·•⁂—\-]{3,}", lines[0]):
            out.append('<hr class="sbreak">')
            continue
        if len(lines) == 1 and lines[0].startswith("## "):
            out.append(f'<h2 class="part">{esc(lines[0][3:])}</h2>')
            continue
        if len(lines) == 1 and re.fullmatch(r"(?:[IVXLC]+|\d+|[०-९]+|[০-৯]+)\.?", lines[0]):
            out.append(f'<h2 class="part">{esc(lines[0])}</h2>')
            continue
        keep = len(lines) > 1 and max(len(l) for l in lines) < 52
        body = "<br>".join(esc(l) for l in lines) if keep else esc(" ".join(lines))
        body = re.sub(r"(?<![\w*])_(?!\s)([^_]+?)(?<!\s)_(?![\w*])", r"<em>\1</em>", body)
        out.append(f'<p class="verse">{body}</p>' if keep else f"<p>{body}</p>")
    return "\n".join(out)


def minutes(text, sc):
    words = len(re.findall(r"\S+", text))
    return max(1, round(words / (180 if sc else 230)))


READ_CSS = """.story{max-width:65ch;margin:0 auto;padding:40px 24px 30px}
.meta{font-size:.8rem;letter-spacing:.16em;text-transform:uppercase;color:var(--brass);font-weight:600;margin:0 0 16px}
.story h1{font-family:"Fraunces",Georgia,serif;font-weight:500;font-size:clamp(2rem,6vw,3.1rem);line-height:1.08;letter-spacing:-.01em;margin:0;text-wrap:balance}
.story h1.native{font-weight:600;line-height:1.3}
.story h1.bn,.bn{font-family:"Noto Serif Bengali",serif}.story h1.hi,.hi{font-family:"Noto Serif Devanagari",serif}
.story h1.ur,.ur{font-family:"Noto Nastaliq Urdu",serif;line-height:2}
.story h1.ta,.ta{font-family:"Noto Serif Tamil",serif}.story h1.ml,.ml{font-family:"Noto Serif Malayalam",serif}
.engtitle{font-family:"Fraunces",Georgia,serif;font-size:1.3rem;color:var(--muted);margin:8px 0 0}
.orig{font-style:italic;color:var(--faint);margin:6px 0 0}
.by{font-size:1.12rem;color:var(--indigo-ink);font-weight:500;margin:16px 0 0}
.facts{display:flex;flex-wrap:wrap;gap:8px 18px;align-items:center;margin:14px 0 0;color:var(--faint);font-size:.9rem}
.pd{font-size:.7rem;letter-spacing:.1em;text-transform:uppercase;font-weight:600;padding:4px 9px;border-radius:6px;background:var(--indigo-soft);color:var(--indigo-ink)}
.india .pd{background:var(--brass-soft);color:var(--brass)}
.size{display:inline-flex;gap:4px;margin-left:auto}
.size button{font:inherit;font-size:.86rem;color:var(--indigo-ink);background:var(--surface);border:1px solid var(--line-strong);border-radius:8px;padding:4px 10px;cursor:pointer}
.rule{border:0;border-top:1px solid var(--line);margin:26px 0 30px}
.text{font-size:calc(1.12rem * var(--fs,1));line-height:1.72}
.text p{margin:0 0 1.05em;hyphens:auto}
.text p.verse{margin-left:1.4em}
.text h2.part{font-family:"Fraunces",serif;font-weight:500;font-size:1.1em;text-align:center;letter-spacing:.12em;margin:2em 0 1em;color:var(--muted)}
.text hr.sbreak{border:0;text-align:center;margin:1.6em 0}.text hr.sbreak::after{content:"⁂";color:var(--faint)}
.text.bn p,.text.hi p,.text.ur p,.text.ta p,.text.ml p{hyphens:manual}
.text.bn{font-family:"Noto Serif Bengali",serif;line-height:1.9}.text.hi{font-family:"Noto Serif Devanagari",serif;line-height:1.95}
.text.ta{font-family:"Noto Serif Tamil",serif;line-height:1.95}.text.ml{font-family:"Noto Serif Malayalam",serif;line-height:1.95}
.text.ur{font-family:"Noto Nastaliq Urdu",serif;line-height:2.4;direction:rtl;text-align:right}
.end{text-align:center;color:var(--brass);font-size:1.4rem;margin:1.6em 0 0}
.source{margin:34px 0 0;padding:16px 18px;background:var(--surface);border:1px solid var(--line);border-radius:12px;font-size:.92rem;color:var(--muted)}
.source p{margin:0 0 6px}.source p:last-child{margin:0}
.pager{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:26px 0 0}
.pager a{display:block;padding:14px 16px;background:var(--surface);border:1px solid var(--line);border-radius:12px;text-decoration:none;color:var(--ink)}
.pager a:hover{border-color:var(--indigo)}
.pager small{display:block;font-size:.74rem;letter-spacing:.12em;text-transform:uppercase;color:var(--faint);margin-bottom:4px}
.pager .next{text-align:right;grid-column:2}
.back{text-align:center;margin:26px 0 50px}
@media (max-width:560px){.story{padding:28px 18px 20px}.size{margin-left:0}.pager{grid-template-columns:1fr}.pager .next{grid-column:1;text-align:left}}
@media print{.topbar,.size,.pager,.back{display:none}}"""

SIZE_JS = """(function(){var k='oow-story-size',el=document.getElementById('storytext'),v=1;try{v=parseFloat(localStorage.getItem(k))||1}catch(e){}
function set(x){v=Math.min(1.6,Math.max(.8,Math.round(x*10)/10));el.style.setProperty('--fs',v);try{localStorage.setItem(k,v)}catch(e){}}
set(v);document.getElementById('fs-down').onclick=function(){set(v-.1)};document.getElementById('fs-up').onclick=function(){set(v+.1)}})();"""


def reading_page(d, prev, nxt):
    s = SRC[d["slug"]]
    text = (TEXTS / f"{d['slug']}.txt").read_text(encoding="utf-8")
    sc = script_of(d)
    region = "Indian" if sc else "World"
    url = f"{SITE}/stories/{d['slug']}/"
    native = d["o"] if sc else ""
    if sc:
        titles = (f'<h1 class="native {sc}" lang="{sc}"{" dir=\"rtl\"" if sc == "ur" else ""}>{esc(native)}</h1>'
                  f'<p class="engtitle">{esc(d["t"])}</p>')
    else:
        titles = f'<h1>{esc(d["t"])}</h1>' + (f'<p class="orig">{esc(d["o"])}</p>' if d["o"] and d["o"] != d["t"] else "")
    tr = s.get("translator")
    if tr:
        trline = f'<p>Translated from the {esc(d["l"])} by {esc(tr)}{(" (" + esc(str(s["translated"])) + ")") if s.get("translated") else ""}.</p>'
    elif sc:
        trline = f'<p>In the original {esc(LANG_NAME[sc])}, as the author wrote it; not translated.</p>'
    else:
        trline = ""
    src_html = (f'<p><strong>Source of this text:</strong> <a href="{esc(s["url"])}" rel="noopener">{esc(s["label"])}</a>.</p>{trline}'
                f'<p>{esc(s["pd_note"])}</p>')
    pager = ""
    if prev:
        pager += f'<a class="prev" href="/stories/{prev["slug"]}/"><small>← Previous</small>{esc(prev["t"])}</a>'
    if nxt:
        pager += f'<a class="next" href="/stories/{nxt["slug"]}/"><small>Next →</small>{esc(nxt["t"])}</a>'
    lang_attr = sc or "en"
    title = f'{d["t"]} by {d["a"]}: full text | Short Stories Around the Globe'
    desc = f'Read {d["t"]} ({d["y"]}) by {d["a"]} in full' + (f', in the original {LANG_NAME[sc]}' if sc else (" in English" if tr else "")) + ': free to read, public domain, with its source named.'
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "ShortStory", "@id": url + "#story", "name": native or d["t"], "alternateName": d["t"] if native else (d["o"] or None),
         "author": {"@type": "Person", "name": d["a"]}, "datePublished": str(d["y"]), "inLanguage": lang_attr,
         "isAccessibleForFree": True, "url": url, "isBasedOn": s["url"],
         **({"translator": {"@type": "Person", "name": tr}} if tr else {}),
         "isPartOf": {"@type": "CollectionPage", "name": "Short Stories Around the Globe", "url": SITE + "/short-stories/"}},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": SITE + "/"},
            {"@type": "ListItem", "position": 2, "name": "Short Stories Around the Globe", "item": SITE + "/short-stories/"},
            {"@type": "ListItem", "position": 3, "name": d["t"], "item": url}]}]}
    ld["@graph"][0] = {k: v for k, v in ld["@graph"][0].items() if v is not None}
    textcls = f"text {sc}" if sc else "text"
    textattrs = f' lang="{sc}"' + (' dir="rtl"' if sc == "ur" else "") if sc else ""
    return (head(title, desc, url, ld, READ_CSS) +
            f'<body>\n{topbar()}<main><article class="story{" india" if sc else ""}">\n'
            f'<p class="meta">No. {d["n"]:02d} · {region} · {esc(d["c"])} · {d["y"]}</p>\n{titles}\n'
            f'<p class="by">by {esc(d["a"])}</p>\n'
            f'<div class="facts"><span>~{minutes(text, sc)} min read</span><span class="pd">Public domain</span>'
            f'<span class="size" role="group" aria-label="Text size"><button type="button" id="fs-down" aria-label="Smaller text">A−</button>'
            f'<button type="button" id="fs-up" aria-label="Larger text">A+</button></span></div>\n'
            f'<hr class="rule">\n<div id="storytext" class="{textcls}"{textattrs}>\n{paragraphs(text)}\n</div>\n'
            f'<p class="end" aria-hidden="true">❦</p>\n<aside class="source" aria-label="About this text">{src_html}</aside>\n'
            f'<nav class="pager" aria-label="More stories">{pager}</nav>\n'
            f'<p class="back"><a href="/short-stories/">← Back to all the stories</a></p>\n'
            f'</article></main>\n<script>{SIZE_JS}</script>\n</body>\n</html>\n')


# ---------------------------------------------------------------- collection page
MASTERS = """<section class="held" id="still-in-copyright"><h2>Masters still in copyright</h2>
<p>Some of the finest Indian short stories cannot be published here yet, because their writers died too recently. In India copyright lasts until 60 years after the author's death; these stories belong to the writers' families and publishers, so please read them in their published editions.</p>
<ul>
<li><b>Vaikom Muhammad Basheer</b> (1908&ndash;1994), Malayalam. Known for stories such as <em>Poovan Pazham</em> and <em>Janmadinam</em>, and for <em>Balyakalasakhi</em> and <em>Pathummayude Aadu</em>. In copyright in India until the end of 2054.</li>
<li><b>Thakazhi Sivasankara Pillai</b> (1912&ndash;1999), Malayalam. Known for the story <em>Vellappokkathil</em> (In the Flood) and the novel <em>Chemmeen</em>. In copyright until the end of 2059.</li>
<li><b>M. T. Vasudevan Nair</b> (1933&ndash;2024), Malayalam. Known for stories such as <em>Sherlock</em> and <em>Vanaprastham</em>. In copyright until the end of 2084.</li>
<li><b>Saadat Hasan Manto</b> (1912&ndash;1955), Urdu, and <b>Premchand</b>'s late stories <em>Kafan</em> and <em>Idgah</em>: free in India, but still protected in the USA, where this site is served from, until 2028&ndash;2050. Their cards above open them on other websites; we will host them as each becomes free.</li>
<li><b>Kalki Krishnamurthy</b>'s <em>Ponniyin Selvan</em> (1950&ndash;1954), Tamil: free in India since 2015, but a serialised novel of that decade stays protected in the USA until about 2045&ndash;2049.</li>
</ul>
<p class="src">Dates and titles: Wikipedia articles &ldquo;Vaikom Muhammad Basheer&rdquo;, &ldquo;Thakazhi Sivasankara Pillai&rdquo;, &ldquo;M. T. Vasudevan Nair&rdquo; and &ldquo;Saadat Hasan Manto&rdquo; and &ldquo;Ponniyin Selvan&rdquo; (consulted 26 December 2026), and the sources they cite.</p></section>"""


def collection(pub, hold):
    rows = []
    ext = [d for d in CAT if SRC.get(d["slug"], {}).get("status") == "external"]
    for d in sorted(pub + ext, key=lambda x: x["n"]):
        sc = script_of(d)
        rows.append({"n": d["n"], "t": d["t"], "o": d["o"], "a": d["a"], "c": d["c"], "p": LANG_NAME.get(sc, "English"),
                     "y": d["y"], "w": d["w"], "r": "India" if sc else "World", "sc": sc, "u": f"/stories/{d['slug']}/",
                     **({"x": SRC[d["slug"]]["site"], "u": SRC[d["slug"]]["url"], "xr": SRC[d["slug"]]["reason"]} if SRC.get(d["slug"], {}).get("status") == "external" else {})})
    n_ind = sum(1 for r in rows if r["r"] == "India")
    countries = len({c.strip() for r in rows for c in r["c"].split("/")})
    url = SITE + "/short-stories/"
    title = "Short Stories Around the Globe: classic short stories to read free"
    desc = (f"{len(rows)} classic short stories in the public domain, free to read in full: world masters in English, "
            "Indian masters in their own language and script. Each text from a named source.")
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "CollectionPage", "@id": url + "#page", "name": "Short Stories Around the Globe", "description": desc, "url": url,
         "inLanguage": "en", "hasPart": [{"@type": "ShortStory", "name": r["t"], "author": {"@type": "Person", "name": r["a"]}, "url": SITE + r["u"]} for r in rows]},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": SITE + "/"},
            {"@type": "ListItem", "position": 2, "name": "Short Stories Around the Globe", "item": url}]}]}
    held_html = ""
    if hold:
        items = "".join(f'<li><b>{esc(d["t"])}</b> by {esc(d["a"])} ({d["y"]}): {esc(s["reason"])}</li>' for d, s in hold)
        held_html = (f'<section class="held" id="not-yet"><h2>Not yet published here ({len(hold)})</h2>'
                     f'<p>These belong to the list of 108, but we have not published them, because they are still in copyright in India or in the USA (where this site is served from), or because we could not find an English translation that is itself out of copyright.</p>'
                     f'<ul>{items}</ul></section>')
    n_x = sum(1 for r in rows if r.get("x"))
    body = COLLECTION_BODY.replace("@@HERE@@", str(len(rows) - n_x)).replace("@@ELSE@@", str(n_x)).replace("@@COUNT@@", str(len(rows))).replace("@@WORLD@@", str(len(rows) - n_ind)) \
        .replace("@@INDIA@@", str(n_ind)).replace("@@COUNTRIES@@", str(countries)).replace("@@HELD@@", held_html + MASTERS) \
        .replace("@@DATA@@", json.dumps(rows, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/"))
    return head(title, desc, url, ld, COLLECTION_CSS) + "<body>\n" + topbar(back=False) + body


COLLECTION_CSS = """header.hero{padding:52px 0 30px;border-bottom:1px solid var(--line)}
.eyebrow{font-size:.78rem;letter-spacing:.22em;text-transform:uppercase;color:var(--brass);font-weight:600;margin:0 0 14px}
h1.title{font-family:"Fraunces",Georgia,serif;font-weight:500;font-size:clamp(2.4rem,6vw,4rem);line-height:1.02;letter-spacing:-.01em;margin:0;text-wrap:balance}
.lede{font-size:1.14rem;color:var(--muted);max-width:62ch;margin:18px 0 0;line-height:1.5}
.stats{display:flex;flex-wrap:wrap;gap:0 28px;margin-top:26px;font-family:"Fraunces",serif}
.stat{display:flex;align-items:baseline;gap:8px}.stat b{font-size:1.5rem;font-weight:600;color:var(--indigo-ink);font-variant-numeric:tabular-nums}
.stat span{font-family:"Spectral",serif;font-size:.82rem;letter-spacing:.06em;text-transform:uppercase;color:var(--faint)}
.controls{position:sticky;top:0;z-index:20;background:color-mix(in srgb,var(--paper) 88%,transparent);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-bottom:1px solid var(--line);padding:14px 0}
.controls-inner{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
.search{position:relative;flex:1 1 240px;min-width:0}
.search svg{position:absolute;left:12px;top:50%;transform:translateY(-50%);width:17px;height:17px;stroke:var(--faint)}
.search input{width:100%;padding:10px 12px 10px 36px;font:inherit;font-size:.98rem;color:var(--ink);background:var(--surface);border:1px solid var(--line-strong);border-radius:9px}
.search input::placeholder{color:var(--faint)}
.chips{display:flex;gap:7px;flex-wrap:wrap}
.chip{font-family:"Spectral",serif;font-size:.9rem;padding:8px 15px;cursor:pointer;background:var(--surface);color:var(--muted);border:1px solid var(--line-strong);border-radius:999px;white-space:nowrap;transition:all .15s}
.chip:hover{border-color:var(--indigo);color:var(--ink)}
.chip[aria-pressed="true"]{background:var(--indigo);border-color:var(--indigo);color:#fff}
:root[data-theme="dark"] .chip[aria-pressed="true"]{color:#151524}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .chip[aria-pressed="true"]{color:#151524}}
select.sel{font:inherit;font-size:.92rem;padding:9px 30px 9px 12px;color:var(--ink);background:var(--surface) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%239C7526' stroke-width='2.5'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E") no-repeat right 11px center;border:1px solid var(--line-strong);border-radius:9px;cursor:pointer;-webkit-appearance:none;appearance:none;max-width:100%}
.countbar{padding:22px 0 4px;display:flex;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:wrap}
.countbar .n{font-family:"Fraunces",serif;font-size:1rem;color:var(--muted)}.countbar .n b{color:var(--ink);font-variant-numeric:tabular-nums}
.clearbtn{font:inherit;font-size:.86rem;color:var(--indigo-ink);background:none;border:none;cursor:pointer;text-decoration:underline;text-underline-offset:3px;padding:0}
.clearbtn[hidden]{display:none}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:18px;padding:16px 0 40px}
.card{display:flex;flex-direction:column;gap:10px;text-decoration:none;color:inherit;background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:20px 20px 16px;box-shadow:var(--shadow);transition:transform .15s,border-color .15s,box-shadow .15s;position:relative;overflow:hidden}
.card::before{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--indigo);opacity:0;transition:opacity .15s}
.card.india::before{background:var(--brass);opacity:.9}
.card:hover{transform:translateY(-3px);border-color:var(--indigo);box-shadow:0 2px 4px rgba(40,34,20,.06),0 16px 34px rgba(40,34,20,.12)}
.card:hover::before{opacity:1}
.card-top{display:flex;align-items:center;justify-content:space-between;gap:10px}
.num{font-family:"Fraunces",serif;font-size:.95rem;font-weight:600;color:var(--brass);font-variant-numeric:tabular-nums}
.badge{font-size:.68rem;letter-spacing:.1em;text-transform:uppercase;font-weight:600;padding:4px 9px;border-radius:6px;white-space:nowrap;background:var(--indigo-soft);color:var(--indigo-ink)}
.badge.ind{background:var(--brass-soft);color:var(--brass)}.badge.xb{background:transparent;border:1px dashed var(--line-strong);color:var(--muted)}
.card.ext{border-style:dashed}.xnote{margin:0;font-size:.82rem;color:var(--faint);font-style:italic}
.title-block{display:flex;flex-direction:column;gap:2px}
.native{margin:0;font-size:1.5rem;line-height:1.25;font-weight:600}
.native.bn{font-family:"Noto Serif Bengali",serif}.native.hi{font-family:"Noto Serif Devanagari",serif}
.native.ta{font-family:"Noto Serif Tamil",serif;font-size:1.35rem}.native.ml{font-family:"Noto Serif Malayalam",serif;font-size:1.35rem}
.native.ur{font-family:"Noto Nastaliq Urdu",serif;direction:rtl;line-height:2;font-size:1.7rem}
.eng{font-family:"Fraunces",Georgia,serif;font-weight:500;font-size:1.22rem;line-height:1.2;margin:0;letter-spacing:-.005em}
.sub{font-size:.92rem;color:var(--faint);margin:0;font-style:italic}
.byline{margin:0;font-size:.95rem;color:var(--indigo-ink);font-weight:500}
.why{margin:2px 0 0;font-size:.92rem;color:var(--muted);line-height:1.45;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.card-foot{margin-top:auto;padding-top:12px;display:flex;align-items:center;justify-content:space-between;border-top:1px solid var(--line);font-size:.82rem}
.card-foot .yr{font-variant-numeric:tabular-nums;letter-spacing:.03em;color:var(--faint)}
.read{color:var(--indigo-ink);font-weight:600;letter-spacing:.02em;display:inline-flex;align-items:center;gap:5px}
.read .arw{transition:transform .15s}.card:hover .read .arw{transform:translateX(3px)}
.empty{grid-column:1/-1;text-align:center;padding:60px 20px;color:var(--muted)}
.empty h3{font-family:"Fraunces",serif;font-weight:500;color:var(--ink);margin:0 0 8px;font-size:1.3rem}
.held{border-top:1px solid var(--line);padding:26px 0 10px;color:var(--muted);font-size:.95rem}
.held h2{font-family:"Fraunces",serif;font-weight:500;color:var(--ink);font-size:1.3rem;margin:0 0 8px}
.held ul{padding-left:1.2em;margin:10px 0 0}.held .src{font-size:.85rem;color:var(--faint)}.held li{margin:0 0 6px}
footer{border-top:1px solid var(--line);padding:30px 0 60px;color:var(--faint);font-size:.9rem}
footer p{margin:0 0 8px;max-width:72ch}footer b{color:var(--muted)}footer a{font-weight:500}
@media (max-width:560px){.controls-inner{gap:9px}.chips{order:3;width:100%}}"""

COLLECTION_BODY = """<header class="hero">
  <div class="wrap">
    <p class="eyebrow">A Free Reading Collection &middot; World &amp; Bhasha</p>
    <h1 class="title">Short Stories Around the Globe</h1>
    <p class="lede">A hundred and eight celebrated short stories from the masters of the world and of India. World authors in English; Indian authors in their own language and script, with no translation. @@HERE@@ of them are here to read in full, each in the public domain and each from a source named on its page. The other @@ELSE@@, still in copyright or not yet available in a clean public-domain text, open on another website that publishes them lawfully.</p>
    <div class="stats">
      <div class="stat"><b>@@COUNT@@</b><span>Stories</span></div>
      <div class="stat"><b>@@HERE@@</b><span>Read here</span></div>
      <div class="stat"><b>@@WORLD@@</b><span>World</span></div>
      <div class="stat"><b>@@INDIA@@</b><span>Indian</span></div>
      <div class="stat"><b>@@COUNTRIES@@</b><span>Countries</span></div>
    </div>
  </div>
</header>

<div class="controls">
  <div class="wrap controls-inner">
    <label class="search">
      <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>
      <input id="q" type="search" placeholder="Search a story or author&hellip;" autocomplete="off" aria-label="Search stories or authors">
    </label>
    <div class="chips" role="group" aria-label="Filter by region">
      <button class="chip" data-region="all" aria-pressed="true">All</button>
      <button class="chip" data-region="World" aria-pressed="false">World</button>
      <button class="chip" data-region="India" aria-pressed="false">Indian</button>
    </div>
    <select class="sel" id="author" aria-label="Filter by author"></select>
    <select class="sel" id="sort" aria-label="Sort stories">
      <option value="num">Sort: List order</option>
      <option value="year">Sort: Oldest first</option>
      <option value="yeard">Sort: Newest first</option>
      <option value="title">Sort: Title A&ndash;Z</option>
      <option value="author">Sort: Author A&ndash;Z</option>
    </select>
  </div>
</div>

<main class="wrap">
  <div class="countbar">
    <span class="n">Showing <b id="shown">@@COUNT@@</b> of @@COUNT@@ stories</span>
    <button class="clearbtn" id="clear" hidden>Clear filters</button>
  </div>
  <div class="grid" id="grid"></div>
  @@HELD@@
</main>

<footer>
  <div class="wrap">
    <p><b>About this collection.</b> A list of 108 celebrated short stories, chosen for their lasting fame and readership; the numbers show the list's order, not a ranking by sales. We host a story only when its text, and any translation of it, is in the public domain both in India and in the USA; each reading page names the edition the text was taken from. Cards marked &ldquo;Elsewhere&rdquo; open another website, and say why.</p>
    <p>Indian titles appear in their original Bengali, Hindi and Urdu scripts; stories from other countries are given in English, in older translations that are themselves out of copyright. The short notes on the cards were drafted with an AI assistant; the stories are the authors' own words.</p>
    <p><a href="/">Home</a> &middot; <a href="/discover.html">Discover every topic</a> &middot; <a href="/books/">Stories by the author of this site</a> &middot; <a href="/about.html">About</a> &middot; <a href="/privacy.html">Privacy</a></p>
  </div>
</footer>

<script>
const DATA = @@DATA@@;
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad = n => String(n).padStart(2,'0');
const state = {q:"", region:"all", author:"all", sort:"num"};
try{ Object.assign(state, JSON.parse(localStorage.getItem("ssg-filters")||"{}")); }catch(e){}
const $ = id => document.getElementById(id);
const grid=$("grid"), qEl=$("q"), authorEl=$("author"), sortEl=$("sort"), shownEl=$("shown"), clearEl=$("clear");
const authorList=[...new Set(DATA.map(d=>d.a))].sort((a,b)=>a.localeCompare(b));
authorEl.innerHTML='<option value="all">All authors</option>'+authorList.map(a=>`<option value="${esc(a)}">${esc(a)}</option>`).join("");
if(state.author!=="all" && !authorList.includes(state.author)) state.author="all";
qEl.value=state.q; authorEl.value=state.author; sortEl.value=state.sort;
document.querySelectorAll(".chip").forEach(c=>c.setAttribute("aria-pressed", String(c.dataset.region===state.region)));
function save(){ try{ localStorage.setItem("ssg-filters", JSON.stringify(state)); }catch(e){} }
function filtered(){
  const q=state.q.trim().toLowerCase();
  let out=DATA.filter(d=>{
    if(state.region!=="all" && d.r!==state.region) return false;
    if(state.author!=="all" && d.a!==state.author) return false;
    if(q){ const hay=(d.t+" "+d.a+" "+d.o+" "+d.c).toLowerCase(); if(!hay.includes(q)) return false; }
    return true;
  });
  const s=state.sort;
  out.sort((a,b)=>{
    if(s==="year") return a.y-b.y || a.n-b.n;
    if(s==="yeard") return b.y-a.y || a.n-b.n;
    if(s==="title") return a.t.localeCompare(b.t);
    if(s==="author") return a.a.localeCompare(b.a) || a.n-b.n;
    return a.n-b.n;
  });
  return out;
}
function cardHTML(d){
  const titleBlock = d.sc
    ? `<h3 class="native ${d.sc}"${d.sc==="ur"?' dir="rtl"':''} lang="${d.sc}">${esc(d.o)}</h3><p class="sub">${esc(d.t)}</p>`
    : `<h3 class="eng">${esc(d.t)}</h3>` + (d.o && d.o!==d.t ? `<p class="sub">${esc(d.o)}</p>` : "");
  const badge = (d.x ? `<span class="badge xb">Elsewhere</span> ` : "") + (d.sc ? `<span class="badge ind">${esc(d.p)}</span>` : `<span class="badge">English</span>`);
  const ext = d.x ? ` target="_blank" rel="noopener" title="${esc(d.xr)}"` : "";
  return `<a class="card ${d.r==="India"?"india":""}${d.x?" ext":""}" href="${esc(d.u)}"${ext} aria-label="Read ${esc(d.t)} by ${esc(d.a)}${d.x?" on "+esc(d.x)+" (opens another website)":""}">
    <div class="card-top"><span class="num">${pad(d.n)}</span>${badge}</div>
    <div class="title-block">${titleBlock}</div>
    <p class="byline">${esc(d.a)} &middot; ${esc(d.c)}</p>
    <p class="why">${esc(d.w)}</p>${d.x?`<p class="xnote">Not hosted here. ${esc(d.xr)}</p>`:""}
    <div class="card-foot"><span class="yr">${d.y}</span><span class="read">${d.x?'Read on '+esc(d.x)+' <span class="arw">&#8599;</span>':'Read <span class="arw">&rarr;</span>'}</span></div>
  </a>`;
}
function render(){
  const list=filtered();
  shownEl.textContent=list.length;
  clearEl.hidden=!(state.q || state.region!=="all" || state.author!=="all");
  grid.innerHTML = list.length ? list.map(cardHTML).join("") :
    `<div class="empty"><h3>No stories match your search</h3><p>Try a different author or clear the filters.</p></div>`;
  save();
}
qEl.addEventListener("input",()=>{ state.q=qEl.value; render(); });
authorEl.addEventListener("change",()=>{ state.author=authorEl.value; render(); });
sortEl.addEventListener("change",()=>{ state.sort=sortEl.value; render(); });
document.querySelectorAll(".chip").forEach(c=>c.addEventListener("click",()=>{
  state.region=c.dataset.region;
  document.querySelectorAll(".chip").forEach(x=>x.setAttribute("aria-pressed", String(x===c)));
  render();
}));
clearEl.addEventListener("click",()=>{
  state.q=""; state.region="all"; state.author="all"; qEl.value=""; authorEl.value="all";
  document.querySelectorAll(".chip").forEach(x=>x.setAttribute("aria-pressed", String(x.dataset.region==="all")));
  render();
});
render();
</script>
</body>
</html>
"""



def main():
    pub = published()
    hold = held()
    for i, d in enumerate(pub):
        out = ROOT / "stories" / d["slug"] / "index.html"
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(reading_page(d, pub[i - 1] if i else None, pub[i + 1] if i + 1 < len(pub) else None), encoding="utf-8")
    (ROOT / "short-stories").mkdir(exist_ok=True)
    (ROOT / "short-stories/index.html").write_text(collection(pub, hold), encoding="utf-8")
    missing = [d["slug"] for d in CAT if d["slug"] not in SRC]
    print(f"built {len(pub)} reading pages and the collection; {len(hold)} held back; {len(missing)} not yet sourced")


if __name__ == "__main__":
    main()
