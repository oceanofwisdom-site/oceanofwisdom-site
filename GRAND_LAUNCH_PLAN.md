# Grand Launch Plan: the Prophecy Engine and the site makeover

Agreed with the site owner on 2026-12-08. This file is the working plan; update it as phases complete.

## Owner's decisions

1. **The Prophecy Engine is the eighth engine and the king of the site.** Every other page takes a role around it.
2. **Two wings.** Pages that match the king's subject (sky, time, destiny, the self, the sacred) form *the Court*. Pages that do not match move to a second wing, *the Gurukul* (the pupils' wing: the house of learning). No page is removed; pages may be renamed and re-sequenced.
3. **Free to use, always.** Visitors are never charged and no feature is locked. Google AdSense may be used to keep the site sustainable.
4. **One grand launch.** Everything is built on the work branch (`ccr-715807c5-ua1sbm`). Nothing is merged to `main` until every part looks equally grand; then it all launches in one go.
5. **12 to 20 sessions** for the engine, the guide and the makeover, taking the time needed for accuracy and care. The engine is finished only after all back-test reports are in.

## Standing rules (unchanged)

- No predictions of death or life span, at any level; illness only as tendencies; remedies only if the visitor asks.
- Gender-dependent rules are skipped for visitors who do not identify as male or female.
- Everything in our own words, with book, chapter and verse; no copyrighted text.
- Charts are computed in the visitor's browser; nothing about them is sent or stored.
- Reports say what the classical texts say, and state honestly what our back-tests found.

## Design rules (owner, 2026-12-08)

- **Grand, not merely satisfactory.** Every engine and minister page gets infographics and animation wherever they help understanding, with one consistent colour scheme (deep sea-teal, gold, teal; Cinzel headings, Noto Sans and the Noto Indian-script fonts for text).
- **The chart.** The visitor chooses South Indian, North Indian or East Indian style. The Lagna house glows; house numbers sit in gold badges.
- **Planets as real bodies, not words.** Each planet is drawn in its true colours (Saturn with its rings, Jupiter's bands, the Sun's glow, the Moon's craters). Sizes keep the true order (Moon < Mercury < Mars < Venus < Saturn < Jupiter < Sun) on a compressed scale, since true scale would make Mercury invisible beside Jupiter. Each planet circles at a pace set by its real mean daily motion on a compressed (cube-root) scale: the Moon fastest, Saturn slowest, Rahu and Ketu backwards.
- **Motion is optional.** Visitors who ask their device for reduced motion get still images; nothing flashes.
- **The Hindu calendar.** The birth date is converted from the Gregorian calendar to the panchanga (weekday, tithi, nakshatra, yoga, karana, lunar and solar month, Shaka, Vikram and Kollam years), shown in English, Hindi, Tamil and Malayalam as on the Surya Siddhanta Calendar, using the same astronomy library.
- **The Sri Yantra** marks the engine as sacred. Its nine interlocking triangles are drawn only from a documented traditional construction, with every meeting point checked numerically; until then only its outer enclosure is shown.

- **Visible names.** In menus and headings the Court is called **Sacred Wisdom** and the pupils' wing **Gurukul**; "Court", "ministers" and "advisors" are our internal plan only.
- **A pause before the reading.** Before the report opens, a quiet screen: the Sri Yantra revealed from its centre outwards, "तमसो मा ज्योतिर्गमय" (Brihadaranyaka Upanishad 1.3.28), an optional intention kept on the device, and an "I am ready" button that becomes active after about nine seconds.

## Ads (AdSense) - placement rules (decided 2026-12-13)

- Google's ad code is on every page except the engine's own pages (`prophecy/`), the offline page and Google's verification file.
- Auto ads are on, as the owner's compromise. In AdSense, `oceanofwisdom.site/prophecy/` is excluded as a second lock; vignette ads, anchor ads and Auto optimise are advised off, so no full-screen ad stands before a reading and no bar covers the owl.
- No ads inside the Prophecy questionnaire, the report, the PDF or the owl's panel: a visitor's reading is never interrupted.
- Done before ads went live: the Privacy page's AdSense disclosures, Google's certified consent message (EEA, UK, Switzerland), `ads.txt`, and the About page reworded.

## URLs

Page addresses stay as they are (search ranking and shared links). The makeover changes titles, menu labels, order and grouping. A page that has to move gets a redirect, as the site already does for its 38 old addresses.

## The map

### The Court

**King**
- Prophecy Engine (new): questionnaire, SLOW report (Strength, Low, Opportunity, Wellness), Match report, downloadable PDF, with the owl as guide.

**Ministers: serve the king directly**
- Jyotish Reference Guide (`/jyotish/`): topic pages, Books at a Glance, Sources. Every "Why?" in a report links here.
- Surya Siddhanta Calendar (`/calendar/`, protected: linked, not edited without approval): today's sky and panchanga.
- Sacred Calendar (`sacred-calendar.html`): sacred days, sky events and festivals.
- Ancient Cosmology (`ancient-cosmology.html`): cosmic time and early astronomy.
- Sky and Time Tools (from `tools/`): Aryabhata's Kuttaka, Babylonian Base-60, Julian-Gregorian, Maya Long Count, Sulbasutra Geometry.

**Advisors: the wisdom around destiny and the self**
- Great Questions: Who Am I?, What Is Truth?, What Is Bliss?, What Is All This?, Am I Connected?, I Am That.
- Traditions: Sanatana Dharma and Hinduism, Buddhism, Jainism, Sikhism, Islam, Christianity, Zoroastrianism.
- Pilgrimage Atlas (`sacred-india-pilgrimage-map.html`): sacred places, including the Navagraha temples for visitors who ask for remedies.
- Healing Traditions (`healing-traditions.html`): Ayurveda and world medicine, the context for health tendencies (never medical advice).

### The Gurukul (the pupils' wing)

**Science and engineering through time**
- Ancient Water Engineering, Architectural Marvels, Metallurgy and Minerals, Environmental and Industrial Microbiology, Millennial Building Simulator, Lapis Lazuli and Ancient Trade, World Economic Power.

**Languages, cultures and the arts**
- World Ancient Languages and Living Scripts, Bharata Bhasha Classical Languages Atlas (with its language, culture and translator pages), Cultures of the World, World Music Lab.

**Everyday tools**
- Land Unit Converter, Construction Material Estimator, Electricity Bill, Rooftop Solar, Rainwater Harvesting, Carbon Footprint, Water Footprint, Trees and CO2, Evaporative Cooling, Trip Distance and Fuel Cost, Amount in Words, Archimedes' Lever, Soroban.

### Outside the hierarchy

Home, Search, About, Contact, Image Credits, the offline page and the search-console file.

## Roadmap

| Phase | Sessions | Work | Status |
|---|---|---|---|
| A. Foundations | 1-2 | Scaled back-test report (done: `prophecy/backtest/REPORT_V2.md`); this map (done); design direction for the engine and the new menu and homepage | done |
| B. The guide | 3-5 | The remaining topic pages; key points for all 60+ books | done: 16 guide pages with infographics, Books at a Glance (60 entries) |
| C. The engine | 6-14 | Questionnaire; chart calculations in the browser, checked against the Python harness on 100+ charts; rules; the traditions' votes; SLOW report at three levels; PDF; owl help mode; Match report | done: chart (3 styles), Hindu calendar, SLOW reading, KP, Jaimini, Nadi, four-tradition votes, life questions, the next two years, PDF picker, owl help mode, Match report (marriage and business); 8 test suites |
| D. Makeover | 15-18 | Menu, homepage, the two wings, renames and order; depth and tone of the minister pages; links up to the king; languages; ads groundwork (privacy policy, consent, ads.txt); add the nine Navagraha temples to the Pilgrimage Atlas (the Remedies page will link to them) | mostly done: new menu (the king, Sacred Wisdom and Gurukul panels), five-column footer, new homepage, "Begin your reading" on the minister pages, old "Knowledge Library" links renamed to the wings, privacy page, the nine Navagraha temples (linked from Remedies and the engine). Left: depth and tone of the minister pages |
| E. Test and launch | 19-20 | Every page on phone and desktop, in all languages, accessibility and speed; merge to main; launch | tested on the work branch: 98 pages on desktop and phone (no script errors, failed files or broken links), axe accessibility fixes, engine in all four languages, 47 photos resized (41 MB to 18 MB, every page under 1 MB). ads.txt and AdSense code added; merged to main |

## Done so far on the work branch

- Rule library (108 files, 60+ books) and its tests; pilot back-test (17 charts); scaled back-test (138 charts, 281 events, 5 timing systems): none better than chance at the pre-registered standard.
- Jyotish Reference Guide (16 pages): hub; Houses and lords; Planets and their states; Dashas; Transits; Yogas; Jaimini; KP; Nadi; Marriage matching; Health tendencies; Muhurta; Remedies; Longevity and maraka (study only); Books at a Glance (60 entries); Sources. Shared look (guide.css), planet bodies (assets/sky/planets.css), exact-geometry figures (scripts/jyotish_figures.py) and topic bar (scripts/jyotish_pages.py).
- Owl guide: all 25 languages of the site's language menu; follows that menu; no stall on non-English questions; on the guide pages.
