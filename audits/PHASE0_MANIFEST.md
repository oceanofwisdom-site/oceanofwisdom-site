# Phase 0: repository, route and dependency manifest (2026-12-10)

Generated from `git ls-files` at the commit the audit started from (bc6b03d on main). The complete per-file list is in
`audits/phase0_files.csv` (every tracked file: path, type, lines, bytes, whether the site serves it). Nothing is left out:
the tables below account for all 2144 tracked files.

## 1. Totals by type

| Type | Files | Lines | Served by the site | Not served |
|---|---|---|---|---|
| JSON data | 1712 | 81085 | 1588 | 124 |
| HTML | 138 | 24780 | 138 | 0 |
| image | 118 | - | 118 | 0 |
| JavaScript | 56 | 18754 | 30 | 26 |
| audio | 39 | - | 39 | 0 |
| Python | 21 | 3845 | 0 | 21 |
| Markdown | 20 | 3633 | 0 | 20 |
| YAML | 8 | 415 | 0 | 8 |
| text | 7 | 26242 | 5 | 2 |
| CSS | 6 | 1139 | 6 | 0 |
| SVG | 4 | 112 | 4 | 0 |
| git config | 3 | 13 | 0 | 3 |
| Python bytecode | 3 | - | 0 | 3 |
| JavaScript (module) | 2 | 181 | 1 | 1 |
| Web manifest | 2 | 46 | 2 | 0 |
| none | 1 | 1 | 1 | 0 |
| archive | 1 | - | 0 | 1 |
| ML model (binary) | 1 | - | 1 | 0 |
| WebAssembly | 1 | - | 1 | 0 |
| XML | 1 | 101 | 1 | 0 |

Accounting: 404 code and text files (158764 lines) are listed one by one in section 3; 1583 generated Indian village files
(`prophecy/data/places/in/*.json`, built by `scripts/build_places.py` from GeoNames, 33-148430 bytes each) and 157 images and
audio files are listed in the CSV. 404 + 1583 + 157 = 2144.

## 2. Every page (route)

A static site on GitHub Pages (Jekyll): there are no server routes and no API endpoints. Every route is an HTML file.
"Panels" counts `<dialog>`, `role="dialog"` and `<details>` elements (modals, drawers, disclosures) in the file.

| Route | Title | Lines | Served | Panels | Scripts | Third-party hosts referenced |
|---|---|---|---|---|---|---|
| `/` | Ocean of Wisdom — The Prophecy Engine, Sacred Wisdom and the Gurukul | 344 | yes | 0 | 2 | fonts.googleapis.com, fonts.gstatic.com |
| `/about.html` | About — Ocean of Wisdom | 79 | yes | 0 | 2 | written.app, www.amazon.com |
| `/am-i-connected.html` | Am I Connected? Interdependence, Consciousness & the Web of Life / Ocean of Wisdom | 632 | yes | 6 | 2 | fonts.googleapis.com |
| `/ancient-cosmology.html` | Ancient Cosmology — Creation Myths, Cosmic Time & Early Astronomy / Ocean of Wisdom | 190 | yes | 0 | 4 | commons.wikimedia.org, eprints.soas.ac.uk, etcsl.orinst.ox.ac.uk, iep.utm.edu, science.nasa.gov, stars.library.ucf.edu |
| `/ancient-indian-tools.html` | Redirecting… | 22 | yes | 0 | 0 | - |
| `/ancient-indian-wisdom.html` | Redirecting… | 22 | yes | 0 | 0 | - |
| `/ancient-solutions.html` | Redirecting… | 22 | yes | 0 | 0 | - |
| `/ancient-water-engineering.html` | Ancient Water Engineering / Ocean of Wisdom | 189 | yes | 0 | 2 | asi.nic.in, doi.org, ebooks.inflibnet.ac.in, tamildigitallibrary.in, whc.unesco.org, www.cseindia.org |
| `/ancient-world-tools.html` | Redirecting… | 22 | yes | 0 | 0 | - |
| `/ancient-world-wisdom.html` | Redirecting… | 22 | yes | 0 | 0 | - |
| `/architectural-marvels.html` | Ancient Architectural Marvels & Engineering Wonders / Ocean of Wisdom | 28 | yes | 0 | 2 | asi.nic.in, commons.wikimedia.org, doi.org, egymonuments.gov.eg, tourism.telangana.gov.in, whc.unesco.org, www.incredibleindia.gov.in, www.tourism.rajasthan.gov.in |
| `/buddhism.html` | Buddhism — Gautama Buddha, the Four Noble Truths & the Path to Awakening / Ocean of Wisdom | 108 | yes | 0 | 2 | commons.wikimedia.org |
| `/calendar/` | Surya Siddhanta — Modern Astronomical Calendar | 591 | yes | 0 | 2 | cdn.jsdelivr.net, github.com, www.openstreetmap.org |
| `/christianity.html` | Christianity — Jesus of Nazareth, the Gospels & the Churches / Ocean of Wisdom | 77 | yes | 0 | 2 | ebible.org, open.oregonstate.education, sourcebooks.fordham.edu |
| `/classical-languages.html` | Bharata Bhasha — Classical Languages Atlas / Ocean of Wisdom | 49 | yes | 0 | 2 | bharatavani.in, commons.wikimedia.org, epitaka.org, gretil.sub.uni-goettingen.de, jainacademic.org, library.cict.in, ndl.iitkgp.ac.in, sarit.indology.info, shodhganga.inflibnet.ac.in, suttacentral.net, www.digitalarchives.cict.in, www.youtube.com |
| `/classical-languages/assamese.html` | Assamese Language Atlas / Ocean of Wisdom | 48 | yes | 0 | 2 | as.wikisource.org, bharatavani.in |
| `/classical-languages/bengali.html` | Bengali Language Atlas / Ocean of Wisdom | 27 | yes | 0 | 2 | bharatavani.in, bn.wikisource.org, openbanglabooks.com |
| `/classical-languages/connections.html` | Language Connections and Similarities / Bharata Bhasha | 26 | yes | 0 | 2 | bharatavani.in, library.cict.in, suttacentral.net, www.digitalarchives.cict.in, www.gutenberg.org |
| `/classical-languages/culture/assamese.html` | Assamese Culture Atlas / Ocean of Wisdom | 24 | yes | 0 | 1 | commons.wikimedia.org, culturalaffairs.assam.gov.in |
| `/classical-languages/culture/bengali.html` | Bengali Culture Atlas / Ocean of Wisdom | 24 | yes | 0 | 1 | commons.wikimedia.org, wbtourism.gov.in |
| `/classical-languages/culture/kannada.html` | Kannada Culture Atlas / Ocean of Wisdom | 25 | yes | 0 | 1 | commons.wikimedia.org, karnatakatourism.org |
| `/classical-languages/culture/malayalam.html` | Malayalam Culture Atlas / Ocean of Wisdom | 24 | yes | 0 | 1 | commons.wikimedia.org, www.keralatourism.org |
| `/classical-languages/culture/marathi.html` | Marathi Culture Atlas / Ocean of Wisdom | 24 | yes | 0 | 1 | commons.wikimedia.org, maharashtratourism.gov.in |
| `/classical-languages/culture/odia.html` | Odia Culture Atlas / Ocean of Wisdom | 24 | yes | 0 | 1 | commons.wikimedia.org, odishatourism.gov.in |
| `/classical-languages/culture/pali.html` | Pali Culture Atlas / Ocean of Wisdom | 24 | yes | 0 | 1 | commons.wikimedia.org, www.buddhanet.net, www.sarnathmuseumasi.org |
| `/classical-languages/culture/prakrit.html` | Prakrit Culture Atlas / Ocean of Wisdom | 24 | yes | 0 | 1 | commons.wikimedia.org, jainpedia.org, www.jainuniversity.ac.in |
| `/classical-languages/culture/sanskrit.html` | Sanskrit Culture Atlas / Ocean of Wisdom | 25 | yes | 0 | 1 | asi.nic.in, commons.wikimedia.org, sanskrit.nic.in |
| `/classical-languages/culture/tamil.html` | Tamil Culture Atlas / Ocean of Wisdom | 25 | yes | 0 | 1 | commons.wikimedia.org, www.tamilnadutourism.tn.gov.in |
| `/classical-languages/culture/telugu.html` | Telugu Culture Atlas / Ocean of Wisdom | 25 | yes | 0 | 1 | commons.wikimedia.org, handlooms.ap.gov.in, tourism.ap.gov.in |
| `/classical-languages/kannada.html` | Kannada Language Atlas / Ocean of Wisdom | 27 | yes | 0 | 2 | bharatavani.in, kn.wikisource.org, sanchaya.github.io, vachana.sanchaya.net |
| `/classical-languages/malayalam.html` | Malayalam Language Atlas / Ocean of Wisdom | 27 | yes | 0 | 2 | bharatavani.in, gpura.org, ml.wikisource.org |
| `/classical-languages/marathi.html` | Marathi Language Atlas / Ocean of Wisdom | 27 | yes | 0 | 2 | archive.org, bharatavani.in, mr.wikisource.org, ndl.iitkgp.ac.in |
| `/classical-languages/odia.html` | Odia Language Atlas / Ocean of Wisdom | 27 | yes | 0 | 2 | bharatavani.in, commons.wikimedia.org, odiabibhaba.in, odisha.gov.in, or.wikisource.org |
| `/classical-languages/pali.html` | Pali Language Atlas / Ocean of Wisdom | 27 | yes | 0 | 2 | epitaka.org, palilanguage.com, suttacentral.net, www.digitalpalireader.online |
| `/classical-languages/prakrit.html` | Prakrit Language Atlas / Ocean of Wisdom | 27 | yes | 0 | 2 | archive.org, jainacademic.org, jainelibrary.org, panditya.info |
| `/classical-languages/sanskrit.html` | Sanskrit Language Atlas / Ocean of Wisdom | 27 | yes | 0 | 2 | commons.wikimedia.org, gretil.sub.uni-goettingen.de, panditya.info, sanskritdocuments.org, sarit.indology.info |
| `/classical-languages/tamil.html` | Tamil Language Atlas / Ocean of Wisdom | 27 | yes | 0 | 2 | commons.wikimedia.org, library.cict.in, www.digitalarchives.cict.in |
| `/classical-languages/telugu.html` | Telugu Language Atlas / Ocean of Wisdom | 27 | yes | 0 | 2 | bharatavani.in, library.opentelugu.org, te.wikisource.org |
| `/classical-languages/translator.html` | 11-Language Translator & Analyser / Bharata Bhasha | 62 | yes | 0 | 2 | - |
| `/compassion-across-traditions.html` | Redirecting… | 22 | yes | 0 | 0 | - |
| `/contact.html` | Contact & Share a Reflection — Ocean of Wisdom | 124 | yes | 0 | 2 | - |
| `/cultures-of-the-world.html` | Cultures of the World / Ocean of Wisdom | 172 | yes | 0 | 2 | - |
| `/editorial-policy.html` | Redirecting… | 16 | yes | 0 | 0 | - |
| `/environmental-industrial-microbiology.html` | Environmental Studies & Industrial Microbiology Through Time / Ocean of Wisdom | 893 | yes | 1 | 2 | en.wikipedia.org, written.app, www.downtoearth.org.in, www.nbtindia.gov.in |
| `/explore.html` | Redirecting… | 22 | yes | 0 | 0 | - |
| `/finding-inner-peace.html` | Redirecting… | 22 | yes | 0 | 0 | - |
| `/forgotten-books.html` | Redirecting… | 22 | yes | 0 | 0 | - |
| `/googlefc697bcb5c73cf72.html` | (no title) | 1 | yes | 0 | 0 | - |
| `/healing-traditions.html` | Healing Traditions of the World: Ancient to Modern Medicine / Ocean of Wisdom | 777 | yes | 1 | 2 | ayush.gov.in, en.wikipedia.org, imhd.tn.gov.in, jamanetwork.com, ourworldindata.org, prsindia.org, pubmed.ncbi.nlm.nih.gov, www.jameslindlibrary.org, www.mkgandhi.org, www.nccih.nih.gov, www.nhmrc.gov.au, www.nobelprize.org, www.who.int |
| `/hinduism.html` | Hinduism (Sanatana Dharma) — The Eternal Path / Ocean of Wisdom | 3149 | yes | 0 | 2 | fonts.googleapis.com, fonts.gstatic.com, heritage.iitk.ac.in, sanskritdocuments.org, vedshala.org, vmlt.in, www.vedantaiowa.org, www.wisdomlib.org |
| `/i-am-that.html` | Tat Tvam Asi: The Meaning of I Am That Across Traditions / Ocean of Wisdom | 827 | yes | 0 | 2 | fonts.googleapis.com, fonts.gstatic.com |
| `/image-credits.html` | Image Credits / Ocean of Wisdom | 5 | yes | 0 | 0 | commons.wikimedia.org, creativecommons.org |
| `/indian-classic-wisdom-literature.html` | Redirecting… | 22 | yes | 0 | 0 | - |
| `/indian-philosophies.html` | Redirecting… | 22 | yes | 0 | 0 | - |
| `/islam.html` | Islam — Prophet Muhammad, the Qur'an & the Five Pillars / Ocean of Wisdom | 79 | yes | 0 | 2 | corpus.quran.com, libguides.mit.edu, tanzil.net |
| `/jainism.html` | Jainism — Mahavira, the Tirthankaras, Ahimsa & the Path to Liberation / Ocean of Wisdom | 87 | yes | 0 | 2 | commons.wikimedia.org |
| `/jyotish/` | Jyotish Reference Guide — Classical Methods, Sources and Evidence / Ocean of Wisdom | 110 | yes | 0 | 2 | - |
| `/jyotish/books.html` | Books at a Glance — Key Points from 60+ Jyotish Books / Ocean of Wisdom | 723 | yes | 0 | 2 | - |
| `/jyotish/dashas.html` | Dashas — Planetary Periods in Jyotish, with References / Ocean of Wisdom | 126 | yes | 0 | 2 | - |
| `/jyotish/health.html` | Health Tendencies — Jyotish Reference Guide / Ocean of Wisdom | 87 | yes | 9 | 2 | - |
| `/jyotish/houses.html` | The Twelve Houses and Their Lords — Jyotish Reference Guide / Ocean of Wisdom | 122 | yes | 0 | 2 | - |
| `/jyotish/jaimini.html` | Jaimini Astrology — Jyotish Reference Guide / Ocean of Wisdom | 101 | yes | 0 | 2 | - |
| `/jyotish/kp.html` | Krishnamurti Paddhati (KP) — Jyotish Reference Guide / Ocean of Wisdom | 119 | yes | 0 | 2 | - |
| `/jyotish/longevity-maraka.html` | Longevity, Maraka and Balarishta in Classical Jyotish — References and Context / Ocean of Wisdom | 103 | yes | 0 | 2 | - |
| `/jyotish/matching.html` | Marriage Matching — Jyotish Reference Guide / Ocean of Wisdom | 116 | yes | 0 | 2 | - |
| `/jyotish/muhurta.html` | Muhurta: Choosing the Moment — Jyotish Reference Guide / Ocean of Wisdom | 125 | yes | 0 | 2 | - |
| `/jyotish/nadi.html` | Nadi Astrology — Jyotish Reference Guide / Ocean of Wisdom | 107 | yes | 0 | 2 | - |
| `/jyotish/planets.html` | The Nine Grahas and Their States — Jyotish Reference Guide / Ocean of Wisdom | 144 | yes | 0 | 2 | - |
| `/jyotish/remedies.html` | Remedies (Upayas) — Jyotish Reference Guide / Ocean of Wisdom | 85 | yes | 0 | 2 | - |
| `/jyotish/sources.html` | Sources and Bibliography — Jyotish Reference Guide / Ocean of Wisdom | 116 | yes | 0 | 2 | - |
| `/jyotish/transits.html` | Transits (Gochara) — Jyotish Reference Guide / Ocean of Wisdom | 113 | yes | 0 | 2 | - |
| `/jyotish/yogas.html` | Yogas — Planetary Combinations in Jyotish, with References / Ocean of Wisdom | 122 | yes | 0 | 2 | - |
| `/lapis-lazuli.html` | Lapis Lazuli: The Blue Stone That Connected Ancient Civilisations / Ocean of Wisdom | 67 | yes | 0 | 2 | collectionapi.metmuseum.org, commons.wikimedia.org, doi.org, www.aic-publishing.org, www.gia.edu, www.metmuseum.org |
| `/library/` | Redirecting… | 22 | yes | 0 | 0 | - |
| `/library/arts-culture.html` | Redirecting… | 22 | yes | 0 | 0 | - |
| `/library/astronomy-science.html` | Redirecting… | 22 | yes | 0 | 0 | - |
| `/library/civilizations-history.html` | Redirecting… | 22 | yes | 0 | 0 | - |
| `/library/earth-ecology.html` | Redirecting… | 22 | yes | 0 | 0 | - |
| `/library/mathematics-history.html` | Redirecting… | 22 | yes | 0 | 0 | - |
| `/library/philosophy-traditions.html` | Redirecting… | 22 | yes | 0 | 0 | - |
| `/library/research-methods.html` | Redirecting… | 22 | yes | 0 | 0 | - |
| `/library/texts-manuscripts.html` | Redirecting… | 22 | yes | 0 | 0 | - |
| `/lost-knowledge.html` | Redirecting… | 22 | yes | 0 | 0 | - |
| `/metallurgy-minerals.html` | Metallurgy & Minerals Through Time / Ocean of Wisdom | 725 | yes | 1 | 2 | en.wikipedia.org, ibm.gov.in, www.acs.org, www.britannica.com, www.sciencenews.org |
| `/methodology.html` | Redirecting… | 16 | yes | 0 | 0 | - |
| `/millennial-building-simulator.html` | Millennial Sustainable Building Simulator / Ocean of Wisdom | 464 | yes | 1 | 2 | - |
| `/offline.html` | Offline — Ocean of Wisdom | 37 | yes | 0 | 0 | - |
| `/open-access-library.html` | Redirecting… | 22 | yes | 0 | 0 | - |
| `/open-access-research.html` | Redirecting… | 22 | yes | 0 | 0 | - |
| `/path-to-liberation.html` | Redirecting… | 22 | yes | 0 | 0 | - |
| `/privacy.html` | Privacy — Ocean of Wisdom | 87 | yes | 0 | 2 | adssettings.google.com |
| `/prophecy/` | The Prophecy Engine / Ocean of Wisdom | 382 | yes | 4 | 20 | www.geonames.org |
| `/prophecy/features.html` | Face, palm and thumb / The Prophecy Engine / Ocean of Wisdom | 145 | yes | 0 | 5 | - |
| `/prophecy/match.html` | Match report / The Prophecy Engine / Ocean of Wisdom | 80 | yes | 0 | 15 | www.geonames.org |
| `/question-of-purpose.html` | Redirecting… | 22 | yes | 0 | 0 | - |
| `/sacred-calendar.html` | Sacred Calendar — Upcoming Festivals, Sky Events & Pilgrimage Seasons / Ocean of Wisdom | 199 | yes | 0 | 5 | - |
| `/sacred-geography.html` | Redirecting… | 16 | yes | 0 | 0 | - |
| `/sacred-india-pilgrimage-map.html` | Sacred India: Pilgrimage Sites Across Faiths / Ocean of Wisdom | 1010 | yes | 0 | 3 | unpkg.com, www.openstreetmap.org |
| `/sanatana-dharma.html` | Sanatana Dharma: The Eternal Path / Ocean of Wisdom | 3136 | yes | 0 | 2 | fonts.googleapis.com, fonts.gstatic.com, heritage.iitk.ac.in, sanskritdocuments.org, vedshala.org, vmlt.in, www.vedantaiowa.org, www.wisdomlib.org |
| `/search.html` | Search Ocean of Wisdom / Knowledge, Tools &amp; Research | 98 | yes | 0 | 2 | - |
| `/sikhism.html` | Sikhism — Guru Nanak, the Ten Gurus & the Guru Granth Sahib / Ocean of Wisdom | 84 | yes | 0 | 2 | commons.wikimedia.org |
| `/surya-siddhanta.html` | (no title) | 9 | yes | 0 | 0 | - |
| `/taoism.html` | Redirecting… | 16 | yes | 0 | 0 | - |
| `/tools.html` | Working Tools of the Ancient World / Ocean of Wisdom | 950 | yes | 0 | 2 | - |
| `/tools/amount-in-words-indian.html` | Amount in Words (Indian) / Ocean of Wisdom | 22 | yes | 0 | 1 | - |
| `/tools/archimedes-lever.html` | Archimedes' Lever / Ocean of Wisdom | 22 | yes | 0 | 1 | - |
| `/tools/aryabhatas-kuttaka.html` | Aryabhata's Kuttaka / Ocean of Wisdom | 22 | yes | 0 | 1 | - |
| `/tools/babylonian-base-60.html` | Babylonian Base-60 / Ocean of Wisdom | 22 | yes | 0 | 1 | - |
| `/tools/carbon-footprint-estimator.html` | Carbon Footprint Estimator / Ocean of Wisdom | 22 | yes | 0 | 1 | - |
| `/tools/construction-material-estimator.html` | Construction Material Estimator / Ocean of Wisdom | 22 | yes | 0 | 1 | - |
| `/tools/electricity-bill-calculator.html` | Electricity Bill & Appliance Cost / Ocean of Wisdom | 22 | yes | 0 | 1 | - |
| `/tools/evaporative-cooling-potential.html` | Evaporative Cooling Potential / Ocean of Wisdom | 22 | yes | 0 | 1 | - |
| `/tools/julian-gregorian-calendar.html` | Julian ↔ Gregorian / Ocean of Wisdom | 22 | yes | 0 | 1 | - |
| `/tools/land-unit-converter.html` | Land Unit Converter / Ocean of Wisdom | 22 | yes | 0 | 1 | - |
| `/tools/maya-long-count.html` | Maya Long Count / Ocean of Wisdom | 22 | yes | 0 | 1 | - |
| `/tools/rainwater-harvesting.html` | Rainwater Harvesting / Ocean of Wisdom | 22 | yes | 0 | 1 | - |
| `/tools/rooftop-solar-sizing.html` | Rooftop Solar Sizing / Ocean of Wisdom | 22 | yes | 0 | 1 | - |
| `/tools/soroban-abacus.html` | Soroban — the Abacus / Ocean of Wisdom | 22 | yes | 0 | 1 | - |
| `/tools/sulbasutra-geometry.html` | Śulbasūtra Geometry / Ocean of Wisdom | 22 | yes | 0 | 1 | - |
| `/tools/trees-co2.html` | Trees & CO₂ / Ocean of Wisdom | 22 | yes | 0 | 1 | - |
| `/tools/trip-distance-fuel-cost.html` | Trip Distance & Fuel Cost / Ocean of Wisdom | 22 | yes | 0 | 1 | - |
| `/tools/water-footprint.html` | Water Footprint / Ocean of Wisdom | 22 | yes | 0 | 1 | - |
| `/truth-beyond-words.html` | Redirecting… | 22 | yes | 0 | 0 | - |
| `/unity-of-all-things.html` | Redirecting… | 22 | yes | 0 | 0 | - |
| `/vedic-rishis.html` | Redirecting… | 22 | yes | 0 | 0 | - |
| `/what-is-all-this.html` | What Is All This? Reality, Cosmos & the Ground of Being / Ocean of Wisdom | 629 | yes | 6 | 2 | fonts.googleapis.com |
| `/what-is-bliss.html` | What Is Bliss? Ananda, Wellbeing & Lasting Fulfilment / Ocean of Wisdom | 630 | yes | 6 | 2 | fonts.googleapis.com |
| `/what-is-truth.html` | What Is Truth? Reality, Knowledge & Wisdom Across Traditions / Ocean of Wisdom | 608 | yes | 6 | 2 | fonts.googleapis.com |
| `/who-am-i.html` | Who Am I? The Self Across 12 Spiritual Traditions / Ocean of Wisdom | 895 | yes | 0 | 2 | fonts.googleapis.com, fonts.gstatic.com |
| `/wisdom-feed.html` | Redirecting… | 22 | yes | 0 | 0 | - |
| `/wisdom-of-india.html` | Redirecting… | 22 | yes | 0 | 0 | - |
| `/world-ancient-languages.html` | World Ancient Languages & Living Scripts Engine / Ocean of Wisdom | 431 | yes | 1 | 2 | glottolog.org, observatoriodelespanol.cervantes.org, www.ethnologue.com |
| `/world-civilisations.html` | Redirecting… | 16 | yes | 0 | 0 | - |
| `/world-economic-power.html` | World Economic Power & Development Explorer / Ocean of Wisdom | 475 | yes | 1 | 2 | datahelpdesk.worldbank.org, github.com, hdr.undp.org, www.rug.nl |
| `/world-literature.html` | Redirecting… | 22 | yes | 0 | 0 | - |
| `/world-music-scales.html` | World Music Lab: Sa Re Ga Ma Across Civilisations / Ocean of Wisdom | 893 | yes | 1 | 2 | ccrma.stanford.edu, developer.mozilla.org, ich.unesco.org, soundingchina.fas.harvard.edu, unesdoc.unesco.org, www.indiaartreview.com, www.maqamworld.com, www.tamilvu.org |
| `/world-philosophies.html` | Redirecting… | 16 | yes | 0 | 0 | - |
| `/zoroastrianism.html` | Zoroastrianism — Zarathustra, Ahura Mazda & the Avesta / Ocean of Wisdom | 78 | yes | 0 | 2 | www.iranicaonline.org |

## 3. Every code and text file

| Path | Type | Lines | Served |
|---|---|---|---|
| `.github/workflows/browser-tests.yml` | YAML | 44 | no |
| `.github/workflows/engine1-economic-playwright.yml` | YAML | 51 | no |
| `.github/workflows/engine2-languages-playwright.yml` | YAML | 51 | no |
| `.github/workflows/engine3-building-playwright.yml` | YAML | 49 | no |
| `.github/workflows/open-image-browser-audit.yml` | YAML | 53 | no |
| `.github/workflows/site-audit.yml` | YAML | 25 | no |
| `.github/workflows/three-engine-release-validation.yml` | YAML | 115 | no |
| `.gitignore` | git config | 7 | no |
| `CNAME` | none | 1 | yes |
| `GRAND_LAUNCH_PLAN.md` | Markdown | 93 | no |
| `Logo files.zip` | archive | - | no |
| `Nakshatra_Knowledge_Library/.gitignore` | git config | 2 | no |
| `Nakshatra_Knowledge_Library/README.md` | Markdown | 28 | no |
| `Nakshatra_Knowledge_Library/compiled_knowledge/00_Master_Predictive_Principles.md` | Markdown | 366 | no |
| `Nakshatra_Knowledge_Library/compiled_knowledge/01_Nakshatras_01_to_07.md` | Markdown | 467 | no |
| `Nakshatra_Knowledge_Library/compiled_knowledge/02_Nakshatras_08_to_14.md` | Markdown | 467 | no |
| `Nakshatra_Knowledge_Library/compiled_knowledge/03_Nakshatras_15_to_21.md` | Markdown | 466 | no |
| `Nakshatra_Knowledge_Library/compiled_knowledge/04_Nakshatras_22_to_27.md` | Markdown | 397 | no |
| `Nakshatra_Knowledge_Library/tools/__pycache__/nak_data.cpython-313.pyc` | Python bytecode | - | no |
| `Nakshatra_Knowledge_Library/tools/__pycache__/nak_render.cpython-313.pyc` | Python bytecode | - | no |
| `Nakshatra_Knowledge_Library/tools/nak_data.py` | Python | 456 | no |
| `Nakshatra_Knowledge_Library/tools/nak_json.py` | Python | 96 | no |
| `Nakshatra_Knowledge_Library/tools/nak_render.py` | Python | 142 | no |
| `PREDEPLOYMENT-CHECKLIST.md` | Markdown | 105 | no |
| `README.md` | Markdown | 48 | no |
| `_config.yml` | YAML | 27 | no |
| `about.html` | HTML | 79 | yes |
| `ads.txt` | text | 2 | yes |
| `am-i-connected.html` | HTML | 632 | yes |
| `ancient-cosmology.html` | HTML | 190 | yes |
| `ancient-indian-tools.html` | HTML | 22 | yes |
| `ancient-indian-wisdom.html` | HTML | 22 | yes |
| `ancient-solutions.html` | HTML | 22 | yes |
| `ancient-water-engineering.html` | HTML | 189 | yes |
| `ancient-world-tools.html` | HTML | 22 | yes |
| `ancient-world-wisdom.html` | HTML | 22 | yes |
| `architectural-marvels.html` | HTML | 28 | yes |
| `assets/bihu-dance-illustration.svg` | SVG | 26 | yes |
| `assets/durga-puja-illustration.svg` | SVG | 17 | yes |
| `assets/open-images/credits.json` | JSON data | 695 | yes |
| `assets/sky/astronomy.browser.min.js` | JavaScript | 259 | yes |
| `assets/sky/planets.css` | CSS | 67 | yes |
| `assets/sky/planets/surface-aspect.json` | JSON data | 1 | yes |
| `assets/vendor/mediapipe/LICENSE.txt` | text | 219 | yes |
| `assets/vendor/mediapipe/NOTICE.txt` | text | 26003 | yes |
| `assets/vendor/mediapipe/README.txt` | text | 7 | yes |
| `assets/vendor/mediapipe/face_landmarker.task` | ML model (binary) | - | yes |
| `assets/vendor/mediapipe/vision_bundle.mjs` | JavaScript (module) | 2 | yes |
| `assets/vendor/mediapipe/wasm/vision_wasm_internal.js` | JavaScript | 9163 | yes |
| `assets/vendor/mediapipe/wasm/vision_wasm_internal.wasm` | WebAssembly | - | yes |
| `audits/repository-content-inventory-2026-11.md` | Markdown | 296 | no |
| `buddhism.html` | HTML | 108 | yes |
| `calendar/index.html` | HTML | 591 | yes |
| `christianity.html` | HTML | 77 | yes |
| `classical-languages.html` | HTML | 49 | yes |
| `classical-languages/assamese.html` | HTML | 48 | yes |
| `classical-languages/atlas.css` | CSS | 7 | yes |
| `classical-languages/bengali.html` | HTML | 27 | yes |
| `classical-languages/connections.html` | HTML | 26 | yes |
| `classical-languages/culture/assamese.html` | HTML | 24 | yes |
| `classical-languages/culture/bengali.html` | HTML | 24 | yes |
| `classical-languages/culture/kannada.html` | HTML | 25 | yes |
| `classical-languages/culture/malayalam.html` | HTML | 24 | yes |
| `classical-languages/culture/marathi.html` | HTML | 24 | yes |
| `classical-languages/culture/odia.html` | HTML | 24 | yes |
| `classical-languages/culture/pali.html` | HTML | 24 | yes |
| `classical-languages/culture/prakrit.html` | HTML | 24 | yes |
| `classical-languages/culture/sanskrit.html` | HTML | 25 | yes |
| `classical-languages/culture/tamil.html` | HTML | 25 | yes |
| `classical-languages/culture/telugu.html` | HTML | 25 | yes |
| `classical-languages/kannada.html` | HTML | 27 | yes |
| `classical-languages/malayalam.html` | HTML | 27 | yes |
| `classical-languages/marathi.html` | HTML | 27 | yes |
| `classical-languages/odia.html` | HTML | 27 | yes |
| `classical-languages/pali.html` | HTML | 27 | yes |
| `classical-languages/prakrit.html` | HTML | 27 | yes |
| `classical-languages/sanskrit.html` | HTML | 27 | yes |
| `classical-languages/tamil.html` | HTML | 27 | yes |
| `classical-languages/telugu.html` | HTML | 27 | yes |
| `classical-languages/translator.html` | HTML | 62 | yes |
| `compassion-across-traditions.html` | HTML | 22 | yes |
| `contact.html` | HTML | 124 | yes |
| `cultures-of-the-world.html` | HTML | 172 | yes |
| `editorial-policy.html` | HTML | 16 | yes |
| `environmental-industrial-microbiology.html` | HTML | 893 | yes |
| `explore.html` | HTML | 22 | yes |
| `finding-inner-peace.html` | HTML | 22 | yes |
| `forgotten-books.html` | HTML | 22 | yes |
| `googlefc697bcb5c73cf72.html` | HTML | 1 | yes |
| `healing-traditions.html` | HTML | 777 | yes |
| `hinduism.html` | HTML | 3149 | yes |
| `i-am-that.html` | HTML | 827 | yes |
| `image-credits.html` | HTML | 5 | yes |
| `index.html` | HTML | 344 | yes |
| `indian-classic-wisdom-literature.html` | HTML | 22 | yes |
| `indian-philosophies.html` | HTML | 22 | yes |
| `islam.html` | HTML | 79 | yes |
| `jainism.html` | HTML | 87 | yes |
| `jyotish/books.html` | HTML | 723 | yes |
| `jyotish/dashas.html` | HTML | 126 | yes |
| `jyotish/guide.css` | CSS | 53 | yes |
| `jyotish/health.html` | HTML | 87 | yes |
| `jyotish/houses.html` | HTML | 122 | yes |
| `jyotish/index.html` | HTML | 110 | yes |
| `jyotish/jaimini.html` | HTML | 101 | yes |
| `jyotish/kp.html` | HTML | 119 | yes |
| `jyotish/longevity-maraka.html` | HTML | 103 | yes |
| `jyotish/matching.html` | HTML | 116 | yes |
| `jyotish/muhurta.html` | HTML | 125 | yes |
| `jyotish/nadi.html` | HTML | 107 | yes |
| `jyotish/planets.html` | HTML | 144 | yes |
| `jyotish/remedies.html` | HTML | 85 | yes |
| `jyotish/sources.html` | HTML | 116 | yes |
| `jyotish/transits.html` | HTML | 113 | yes |
| `jyotish/yogas.html` | HTML | 122 | yes |
| `language-buttons.css` | CSS | 82 | yes |
| `lapis-lazuli.html` | HTML | 67 | yes |
| `library/arts-culture.html` | HTML | 22 | yes |
| `library/astronomy-science.html` | HTML | 22 | yes |
| `library/civilizations-history.html` | HTML | 22 | yes |
| `library/earth-ecology.html` | HTML | 22 | yes |
| `library/index.html` | HTML | 22 | yes |
| `library/mathematics-history.html` | HTML | 22 | yes |
| `library/philosophy-traditions.html` | HTML | 22 | yes |
| `library/research-methods.html` | HTML | 22 | yes |
| `library/texts-manuscripts.html` | HTML | 22 | yes |
| `lost-knowledge.html` | HTML | 22 | yes |
| `manifest.webmanifest` | Web manifest | 21 | yes |
| `metallurgy-minerals.html` | HTML | 725 | yes |
| `methodology.html` | HTML | 16 | yes |
| `millennial-building-simulator.html` | HTML | 464 | yes |
| `ocean-global.css` | CSS | 411 | yes |
| `ocean-global.js` | JavaScript | 180 | yes |
| `ocean-of-wisdom-home-banner.svg` | SVG | 26 | yes |
| `ocean-wisdom-hero.svg` | SVG | 43 | yes |
| `offline.html` | HTML | 37 | yes |
| `oow-translate.js` | JavaScript | 115 | yes |
| `oow-visitors.js` | JavaScript | 74 | yes |
| `open-access-library.html` | HTML | 22 | yes |
| `open-access-research.html` | HTML | 22 | yes |
| `owl-guide.js` | JavaScript | 1247 | yes |
| `package.json` | JSON data | 12 | no |
| `path-to-liberation.html` | HTML | 22 | yes |
| `playwright.config.js` | JavaScript | 30 | no |
| `privacy.html` | HTML | 87 | yes |
| `prophecy/backtest/.gitignore` | git config | 4 | no |
| `prophecy/backtest/PILOT_REPORT.md` | Markdown | 41 | no |
| `prophecy/backtest/PROTOCOL.md` | Markdown | 42 | no |
| `prophecy/backtest/PROTOCOL_V2.md` | Markdown | 42 | no |
| `prophecy/backtest/PROTOCOL_V3.md` | Markdown | 43 | no |
| `prophecy/backtest/REPORT_V2.md` | Markdown | 49 | no |
| `prophecy/backtest/REPORT_V3.md` | Markdown | 53 | no |
| `prophecy/backtest/adb_parse.py` | Python | 68 | no |
| `prophecy/backtest/build_v2.py` | Python | 104 | no |
| `prophecy/backtest/chart.py` | Python | 138 | no |
| `prophecy/backtest/dataset_v2.json` | JSON data | 2675 | no |
| `prophecy/backtest/dataset_v2_skipped.json` | JSON data | 10 | no |
| `prophecy/backtest/jaimini.py` | Python | 122 | no |
| `prophecy/backtest/kp.py` | Python | 99 | no |
| `prophecy/backtest/pilot_data.json` | JSON data | 206 | no |
| `prophecy/backtest/pilot_excluded.json` | JSON data | 9 | no |
| `prophecy/backtest/requirements.txt` | text | 2 | no |
| `prophecy/backtest/results_library.json` | JSON data | 352 | no |
| `prophecy/backtest/results_strict.json` | JSON data | 352 | no |
| `prophecy/backtest/results_v2.json` | JSON data | 8741 | no |
| `prophecy/backtest/results_v3.json` | JSON data | 8594 | no |
| `prophecy/backtest/results_v3_rerun_2026-12-10.json` | JSON data | 8594 | no |
| `prophecy/backtest/run_pilot.py` | Python | 187 | no |
| `prophecy/backtest/run_v2.py` | Python | 213 | no |
| `prophecy/backtest/run_v3.js` | JavaScript | 84 | no |
| `prophecy/backtest/validate.py` | Python | 26 | no |
| `prophecy/backtest/varga.py` | Python | 73 | no |
| `prophecy/data/cities.json` | JSON data | 1 | yes |
| `prophecy/data/reading.json` | JSON data | 1 | yes |
| `prophecy/data/reading_unparsed.txt` | text | 4 | no |
| `prophecy/data/samudrika.json` | JSON data | 1 | yes |
| `prophecy/engine.css` | CSS | 519 | yes |
| `prophecy/features.html` | HTML | 145 | yes |
| `prophecy/index.html` | HTML | 382 | yes |
| `prophecy/js/app.js` | JavaScript | 1560 | yes |
| `prophecy/js/askq.js` | JavaScript | 224 | yes |
| `prophecy/js/calc.js` | JavaScript | 358 | yes |
| `prophecy/js/chart-view.js` | JavaScript | 198 | yes |
| `prophecy/js/coming.js` | JavaScript | 109 | yes |
| `prophecy/js/features.js` | JavaScript | 215 | yes |
| `prophecy/js/jaimini.js` | JavaScript | 193 | yes |
| `prophecy/js/kp.js` | JavaScript | 217 | yes |
| `prophecy/js/lifeq.js` | JavaScript | 294 | yes |
| `prophecy/js/lifeq2.js` | JavaScript | 421 | yes |
| `prophecy/js/love.js` | JavaScript | 129 | yes |
| `prophecy/js/match-app.js` | JavaScript | 177 | yes |
| `prophecy/js/match.js` | JavaScript | 165 | yes |
| `prophecy/js/nadi.js` | JavaScript | 187 | yes |
| `prophecy/js/names.js` | JavaScript | 64 | yes |
| `prophecy/js/offline.js` | JavaScript | 57 | yes |
| `prophecy/js/places.js` | JavaScript | 68 | yes |
| `prophecy/js/reading.js` | JavaScript | 446 | yes |
| `prophecy/js/samudrika.js` | JavaScript | 92 | yes |
| `prophecy/js/sky-ahead.js` | JavaScript | 80 | yes |
| `prophecy/js/varga.js` | JavaScript | 304 | yes |
| `prophecy/js/vault.js` | JavaScript | 60 | yes |
| `prophecy/manifest.webmanifest` | Web manifest | 25 | yes |
| `prophecy/match.html` | HTML | 80 | yes |
| `prophecy/rules/AUDIT.md` | Markdown | 246 | no |
| `prophecy/rules/ENGINE_AUDIT_2026-12.md` | Markdown | 294 | no |
| `prophecy/rules/README.md` | Markdown | 43 | no |
| `prophecy/rules/SOURCES.md` | Markdown | 47 | no |
| `prophecy/rules/arab/core.json` | JSON data | 276 | no |
| `prophecy/rules/chinese/bazi.json` | JSON data | 679 | no |
| `prophecy/rules/decisions.json` | JSON data | 272 | no |
| `prophecy/rules/jaimini/core.json` | JSON data | 602 | no |
| `prophecy/rules/kp/core.json` | JSON data | 372 | no |
| `prophecy/rules/kp/khullar_kcil.json` | JSON data | 503 | no |
| `prophecy/rules/kp/reader_ii_signs.json` | JSON data | 41 | no |
| `prophecy/rules/kp/reader_iii_predictive.json` | JSON data | 288 | no |
| `prophecy/rules/kp/reader_iv_marriage.json` | JSON data | 196 | no |
| `prophecy/rules/kp/reader_v_transit.json` | JSON data | 164 | no |
| `prophecy/rules/kp/reader_vi_horary.json` | JSON data | 254 | no |
| `prophecy/rules/levels.json` | JSON data | 183 | no |
| `prophecy/rules/match/marriage_kuta.json` | JSON data | 1193 | no |
| `prophecy/rules/muhurta/kalaprakasika.json` | JSON data | 396 | no |
| `prophecy/rules/muhurta/raman_muhurtha.json` | JSON data | 655 | no |
| `prophecy/rules/nadi/bhrigu_nandi_nadi.json` | JSON data | 252 | no |
| `prophecy/rules/nadi/bhrigu_saral_paddhati.json` | JSON data | 238 | no |
| `prophecy/rules/nadi/core.json` | JSON data | 22 | no |
| `prophecy/rules/nadi/core_of_nadi.json` | JSON data | 161 | no |
| `prophecy/rules/nadi/essence_of_nadi.json` | JSON data | 275 | no |
| `prophecy/rules/nadi/meena_stellar.json` | JSON data | 736 | no |
| `prophecy/rules/nadi/satya_jatakam.json` | JSON data | 75 | no |
| `prophecy/rules/nakshatra/core.json` | JSON data | 2605 | no |
| `prophecy/rules/numerology/core.json` | JSON data | 608 | no |
| `prophecy/rules/numerology/sepharial_kabala.json` | JSON data | 133 | no |
| `prophecy/rules/parashara/antardasha/index.json` | JSON data | 30 | no |
| `prophecy/rules/parashara/antardasha/jupiter.json` | JSON data | 406 | no |
| `prophecy/rules/parashara/antardasha/ketu.json` | JSON data | 426 | no |
| `prophecy/rules/parashara/antardasha/mars.json` | JSON data | 422 | no |
| `prophecy/rules/parashara/antardasha/mercury.json` | JSON data | 414 | no |
| `prophecy/rules/parashara/antardasha/moon.json` | JSON data | 376 | no |
| `prophecy/rules/parashara/antardasha/rahu.json` | JSON data | 445 | no |
| `prophecy/rules/parashara/antardasha/saturn.json` | JSON data | 437 | no |
| `prophecy/rules/parashara/antardasha/sun.json` | JSON data | 419 | no |
| `prophecy/rules/parashara/antardasha/venus.json` | JSON data | 401 | no |
| `prophecy/rules/parashara/antardasha_phaladeepika.json` | JSON data | 779 | no |
| `prophecy/rules/parashara/ashtakavarga.json` | JSON data | 790 | no |
| `prophecy/rules/parashara/bhava_effects.json` | JSON data | 168 | no |
| `prophecy/rules/parashara/bhava_judgment.json` | JSON data | 221 | no |
| `prophecy/rules/parashara/bhava_lords.json` | JSON data | 1387 | no |
| `prophecy/rules/parashara/bhavartha_ratnakara.json` | JSON data | 194 | no |
| `prophecy/rules/parashara/bphs_75_79.json` | JSON data | 73 | no |
| `prophecy/rules/parashara/bphs_background.json` | JSON data | 282 | no |
| `prophecy/rules/parashara/brihat_jataka.json` | JSON data | 356 | no |
| `prophecy/rules/parashara/children_phaladeepika.json` | JSON data | 248 | no |
| `prophecy/rules/parashara/conjunctions.json` | JSON data | 1294 | no |
| `prophecy/rules/parashara/dasha_effects.json` | JSON data | 448 | no |
| `prophecy/rules/parashara/dasha_phaladeepika.json` | JSON data | 98 | no |
| `prophecy/rules/parashara/dasha_systems.json` | JSON data | 573 | no |
| `prophecy/rules/parashara/definitions.json` | JSON data | 187 | no |
| `prophecy/rules/parashara/diseases.json` | JSON data | 276 | no |
| `prophecy/rules/parashara/foundation.json` | JSON data | 1047 | no |
| `prophecy/rules/parashara/gochara_effects.json` | JSON data | 929 | no |
| `prophecy/rules/parashara/houses_detail.json` | JSON data | 1034 | no |
| `prophecy/rules/parashara/jataka_alankara.json` | JSON data | 163 | no |
| `prophecy/rules/parashara/jataka_parijata.json` | JSON data | 2874 | no |
| `prophecy/rules/parashara/kalachakra.json` | JSON data | 283 | no |
| `prophecy/rules/parashara/karma.json` | JSON data | 89 | no |
| `prophecy/rules/parashara/lagna_signs.json` | JSON data | 141 | no |
| `prophecy/rules/parashara/maraka.json` | JSON data | 30 | no |
| `prophecy/rules/parashara/marriage_phaladeepika.json` | JSON data | 324 | no |
| `prophecy/rules/parashara/marriage_timing_knrao.json` | JSON data | 95 | no |
| `prophecy/rules/parashara/moon_nakshatra_sign.json` | JSON data | 52 | no |
| `prophecy/rules/parashara/nabhasa_yogas.json` | JSON data | 252 | no |
| `prophecy/rules/parashara/phaladeepika_definitions.json` | JSON data | 626 | no |
| `prophecy/rules/parashara/planets_in_houses.json` | JSON data | 1402 | no |
| `prophecy/rules/parashara/planets_in_signs.json` | JSON data | 956 | no |
| `prophecy/rules/parashara/pratyantar.json` | JSON data | 667 | no |
| `prophecy/rules/parashara/profession.json` | JSON data | 217 | no |
| `prophecy/rules/parashara/raman_how_to_judge_i.json` | JSON data | 543 | no |
| `prophecy/rules/parashara/raman_how_to_judge_ii.json` | JSON data | 377 | no |
| `prophecy/rules/parashara/remedies_bphs.json` | JSON data | 96 | no |
| `prophecy/rules/parashara/sanketa_nidhi.json` | JSON data | 176 | no |
| `prophecy/rules/parashara/sarvartha_chintamani.json` | JSON data | 533 | no |
| `prophecy/rules/parashara/shadbala.json` | JSON data | 384 | no |
| `prophecy/rules/parashara/sookshma_prana.json` | JSON data | 1369 | no |
| `prophecy/rules/parashara/sudarshana.json` | JSON data | 25 | no |
| `prophecy/rules/parashara/tier3_articles.json` | JSON data | 83 | no |
| `prophecy/rules/parashara/timing.json` | JSON data | 328 | no |
| `prophecy/rules/parashara/timing_rath_knrao.json` | JSON data | 161 | no |
| `prophecy/rules/parashara/upagrahas.json` | JSON data | 726 | no |
| `prophecy/rules/parashara/uttara_kalamrita.json` | JSON data | 1484 | no |
| `prophecy/rules/parashara/women_charts.json` | JSON data | 220 | no |
| `prophecy/rules/parashara/yogas.json` | JSON data | 908 | no |
| `prophecy/rules/parashara/yogas_bphs36.json` | JSON data | 171 | no |
| `prophecy/rules/parashara/yogas_bphs_38_40_42.json` | JSON data | 82 | no |
| `prophecy/rules/parashara/yogas_bphs_39_41.json` | JSON data | 113 | no |
| `prophecy/rules/reference_only/ashtakavarga_longevity_phaladeepika.json` | JSON data | 27 | no |
| `prophecy/rules/reference_only/ayurdaya_phaladeepika.json` | JSON data | 53 | no |
| `prophecy/rules/reference_only/brihat_jataka_longevity.json` | JSON data | 43 | no |
| `prophecy/rules/reference_only/curses_and_births_bphs.json` | JSON data | 26 | no |
| `prophecy/rules/reference_only/dasha_death_bphs.json` | JSON data | 21 | no |
| `prophecy/rules/reference_only/death_and_afterlife_phaladeepika.json` | JSON data | 62 | no |
| `prophecy/rules/reference_only/evils_at_birth_bphs.json` | JSON data | 67 | no |
| `prophecy/rules/reference_only/family_loss_phaladeepika.json` | JSON data | 57 | no |
| `prophecy/rules/reference_only/jataka_parijata_longevity.json` | JSON data | 112 | no |
| `prophecy/rules/reference_only/longevity_bphs.json` | JSON data | 48 | no |
| `prophecy/rules/reference_only/longevity_phaladeepika.json` | JSON data | 134 | no |
| `prophecy/rules/reference_only/omitted_verdicts.json` | JSON data | 57 | no |
| `prophecy/rules/samudrika/benham.json` | JSON data | 400 | no |
| `prophecy/rules/samudrika/bphs_81_82.json` | JSON data | 91 | no |
| `prophecy/rules/samudrika/core.json` | JSON data | 984 | no |
| `prophecy/rules/samudrika/palmistry_cheiro.json` | JSON data | 1418 | no |
| `prophecy/rules/samudrika/sariraka.json` | JSON data | 121 | no |
| `prophecy/rules/western/core.json` | JSON data | 361 | no |
| `prophecy/rules/western/lilly_marriage.json` | JSON data | 71 | no |
| `prophecy/rules/western/lilly_natal.json` | JSON data | 185 | no |
| `prophecy/rules/western/solar_return.json` | JSON data | 1309 | no |
| `prophecy/rules/western/synastry.json` | JSON data | 133 | no |
| `prophecy/tests/askq_test.js` | JavaScript | 56 | no |
| `prophecy/tests/coming_test.js` | JavaScript | 22 | no |
| `prophecy/tests/engine_calc_test.js` | JavaScript | 133 | no |
| `prophecy/tests/engine_reference.json` | JSON data | 1 | no |
| `prophecy/tests/jaimini_reference.json` | JSON data | 2002 | no |
| `prophecy/tests/jaimini_test.js` | JavaScript | 41 | no |
| `prophecy/tests/kp_reference.json` | JSON data | 184 | no |
| `prophecy/tests/kp_test.js` | JavaScript | 65 | no |
| `prophecy/tests/lifeq2_test.js` | JavaScript | 81 | no |
| `prophecy/tests/lifeq_test.js` | JavaScript | 41 | no |
| `prophecy/tests/love_test.js` | JavaScript | 57 | no |
| `prophecy/tests/match_test.js` | JavaScript | 39 | no |
| `prophecy/tests/nadi_test.js` | JavaScript | 54 | no |
| `prophecy/tests/offline_test.js` | JavaScript | 53 | no |
| `prophecy/tests/places_test.js` | JavaScript | 34 | no |
| `prophecy/tests/reading_test.js` | JavaScript | 74 | no |
| `prophecy/tests/rules_test.py` | Python | 676 | no |
| `prophecy/tests/samudrika_test.js` | JavaScript | 60 | no |
| `prophecy/tests/sky_ahead_test.js` | JavaScript | 46 | no |
| `prophecy/tests/swisseph_reference.json` | JSON data | 1 | no |
| `prophecy/tests/swisseph_test.js` | JavaScript | 48 | no |
| `prophecy/tests/syntax_test.js` | JavaScript | 13 | no |
| `prophecy/tests/varga_reference.json` | JSON data | 1 | no |
| `prophecy/tests/varga_test.js` | JavaScript | 134 | no |
| `prophecy/tests/vault_test.js` | JavaScript | 40 | no |
| `question-of-purpose.html` | HTML | 22 | yes |
| `robots.txt` | text | 5 | yes |
| `sacred-calendar.html` | HTML | 199 | yes |
| `sacred-geography.html` | HTML | 16 | yes |
| `sacred-india-pilgrimage-map.html` | HTML | 1010 | yes |
| `sanatana-dharma.html` | HTML | 3136 | yes |
| `scripts/__pycache__/jyotish_figures.cpython-313.pyc` | Python bytecode | - | no |
| `scripts/browser_image_test.py` | Python | 55 | no |
| `scripts/build_places.py` | Python | 131 | no |
| `scripts/build_reading_rules.py` | Python | 499 | no |
| `scripts/build_samudrika.py` | Python | 129 | no |
| `scripts/build_swisseph_reference.py` | Python | 48 | no |
| `scripts/jyotish_figures.py` | Python | 355 | no |
| `scripts/jyotish_pages.py` | Python | 65 | no |
| `scripts/mirror_open_images.py` | Python | 163 | no |
| `scripts/site-audit.mjs` | JavaScript (module) | 179 | no |
| `search.html` | HTML | 98 | yes |
| `sikhism.html` | HTML | 84 | yes |
| `sitemap.xml` | XML | 101 | yes |
| `surya-siddhanta.html` | HTML | 9 | yes |
| `sw.js` | JavaScript | 177 | yes |
| `taoism.html` | HTML | 16 | yes |
| `tests/browser/engine1-economic.spec.js` | JavaScript | 82 | no |
| `tests/browser/engine2-languages.spec.js` | JavaScript | 65 | no |
| `tests/browser/engine3-building.spec.js` | JavaScript | 63 | no |
| `tests/browser/prophecy-engine.spec.js` | JavaScript | 231 | no |
| `tests/browser/site.spec.js` | JavaScript | 221 | no |
| `tools.html` | HTML | 950 | yes |
| `tools/amount-in-words-indian.html` | HTML | 22 | yes |
| `tools/archimedes-lever.html` | HTML | 22 | yes |
| `tools/aryabhatas-kuttaka.html` | HTML | 22 | yes |
| `tools/babylonian-base-60.html` | HTML | 22 | yes |
| `tools/carbon-footprint-estimator.html` | HTML | 22 | yes |
| `tools/construction-material-estimator.html` | HTML | 22 | yes |
| `tools/electricity-bill-calculator.html` | HTML | 22 | yes |
| `tools/evaporative-cooling-potential.html` | HTML | 22 | yes |
| `tools/julian-gregorian-calendar.html` | HTML | 22 | yes |
| `tools/land-unit-converter.html` | HTML | 22 | yes |
| `tools/maya-long-count.html` | HTML | 22 | yes |
| `tools/rainwater-harvesting.html` | HTML | 22 | yes |
| `tools/rooftop-solar-sizing.html` | HTML | 22 | yes |
| `tools/soroban-abacus.html` | HTML | 22 | yes |
| `tools/sulbasutra-geometry.html` | HTML | 22 | yes |
| `tools/trees-co2.html` | HTML | 22 | yes |
| `tools/trip-distance-fuel-cost.html` | HTML | 22 | yes |
| `tools/water-footprint.html` | HTML | 22 | yes |
| `translate-oow.js` | JavaScript | 54 | yes |
| `truth-beyond-words.html` | HTML | 22 | yes |
| `unity-of-all-things.html` | HTML | 22 | yes |
| `vedic-rishis.html` | HTML | 22 | yes |
| `what-is-all-this.html` | HTML | 629 | yes |
| `what-is-bliss.html` | HTML | 630 | yes |
| `what-is-truth.html` | HTML | 608 | yes |
| `who-am-i.html` | HTML | 895 | yes |
| `wisdom-feed.html` | HTML | 22 | yes |
| `wisdom-of-india.html` | HTML | 22 | yes |
| `world-ancient-languages.html` | HTML | 431 | yes |
| `world-civilisations.html` | HTML | 16 | yes |
| `world-economic-power.html` | HTML | 475 | yes |
| `world-literature.html` | HTML | 22 | yes |
| `world-music-scales.html` | HTML | 893 | yes |
| `world-philosophies.html` | HTML | 16 | yes |
| `zoroastrianism.html` | HTML | 78 | yes |

## 4. Dependencies

**Runtime, self-hosted (served from this site):**
| Library | Version | Licence | Used by |
|---|---|---|---|
| astronomy-engine (`assets/sky/astronomy.browser.min.js`) | 2.1.17-2.1.19 (byte-identical builds; npm checksum match) | MIT | prophecy/index.html, prophecy/match.html, sacred-calendar.html, ancient-cosmology.html |
| MediaPipe Tasks Vision + Face Landmarker model (`assets/vendor/mediapipe/`) | 1.3.0; model float16 v1 | Apache 2.0 | prophecy/features.html (face, palm and thumb; on the device) |
| Place data: GeoNames (South Asia, villages); city-timezones (elsewhere) | GeoNames dump of 2026-12-09 | CC BY 4.0; MIT | prophecy/js/places.js |
| Time-zone rules | the visitor's own browser (`Intl`, IANA tzdb as shipped by the browser; version varies) plus Lahiri's Indian-clock table in calc.js | - | prophecy/js/calc.js |

**Runtime, third-party (loaded from other hosts):**
| Host | What | Pages | Integrity (SRI) |
|---|---|---|---|
| cdn.jsdelivr.net | astronomy-engine 2.1.19 | calendar/index.html | none |
| esm.sh | `astrosk-wasm@0.3.1`, imported as an ES module at run time | calendar/index.html | none (not possible for esm.sh builds) |
| unpkg.com | Leaflet 1.9.4 (CSS + JS) | sacred-india-pilgrimage-map.html | yes (sha256) |
| fonts.googleapis.com / fonts.gstatic.com | web fonts | 12 pages | n/a |
| www.gstatic.com | Firebase 10.12.2 (app + realtime database), visitor counter | `oow-visitors.js`, injected by `ocean-global.js` on 68 pages (not the engine pages: a browser test checks this) | none |
| translate.google.com / translate.googleapis.com | Google Translate widget | `oow-translate.js` (injected by ocean-global.js), classical-languages/translator.html | n/a |
| ourworldindata.org | embedded chart | world-economic-power.html | n/a |
| AdSense (`adsbygoogle` / `ca-pub-`) | ads | index.html only | n/a |

**Development and CI (not served):** `@playwright/test` ^1.56.1 (package.json); Python 3 with `ephem` >= 4.1
(prophecy/backtest/requirements.txt); `pyswisseph` only to regenerate `prophecy/tests/swisseph_reference.json`
(scripts/build_swisseph_reference.py; not installed by the repository); 8 GitHub workflows (`.github/workflows/`:
browser-tests on 6 device projects, site-audit, image/cross-browser audit, three engine-specific suites, release validation).

## 5. The engine's execution pipeline (prophecy/index.html)

1. **Input** - `app.js readInput()` (l. 53): name, date, time, accuracy of the time, place (towns `places.js search()`,
   villages `places.js villages()`, or manual latitude/longitude/zone), clock or ghatikas (South Asia), gender,
   relationship status, level, remedies opt-in, consents, intention.
2. **Validation** - `app.js validate()` (l. 92): date 1800-2100 and not in the future, place chosen, coordinates in range,
   ghatikas 0-59, consents by level.
3. **Astronomical core** - `app.js compute()` (l. 145) -> `calc.js chart()`: local time to UTC (`birthOffsetMinutes`,
   `localToUtc`, `clockChange`, `fromSunrise`), apparent planets minus the true Lahiri ayanamsa, mean node, ascendant
   (true obliquity), speeds (central difference), retrograde, combustion, latitude, dignity, nakshatra, Vimshottari
   (360-day years), panchanga (sunrise, tithi, yoga, karana, lunar month, adhika, eras). Uncertainty notes for time
   ranges, unknown time (Chandra Lagna), clock changes, Bombay's two clocks.
4. **Divisional, dasha and strength engines** - `varga.js` (16 vargas, stability, vimshopaka, BPHS 7.8),
   `kp.js build()` (Placidus cusps, KP ayanamsa, star and sub lords, significators), `jaimini.js build()` (karakas,
   arudhas, chara dasha, argala), `nadi.js build()` (karakas, exchanges, strict textual mode), `lifeq2.js bjStrength()`.
5. **Rule evaluators** - `reading.js read()` (houses, lords, yogas, dashas, gochara), `reading.js transits()`,
   `kp.js periodView()`, `jaimini.js judgeSign()`, `nadi.js transits()`, `coming.js all()`, `lifeq.js all()`,
   `lifeq2.js all()`, `love.js timeline()`, `askq.js` (the owl's questions), `match.js` (two charts).
6. **Aggregation** - one vote per tradition, never averaged: `coming.js` window tone, `lifeq.js windows()` (two traditions
   must agree), `lifeq2.js tally()`, grades in lifeq2.js.
7. **Text generation** - the compiled rule texts in `data/reading.json` (built by `scripts/build_reading_rules.py` from
   `prophecy/rules/`), filtered by level (Reserved / Candid / Explicit), with the safety rules (no death, health as
   tendencies, no imprisonment, no child's sex, people's houses never as loss).
8. **Rendering** - `app.js render()` (l. 195), `drawReading()` (l. 511) and the `paint*` functions, `chart-view.js`
   (South, North, East Indian charts), the PDF through the browser's print view.

## 6. Found while taking the inventory (to be confirmed in the phases named)
| Severity | Item | Phase |
|---|---|---|
| P1 | calendar/index.html runs third-party code without integrity: astronomy-engine from jsDelivr and a WebAssembly module from esm.sh, at run time | 7 |
| P2 | The Firebase visitor counter writes from every visitor's browser on 68 pages; the database's security rules cannot be seen from the repository | 7 |
| P2 | Two astronomy-engine copies: the self-hosted one and calendar/index.html's jsDelivr one (same version, separate code paths) | 2, 7 |
| P3 | Three compiled Python files are tracked (`scripts/__pycache__/`, `Nakshatra_Knowledge_Library/tools/__pycache__/`) | 7 |
| P3 | `Logo files.zip` is tracked (not served) | 7 |
| P3 | The time-zone database is the visitor's browser's own, so its version differs between browsers (Lahiri's table overrides it for India 1870-1955) | 2 |
