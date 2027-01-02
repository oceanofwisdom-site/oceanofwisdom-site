#!/usr/bin/env python3
"""Download freely licensed Wikimedia Commons images and rewrite site references to local assets.

Only CC0, public-domain, CC BY and CC BY-SA files are accepted. Each downloaded
asset receives a matching attribution record in assets/open-images/credits.json.
"""
from __future__ import annotations
import hashlib, html, json, mimetypes, os, re, sys, time
from pathlib import Path
from urllib.parse import urlparse, unquote, urlencode
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
ASSET_DIR = ROOT / "assets" / "open-images"
CREDITS_FILE = ASSET_DIR / "credits.json"
USER_AGENT = "OceanOfWisdomOpenImageMirror/1.1 (https://www.oceanofwisdom.site/; open-image attribution and reliability audit)"
RETRYABLE_HTTP = {429, 500, 502, 503, 504}

def open_with_retry(req: Request, timeout: int):
    """Retry Wikimedia throttling and transient gateway errors with backoff."""
    for attempt in range(6):
        try:
            return urlopen(req, timeout=timeout)
        except Exception as exc:
            code = getattr(exc, "code", None)
            if code not in RETRYABLE_HTTP or attempt == 5:
                raise
            retry_after = getattr(exc, "headers", {}).get("Retry-After")
            try:
                delay = min(120, max(3, int(retry_after))) if retry_after else min(120, 3 * (2 ** attempt))
            except (TypeError, ValueError):
                delay = min(120, 3 * (2 ** attempt))
            print(f"Wikimedia returned HTTP {code}; retry {attempt + 1}/5 after {delay}s", flush=True)
            time.sleep(delay)
SRC_RE = re.compile(r'(?P<prefix>\bsrc\s*=\s*)(?P<q>["\'])(?P<url>https?://(?:commons\.wikimedia\.org/wiki/Special:FilePath/|upload\.wikimedia\.org/wikipedia/commons/)[^"\']+)(?P=q)', re.I)
CACHE = {}

def get_json(url: str):
    req = Request(url, headers={"User-Agent": USER_AGENT})
    with open_with_retry(req, timeout=35) as response:
        return json.loads(response.read().decode("utf-8"))

def download(url: str, path: Path):
    req = Request(url, headers={"User-Agent": USER_AGENT})
    with open_with_retry(req, timeout=60) as response:
        data = response.read()
        content_type = response.headers.get("Content-Type", "")
    if not data or len(data) < 512 or not content_type.startswith("image/"):
        raise RuntimeError(f"Not a valid image response for {url}: {content_type}, {len(data)} bytes")
    path.write_bytes(data)

def mirror(source_url: str):
    if source_url in CACHE:
        return CACHE[source_url]
    parsed = urlparse(source_url)
    if "/Special:FilePath/" in parsed.path:
        filename = unquote(parsed.path.split("/Special:FilePath/", 1)[-1])
    else:
        filename = unquote(parsed.path.rsplit("/", 1)[-1])
        filename = re.sub(r"^\d+px-", "", filename)
    title = "File:" + filename
    api = "https://commons.wikimedia.org/w/api.php?" + urlencode({
        "action":"query","format":"json","titles":title,"prop":"imageinfo",
        "iiprop":"url|extmetadata","iiurlwidth":"1400"
    })
    payload = get_json(api)
    pages = payload.get("query", {}).get("pages", {})
    page = next(iter(pages.values()), {})
    info = (page.get("imageinfo") or [{}])[0]
    meta = info.get("extmetadata", {})
    license_name = html.unescape(meta.get("LicenseShortName", {}).get("value", "")).strip()
    normalized = license_name.lower()
    allowed = (
        "public domain" in normalized or "cc0" in normalized or
        normalized.startswith("cc by ") or normalized.startswith("cc by-sa ") or
        normalized.startswith("cc-by ") or normalized.startswith("cc-by-sa ")
    )
    if not allowed:
        raise RuntimeError(f"Rejected non-open/unclear license for {title}: {license_name or 'missing license'}")
    image_url = info.get("thumburl") or info.get("url")
    if not image_url:
        raise RuntimeError(f"No downloadable image URL for {title}")
    ext = Path(urlparse(image_url).path).suffix.lower()
    if ext not in {".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg"}:
        ext = mimetypes.guess_extension(info.get("mime", "")) or ".jpg"
    digest = hashlib.sha256(source_url.encode()).hexdigest()[:10]
    safe = re.sub(r"[^a-z0-9-]+", "-", Path(filename).stem.lower()).strip("-")[:55] or "image"
    local_name = f"{safe}-{digest}{ext}"
    ASSET_DIR.mkdir(parents=True, exist_ok=True)
    target = ASSET_DIR / local_name
    if not target.exists():
        download(image_url, target)
    relative = os.path.relpath(target, ROOT)
    artist = html.unescape(meta.get("Artist", {}).get("value", "Not stated")).strip()
    credit = html.unescape(meta.get("Credit", {}).get("value", "")).strip()
    license_url = html.unescape(meta.get("LicenseUrl", {}).get("value", "")).strip()
    source_page = "https://commons.wikimedia.org/wiki/" + title.replace(" ", "_")
    record = {
        "file": relative.replace(os.sep, "/"), "title": filename,
        "creator": re.sub("<[^>]+>", "", artist)[:500],
        "credit": re.sub("<[^>]+>", "", credit)[:500],
        "license": license_name, "license_url": license_url,
        "source_page": source_page
    }
    CACHE[source_url] = (relative.replace(os.sep, "/"), record)
    return CACHE[source_url]

def main():
    pages = sorted(p for p in ROOT.rglob("*.html") if ".git" not in p.parts)
    credits = json.loads(CREDITS_FILE.read_text("utf-8")) if CREDITS_FILE.exists() else {}
    changed, seen, skipped = [], set(), {}
    for page in pages:
        original = page.read_text("utf-8")
        def replace(match):
            source = html.unescape(match.group("url"))
            try:
                local, record = mirror(source)
            except Exception as exc:
                # Could not verify or fetch this Commons file — a missing page,
                # an unclear/unconfirmed licence, a network error, or a bad
                # response. Leave the original reference untouched (the pages
                # already hide unavailable images gracefully) and report it,
                # rather than aborting the whole audit on one bad image.
                skipped[source] = str(exc)
                return match.group(0)
            rel = os.path.relpath(ROOT / local, page.parent).replace(os.sep, "/")
            credits[local] = record
            seen.add(source)
            return match.group("prefix") + match.group("q") + rel + match.group("q")
        updated = SRC_RE.sub(replace, original)
        if updated != original:
            page.write_text(updated, encoding="utf-8")
            changed.append(page.relative_to(ROOT).as_posix())
    ASSET_DIR.mkdir(parents=True, exist_ok=True)
    CREDITS_FILE.write_text(json.dumps(credits, ensure_ascii=False, indent=2), encoding="utf-8")
    entries = []
    for key, item in sorted(credits.items()):
        entries.append(
            "<article class=\"credit\"><img src=\"" + html.escape(item["file"]) + "\" alt=\"" + html.escape(item["title"]) + "\" loading=\"lazy\">"
            "<div><h2>" + html.escape(item["title"]) + "</h2><p>Creator: " + html.escape(item.get("creator", "Not stated")) + "</p>" +
            "<p>Licence: " + html.escape(item.get("license", "Not stated")) + " — <a href=\"" + html.escape(item.get("license_url", ""), quote=True) + "\">licence terms</a></p>" +
            "<p><a href=\"" + html.escape(item.get("source_page", ""), quote=True) + "\">Original source record</a></p></div></article>"
        )
    credits_page = """<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Image Credits | oceanofwisdom.site</title><link rel="icon" href="/favicon-drop.png"><meta name="description" content="Image credits, original source records and licence information for visual materials used by oceanofwisdom.site."><link rel="canonical" href="https://www.oceanofwisdom.site/image-credits.html"><style>body{margin:0;background:#fbf7ed;color:#2f2a20;font:16px/1.65 'Noto Sans',system-ui,sans-serif}.wrap{max-width:1000px;margin:auto;padding:28px 20px}h1,h2{color:#836411}.credit h2{font-size:1rem;color:#5c4a12}a{color:#3a7b19}.credit{display:flex;gap:18px;padding:18px 0;border-bottom:1px solid rgba(203,156,42,.35)}.credit>div{min-width:0}.credit h2{overflow-wrap:anywhere}.credit img{width:180px;height:120px;object-fit:contain;background:#f4ecd6;border-radius:8px}@media(max-width:600px){.credit{display:block}.credit img{width:100%;height:auto;max-height:220px}}</style>
<meta property="og:type" content="article"><meta property="og:site_name" content="oceanofwisdom.site"><meta property="og:title" content="Image Credits | oceanofwisdom.site"><meta property="og:description" content="Image credits, original source records and licence information for visual materials used by oceanofwisdom.site."><meta property="og:url" content="https://www.oceanofwisdom.site/image-credits.html"><meta property="og:image" content="https://www.oceanofwisdom.site/images/share/ocean-of-wisdom-share.jpg"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="Image Credits | oceanofwisdom.site"><meta name="twitter:description" content="Image credits, original source records and licence information for visual materials used by oceanofwisdom.site."><meta name="twitter:image" content="https://www.oceanofwisdom.site/images/share/ocean-of-wisdom-share.jpg">
<link rel="stylesheet" href="/ocean-global.css">
<script src="/ocean-global.js" defer></script>
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1230299395709402" crossorigin="anonymous"></script>
</head>
    <body><main class="wrap"><h1>Image Credits &amp; Licences</h1><p>Photographs by other people are used under the open licence or public-domain status shown with each one, with a link to its original record. They are hosted on this site for reliability; their creators keep their rights.</p><h2>The site's own artwork</h2><p>These pictures were made for oceanofwisdom.site. They are not under an open licence: please ask through the <a href="/contact.html">Contact page</a> before reusing them.</p><p><strong>Made by the site's author with an AI image tool</strong> (Nano Banana, Google's image generator):</p><ul><li>The bronze drop medallion at the centre of the home page, also used as the site logo and icon.</li><li>The owl guide.</li><li>The HOW seal and the HOW core-values banner, on the home page and the <a href="/how.html">Our core values</a> page.</li><li>The two lost-school symbols on the home page, for the Ajivika and Charvaka pages.</li><li>The cover of the GAIA short story, shown on the About page and the Environment engine page.</li><li>The cover of the short story The Silent Wish, shown on the Stories by the author page (AI-made; which image tool was used is not recorded).</li><li>The eight engine medallions on the home page.</li><li>The seven faith symbols on the home page (Om, the Dharma wheel, the Jain hand, the Khanda, the crescent and star, the cross and the Faravahar). The centre of the wheel on the Jain hand was smoothed to plain gold, because the image tool had drawn letters there that are not a real word.</li><li>The five further faith symbols on the home page (Judaism, Taoism, Confucianism, Sufism and the Baha&#39;i Faith). The image tool drew an eight-pointed star with mosque-like domes for the Baha&#39;i Faith; its centre was redrawn as the nine-pointed star, the Baha&#39;i emblem.</li><li>The four World culture symbols on the home page (the globe, the map, the calendar wheel and the monuments). On the calendar wheel the image tool had drawn invented words and an incorrect set of zodiac signs; these were replaced with plain gold segments around the sun.</li><li>The illustrations on the six question pages, the faith pages (Buddhism, Jainism, Zoroastrianism, Judaism, Taoism, Confucianism, Sufism and the Baha&#39;i Faith), the tradition cards of What Is All This? and the ocean pictures between sections. They were cut from larger sheets the author made with an AI image tool; titles and invented text printed on some sheets were left out.</li></ul><p><strong>Made with an AI tool</strong> (the owner confirmed on 27 December 2026; the tool was not recorded):</p><ul><li>The illustrations of the Bihu dance and a Durga Puja pandal on the <a href="/classical-languages.html">Classical Languages</a> page.</li></ul><p><strong>Made with an AI video tool</strong> (Google Flow): the opening shots of the twenty-five 15-second explainer clips on the <a href="/metallurgy-minerals.html">Metallurgy</a>, <a href="/world-economic-power.html">World Economic Power</a>, <a href="/environmental-industrial-microbiology.html">Microbiology</a>, <a href="/world-music-scales.html">World Music Scales</a>, <a href="/healing-traditions.html">Healing Traditions</a>, <a href="/world-ancient-languages.html">World Ancient Languages</a> and <a href="/millennial-building-simulator.html">Building Simulator</a> pages the <a href="/jyotish/">Jyotish guide</a> and <a href="/ancient-water-engineering.html">Ancient Water Engineering</a> (a blast furnace being tapped, a misty forest river, a veena string, hands grinding herbs, a willow tree by a stream, a baby's hand holding a finger, sunlit rainforest, a pea plant's roots, water seeping through sand, copper refining tanks, a mine tunnel's rock face, red bauxite earth falling through hands, a spice and cloth stall, a veena player's hand on the frets, an ancient Greek lyre, a DNA double helix, a laboratory flask, steel fermentation tanks, bundles of old manuscripts by an oil lamp, rain running off a tiled roof, the turning arm of a trickling filter, a spinning wooden top, mineral specimens on slate, a writing table with a brush, an ink stone, blank paper and a blank clay tablet, and a low stone weir across a river among palms, which is imagined and is not the real Kallanai). The manuscript bundles are shown edge-on and the paper and tablet are blank, so no writing appears; the clear crystal beside the fluorite is an AI-made stand-in, not a real diamond. The lyre is an illustration, not an exact reconstruction. The pea-root nodules are simplified by the AI tool. They are not real footage. The sound of the shots also comes from Flow, except in the three music clips, where every note was generated by the site. In the veena shot the sound was replaced, because the AI-made notes were not a true fifth; every note in that clip was generated by the site at exact 3 : 2 fifths. The diagrams, text and end cards in all twenty-five clips are the site's own.</p><p><strong>Also made for the site and supplied by its author:</strong></p><ul><li>The Sri Yantra in the Astrology Engine.</li><li>The planet pictures in the sky band, the Jyotish guide and the Astrology Engine.</li></ul><p>Book covers (such as the GAIA short story) belong to their publishers and authors and are shown only to point to the book.</p><h2>Photographs under open licences</h2>"""
    credits_page += "".join(entries) if entries else "<p>No third-party image assets are currently registered.</p>"
    credits_page += "</main></body></html>"
    (ROOT / "image-credits.html").write_text(credits_page, encoding="utf-8")
    print(json.dumps({"pages_scanned":len(pages),"commons_images_mirrored":len(seen),
                      "pages_rewritten":changed,"asset_count":len(credits),
                      "skipped_unverified":skipped}, indent=2))
    if skipped:
        print(f"\nSkipped {len(skipped)} Commons image(s) that could not be verified or fetched "
              f"(left as graceful-degradation references):", flush=True)
        for src, reason in sorted(skipped.items()):
            print(f"  - {src}\n      {reason}", flush=True)
    if not seen and not skipped:
        print("No Wikimedia Commons Special:FilePath image sources were found.")
if __name__ == "__main__":
    main()
