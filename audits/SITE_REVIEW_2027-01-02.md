# Complete site review, 2 January 2027 (live site, www.oceanofwisdom.site)

## What was checked
- Every page in the sitemap (491), loaded live on a desktop screen and an Android phone screen (982 loads).
- The site's own audit on a fresh build (8,457 local links, 316 image references).
- Accessibility with axe-core 4 (WCAG 2 A and AA) on 30 pages, one or more of each page type.
- Titles, descriptions, canonical links, share tags, structured data, favicons and sitemap for all 491 pages.
- Privacy: which outside websites each page contacts; ads and outside code on the 109 Kids' Corner pages.
- Security: private files on the live server; GitHub rules for main; workflow permissions.
- HOW: a scan of all 541 built pages for private details, model names, draft text, cure or guarantee claims, certainty words and superlatives. Each hit was read in context.

## Passed
- All 982 loads returned 200. There were no script errors, no missing files or images, and no sideways scrolling on the phone.
- Every page has one main heading, a language, picture descriptions on all images and names on all buttons.
- Every page has a correct canonical link, and no two pages share a title or a description.
- The site audit passed.
- Kids' Corner: all 109 pages load no ads and nothing from other websites.
- Private files are not served (.git, scripts, audits, package.json: 404).
- http://www redirects to https://www, and https://oceanofwisdom.site redirects to www.
- The HOW scan found nothing to fix in the stories' own text or in the disclaimers.
- The owner's name appears only where the site already uses it (About page, footer).

## Findings
1. **GitHub protection (owner action in Settings):**
   - The "protect main" rule blocks only deleting main and force-pushing. Anyone with write access can push to main directly.
   - Dependabot alerts are off.
   - This session cannot read collaborators, deploy keys, the Actions settings or the Pages HTTPS setting. The owner should check them.
2. **Outside code:**
   - calendar/index.html loads astronomy-engine 2.1.19 from cdn.jsdelivr.net with no integrity check, and imports astrosk-wasm 0.3.1 from esm.sh. If either server were tampered with, the new code would run on the calendar page. Fix: keep both files on the site. The calendar is a protected page, so this needs the owner's yes.
   - sacred-india-pilgrimage-map.html loads Leaflet from unpkg.com with an integrity check. This is safe, but it could be kept on the site.
   - world-economic-power.html fetches its data live from ourworldindata.org.
   - 382 pages use Google Fonts; the privacy page says so.
3. **Accessibility:**
   - Colour contrast fails on 15 of the 30 pages (297 elements). Examples:
     - the homepage small blue headings (#1f7fb8, 4.38:1);
     - the green filter buttons on Lives and Kids (#3f8a1c, 4.31:1);
     - the cricket Full screen button (3.69:1).
   - Breadcrumb and inline links are told apart by colour only (3 pages).
   - aria-label is used on a plain p or div (the Kids stars and the cricket quick bar; 4 elements).
4. **HOW: three headlines stronger than their own pages:**
   - lives/anne-frank.html: "the World's Best-Known Diary"; the page says "one of the best-known books".
   - lives/rumi.html: "the World's Best-Loved Mystic Poet"; the page says "among the most widely read poets".
   - lives/ravi-shankar.html: "the World's Best-Known Sitar Player"; nothing on the page supports it.
   - The same titles appear on discover.html, and the Rumi line on sufism.html and lives/index.html.
   - Still open from the 22 Dec audit: M15 (image credits re-check), W2 length gap, M29 (Ask pages for the other faiths).
   - This review did not re-check facts page by page; earlier audits did that.
5. **Search and sharing:**
   - 97 pages have no share picture (the stories, short stories and studio pages).
   - studio/ and studio/learn.html have no share title or description and no structured data.
   - 33 pages have no favicon (the classical-languages group, calendar/, architectural-marvels, ancient-water-engineering).
   - studio/iphone.html and studio/reel.html are not in the sitemap and are not marked noindex.
6. **Page weight:** the heaviest pages are:
   - image-credits 2.6 MB;
   - classical-languages 2.0 MB;
   - architectural-marvels 1.9 MB;
   - kids/sound-memory 1.75 MB.
7. **Ads:** 99 public pages have no ad code (stories, short stories, studio, prophecy). The owner should confirm this is meant.

## Not checked
- http://oceanofwisdom.site (without https) could not be reached from the test machine.
- Real-device speed was not measured.

## Fixes made on the work branch (2 January 2027)
- **Readability:**
  - Text colours are darkened slightly wherever they were too faint. The axe-core recheck of all 491 pages now leaves only the Calendar, which is a protected page and was not touched.
  - In the kids' music and number games, white or dark writing is chosen per colour (K.ink).
  - Inline links in breadcrumbs and Lives cards are underlined.
  - ARIA roles were added where labels sat on plain elements.
- **Headlines (HOW):** each now matches its own page text:
  - Anne Frank "…to One of the World's Best-Known Books";
  - Rumi "…to One of the World's Most Widely Read Poets";
  - Ravi Shankar "…to Bringing Indian Classical Music to the World".
- **Sharing:**
  - Share picture on the 95 story pages and the 2 studio pages; share titles and descriptions on the studio pages.
  - Tab icon on 32 pages, and in the image-credits page builder.
- **Honesty:**
  - The Music Lab's second description said "about seventy" instruments; the Lab offers 108, so it now says 108.
  - Discover's page count was rebuilt from 279 to 388.
- **Page weight:** 51 photos longer than 1,280 px were resized to 1,280 px (6.6 MB saved in all). The instrument recordings were not re-encoded, because re-encoding shifts the note timing.
