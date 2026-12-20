# Handover: HOW fixes and the Aryabhata 2026 model (19 December 2026)

Hello Claude. I'm Prashob, the owner of oceanofwisdom.site. This note hands over work in progress from another Claude session. Please read it all before changing anything, then carry on from "What to do next".

## 1. The site and the rules

- **Site:** https://www.oceanofwisdom.site, a static GitHub Pages (Jekyll) site.
- **Repository:** oceanofwisdom-site/oceanofwisdom-site.
- **Work branch:** `ccr-715807c5-ua1sbm`. All the work below is committed and pushed there. **Main (the live site) has none of it yet.**
- **Never push to main** until I say so for that batch ("put it on main", "make it live"). Before pushing, check that main is an ancestor of the branch: `git fetch origin main && git merge-base --is-ancestor origin/main HEAD`.
- **Core values: HOW**, which stands for Honesty, Originality and Wisdom.
  - Every claim needs a named, valid source: classical texts, peer-reviewed papers, or renowned scholars and astrologers.
  - Nothing invented, nothing hidden, no false hope, no hype.
  - All faiths are treated equally.
  - AI-made images are labelled as AI-made.
  - Bot visit numbers are never shown publicly.
- **Astrology Engine rules:**
  - No prediction without a source.
  - The bold disclaimer appears on every report.
  - Never predict death, family death, child loss, rape or killing; these appear only in "What the texts also say".
  - No child's sex, caste or religion predictions; illness only as tendencies with "see a doctor".
  - Under-18s get no reading.
  - No accuracy percentages.
- **Writing:** paraphrase copyrighted books, use plain words, and write UK English.
- **Privacy:** never put my email or other private details in files, commits or outside requests.
- **Commit trailer:** every commit ends with:
  ```
  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_01CqZJmzjPaWNtoMa95jd5NN
  ```
  (Use your own session's line if you have one.)
- **Image Credits:** `image-credits.html` is **generated**. Edit the template in `scripts/mirror_open_images.py`, then run it.
- **Checks to run before asking me to go live:**
  - `rm -rf playwright-report; node scripts/site-audit.mjs`
  - `for t in prophecy/tests/*_test.js; do node $t; done`
  - `npx playwright test tests/browser/ --project=desktop-chromium --trace off --reporter=line`, and the same for `laptop-chromium`, `android-pixel-chrome` and `android-tablet-chromium`. iPhone and iPad run on GitHub after a push to main.
  - Look at desktop and phone screenshots.
- **Service worker cache:** raise `CACHE_VERSION` in `sw.js` for any release (now `oow-v23`).

## 2. My decisions already made

- **Calendar:** keep the name "Surya Siddhanta Calendar", and build a **true Surya Siddhanta mode**: genuine, rare, precise, not a copy of ordinary panchang sites. Done; see 3.2.
- **Calendar range:** it opens on today's date and calculates up to 1,000 years ahead (to 3026 CE). Done.
- **Hinduism:** keep `hinduism.html`, rewrite it, and make `sanatana-dharma.html` a redirect to it (also remove it from `sitemap.xml`). **Not done yet.**
- **Disclaimer:** short wording, bold. Done:
  > "From ancient texts and research; not proven or 100% accurate. Do not act on it. The site, its support and its owner are not responsible."
- **New project, "Aryabhata 2026":**
  - Act as Aryabhata in 2026. Keep the Aryabhata and Surya Siddhanta model (mean motion, manda and shighra), make small recalibrations (bija corrections) so it gives the accurate sky, and prepare charts with it. **In progress; see 4.**

## 3. Already done on the work branch (not live)

Commits 3fc9546, 5799cae, 65b2379 and the part-4 commit, after 7fd1b53 (the first audit report).

### 3.1 Honesty and Originality fixes
- **About:**
  - The core values are now stated as HOW.
  - It discloses that pages, tools and code are drafted with an AI assistant (Claude) and checked by me.
  - The banner line is fixed.
  - "Sells nothing" now notes the Kindle books.
- **Image Credits:** the stale Shree Yantra line is fixed, and the Met Museum image is credited.
- **AI labels:** AI-made pictures are now labelled on the six question pages and the home page.
- **Engine page and Dashas guide:** dasha years are 360-day Savana years, as `calc.js` computes.
- **Stale engine claims removed:** the Jyotish guide, the engine page and the owl's engine answers no longer describe features the engine lacks. That covered:
  - Bhrigu Saral as a layer, the thumb pattern, the Satya Jatakam option, a rectification tool and KCIL;
  - the "medium" grade, tradition leans or votes, and the colour strip;
  - the Reserved and Candid levels, and Pushkar navamsa as fact.
- **Maraka periods:** worded as a routine check-up, not "a grave time".
- **"What the texts also say":** leaves out child-sex and varna lines (the filter is in `scripts/build_reading_rules.py`).
- **Age check:** an empty, garbled or impossible birth date opens no reading. This is in `app.js` (`adultDate`) and `match-app.js`.
- **Birth star:** Ardra and Ashlesha now say where the book's verdict is, instead of silently disappearing.
- **Smaller engine and guide fixes:**
  - the 9-second wait is called a pause for reflection;
  - the back-test figure is corrected to p = 0.03;
  - the "Coming next" list is removed;
  - broken `/#sacred-wisdom` links are fixed;
  - the "6th/7th" wording is fixed;
  - the `plain.js` source is fixed.
- **Translator (`classical-languages/translator.html`):**
  - uses MyMemory only, and says plainly that typed text goes there;
  - "scholarly" is dropped;
  - Pali and Prakrit show "No entry" instead of invented text;
  - the "What a full analysis will add" placeholder is removed.
- **Privacy page:** now lists:
  - the translator (MyMemory);
  - jsDelivr, esm.sh, raw.githubusercontent, unpkg, OpenStreetMap and the Met image server;
  - the owl's browser-AI summaries;
  - a note that the visit total is a rough guide.

  Its date is updated.
- **Owl (`owl-guide.js`):**
  - uses "oceanofwisdom.site" in every language (it had "Ocean of Wisdom" spelt out in 12 scripts, and "Thuli" in Korean);
  - labels browser-AI answers;
  - knows all 12 faiths and the Ajivika and Charvaka pages.
- **Palmistry:**
  - a "Before you read" box: no proven link, and see a doctor;
  - health items no longer carry "favourable" or "unfavourable" tags;
  - the old engine notes are removed;
  - Cheiro's book is dated 1894.
- **Physiognomy:**
  - a context box covering the research and the history of racism;
  - 46 verdicts tying poverty, servitude or children to the body were removed and are listed under "What these pages leave out".
  - **Ask me:** the flattering "wealth" verdicts still remain, which is a false-hope question.
- **World languages chart:** adds Hindi (609 million) and Bengali (284 million), names Ethnologue 2025 (SIL International), and drops the separate "Iranian" filter.

### 3.2 Surya Siddhanta Calendar (`calendar/index.html` and `calendar/surya-siddhanta.js`)
- **The new Surya Siddhanta mode (original code):** it uses the Burgess 1860 translation:
  - the mahayuga revolution counts, the Kali epoch (Ujjain midnight, 18 February 3102 BCE) and the kalpa fraction 0.45275;
  - apsides and the node;
  - manda and shighra corrections with the text's epicycles, and the four steps of 2.43–45.
- **What it shows:**
  - the ahargana, the Kali and kalpa years and the vara;
  - the tithi, nakshatra, yoga and karana with their ending times;
  - the solar month and the next sankranti;
  - all nine grahas (mean, true and daily motion, with an R for retrograde), each beside its modern Lahiri position and the drift.
- **How it checks out:** it is within a few degrees of modern astronomy, which is expected. Makara Sankranti comes out on 14 January.
- **Other calendar fixes:**
  - a method note explaining the two ways of reckoning;
  - the range runs to 3026;
  - the Swiss Ephemeris file choice is fixed (`Math.floor(y/600)*6`);
  - the data is credited as DE441 under the AGPL;
  - the Rama date is credited to Pushkar Bhatnagar (2004);
  - the default is today, at Ujjain;
  - the old tools card is removed.
- **Can't verify here:** whether astrosk-wasm's own licence allows this use. Please check.

## 4. In progress: Aryabhata 2026 (the recalibrated classical model)

- **Model:** `prophecy/js/aryabhata2026.js`.
  - It keeps the classical structure: mean motion, manda (computed exactly with Kepler's equation instead of the sine rule), and shighra using the true distances.
  - It adds bija-style corrections: for the Moon, Manjula's evection and 40 lunar terms; Jupiter and Saturn's great inequality; the reduction to the ecliptic; light-time; aberration.
  - It works in the Lahiri sidereal frame, so it compares directly with the engine.
- **Fitting script:** `scripts/aryabhata2026_fit.js`.
  - It fits every number by Levenberg–Marquardt to the engine's own Lahiri positions, 1600–3026 CE, every 4.3 days.
  - It writes `prophecy/data/aryabhata2026_params.json` with the parameters and an error report (rms and largest error for each graha, for 1600–3026 and for 1900–2100).
  - **First fit result** (largest error, 1600–3026 CE; in brackets, 1900–2100). For comparison, the Surya Siddhanta as written is off by about 2.5° for the Moon and 8° for Saturn today.
    - Sun 0.56′ (0.55′)
    - Moon 4.1′ (2.2′)
    - Rahu 0.00′
    - Mercury 3.4′ (1.9′)
    - Venus 9.6′ (4.1′)
    - Mars 17′ (9.7′)
    - Jupiter 21′ (15′)
    - Saturn 45′ (18′)
  - **Next:** for Jupiter and Saturn, add more of their mutual-perturbation terms (arguments such as λJ−λS, 2λJ−2λS and 2λJ−5λS with both sines and cosines); for Mars, add a Jupiter-perturbation term. Then re-fit.
  - Before this result, the note read: the first fit was still running. Re-run it with `node scripts/aryabhata2026_fit.js` and check the report.
- **Targets:** Sun under 0.01°, Moon under about 0.05°, planets under about 0.1–0.3°.
  - If a graha misses its target, add more harmonics or terms, or fit the windows separately.
  - Report the measured errors honestly, whatever they are.
- **Next steps:**
  1. Embed the fitted parameters in `aryabhata2026.js`, or load the JSON.
  2. Add a third mode to the calendar, "Aryabhata 2026 (recalibrated)", beside "Surya Siddhanta as written" and modern, with the error table.
  3. Add to the Astrology Engine a choice, "Calculate by: Modern (default) / Aryabhata 2026". This needs a config switch in `prophecy/rules/decisions.json`, rebuilt with `python3 scripts/build_reading_rules.py`, and `calc.js` `siderealPositions` using it.
  4. Compute the Lagna with the standard method: sidereal time and obliquity (Aryabhata taught that the Earth turns).
  5. Label it honestly in the report and the PDF, and add tests.
  6. Later, if I agree: an "as written" Surya Siddhanta chart (its Lagna needs chapter 3: obliquity 24°, rising times at Lanka, the latitude correction) and an Aryabhatiya mode.
- **What I've already been told:** as-written classical positions are off by 2–3° for the Moon and 5–8° for Jupiter and Saturn today. The tradition itself issued bija corrections, and Manjula and the Kerala school's *drik* approach recalibrated to observation. The Surya Siddhanta is anonymous; in the text it is taught to Maya by an emissary of Surya, and the surviving version is roughly 800–1000 CE on older foundations.

## 5. Still to do: HOW fixes from the audit (not started)

**Serious**
- **Hinduism (audit items 4, 5, 6, 10, 13):** rewrite `hinduism.html` as a sourced, balanced page in the same format as the other faith pages.
  - **Fix the wrong verses:**
    - "prana eva prajnatma" is Kaushitaki 3.2;
    - "atma va idam eka evagra asit" is Aitareya 1.1.1;
    - "avritti asakrid upadeshat" is Brahma Sutra 4.1.1;
    - the Gita ends at 18.78.
  - **Shankara legends:** frame them as "the Shankara-digvijaya tradition says", and remove the invented quotes.
  - **Fix the factual errors:**
    - the Brihadaranyaka, not the Chandogya, is the longest Upanishad;
    - Jnaneshwar was about 15;
    - Dayananda was 14;
    - Halhed's Bengali grammar came first, in 1778;
    - the Udupi Paryaya cycle dates from 1522;
    - the Ramakrishna quote is not "five words";
    - the Ramcharitmanas has about 1,073 stanzas;
    - the Rigveda is not "the foundation of Indo-European religious thought";
    - Jyotisha is a Vedanga;
    - Airavata is post-Vedic.
  - **Beliefs stated as facts:** reframe them, and remove the "cosmic frequencies" line.
  - **Superlatives:** remove them, and the "complete eternal path" meta description.
  - **Purana ranking:** the sattvic and tamasic scheme is the Padma Purana's Vaishnava view.
  - **Loose quotes:** source or remove them.
  - **Sources:** add a list for each section.
  - **Then:** redirect `sanatana-dharma.html`, remove it from the sitemap, and update links.
- **Question pages (item 12):** Advaita is presented as the answer for every tradition.
  - Reword as "Advaita teaches…".
  - Fix the `i-am-that` meta description.
  - Fix "The Upanishads gave the most radical answer" and the "Question Every Human Soul Asks" headings.
  - Their meta descriptions promise Hindi, Tamil and Spanish versions that are only machine translation.
- **Faith balance (item 13):** give all faith pages one outline: dates, founding events, a cited scripture quote, named scholarly sources and similar length.
  - **Islam:** add 610, the Hijra in 622, Mecca and Medina, and a Qur'an quote.
  - **Christianity:** name the Gospels and add a quote.
  - **Baha'i and Zoroastrianism:** expand.
  - **Christianity's list of historical harms** ("coercion, antisemitism, imperial and colonial entanglements"): **ask me** whether to balance it across all pages or drop it. Balancing is more honest.

**Other faith and question-page fixes**
- **`who-am-i`:** the FAQ contradicts its own cards.
- **`what-is-truth`:** stays neutral on al-Hallaj.
- **`i-am-that`:** add an Islam card, and stop the cards reading more into the texts than they say.
- **Loose translations:**
  - Guru Granth Sahib Ang 13 should read "Within all is the Light; You are that Light";
  - the Baha'i Gleanings LXXX quote needs an ellipsis;
  - name the Dhammapada 1 translator;
  - "aletheia means un-forgetting" is a claim, not a fact.
- **Scripture translations:** name which ones are used.
- **Bibliographies:** add them for Buddhism, Baha'i, Christianity, Islam, Cultures of the World, Ancient Cosmology (the Surya Siddhanta edition) and `am-i-connected`.
- **Ajivika:** hedge the opening ("if, as Basham argued…").
- **Buddhism:** Nalanda dates from the 5th century CE.
- **Cultures of the World:** the US made English official by Executive Order 14224 (2025).
- **Charvaka:** drop "a modern scientist" for Purandara.

**Ask the Owl pages**
- Footer: "checked against the sources above and the site pages linked in the text".
- Turmeric patent: granted 1995, revoked 1997 (also on `healing-traditions`).
- 14K gold is 58.3%.
- Rajaraja: about 1014.
- Solar: "7 m² per kW" is the tool's own assumption; MNRE advises about 10 m².
- Varanasi: "seven priests" isn't in the sources.
- Jatayu fights in sargas 50–51.
- The IPCC link label is mangled.
- `ask/index`: add topics from other faiths.

**Pilgrimage Atlas**
- A source for each site.
- Francis Xavier died on Shangchuan Island, not at sea.
- The 6th Dalai Lama was born at Urgyeling, near Tawang.
- The legend colours don't match the markers.
- The Andaman entry is wrongly tagged Hindu.
- Add Jewish and Baha'i sites, such as the Paradesi Synagogue and the Lotus Temple.

**Science and tools**
- **Microbiology:** plants are about 80% of Earth's biomass (Bar-On 2018), and decomposers recycle nutrients, not energy.
- **Water footprint:** fix the lentils claim.
- **Carbon footprint estimator:**
  - the EV factor is about 0.1 kg/km on India's grid;
  - its diet figures are unsourced, and `tools.html` calls them "published lifecycle studies";
  - the "2 t by 2030" target is unsourced.
- **Trees CO2:** its figures aren't in the cited sources, and bamboo is a grass.
- **World Economic Power:** credit Our World in Data; the 2047 default mixes nominal and real growth.
- **Building simulator:** cite ICE or IPCC for the carbon values.
- **Metallurgy:**
  - "nine thousand years" against c. 8700 BCE;
  - wootz is attested earlier than "the 16th century" (Kodumanal);
  - "led the world" is hype;
  - replace its Wikipedia sources.
- **Architectural Marvels:**
  - the study numbering skips and repeats;
  - Epidaurus is UNESCO 491;
  - the "Evidence & limits" notes read like editor's instructions;
  - "Ancient" covers buildings up to 1799;
  - **its 21 photos need creator and licence shown, and so do the 11 culture pages' photos (CC BY and BY-SA require it); the credits are in `assets/open-images/credits.json`.**
- **Healing Traditions:**
  - say "six AYUSH systems", not that homeopathy is traditional;
  - "a quarter of medicines from plants" is unsourced;
  - the black seed saying is a hadith (Sahih al-Bukhari);
  - replace its Wikipedia sources.
- **Ancient Water Engineering:** the sluice-inscription study is unnamed, and the CSE and ASI references link only to home pages.
- **Evaporative cooling tool:** check the input range where Stull's formula is valid.
- **Construction estimator:** its wastage setting works only in the tiles mode.
- **`tools.html`:** "original … exact" overclaims; about half the tools are modern estimators.
- **Sacred Calendar:** the festivals are mostly Hindu; add Islamic, Christian, Jain, Parsi, Jewish and Baha'i ones.

**Site-wide**
- **Placeholder text:** remove "Further development planned" (11 language pages), "being developed" (`classical-languages.html`) and "will be added" (`connections.html`).
- **Language page typos:** "Karnataka Rajyotsava" is in mixed scripts on the Kannada page, and the Pali page is missing ḷa.
- **Homepage search description:** "Free and private" should become "Free; your reading stays on your device".
- **Visitor badge:** label it "since Dec 2026".
- **"Did you know?" facts to soften or correct:**
  - edible honey in Egyptian tombs;
  - fungal networks;
  - a trillion smells;
  - Baikal's share of unfrozen *surface* fresh water;
  - a blue whale's heart is about 180 kg;
  - Sushruta's dating.

The full findings are in `audits/HOW_AUDIT_2026-12-19.md` (that session's own audit) and in the other audit's note, which I can paste again.

## 6. What to do next, in order

1. Run the Aryabhata fit, check the error report, and wire it into the calendar and the engine (section 4). Show me the error table.
2. Rewrite Hinduism and redirect Sanatana Dharma; fix the question pages and the faith balance (section 5, serious items).
3. Work through the rest of section 5.
4. Run all the checks and send me desktop and phone screenshots of the changed pages.
5. Ask me before putting anything on main.
6. **Later, new feature: an optional ambience button**, agreed with me on 20 December 2026. Never autoplay: browsers block it, and it drives visitors away and breaks accessibility (WCAG 1.4.2).
   - **The button:** a small 🎵 button in the header, **off by default**. It fades in quietly, remembers the choice in local storage across pages, and has a clear stop.
   - **A theme for each section:** a tanpura drone for Hinduism and Jyotish; a soft bell or flute for Buddhism and Jainism; the shabad style for Sikhism; a raga mood for the Music Lab; near-silence, with an occasional bell, for the Astrology Engine.
   - **Sound:** **made live in the browser with the Web Audio API**, like the World Music Lab's harmonium, so it is original, has no files to download and raises no copyright question. If recordings are ever used: only mine or ones with a clear free licence, credited; AI-made music is labelled as AI-made.
   - **Today (checked 20 December 2026):** no page plays music. The only sound is on the World Music Lab (`world-music-scales.html`), and only when a visitor taps: a harmonium made live in the browser, and 39 openly licensed Wikimedia Commons recordings in `assets/audio/world-music/`, each credited on its card.

## Update, 19 December 2026 (later the same day, another session)

- **Aryabhata 2026 fit improved.** The model now adds a slow change of eccentricity, node and mean-motion rate for each planet, and more mutual periodic pulls (Jupiter-Saturn, Mars with Jupiter and the Earth, Venus and Mercury with the Earth, and a Saturn-Uranus 1:3 term; Uranus enters only through that term, with fixed J2000 elements). Largest difference from the engine's Lahiri positions, 1600-3026 CE (1900-2100 in brackets): Sun 0.6' (0.6'), Moon 4.1' (2.1'), Mercury 1.4' (1.0'), Venus 1.2' (1.1'), Mars 3.7' (2.6'), Jupiter 2.0' (1.5'), Saturn 4.1' (1.5'), Rahu 0 (mean node). Re-run: `node scripts/aryabhata2026_fit.js` (about 8 minutes); it writes `prophecy/data/aryabhata2026_params.json` and `prophecy/js/aryabhata2026-params.js`.
- **Calendar:** new "Aryabhata 2026 mode" section (`#a26Mode`) under the Surya Siddhanta mode, with the nine grahas beside modern Lahiri positions, the error table, a range warning outside 1600-3026, and a plain account of the method. The method note now says three ways of reckoning.
- **Engine "Calculate by" option:** not built yet; waiting for the owner's answer on whether visitors should get the choice.
- **Hinduism:** hinduism.html corrected and sourced (all items in section 5 "Hinduism"), with a Sources section; sanatana-dharma.html is now a redirect to it, removed from sitemap.xml, and links (including scripts/build_ask_pages.py and the browser test route) point to /hinduism.html.
- **Question pages:** neutral framing ("Advaita teaches..."), FAQs match the cards, al-Hallaj neutral, Islam card added to i-am-that (13 traditions now), loose translations fixed, hype headings and the false language claims removed, citations added on am-i-connected. Home card line for "What is all this?" reworded.
- **Faith balance:** islam, christianity, bahai-faith and zoroastrianism expanded to a common outline with dates, a cited scripture quote and a bibliography; buddhism gets a Sources section, Müller's Dhammapada 1 and Nalanda from the 5th century; ancient-cosmology names Burgess and adds sources; cultures-of-the-world uses UN WPP 2024 and cites Executive Order 14224; ajivika opening hedged; charvaka's "modern scientist" line removed. Christianity's harms sentence left word for word, waiting on the owner.
- **Checks:** site audit passed; all 26 engine tests passed. Browser tests not run in this session (Playwright isn't installed here). sw.js cache raised to oow-v24.
- **Open questions for the owner:** the engine "Calculate by" option; Christianity's harms line; physiognomy's "wealth" verdicts; whether i-am-that keeps 13 traditions.
- **Later still (part 6):** the rest of section 5 is done: Ask pages (footer wording, turmeric patent 1995/1997, 14K gold 58.3%, Rajaraja to about 1014, solar roof area, Jatayu sargas 50-51, IPCC link labels; hub says Ask covers Hindu texts only so far), Pilgrimage Atlas (Xavier, Tawang, colours, Andaman retagged, Jewish and Bahá'í sites plus more Christian and Muslim sites, a Sources line on every card, now 76 sites), Sacred Calendar (24 festivals across all faiths with their date rules), science pages (biomass, energy pyramid, copper date, wootz, AYUSH, hadith, sluice study, Wikipedia links replaced), Architectural Marvels (renumbered, "Historic", Epidaurus 491, full photo credits) and the culture pages' photo credits, tools (EV factor tied to the grid, Scarborough 2014 diet figures, lentils, trees as assumptions, MNRE 10 m² roof, Stull range warning, wastage wording, honest intro), World Economic Power (OWID and Maddison credited, real-GDP base), building simulator source note, language-page placeholders and typos, home description, visits label "since Dec 2026", and 25 "Did you know?" facts softened or corrected. Site audit and all 26 engine tests passed again.


## Owner's decisions, 20 December 2026

1. **Engine:** the Aryabhata 2026 model only, for everyone (already so: `positions_by` = aryabhata2026; there is no visitor choice).
2. **Every faith page gets a similar balancing line.** Done: an "In history: achievements and harms" section, with named sources, on Hinduism, Buddhism, Jainism, Sikhism, Islam, Judaism, Zoroastrianism, Taoism, Confucianism, Sufism and the Baha'i Faith (Christianity already had one).
3. **Physiognomy, in the owner's words:** "should not have anything that the reference book should not say, but if the reference book has it then keep every rule, every verdict — don't synthesise and add anything imaginary or delete anything that actually exists in the reference literature."
   - **Done:** the 46 verdicts removed on 19 December are restored (332 verdicts), and the "Before you read" context box is kept.
   - **To do:**
     - Check every verdict against the books: Brihat Samhita 68 and 70 (Iyer 1884; text in `Nakshatra_Knowledge_Library/raw_sources/01_Brihat_Samhita.txt`), Garuda Purana 63–65 (Dutt 1908) and Skanda Purana, Kashi Khanda 37. Rules are in `prophecy/rules/samudrika/`.
     - Remove anything the books do not say.
     - Restore what was left out (the "What these pages leave out" list: life span and death, widowhood, intimate parts, crime and misconduct, and the books' own words "son" and "daughter" instead of "child"), giving each with its book and verse, as reference only, under the context box.
     - Update the "leave out" note to match.
4. **I am That:** keep as it is (13 traditions).
5. **All additions and deletions strictly under HOW.**
