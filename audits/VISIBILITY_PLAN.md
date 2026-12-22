# Visibility plan: bringing more visitors (2026-12-14)

Work branch: `seo-visibility-2026-12`. Nothing here is live until the owner says yes.

## What was checked
- 139 HTML pages: 101 meant for search, 38 old-address redirects (noindex, canonical to the new page), plus offline, search and Google's verification file.
- Already in place: robots.txt allows all and names the sitemap; sitemap lists all 98 indexable addresses; every indexable page has a title, description and canonical; Google's Search Console verification file is in the root.
- Gaps found:
  - The home page and 55 other pages used `banner.png` (1.27 MB) as their share picture. WhatsApp's link-preview guidance asks for an image under 600 KB, so shared links may show no picture.
  - 16 pages had no share tags at all, including the Astrology Engine, the Match report and 13 Jyotish guide pages. Three pages pointed their share picture at `/../`.
  - The Astrology Engine's title ("The Astrology Engine") did not contain the words people search for (birth chart, kundli, kundli matching).
  - Sitemap last-changed dates were from 5 Dec for most pages, though nearly every page changed on 13 Dec.
  - The home page's structured data still described the old site.
  - The 25 languages come from Google Translate in the visitor's browser, so search engines see the English pages only.

## Changes on the branch
- New share picture `images/share/ocean-of-wisdom-share.jpg` (1200 x 630, about 84 KB), made from `banner.png`.
- Share tags (Open Graph and Twitter/X) completed on 80 pages; the three `/../` paths fixed.
- Astrology Engine and Match report titles and descriptions name what the pages do in searchers' words. Headings on the pages are unchanged.
- Sitemap last-changed dates taken from each page's last commit.
- Home page structured data description brought up to date.
- Not touched: `calendar/index.html` (protected page). Its share picture still points at `/../banner.png`; fixing it needs the owner's approval.

## Steps only the owner can take
1. Google Search Console: confirm the property for https://www.oceanofwisdom.site, submit `sitemap.xml`, and check the Pages report for pages not indexed.
2. Bing Webmaster Tools: add the site (it can import from Search Console) and submit the sitemap.
3. Share pages where the audience already is, following each group's rules on self-promotion.

## Trial: 30 "Ask the Owl" answer pages (2026-12-14)

- /ask/ hub plus 30 pages across all eight engines and the philosophy pages, built from audits/ask-sources/*.json by scripts/build_ask_pages.py.
- Each page: a direct answer, 3 to 5 short sections, a "Go deeper" link to its engine, related site pages, a numbered list of sources, and the date checked.
- All 31 added to sitemap.xml; the hub added to the owl's page list.
- The owl now invites a reflection once a week at most: on a computer when the pointer leaves through the top of the window, on a phone at the end of the page, after 20 seconds, linking to /contact.html#reflection.
- Size: about 0.4 MB of HTML in all.
- Open points for the owner: Haridwar Ardh Kumbh 2027 dates rest on a PTI report (official site unreachable from here); the EPA urban-tree figure (60 kg CO2 a year over ten years) differs from the trees tool's 5 kg sapling value; Sarnath became a World Heritage Site in July 2026 and the pilgrimage atlas doesn't say so yet; /hinduism.html and /sanatana-dharma.html are near-duplicates with separate canonicals.

## Second round: search titles, descriptions and links (2026-12-22)

Work branch: `seo-growth-2026-12-22`. Not live until the owner says yes.

- Titles of 102 pages and descriptions of 99 rewritten in searchers' words and kept short enough to show whole; the table is in `scripts/seo_meta.py`. Page headings and body text unchanged. The 30 question pages' titles drop the site name where it made them too long.
- Breadcrumb structured data on the pages that had none; the 18 tool pages are also marked as free web tools, the 11 culture pages as articles.
- Plain links: a "Questions people ask" section on the home page and on 25 topic and tool pages, "More questions like this" on the question pages, all 18 tool pages linked from tools.html, the 11 culture pages from classical-languages.html.
- `404.html`, a helpful page for mistyped or old addresses.
- Share pictures of the 11 culture pages now come from this site, not from Wikimedia.
- IndexNow (`scripts/indexnow.py`, `.github/workflows/indexnow.yml`): after each release, tells Bing and other IndexNow search engines which public pages changed. Google does not use it.
- Sitemap dates of the changed pages set to 22 December; service worker cache `oow-v40`.
- Not touched: `calendar/` (protected).
