#!/usr/bin/env python3
"""Tell Bing, Yandex and other IndexNow search engines which pages have changed (Google does not use IndexNow).
Only public page addresses from sitemap.xml are sent; nothing about the owner or visitors.

  python3 scripts/indexnow.py --all            every page in the sitemap
  python3 scripts/indexnow.py --since <commit> only pages changed since that commit
Add --dry-run to list the addresses without sending.
"""
import json, pathlib, re, subprocess, sys, time, urllib.request

HOST = "www.oceanofwisdom.site"
KEY = "9886e2ca2d10bd824b634d832f5366dc"   # public by design: the same key is served at /<key>.txt to prove the site is ours
ROOT = pathlib.Path(__file__).resolve().parent.parent

def file_of(url):
    p = url.split(HOST + "/", 1)[1]
    return p + "index.html" if p == "" or p.endswith("/") else p

def main():
    a = sys.argv[1:]
    urls = re.findall(r"<loc>\s*(.*?)\s*</loc>", (ROOT / "sitemap.xml").read_text(encoding="utf-8"))
    if "--since" in a:
        base = a[a.index("--since") + 1]
        r = subprocess.run(["git", "-C", str(ROOT), "diff", "--name-only", base, "HEAD"], capture_output=True, text=True)
        if r.returncode == 0:   # an unknown commit (first push, rewritten history) means: send everything
            changed = set(r.stdout.split("\n"))
            urls = [u for u in urls if file_of(u) in changed]
    elif "--all" not in a:
        sys.exit(__doc__)
    print(len(urls), "pages")
    if "--dry-run" in a or not urls:
        print("\n".join(urls)); return
    key_url = f"https://{HOST}/{KEY}.txt"
    for _ in range(20):         # wait for GitHub Pages to publish the key file
        try:
            if urllib.request.urlopen(key_url, timeout=20).read().decode().strip() == KEY: break
        except OSError: pass
        time.sleep(30)
    else: sys.exit("The key file is not live yet: " + key_url)
    body = json.dumps({"host": HOST, "key": KEY, "keyLocation": key_url, "urlList": urls}).encode()
    req = urllib.request.Request("https://api.indexnow.org/indexnow", body, {"Content-Type": "application/json; charset=utf-8"})
    print("IndexNow answered", urllib.request.urlopen(req, timeout=30).status)

if __name__ == "__main__": main()
