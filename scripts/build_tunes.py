#!/usr/bin/env python3
"""Build the "108 Famous Tunes of the World" series: /tunes/<slug>.html and the hub /tunes/index.html,
from the reviewed source files in audits/tunes-sources/<slug>.json (rules in audits/tunes-sources/PLAN_108.md).
Run from the repository root:  python3 scripts/build_tunes.py

Melodies are typed in by hand from a named public-domain printed score, in a small text notation:
  notes  S r R g G M m P d D n N   (lower case = komal; m = tivra Ma)
  octave .N = lower octave, S' = upper octave
  one token = one beat (matra); '-' holds the previous note; 'G+M' = two notes sharing the beat;
  a leading '-' (as in '-G+R') marks notes sung on the same syllable; '^M:P' = a short grace M before P;
  '|' and 'I' are bar lines and are ignored for timing.
Each tune page also has a "home" page where a card links to it, between <!--tunes:start--> and <!--tunes:end-->.
"""
import html, importlib.util, json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "audits" / "tunes-sources"
OUT = ROOT / "tunes"
_spec = importlib.util.spec_from_file_location("ask", ROOT / "scripts" / "build_ask_pages.py")
ask = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(ask)
SITE, esc, head, crumbs_ld, TAIL = ask.SITE, ask.esc, ask.head, ask.crumbs_ld, ask.TAIL

REGIONS = {"south-asia": "South Asia", "east-asia": "East & South-East Asia", "middle-east": "Middle East & Central Asia",
           "africa": "Africa", "europe": "Europe", "americas": "The Americas", "oceania": "Oceania & the Pacific"}
KINDS = {"devotional": "Devotional", "patriotic": "Patriotic", "classical": "Classical", "folk": "Folk", "lullaby": "Lullaby",
         "anthem": "Anthem", "popular": "Popular song"}
SEMI = {"S": 0, "r": 1, "R": 2, "g": 3, "G": 4, "M": 5, "m": 6, "P": 7, "d": 8, "D": 9, "n": 10, "N": 11}
NAME = {"S": "Sa", "r": "re", "R": "Re", "g": "ga", "G": "Ga", "M": "Ma", "m": "Ma♯", "P": "Pa", "d": "dha", "D": "Dha", "n": "ni", "N": "Ni"}

STYLE = """<style>
.tune-meta{color:#5a5141;margin:.2em 0 1em}
.tune-chip{display:inline-block;border:1px solid rgba(184,140,40,.5);border-radius:999px;padding:.12em .7em;margin:.15em .3em .15em 0;font-size:.88em;color:#6b5312;background:#fbf7ec}
.tune-box{border:1px solid rgba(184,140,40,.5);border-radius:14px;padding:1em 1.1em;background:#fffdf7;margin:1em 0}
.tune-controls{display:flex;flex-wrap:wrap;gap:.5em;align-items:center;margin:.3em 0 .6em}
.tune-controls button{font:inherit;min-height:44px;padding:.4em 1.1em;border-radius:999px;border:1px solid #3c831b;background:#3c831b;color:#fff;cursor:pointer}
.tune-controls button.alt{background:#fffdf7;color:#2f6b14}
.tune-controls button:disabled{opacity:.5;cursor:default}
.tune-controls label{display:inline-flex;gap:.35em;align-items:center;min-height:44px}
.tune-status{color:#5a5141;font-size:.95em;min-height:1.4em}
.tune-phrases{list-style:none;padding:0;margin:.6em 0;display:grid;gap:.45em}
.tune-phrase{border:1px solid rgba(184,140,40,.3);border-radius:10px;padding:.5em .8em;background:#fff}
.tune-phrase.on{border-color:#3c831b;background:#f1f8ea}
.tune-phrase .ly{font-weight:600;color:#3d3420;overflow-wrap:anywhere}
.tune-phrase .sg{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.92em;color:#4a4232;overflow-wrap:anywhere}
.tune-phrase .lb{font-size:.8em;color:#7a6a45;text-transform:uppercase;letter-spacing:.04em}
.tune-key{font-size:.9em;color:#5a5141}
.tune-composed{border-left:4px solid #b8892a;background:#fbf7ec;padding:.6em .9em;border-radius:0 10px 10px 0}
main p[lang]{overflow-wrap:anywhere}
.tune-myths{display:grid;gap:.8em;margin:1em 0}
.tune-myth{border:1px solid rgba(184,140,40,.4);border-radius:12px;padding:.8em 1em;background:#fffdf7}
.tune-myth p{margin:.3em 0}.tune-myth .m{color:#8a3b12;font-weight:700}.tune-myth .f{color:#2f6b14}
.tune-lesson{border-left:4px solid #b8892a;background:#fbf7ec;padding:.8em 1em;border-radius:0 12px 12px 0;margin:1.2em 0}
.tunes-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:1em;margin:1.2em 0;padding:0;list-style:none}
.tunes-card{border:1px solid rgba(184,140,40,.45);border-radius:14px;padding:1em;background:#fffdf7}
.tunes-card a{text-decoration:none}.tunes-card h3{margin:.1em 0 .2em}.tunes-card p{margin:.4em 0}
</style>"""

NOTE_RE = re.compile(r"(\.?)([SrRgGMmPdDnN])('?)$")

def midi(n, sa):
    m = NOTE_RE.match(n)
    assert m, f"bad note {n!r}"
    return sa + SEMI[m.group(2)] + (-12 if m.group(1) else 0) + (12 if m.group(3) else 0)

def label(n):
    m = NOTE_RE.match(n)
    nm = NAME[m.group(2)]
    if m.group(1): nm = "·" + nm          # lower octave
    if m.group(3): nm = nm + "·"          # upper octave
    return nm

def parse(tokens, sa, t0, ev):
    """Turn one phrase into events [start, length, midi]; return (beats, sargam text)."""
    t, shown = t0, []
    for tok in tokens.split():
        if tok in ("|", "I"):
            continue
        if tok == "-":
            assert ev, "hold with no note before it"
            ev[-1][1] += 1; t += 1; shown.append("–"); continue
        body = tok[1:] if tok.startswith("-") and len(tok) > 1 else tok
        grace = None
        if body.startswith("^"):
            grace, body = body[1:].split(":", 1)
        parts = body.split("+")
        step = 1 / len(parts); s = t
        if grace:
            ev.append([round(s, 4), 0.12, midi(grace, sa)]); s += 0.12
            first = step - 0.12
        else:
            first = step
        for i, p in enumerate(parts):
            d = first if i == 0 else step
            ev.append([round(s, 4), round(d, 4), midi(p, sa)]); s += d
        t += 1
        shown.append(("(" + label(grace) + ")" if grace else "") + "".join(label(p) for p in parts))
    return t - t0, " ".join(shown)

WNAMES = {"sharp": ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"],
          "flat": ["C", "D♭", "D", "E♭", "E", "F", "G♭", "G", "A♭", "A", "B♭", "B"]}

def western(d):
    """Melodies read from a public-domain staff score: events [start, length, midi] in quarter notes."""
    mel = d["melody"]; ev = [list(e) for e in mel["events"]]
    bar = mel["time"][0] * 4 / mel["time"][1]; per = bar * mel.get("phrase_bars", 4)
    end = max(a + l for a, l, m in ev); phrases, rows, k = [], [], 0
    while k * per < end - 1e-6:
        lo, hi = k * per, (k + 1) * per
        names = WNAMES[mel.get("spell", "sharp")]
        notes = [names[m % 12] for a, l, m in ev if lo - 1e-6 <= a < hi - 1e-6]
        if notes:
            first = min(a for a, l, m in ev if lo - 1e-6 <= a < hi - 1e-6)
            phrases.append([round(first, 4)])
            b0 = k * mel.get("phrase_bars", 4) + 1
            rows.append(("", f"Bars {b0} to {b0 + mel.get('phrase_bars', 4) - 1}", " ".join(notes)))
        k += 1
    return {"sa": 60, "bpm": mel["bpm"], "events": [[round(a, 4), round(l, 4), m] for a, l, m in ev], "phrases": phrases}, rows, end

def melody(d):
    if d["melody"].get("type") == "western":
        return western(d)
    mel = d["melody"]; sa = mel["sa"]; ev, phrases, rows, t = [], [], [], 0.0
    for idx in mel["order"]:
        p = mel["phrases"][idx]
        n, shown = parse(p["tokens"], sa, t, ev)
        phrases.append([round(t, 4)]); rows.append((p.get("label", ""), p["lyric"], shown)); t += n
    return {"sa": sa, "bpm": mel["bpm"], "events": ev, "phrases": phrases}, rows, t

def check(d):
    for k in ("slug", "name", "maker", "year", "region", "kind", "card", "home", "title", "description", "answer",
              "melody", "sections", "myths", "lesson", "sources", "checked", "free_check"):
        assert d.get(k), f"{d.get('slug')}: missing {k}"
    assert d["region"] in REGIONS and d["kind"] in KINDS, d["slug"]
    assert len(d["description"]) <= 160, d["slug"] + ": description over 160 characters"
    assert (ROOT / d["home"]["page"]).is_file(), d["slug"] + ": home page missing"
    m = d["melody"]
    assert m.get("score") or (m.get("composed") and m.get("setting")), d["slug"] + ": name the printed score, or mark the melody as composed and describe the setting"
    # Owner's rule, 29 Dec 2026: no melodies made up for this site. Only a printed score of the real tune,
    # or a reading of a text's own accent marks (the Gayatri Mantra), may be played.
    assert not m.get("composed") or m.get("accent_reading"), d["slug"] + ": made-up melodies are not allowed; use the real tune from a printed score"
    body = d["answer"] + "".join(s["html"] for s in d["sections"]) + json.dumps(d["myths"], ensure_ascii=False)
    assert "—" not in body and "<script" not in body.lower(), d["slug"] + ": em dash or script"
    for href in re.findall(r'href="(/[^"#]*)', body) + [r["href"] for r in d.get("related", [])]:
        f = ROOT / href.split("#")[0].lstrip("/")
        assert f.exists() or (f / "index.html").exists(), f"{d['slug']}: link to missing page {href}"

def chips(d):
    return f'<span class="tune-chip">{esc(KINDS[d["kind"]])}</span><span class="tune-chip">{esc(REGIONS[d["region"]])}</span>'

def page(d):
    url = f"{SITE}/tunes/{d['slug']}.html"
    data, rows, beats = melody(d)
    secs = int(round(beats * 60 / d["melody"]["bpm"]))
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "MusicComposition", "@id": url + "#work", "name": d["name"], "description": d["description"], "inLanguage": "en",
         "composer": {"@type": "Person", "name": d["maker"]}, "dateCreated": str(d["year"]),
         "isPartOf": {"@type": "WebSite", "name": "oceanofwisdom.site", "url": SITE + "/"}, "url": url},
        {"@type": "Article", "@id": url + "#article", "headline": d["title"], "description": d["description"], "dateModified": d["checked"],
         "author": {"@type": "Person", "name": "Prashob Rajamohan"}, "publisher": {"@type": "Organization", "name": "oceanofwisdom.site", "url": SITE + "/"},
         "mainEntityOfPage": url, "citation": [s["url"] for s in d["sources"] if s.get("url")]},
        crumbs_ld([("Home", "/"), ("Famous Tunes of the World", "/tunes/"), (d["name"], f"/tunes/{d['slug']}.html")])]}
    out = [head(d["title"], d["description"], url, ld).replace("</head>", STYLE + "\n</head>", 1),
           '<main id="oow-page-content" class="oow-article">\n',
           '<nav class="oow-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">›</span> <a href="/tunes/">Famous Tunes of the World</a></nav>\n',
           f"<h1>{esc(d['name'])}</h1>\n", f'<p class="tune-meta">{esc(d["maker"])} · {esc(str(d["year"]))} · {chips(d)}</p>\n',
           f'<div class="ask-answer oow-lead">{d["answer"]}</div>\n',
           '<h2 id="hear-the-tune">Hear the tune</h2>\n<div class="tune-box">\n',
           (f'<p class="tune-composed">{d["melody"]["notice"]}</p>\n' if d["melody"].get("notice") else
            f'<p class="tune-composed"><strong>A new melody, set for this site.</strong> Nobody today knows exactly how this song was first sung. This melody was composed for this site, with the help of an AI assistant, in the raga named below, using the words as printed in the source named below. It is not a traditional or famous tune.</p>\n' if d["melody"].get("composed") else "") +
           f'<p>{esc(d["melody"]["intro"])} It lasts about {secs} seconds.</p>\n',
           '<div class="tune-controls"><button type="button" id="tune-play">▶ Play</button>'
           '<button type="button" class="alt" id="tune-slow">Play slowly</button>'
           '<button type="button" class="alt" id="tune-stop" disabled>■ Stop</button>' +
           ('</div>\n' if d["melody"].get("type") == "western" else '<label><input type="checkbox" id="tune-drone" checked> Drone (Sa and Pa)</label></div>\n'),
           '<p class="tune-status" id="tune-status" role="status" aria-live="polite">Press play. The sound is made by this page; no recording is used.</p>\n',
           '<ol class="tune-phrases">\n']
    for lb, ly, sg in rows:
        out.append(f'<li class="tune-phrase">{f"<div class=lb>{esc(lb)}</div>" if lb else ""}<div class="ly">{esc(ly)}</div><div class="sg">{esc(sg)}</div></li>\n')
    if d["melody"].get("type") == "western":
        out.append('</ol>\n<p class="tune-key">How to read the notes: the letters are the note names, C D E F G A B; ♯ means sharp (a little higher) and ♭ flat (a little lower). '
                   'Each line shows the notes of four bars of the melody, played one at a time.</p>\n')
        out.append(f'<p class="tune-key">Notes taken from: {esc(d["melody"]["score"])}</p>\n</div>\n')
    else:
      out.append('</ol>\n<p class="tune-key">How to read the notes: Sa Re Ga Ma Pa Dha Ni are the seven notes. '
               'Lower-case names (re, ga, dha, ni) are komal, the flattened notes. A dot before a name means the lower octave, a dot after it the upper octave. '
               '– means the note is held for one more beat; two names joined together share one beat; a name in brackets is a quick grace note. '
               f'Here Sa is played as {esc(d["melody"]["sa_name"])}.</p>\n')
      if d["melody"].get("composed"):
        out.append(f'<p class="tune-key"><strong>About this melody:</strong> {esc(d["melody"]["setting"])}</p>\n</div>\n')
      else:
        out.append(f'<p class="tune-key">Notes typed by us from: {esc(d["melody"]["score"])}</p>\n</div>\n')
    out.append('<script type="application/json" id="tune-data">' + json.dumps(data, separators=(",", ":")) + '</script>\n<script src="/tunes/player.js" defer></script>\n')
    for s in d["sections"]:
        sid = re.sub(r"[^a-z0-9]+", "-", s["h2"].lower()).strip("-")
        out.append(f'<h2 id="{sid}">{esc(s["h2"])}</h2>\n{s["html"]}\n')
    out.append('<h2 id="myth-and-fact">Myth and fact</h2>\n<div class="tune-myths">' + "".join(
        f'<div class="tune-myth"><p class="m">Myth: {esc(m["myth"])}</p><p class="f">Fact: {esc(m["fact"])}</p></div>' for m in d["myths"]) + "</div>\n")
    out.append(f'<h2 id="the-lesson">Why it still matters, in our words</h2>\n<p class="tune-lesson">{esc(d["lesson"])}</p>\n')
    if d.get("related"):
        out.append('<h2 id="related">Related on oceanofwisdom.site</h2>\n<ul>' +
                   "".join(f'<li><a href="{esc(r["href"])}">{esc(r["label"])}</a></li>' for r in d["related"]) +
                   '<li><a href="/tunes/">More tunes in this series</a></li></ul>\n')
    out.append('<h2 id="sources">Sources</h2>\n<ol class="ask-sources">' + "".join(
        f'<li>{esc(s["text"])}' + (f' <a href="{esc(s["url"])}" rel="noopener">{esc(s.get("link_label") or "link")}</a>' if s.get("url") else "") + "</li>"
        for s in d["sources"]) + "</ol>\n")
    out.append(f'<p class="ask-checked">Free to use: {esc(d["free_check"])}</p>\n')
    how = ("The melody is played by this page's own tone generator from the notes of the public-domain score named above; it is not a recording. "
           if d["melody"].get("type") == "western" else
           "The melody was composed for this site with an AI assistant, in the raga named above; it is played by this page's own tone generator and is not a recording. "
           if d["melody"].get("composed") else
           "The melody is played by this page's own tone generator from notes we typed in from the printed score named above; it is not a recording. ")
    out.append(f'<p class="ask-checked">Drafted with an AI assistant. Every claim was checked against the sources named above on {esc(d["checked"])}. ' + how +
               'Quotation marks are used only for names and titles, or for words checked word for word in a source with its page. '
               'Found a mistake? <a href="/contact.html#reflection">Tell us</a> and we will correct it.</p>\n</main>\n')
    out.append(TAIL)
    return "".join(out)

def hub(ds):
    url = SITE + "/tunes/"
    title = "Famous Tunes of the World: Hear Them, Learn Them, Know Their Story"
    desc = "Famous tunes from every part of the world, each played in your browser from a public-domain score, with its true story and named sources."
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "CollectionPage", "@id": url + "#page", "name": "Famous Tunes of the World", "description": desc, "inLanguage": "en", "url": url,
         "isPartOf": {"@type": "WebSite", "name": "oceanofwisdom.site", "url": SITE + "/"},
         "hasPart": [{"@type": "Article", "headline": d["title"], "url": f"{SITE}/tunes/{d['slug']}.html"} for d in ds]},
        crumbs_ld([("Home", "/"), ("Famous Tunes of the World", "/tunes/")])]}
    out = [head(title, desc, url, ld).replace("</head>", STYLE + "\n</head>", 1), '<main id="oow-page-content" class="oow-article">\n',
           '<nav class="oow-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">›</span> <span aria-current="page">Famous Tunes of the World</span></nav>\n',
           "<h1>Famous Tunes of the World</h1>\n",
           '<p class="oow-lead">Well-loved tunes from every part of the world. Each page plays the melody people know, '
           'made in your browser from the notes of a named public-domain score, and tells the tune\'s true story from named sources. '
           'Where a famous tune is still under copyright, the page links to the rights-holder\'s own recording instead of playing it. New tunes are added as the series grows.</p>\n',
           '<ul class="tunes-grid">\n']
    for d in sorted(ds, key=lambda x: x["name"]):
        out.append(f'<li class="tunes-card"><a href="/tunes/{d["slug"]}.html"><h3>{esc(d["name"])}</h3></a>'
                   f'<p class="tune-meta">{esc(d["maker"])} · {esc(str(d["year"]))}</p><p>{esc(d["card"])}</p><p>{chips(d)}</p></li>\n')
    out.append("</ul>\n</main>\n")
    out.append(TAIL)
    return "".join(out)

STRIP_CSS = ('<style>.oow-tunes-strip{border:1px solid rgba(184,140,40,.45);border-radius:14px;padding:1em 1.2em;margin:2em 0;background:#fbf7ec}'
             '.oow-tunes-strip h2{margin-top:0}.oow-tunes-strip ul{list-style:none;padding:0;margin:.4em 0}.oow-tunes-strip li{margin:.5em 0}</style>')

def strip(ts):
    more = len(ts) - 6; ts = ts[:6]
    items = "".join(f'<li><a href="/tunes/{d["slug"]}.html"><strong>{esc(d["name"])}</strong></a> ({esc(d["maker"])}, {esc(str(d["year"]))}): {esc(d["card"])}</li>' for d in ts)
    h = "A tune to hear from this page" if len(ts) == 1 else "Tunes to hear from this page"
    return (f'<!--tunes:start-->{STRIP_CSS}<section class="oow-tunes-strip" aria-labelledby="oow-tunes-h"><h2 id="oow-tunes-h">{h}</h2>'
            f'<ul>{items}</ul>' + (f'<p>And {more} more tunes in the series.</p>' if more > 0 else '') + '<p>From our series <a href="/tunes/">Famous Tunes of the World</a>: each tune played from a public-domain score, with its story.</p></section><!--tunes:end-->')

def homes(ds):
    by = {}
    for d in ds:
        by.setdefault(d["home"]["page"], []).append(d)
    for f in sorted(set(by) | {str(p.relative_to(ROOT)) for p in ROOT.rglob("*.html") if "<!--tunes:start-->" in p.read_text(errors="ignore")}):
        path = ROOT / f; s = path.read_text(encoding="utf-8")
        block = strip(sorted(by[f], key=lambda x: x["name"])) if f in by else ""
        if "<!--tunes:start-->" in s:
            s = re.sub(r"<!--tunes:start-->.*?<!--tunes:end-->", lambda m: block, s, count=1, flags=re.S)
        elif block:
            i = s.rindex("</main>"); s = s[:i] + block + "\n" + s[i:]
        path.write_text(s, encoding="utf-8")

def main():
    ds = [json.loads(p.read_text(encoding="utf-8")) for p in sorted(SRC.glob("*.json"))]
    OUT.mkdir(exist_ok=True)
    for d in ds:
        check(d)
        (OUT / f"{d['slug']}.html").write_text(page(d), encoding="utf-8")
    if ds:
        (OUT / "index.html").write_text(hub(ds), encoding="utf-8")
    elif (OUT / "index.html").exists():
        (OUT / "index.html").unlink()  # no tunes live: no hub page either
    homes(ds)
    print(f"built {len(ds)} tunes and the hub")

if __name__ == "__main__":
    main()
