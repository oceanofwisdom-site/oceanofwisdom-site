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
