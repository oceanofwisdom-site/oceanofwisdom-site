"""Kids' Corner: build one page per game from the list in kids_games.py, and the Kids' Corner index.

Every page uses the same head (no ads, no tracking: data-oow-private), the shared kit (kids/kit.css, kids/kit.js)
and the game's own script (kids/js/<slug>.js). Run from the repository root:  python3 scripts/build_kids.py
"""
import html, json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kids_games import GAMES, CATS  # noqa: E402

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
BASE = "https://www.oceanofwisdom.site"
E = lambda s: html.escape(s, quote=True)


def head(title, desc, url, crumbs, extra=""):
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "WebPage", "name": title, "description": desc, "url": url, "inLanguage": "en",
         "isPartOf": {"@type": "WebSite", "name": "oceanofwisdom.site", "url": BASE + "/"}},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": i + 1, "name": n, "item": u} for i, (n, u) in enumerate(crumbs)]}]}
    return (
        '<!doctype html>\n<html lang="en" data-oow-private><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#ffffff">\n'
        f'<title>{E(title)}</title>\n<meta name="description" content="{E(desc)}">\n<link rel="icon" href="/favicon-drop.png">\n'
        f'<link rel="canonical" href="{url}">\n<meta property="og:type" content="website"><meta property="og:site_name" content="oceanofwisdom.site">\n'
        f'<meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}"><meta property="og:url" content="{url}">\n'
        '<meta property="og:image" content="https://www.oceanofwisdom.site/images/share/ocean-of-wisdom-share.jpg"><meta name="twitter:card" content="summary_large_image">\n'
        '<link rel="manifest" href="/manifest.webmanifest"><link rel="apple-touch-icon" href="/icons/drop-apple-touch-icon.png">\n'
        '<!-- Kids pages: no ads, no tracking, no forms. Everything runs on this device. -->\n'
        f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>\n'
        '<link rel="stylesheet" href="/ocean-global.css">\n<link rel="stylesheet" href="/kids/kit.css">\n<script src="/ocean-global.js" defer></script>\n'
        f'{extra}</head>\n<body>\n<main id="oow-page-content" class="oow-article">\n')


FOOT = ('</main>\n<script>if(\'serviceWorker\' in navigator){window.addEventListener(\'load\',function(){navigator.serviceWorker.register(\'/sw.js\').catch(function(){})});}</script>\n'
        '</body>\n</html>\n')

MADE = ('<p>This game and its pictures were made in code for this site with the help of an AI assistant, and checked by the author. '
        'No picture is copied, and none is AI-generated from other artwork. Beeps and cheers are made by the page from sound waves.</p>')


def game_page(g):
    url = f"{BASE}/kids/{g['slug']}.html"
    crumbs = [("Home", BASE + "/"), ("Kids' Corner", BASE + "/kids/"), (g["name"], url)]
    out = head(g["title"], g["desc"], url, crumbs).replace('<main id="oow-page-content" class="oow-article">', f'<main id="oow-page-content" class="oow-article" data-kcat="{g["cat"]}">', 1)
    out += (f'<nav class="oow-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">›</span> <a href="/kids/">Kids\' Corner</a> '
            f'<span aria-hidden="true">›</span> <span aria-current="page">{E(g["name"])}</span></nav>\n')
    out += f'<h1><span class="kg-emoji" aria-hidden="true">{g["emoji"]}</span> {g["h1"]}</h1>\n<p class="kids-lead">{g["lead"]}</p>\n'
    out += g["body"] + "\n"
    if g.get("cover"):
        src, alt, w, h = g["cover"]
        out += (f'<figure class="kids-cover"><img src="{src}" alt="{E(alt)}" width="{w}" height="{h}" loading="lazy" decoding="async">'
                '<figcaption>Picture made with an AI image tool.</figcaption></figure>\n')
    out += '<h2>How to play</h2>\n<ol>' + "".join(f"<li>{x}</li>" for x in g["how"]) + "</ol>\n"
    out += '<section class="kids-note" aria-labelledby="about-h"><h2 id="about-h">For parents and teachers</h2>\n'
    out += g.get("about", "") + g.get("made", MADE) + g.get("credits", "")
    if g.get("sources"):
        out += f'<p><strong>Sources:</strong> {g["sources"]}</p>'
    out += "</section>\n<p><a href=\"/kids/\">← Back to Kids' Corner</a></p>\n"
    out += '<script src="/kids/kit.js"></script>\n' + "".join(f'<script src="{s}"></script>\n' for s in g.get("libs", []))
    out += f'<script src="/kids/js/{g["slug"]}.js"></script>\n' + FOOT
    return out


def index_page(games):
    url = BASE + "/kids/"
    title = "Kids' Corner: Free Games from India's Stories and Traditions"
    desc = f"{len(games)} free games for children: traditional Indian board games, puzzles, music, numbers, letters and stories. No ads, no sign-up, nothing leaves your device."
    out = head(title, desc, url, [("Home", BASE + "/"), ("Kids' Corner", url)])
    out += '<nav class="oow-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">›</span> <span aria-current="page">Kids\' Corner</span></nav>\n'
    out += f"<h1>Kids' Corner</h1>\n<p class=\"kids-lead\">{len(games)} games to play: India's own board games, puzzles, music, numbers, letters and more. Pick one and have fun!</p>\n"
    out += '<div class="kids-filter" role="group" aria-label="Show games of one kind"><button type="button" data-c="" aria-pressed="true">All</button>'
    used = [c for c in CATS if any(g["cat"] == c[0] for g in games)]
    out += "".join(f'<button type="button" data-c="{c[0]}" aria-pressed="false">{E(c[1])}</button>' for c in used) + "</div>\n"
    out += '<div class="kids-today" id="kids-today" hidden></div>\n<ul class="kids-games" id="kids-list">\n'
    for g in games:
        out += (f'<li class="kids-game" data-c="{g["cat"]}"><h2>{g["emoji"]} {E(g["name"])}</h2><p>{g["card"]}</p>'
                f'<p class="kids-age">{E(g["ages"])}</p><p><a class="kids-btn" href="/kids/{g["slug"]}.html">Play →</a></p></li>\n')
    out += "</ul>\n"
    out += ('<section class="kids-note" aria-labelledby="parents-h"><h2 id="parents-h">For parents and teachers</h2>\n<ul>'
            '<li><strong>No ads</strong> on Kids\' Corner pages, and <strong>no sign-up</strong>.</li>'
            '<li>The games run in the browser on this device. Nothing a child does in them is sent anywhere, and there are no chat or comment boxes. Best scores are kept only in this browser.</li>'
            '<li>The games and their art are made in code for this site with the help of an AI assistant, and checked by the author. We do not copy characters or costumes from television serials or films.</li>'
            '<li>Where a game comes from a tradition, its page says where it comes from and which source we followed, because rules and stories differ from region to region.</li>'
            '<li>The instrument sounds are the free, credited recordings of the oceanofwisdom.site Music Lab.</li></ul></section>\n')
    out += ('<script>(function(){var b=document.querySelectorAll(".kids-filter button"),l=document.querySelectorAll("#kids-list li");'
            '[].forEach.call(b,function(x){x.addEventListener("click",function(){[].forEach.call(b,function(y){y.setAttribute("aria-pressed",String(y===x));});'
            'var c=x.getAttribute("data-c");[].forEach.call(l,function(li){li.hidden=!!c&&li.getAttribute("data-c")!==c;});});});'
            # a game of the day: the same for everyone on a given date, picked from the list on this page
            'var d=new Date(),n=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5),li=l[(n*37)%l.length],t=document.getElementById("kids-today");'
            'if(li&&t){var h=li.querySelector("h2").textContent,a=li.querySelector("a").getAttribute("href"),e=h.split(" ")[0];'
            't.innerHTML=\'<span class="big" aria-hidden="true"></span><span><b>Game of the day</b><br><span class="nm"></span></span><a class="kids-btn" href="">Play today\\u2019s game \\u2192</a>\';'
            't.querySelector(".big").textContent=e;t.querySelector(".nm").textContent=h.slice(e.length).trim();t.querySelector("a").setAttribute("href",a);t.hidden=false;}})();</script>\n')
    return out + FOOT


def main():
    os.makedirs(os.path.join(ROOT, "kids", "js"), exist_ok=True)
    built = []
    for g in GAMES:
        if g.get("page") == "own":      # a hand-made page (Mokshapat) is listed but not rebuilt
            built.append(g)
            continue
        if not os.path.exists(os.path.join(ROOT, "kids", "js", g["slug"] + ".js")):
            print("skip (no script yet):", g["slug"])
            continue
        open(os.path.join(ROOT, "kids", g["slug"] + ".html"), "w").write(game_page(g))
        built.append(g)
    open(os.path.join(ROOT, "kids", "index.html"), "w").write(index_page(built))
    print(len(built), "games on the index")


if __name__ == "__main__":
    main()
