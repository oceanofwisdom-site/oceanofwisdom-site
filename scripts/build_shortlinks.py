#!/usr/bin/env python3
"""Short links: oceanofwisdom.site/WORD forwards to a full page.

Each entry in scripts/shortlinks.json becomes WORD/index.html, a tiny forwarding page that
  - sends the visitor straight on to the full page (meta refresh, plus a script that keeps the #part),
  - names the full page as canonical and asks search engines not to index it (noindex),
  - is never added to sitemap.xml, so the Discover page, llms.txt and IndexNow never list it.
Rules: WORD is lower-case letters only; the target must be an existing page on this site;
a folder that already holds anything other than a short link is never overwritten.
Folders of words removed from the JSON are deleted. Safe to run repeatedly.
Usage: python3 scripts/build_shortlinks.py
"""
import html, json, re, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HOST = "https://www.oceanofwisdom.site"
MARK = "<!-- oow-shortlink -->"

def target_file(t):
    p = t.lstrip("/")
    return ROOT / (p + "index.html" if p == "" or p.endswith("/") else p)

def page(word, target):
    e = html.escape(target, quote=True)
    return f"""<!doctype html>
<html lang="en">
<head>
{MARK}
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="refresh" content="0;url={e}">
<link rel="canonical" href="{HOST}{e}">
<meta name="robots" content="noindex,follow">
<title>oceanofwisdom.site/{word}</title>
<script>location.replace({json.dumps(target)}+location.hash);</script>
</head>
<body>
<p><a href="{e}">Continue to the page →</a></p>
</body>
</html>
"""

def main():
    links = json.loads((ROOT / "scripts" / "shortlinks.json").read_text(encoding="utf-8"))["links"]
    bad = []
    for word, target in links.items():
        if not re.fullmatch(r"[a-z]+", word): bad.append(f"{word}: use lower-case letters only")
        if not target.startswith("/") or not target_file(target).is_file(): bad.append(f"{word}: target page not found: {target}")
        d = ROOT / word
        if (ROOT / f"{word}.html").exists(): bad.append(f"{word}: a page {word}.html already exists")
        if d.exists() and not (d.is_dir() and set(x.name for x in d.iterdir()) <= {"index.html"}
                               and (not (d / "index.html").exists() or MARK in (d / "index.html").read_text(errors="ignore"))):
            bad.append(f"{word}: /{word}/ is already used by the site")
    if bad: sys.exit("Not built:\n  " + "\n  ".join(bad))
    for word, target in links.items():
        (ROOT / word).mkdir(exist_ok=True)
        (ROOT / word / "index.html").write_text(page(word, target), encoding="utf-8")
    for d in ROOT.iterdir():   # remove short links taken out of the JSON
        f = d / "index.html"
        if d.is_dir() and d.name not in links and f.is_file() and MARK in f.read_text(errors="ignore") and len(list(d.iterdir())) == 1:
            shutil.rmtree(d)
    print("\n".join(f"oceanofwisdom.site/{w}  ->  {t}" for w, t in sorted(links.items())))

if __name__ == "__main__": main()
