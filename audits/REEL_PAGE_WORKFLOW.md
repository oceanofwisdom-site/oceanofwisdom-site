# Reel pages and short links: how requests arrive (agreed with the owner, 24 Dec 2026)

Internal note. Not published (audits/ is excluded from the site).

## Pages for reels
1. The social posts chat picks a reel topic with the owner, checks it has reliable sources and researches it.
2. It sends a page draft in the style of the /ask/ pages: a plain answer, sections, evidence kept apart from tradition, and a source list with links. Each draft carries a suggested path, title, meta description, related links and, where useful, a short link.
3. The website chat checks every claim against the sources and the site's HOW standards. It cuts or flags anything it cannot verify, and the social posts chat fixes the draft.
4. Publish only after the owner approves the release, as for every push to main. Add the page to sitemap.xml and the Ask index as usual, then tell the social posts chat when it is live. No reel points to a page before then.
5. The social posts chat never edits the site.

Expected pace: about 2-3 drafts a week. First expected: "Why is Makar Sankranti in mid-January, not on the winter solstice?" (reels around 5-8 January 2027).

## Short links
- One lower-case word per page, listed in scripts/shortlinks.json and built by `python3 scripts/build_shortlinks.py` into WORD/index.html.
- Forwarding pages are noindex, canonical to the full page, and never in the sitemap.
- Live since 24 Dec 2026: /temple, /pillar, /stepwell.

## The owner's strict rule for every additional page (25 Dec 2026)
Every additional page (states, Lives, Kids' Corner, Music tunes, Movement, stock-market history and any to come) must strictly follow HOW:
- every fact traced to a named, valid source on the page;
- nothing copied;
- no hype;
- nothing more certain than its source;
- an AI label wherever AI made a picture or text. Each page says it was drafted with an AI assistant and checked.
Cut anything that cannot be traced, rather than keep it.
