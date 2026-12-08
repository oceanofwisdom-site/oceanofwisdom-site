# Rule library audit

Status of the core rule library before the questionnaire is designed.

**Reading list status (2026-12-07):** all 39 books on the list are done (100%). Book 31 (Raman, How to Judge a Horoscope Vol II) was supplied by the owner as a PDF.

## 1. Rules not yet checked against a book

| Item | Status | Why |
|---|---|---|
| Chinese: elements cycle, branches and hidden stems, Ten Gods, clashes and combinations, Tong Shu day officers | standard | The only English BaZi text (Joey Yap, 2005) shows these as tables that were lost in the scan; no classical text is available in English. |
| Arab: Lot of Spirit | standard | Al-Biruni lists many lots; the Lot of Spirit passage was not found in the scan. |
| Western: planet meanings; Ptolemy's terms | standard | Lilly's planet chapters and term table are only partly legible. |
| Nadi: thumb pattern types (loop, whorl, arch) | standard | Fingerprint classification, not a Nadi text; Nadi itself is explainer-only. |
| Lo Shu grid, Kua number, destiny number (bhagyank), personal years | popular | Modern methods with no classical book; the report labels them as modern. |
| "Sade Sati" and related Saturn names; Chandrashtama | popular | Widely used names, not in BPHS or Phaladeepika as such; labelled. |
| Weight given to slow and fast transits per time window | engine-design | Not a rule from any book; an engine choice, labelled as such. |

## 2. Books downloaded but not yet used

None. Every downloaded book has now been read for the products (see section 7 for each book's entry):

| Book | Where it is used |
|---|---|
| Brihat Jataka (Iyer 1885; Suryanarain Rao 1919) | parashara/brihat_jataka.json and cross-checks throughout |
| Jataka Parijata (1932) | parashara/jataka_parijata.json |
| "What the Stars Foretell: Transits, Gochara and Ashtakavarga" | Ashtakavarga table check (parashara/ashtakavarga.json); its transit chapter compiles Brihat Samhita, Phaladeepika and Brihat Jataka, all stored |
| Simmonite, Prognostications on Revolutions | western/solar_return.json |
| Cheiro, Palmistry for All | read with Language of the Hand (samudrika/palmistry_cheiro.json) |
| Ptolemy's Tetrabiblos | western/core.json and western/synastry.json |

## 3. BPHS chapters referenced by the rules but not yet written into the library

Many verified rules depend on terms the library does not yet define. Without these the engine would have to guess, so they must be added before the engine is built:

| Term used in rules | Needed from | Status |
|---|---|---|
| "strong / weak / endowed with strength" (BPHS 47, 52–60, 41; Jaimini) | BPHS ch. 7 (Vimshopaka strength) | **done** — parashara/definitions.json |
| "combust" | BPHS ch. 7 translator's table | **done** |
| "own navamsa / exalted navamsa / benefic navamsa / own varga" | BPHS ch. 6 (all sixteen divisional charts) | **done** |
| Avasthas | BPHS ch. 45 (four schemes) | **done** |
| "defeated in planetary war" | BPHS 27.20 and translator's note | **done** (school choice) |
| Ashtakavarga transit strength | BPHS ch. 66–72, Brihat Jataka IX | **done** — parashara/ashtakavarga.json |

## 4. Design gaps (no book covers these; they are engine decisions) - all decided

Update: all seven are now decided in decisions.json (life areas, time windows, synthesis, birth-time certainty, gender policy, high latitudes, time and place).

1. **Synthesis:** no rule yet says how the eight traditions combine into one forecast (how agreement is counted, how disagreements are shown, how each tradition is weighted).
2. **Common life areas:** each tradition names areas differently; a single list (career, money, relationships, health, family, learning, travel, spirituality) and a mapping from every rule's area to it is needed.
3. **Time windows:** which methods feed tomorrow, 7, 30, 180 and 365 days.
4. **Unknown or uncertain birth time:** lagna, houses, KP cusps and BaZi hour pillar depend on it; a fallback is needed (e.g. Moon-sign chart, and a confidence note).
5. **Gender-specific rules** (Samudrika, BaZi luck direction, which hand to read): a policy for visitors who do not identify as male or female.
6. **High latitudes:** Placidus cusps fail above about 66°; a fallback house system is needed for KP and Western there.
7. **Historical time zones and daylight saving** for the birthplace.

## 5. Disagreements already settled (school choices)

Recorded in the files with both versions and the reason: ayanamsa per system; whole-sign vs Placidus; Rahu/Ketu transits (Phaladeepika vs Muhurta Chintamani); Chandra bala (classical vs Raman); dasha balance (BPHS time vs modern arc); 7 vs 8 chara karakas; chara dasha method; firdaria node placement (settled by Al-Biruni); which hand to read (Brihat Samhita vs Cheiro); Rahu's numerology planet (Indian vs Cheiro); KP marriage negation printed as 4, 6, 10 once; luck-pillar start-age rounding.

## 6. Cross-check with Brihat Jataka and Jataka Parijata

- Lunar yogas (Adhi, Sunapha, Anapha, Durudhara, Kemadruma): agree with BPHS; Kemadruma's cancellation recorded in both forms; Adhi's seven grades added.
- Gaja Kesari: Jataka Parijata VII.116 gives the basic form (Jupiter in a kendra from the Moon); the earlier exclusion was corrected, with BPHS's stricter form kept as the full yoga.
- Budha-Aditya and Chandra-Mangala: absent from BPHS, Phaladeepika, Brihat Jataka and Jataka Parijata; now stored from Raman's Three Hundred Important Combinations with the label 'popular yoga' (yogas.json raman_300_combinations).
- Raja yogas: Brihat Jataka XI adds the Yavana school's exaltation-based yogas, recorded as a separate school.
- Dashas: Jataka Parijata XVIII.6 and 14 confirm BPHS 47.5–6 and add the dasha-start chart; Brihat Jataka VIII uses a different natal dasha (not used).
- Ashtakavarga: Brihat Jataka IX settles the Moon's table where the BPHS print differs; the two books mark favourable places in opposite ways (dots vs lines), so the library stores favourable places explicitly.

## 7. Lower-priority chapters added

- BPHS 62–63 (sookshma and prana dashas): `parashara/sookshma_prana.json`, 81 + 81 pairs. Santhanam's scan omits 63.56–62; read in the second BPHS copy (63.57 partly unreadable, noted). Used only for 'tomorrow' with an exact birth time.
- Cheiro's minor lines (health line, via lasciva, line of intuition, Girdle of Venus, Ring of Saturn, bracelets, marriage and children lines): added to `samudrika/palmistry_cheiro.json`. His readings of a spouse's or child's death, and his shortened-life readings, are recorded as `not_predicted`; the sex of children is not predicted.
- Phaladeepika V (profession) cross-checked with Brihat Jataka X: `parashara/profession.json`. Both agree on the method; crime and moral-verdict occupations are left out.
- Test fix: the bhava-lord death-word check had a doubled backslash and could never fail; corrected, and it caught one placeholder text (8th lord in the 8th), now blanked.
- Simmonite's solar-return aphorisms 1–126: `western/solar_return.json` — method, angles, planets in return houses, and a 140-cell grid (birth lord of house X in return house Y). The scan's planet symbols are garbled, so symbol-dependent variants are not used; aphorisms 127 onward (Uranus and aspects) are not used; deaths and sexual-conduct verdicts are left out.
- Kakshya (one-eighth-sign) Ashtakavarga timing: found later in Phaladeepika XXIII.16–19 (the earlier search missed it because the translation never uses the word 'kakshya'); now in ashtakavarga.json.
- Planets in the twelve houses (a gap: the library had house lords but no planet placements): `parashara/planets_in_houses.json` from Phaladeepika VIII (108 placements), cross-checked with Brihat Jataka XX, whose dignity scale (XX.11: exalted 100%, moolatrikona 75%, own 50%, friend 25%, enemy under 25%, debilitated or combust 0) is now an engine rule. Life span, family deaths and character/sexual verdicts are left out.
- Two-planet conjunctions and the Moon by sign and navamsa under aspect: `parashara/conjunctions.json` from Phaladeepika XVIII (21 pairs, 72 + 42 cells). Crime, character and sexual verdicts keep their polarity but no wording.
- Phaladeepika XVII ('Exit from the World', 28 slokas): entirely transits that time death; studied, never used.
- How to judge a house: `parashara/bhava_judgment.json` from Phaladeepika XV (strengthening and weakening conditions, difficult dashas, dual lordship, bhava sandhi, karakas, bhavat-bhavam). The house karakas already in foundation.json match XV.17 exactly (now tested).

## 8. Whole books now read chapter by chapter

- **BPHS**, **Phaladeepika** and **Brihat Jataka**: every chapter is now in the library. Life span, death, the death of relatives and verdict slokas are kept in `reference_only/` (`report_use: never`) so the library is complete; they are never reported (tests 22 and 30).
- **Jataka Parijata** (all 18 adhyayas): `parashara/jataka_parijata.json` holds what is new and records agreement or difference with the books already stored; `reference_only/jataka_parijata_longevity.json` holds IV (early death), V (length of life), VA (exit from the world) and the death slokas of other chapters; verdicts are added to `reference_only/omitted_verdicts.json`.
  - New to the library: illnesses by planet (II.75–83); illness combinations (VI, XI, XII); 3-, 4- and 5-planet conjunctions (VIII; Phaladeepika only says 'combine the pairs'); birth-time traits from year, season, month, tithi, weekday, nitya yoga, karana and vela (IX); ashtakavarga uses for study, children and the home (X); house rules for houses 1–12 (XI–XV); Amsavatara yoga; a third opinion on 48 Vimshottari bhuktis (XVIII).
  - Cross-checks that agree: sign and planet basics, aspects, dig bala, friendships, house karakas (II.51 = Phaladeepika XV.17), the kakshya order (X.34 is Phaladeepika XXIII's order read the other way), Kalachakra years, mahapurusha, lunar and nabhasa yogas, Vimshottari order and years.
  - Differences stored with both versions: Parvata yoga (JP: 6th and 8th empty; BPHS: 7th and 8th), Kahala (JP uses the 9th lord), Harihara Brahma (JP names the planets), Sarada and Kalanidhi (JP adds a second form). The library keeps BPHS.
  - The 1932 scan is poor in places; illegible slokas are listed as such and nothing was filled in from memory except standard values flagged in the file (e.g. naisargika Saturn 50).

## 9. Reading list to reach a complete library (agreed 2026-12-07)

Scope: the SLOW report and the two-person match (marriage and business; decisions.json `products`). S = SLOW, M = marriage, B = business. Status is updated as each book is finished.

A. Downloaded, to finish
1. Muhurta Chintamani (1954) — M, B, S
2. Raman, Muhurtha (1948) — M, B
3. KP Reader IV (marriage) — M
4. KP Reader VI (horary) — M, B
5–8. KP Vol I (Reader I), Readers II, III, V — S
9. Gaud, Nakshatra Jyotish (Hindi, KP) — S
10. Meena, Nadi Jyothisha (2 files) — S
11. Jaimini Sutras (1911, 1949) — S, M
12. Murthy, Introduction to Jaimini — S
13. Lilly, Christian Astrology — M, B, S
14. Ptolemy, Tetrabiblos — M, S
15. Al-Biruni, Book of Instruction — M, S
16. Simmonite, aphorisms 127 onward — S
17. Brihat Samhita, remaining chapters — S, M
18. Cheiro, Language of the Hand — M, S
19. Cheiro, Palmistry for All — M, S
20. Cheiro, Book of Numbers — M, B
21. Sariraka Sastra — S, M
22. BaZi: The Destiny Code — M, B, S

B. New
23. Kalaprakasika — M
24. Saravali — M, S
25. Uttara Kalamrita — M, S
26. Sarvartha Chintamani — M, S
27. Jataka Desha Marga — M, S
28. Prasna Marga — M, B
29. Hora Sara — S, M
30. Bhavartha Ratnakara — S, M
31. Raman, How to Judge a Horoscope Vol II — M, B
32. Alan Leo, How to Judge a Nativity — M, B
33. Sepharial, New Manual of Astrology — M, B
(Added: B. Suryanarain Rao, Stri Jataka or Female Horoscopy, 1931 — M)
34. Sepharial, The Kabala of Numbers — M, B
35. Benham, The Laws of Scientific Hand Reading — M, S
36. Joey Yap, BaZi: The Destiny Code Revealed (if available) — M, B

C. Added: Nakshatra Knowledge Library (2026-12-07)
37. Raj Kumar, Role of Nakshatra in Astrology (2013) — S, M
38. N.V.R.A. Raja, Significance of Nakshatras (Stellar) in Jyothisha — S, M
39. Deepak Vishwanathan, Secrets of Nakshatras (2016) — S
(The library's other two sources are already on the list or in the foundation: Brihat Jataka XVI (foundation, Iyer 1885) and Brihat Samhita XCVIII, XCIX and CI (part of book 17).)

Done / in progress
- 1 Muhurta Chintamani (Sanskrit with the Piyushadhara commentary; no English translation is available): marriage-matching verses VI.21–36 done (match/marriage_kuta.json). For the electional chapters Raman's English Muhurtha (book 2), which follows MC section by section, was used, and MC itself was read for the business verses (buying, selling, shop-opening, lending: II.24, II.27, II.56–57) and the vishaghati verses I.48–49, settling two conflicts (muhurta/raman_muhurtha.json mc_crosscheck). The samskara, coronation, vastu and war sections were not read verse by verse (outside the products).
- 2 Raman, Muhurtha (1948): done - chapter IX (marriage; pages 78–81 and 94–97 missing from the scan, filled from KP IV), chapter III (tara and chandra bala, timing.json), and chapters II, IV–VI, X–XVII (muhurta/raman_muhurtha.json): general rules, lagna and star tyajya, the 21 great faults with their antidotes, siddha and amrita-siddha yogas, and elections for buying and selling for business, lending, borrowing, staff, business journeys, travel, study, land, house entry, lawsuits and elective medical dates. Chapters VII–VIII (birth ceremonies) and XIII (farming) were read and not transcribed (outside the products). His star tyajya times differ from Phaladeepika for four stars (recorded).
- 3 KP Reader IV: done — marriage rules, Kuja dosha, partner description, divorce, second marriage, affair tendencies (kp/reader_iv_marriage.json; poruthams in match/marriage_kuta.json); children rules extracted; worked examples not stored.
- 5–8 KP Vol I and Readers II, III, V: done. Vol I (casting, Placidus, ayanamsa table) was already in kp/core.json; Reader III's predictive rules - star-and-sub benefic test, ascendant and 2nd-cusp sub-lord readings, finance, debts and their causes, promotion, transfer, study type, property - in kp/reader_iii_predictive.json (its death and longevity chapters are not reproduced); Reader V's transit-trigger principles and KP personal elections by house group in kp/reader_v_transit.json (gambling timing not used); Reader II's love-and-marriage temperament by rising sign in kp/reader_ii_signs.json (four signs not separable in the OCR); its sign, house and planet lists repeat stored material.
- 9 Gaud (Hindi KP): used to check kp/core.json (see its availability note); its rules are the same KP rules already stored.
- 10 Meena, Nadi Jyothisha (Part One): ch. III done - the nature a planet takes from its star lord (planet by planet), Meena's dignity-override examples, and good star placements for each lagna (nadi/meena_stellar.json); ch. I–II (basics) repeat stored material; ch. IV (bhava judgment by Jeeva and Sarira) overlaps the Jeeva–Deha rule in the Nakshatra library; Part Two ch. I–II done (results of each planet in each star group, the pada-quarter dasha rule, guna timing, sookshma gochara; event-dating rules recorded, not used); Part Three done for the products (7th-house cases, the Kuja dosha note in match/marriage_kuta.json kuja_dosha_Meena, the dwadasamsa topic list; its 81 dasha-bhukti lists agree with Phaladeepika and BPHS and are not stored again). Part Two's yoga chapters restate classical yogas already stored, and add the stellar exchange (each planet in the other's star) and the rule that a yoga is spoiled when its planets sit in the 8th lord's star (nadi/meena_stellar.json stellar_yogas_part_two).
- 4 KP Reader VI: done — business partnership (have a partner, continue or break, manner of parting), love affairs, second marriage, fidelity, cusp-by-sign tables for appearance, character, health, money and romance (kp/reader_vi_horary.json); the question-chart method itself is not used.
- 23 Kalaprakasika (1917): done — chapter XIII poruthams checked against KP and Raman (match/marriage_kuta.json kalaprakasika_check); electional rules, daily bad periods, weekday–star yogas, personal month and day indicators, activity star lists and wedding-date rules (muhurta/kalaprakasika.json); XV (puberty) and wedding-chart verdicts kept as omitted verdicts.
- 25 Uttara Kalamrita (P.S. Sastri): done — yogas and bhava rules, Indu lagna, viparita raja yoga, marriage by upapada and darapada, the full house and planet karakatva lists, dasha effects, Rahu–Ketu rules, mutual periods incl. the Jupiter–Venus separation rule (parashara/uttara_kalamrita.json); question charts, rites and Dharma-shastra customs recorded but not used.
- 26 Sarvartha Chintamani: done — chapters I–III from the 1899 English, chapters 3–9 and 13–16 from the Sanskrit–Hindi edition (parashara/sarvartha_chintamani.json): the 7th-house chapter (fidelity, partner character, remarriage, in-laws, fortune after marriage) for the match; houses 2–12 with illness combinations; the nine dasha states and Rahu/Ketu dasha results. Longevity chapters 10–12 are reference only; the planet-by-planet dasha sentences of chapters 13–15 follow one uniform pattern and are recorded as a pattern, not line by line.
- 32 Alan Leo, How to Judge a Nativity (1928): marriage, partnership and two-chart comparison chapters done (western/synastry.json); the natal chapters (signs, houses, aspect compendium) were not transcribed — the Western natal layer uses Ptolemy and Lilly.
- 33 Sepharial: 'New Manual of Astrology' is not on archive.org; his 'Astrology: How to Make and Read Your Own Horoscope' (Gutenberg) used instead — marriage and friends-and-enemies chapters done (western/synastry.json sepharial); natal chapters overlap Ptolemy and Lilly and were not transcribed.
- (Added) Stri Jataka (Rao 1931): studied; scan unusable (merged columns); topics already stored.
- 34 Sepharial, The Kabala of Numbers (1920): done - planet numbers (positive and negative), astronomical date, Square of Three (planetary square, digit meanings with the printed off-by-one error corrected, 'conjunctions', fortunate dates), key number by date and by planetary day, hour and minute, and the stated number sympathies (numerology/sepharial_kabala.json). His promised sympathy table is not printed and his 9-5 statements contradict each other, so only the stated pairs are scored. Name kabala (Hebrew letters) studied, not used.
- 37–39 Nakshatra Knowledge Library (Nakshatra_Knowledge_Library/; engine file nakshatra/core.json, generated from the same data and tested - 27 stars, 108 padas, gana and nadi checked against MC): Brihat Jataka XVI (Iyer 1885), Brihat Samhita XCVIII and CI (Sastri 1946), Raj Kumar (2013), N.V.R.A. Raja and Deepak Vishwanathan (2016), compiled into a master principles file and four files covering all 27 stars (attributes, classical results, if-then rules, padas, remedies). Death, lifespan and family-loss material is not reproduced.
- 35 Benham, The Laws of Scientific Hand Reading (1900): done for the products - the seven mount types (character, work, marriage habits, health tendencies), heart-line affection rules, lines of affection (constancy, convenience marriage, fork and tassel divorce risk factors, relatives' interference), lines of influence (the spouse line at 20-30, estrangement, Benham's confirmed divorce combination) and the Girdle of Venus (samudrika/benham.json). His death and short-life readings are not reproduced. Skin, nails, colour and finger chapters overlap Cheiro (palmistry_cheiro.json) and were not transcribed.
- 11–12 Jaimini: the 1949 scan is unreadable and the '1911' item is the Mimamsa Sutras, so B. Suryanarain Rao's English Jaiminisutras (1955 edition, Adhyayas 1–2) was found and read: Adhyaya 1 checked against the BPHS Jaimini chapters already stored, with the differences recorded (jaimini/core.json sutras_check_1955); Adhyaya 2 (longevity and death timing) not used. B.V. Raman's Studies in Jaimini Astrology added marriage, character and chara-dasha rules (jaimini/core.json raman_studies). Murthy's Introduction was already used for the karakas and chara dasha.
- 20 Cheiro, Book of Numbers: done - the birth number, Chaldean letters, compound numbers, friendly numbers, days and colours were already stored; added the Sun-sign number periods, the 1-2, 1-4, 4-8 and 2-8 partnership advice, health tendencies by number with guard months and change years, and fortunate places (numerology/core.json cheiro_additions). Horse-racing and example chapters not used.
- 18–19 Cheiro, Language of the Hand (and Palmistry for All, which duplicates it): done - hand types, mounts, main and minor lines, thumb and signs were already stored; added 18 heart-line options (devotion, jealousy, flirtation, coldness), joints, fingers, palm, nails (character and health), line of Mars, head line by hand type, great triangle and quadrangle, and travel lines (samudrika/palmistry_cheiro.json). Part III (suicide, murder, insanity) and 'hands of nations' not used.
- 16 Simmonite, aphorisms 127–184: done - transits of Uranus, Saturn, Jupiter, Mars, Venus, Mercury and the Moon over natal planets within the solar-return year (western/solar_return.json transits_127_184); the garbled planet symbols were decoded from Simmonite's fixed order and checked against the meanings; death and sexual-conduct lines left out. The eclipse list for 1858–1880 is not used.
- 13 Lilly, Christian Astrology: done for the products - Book I (planets, dignities) in western/core.json; Book III's manners, riches, profession, health (with eyes, ears, speech, teeth) in western/lilly_natal.json and its seventh-house marriage chapters in western/lilly_marriage.json; Book II's horary marriage and partnership rules recorded there (not used - question charts). Book III's chapters on siblings, parents, children, travel and religion repeat Vedic house topics and were not transcribed; the death chapters are not used.
- 14 Ptolemy, Tetrabiblos: done for the products - Books I and IV (wealth, rank, employment, travel, ages) were already in western/core.json; added III.18 quality of mind (western/core.json natal_predictions.mind_III18), IV.7 friends and enemies between two charts and IV.5 couple concord (western/synastry.json ptolemy). Book II (mundane, eclipses, weather) is outside the products; III.11–15 and IV.9 (life span, death) are never used; III.17 bodily diseases overlap Lilly's health chapter (western/lilly_natal.json).
- 15 Al-Biruni, Book of Instruction: done for the products - planet natures, firdaria, profections, solar return, the Lots of Fortune and Spirit were already in arab/core.json; added the Hermetic Lots of Marriage (the scan's lot table is partly illegible - recorded as standard), §355 marriage signs, and the 7th-house significations. Its astronomy, geography and calendar chapters are outside the products; the planet character lists (§§ on manners) repeat Ptolemy and Lilly.
- 21 Sariraka Sastra (Ayer 1960): done for the products (chapters VI–VIII; I–V not transcribed) - the palm regions and principal lines were already stored; added the Mahi line, the Jaya (spouse) lines, Jyotsni and Pati (samudrika/sariraka.json). The remaining rekhas need the book's diagrams; gestures, breath and varna chapters cannot be read from a photo; longevity and death-of-relative lines are not used.
- 22 and 36 Joey Yap, BaZi: The Destiny Code (2005) and The Destiny Code Revealed (Book 2): done - book 1's fundamentals were already in chinese/bazi.json; added its wealth (ch. 8) and relationship chapters (ch. 9: Peach Blossom, Spouse Palace, spouse star, clashes to the Spouse Palace); book 2 (found on archive.org this session) added stem and directional combinations, punishments, harms and destructions with their meanings (chinese/bazi.json interactions_extended). Both are modern and in copyright - paraphrased; the branch tables are images lost in the scan, so the standard lists are used.
- 30 Bhavartha Ratnakara (Raman 1947, found this session): done - chapters I (yogas for each lagna), II (wealth, poverty, learning, speech), IV (conveyances, fortune, children), V (diseases), VI (seventh house), VIII (fortunate combinations), IX (raja yogas), XI (dasha results), XII (ordinary combinations) and XIII (malika yogas, motion) in parashara/bhavartha_ratnakara.json; VII (longevity) and X (death) not used. The scan's stanza numbering is partly garbled, so a few rules are marked 'as printed'.
- 17 Brihat Samhita (Sastri & Bhat 1946; all 106 chapters checked against the products): done - used: LXVIII and LXX (men's and women's features; samudrika/core.json), XCVIII, XCIX and CI (nakshatra library), LII (moles and marks, a later addition per the translators; samudrika/bphs_81_82.json brihat_samhita_LII), CIII (planets in the wedding chart; muhurta/raman_muhurtha.json brihat_samhita_CIII_wedding_chart), CIV (transits; agrees with Prasna Marga XXII and Phaladeepika XXVI), LXXX-LXXXIII (gem soundness, added to the opt-in remedies caution; parashara/remedies_bphs.json). LXIX (the five great men) repeats BPHS 75 (bphs_75_79.json). Not used, as outside the products: I-L (astronomy, planets in mundane astrology, weather, rain, earthquakes, meteors, prices, royal rites), LIII-LXVII (architecture, water-finding, trees, temples, idols, animals), LXXI-LXXIX and LXXXIV-XCVII (omens, perfumes, couches, lamps, tooth-sticks, bird and animal omens and their fruition times), C (karanas, already in the muhurta files), CII and CV-CVII.
- 27 Jataka Desa Marga (Putumana Somayaji; Hindi commentary 'Chandrika' by G.K. Ojha, found this session; read in the Sanskrit and Hindi): done for the products - ch. 8 yogas not already stored (Pushkala, the JDM Shankha and Lakshmi variants, illness tendencies; yogas.json jataka_desa_marga_8); ch. 9 Ashtakavarga uses (timing by planet, people by Moon sign, speech from Mercury's chart, life thirds; ashtakavarga.json); ch. 10 house judgment additions and timing (bhava_judgment.json; conflict with Phaladeepika XV.1 on malefic lords recorded); ch. 12 dasha notes (dasha_systems.json); ch. 13 spouse (marriage_phaladeepika.json); ch. 14 compatibility with its own friendship table and bird grouping recorded as school-choice conflicts (match/marriage_kuta.json); ch. 15-16 children (children_phaladeepika.json); ch. 17 miscellany (wealth, contentment, health, life thirds, fortune, learning; bhava_judgment.json). Ch. 11 (transits) repeats Phaladeepika XXVI. Not used: ch. 2-7 (conception, infant danger, lifespan, death timing).
- 31 Raman (with Gayatri Devi Vasudev), How to Judge a Horoscope Vol II (houses 7-12; 4th ed. 1992, reprint 2003; supplied by the owner as a PDF - not on archive.org): done - parashara/raman_how_to_judge_ii.json holds, for each of houses 7 to 12, the lord in the twelve houses, the main combinations, planets in the house, dasha results and timing; plus marriage timing and Raman's Venus-Mars observations (7th), foreign travel and pilgrimage (9th), the method for finding the profession, careers by navamsa dispositor, sign element and strong sign, Atmakaraka careers, raja yogas and neechabhanga (10th), sources of gains (11th), spending, debts and the karaka-in-the-12th dictum (12th). match/marriage_kuta.json gains Raman's kuja dosha units table with its matching thresholds and his cross-chart harmony rules. Not used: longevity and death (most of the 8th-house chapter), the death of relatives or partners, widowhood, crime, imprisonment, sexual verdicts and after-death states. Test section 41 checks the file. The book is in copyright: rules are paraphrased and the text is not stored in the repository.
- 28 Prasna Marga (tr. Raman, both volumes, found this session): done for the products - the book is a horary (prasna) manual, so only its birth-chart chapters apply. XXI (23 sources of marriage agreement, priorities, the love-first rule, vedha, rajju, aya-vyaya; match/marriage_kuta.json prasna_marga_XXI); XX (the spouse and marriage in the birth chart: nature, faithfulness and multiple-marriage factors as risk factors, partner signs, timing; parashara/marriage_phaladeepika.json prasna_marga_XX); XIX (children in the birth chart: beeja/kshetra, promise, delay, parent-child bond, timing; children_phaladeepika.json prasna_marga_XIX); XXII (transits: agrees with Phaladeepika XXVI except Mars and Saturn in the 10th; vedha scan misprints noted; remedies opt-in; gochara_effects.json prasna_marga_XXII); XXX (Nashta Jataka: considered and not used for visitors without a birth time; decisions.json birth_time.unknown). Not used: I-XVI (astrologer's procedure, omens, ashtamangala, death timing, diseases by query, deity anger, curses, spirits, sorcery), XVII-XVIII (marriage and children by query), XXIII (karma-vipaka expiations), XXIV-XXIX and XXXI-XXXII (deities, rain, wells, meals, lost objects, dreams). Every death, widowhood and child-loss line is excluded (test section 39).
- 29 Hora Sara of Prithuyasas (Sastri 1949, found this session): done for the products - Adhyaya XXVIII (results of birth in each nakshatra) added to the Nakshatra Knowledge Library and nakshatra/core.json as a third classical source; XXV (women's charts) cross-checked against Brihat Jataka and Saravali with three partner rules added (parashara/women_charts.json hora_sara_25); XXII (profession) agrees with Brihat Jataka X (profession.json). The remaining chapters (signs, planets, strength, yogas, bhavas, conjunctions, ashtakavarga, dashas) follow Brihat Jataka and the dasha texts already stored and were not transcribed verse by verse; arishta, longevity and death chapters are not used.
- 24 Saravali (Kalyana Varma): done - first read in the Sanskrit 1907 edition (ch. 45 women, ch. 30 planets in houses); then an English translation (R. Santhanam; archive.org KalyanaVarmasSaravali_201707, found this session - the earlier Santhanam upload had unusable OCR) was read in full. Added: ch. 16-19 fill the 28 multi-planet conjunctions illegible in the Jataka Parijata scan (conjunctions.json saravali_16_19_fill); ch. 22, 25-29 each planet in each sign with the results of every aspect (planets_in_signs.json saravali_22_29; the Moon's ch. 23-24 repeat BJ and JP); ch. 31 pairs in kendras; ch. 32 ninth house and ch. 34 houses and worldly affairs (houses_detail.json); ch. 33 tenth house and profession (profession.json); ch. 35 raja-yoga rules and ch. 39 their obstructions (yogas.json); ch. 36 rays (shadbala.json, school-choice); ch. 38 constitution (diseases.json); ch. 42 sub-periods cross-checked with Phaladeepika XXI (40 of 42 agree; 2 conflicts recorded) and ch. 43-44 dasha antidote (dasha_effects.json); ch. 45 dignities (planets_in_signs.json); ch. 53 Ashtakavarga tables cross-checked (54 of 56 rows identical; two translation slips) and ch. 54 natal bindu results (ashtakavarga.json). Repeats of stored texts: ch. 1-7 and 13-14, 20-21, 37, 41 (BJ, BPHS, Phaladeepika, JP). Recorded, not used: ch. 49-51 (appearance by hora, decanate and navamsa; needs an exact birth time and is mostly verdicts). Not used: ch. 8-12 (conception, infant danger), 40 and 47 (longevity, death), 48 and 52 (lost horoscopy), 55 (non-human births). Test section 40 checks the new tables.

## 8. Section D - Tier 1 books from the owner's repository (github.com/ayushman1024/astrology-books-database)

Approved by the owner on 2026-12-07. Each book is fetched alone; rules are paraphrased and no text is stored.

40. Raman, How to Judge a Horoscope Vol I - done
41. K.N. Rao, Astrology and Timing of Marriage - done
42. Timing of Events: Crux of Vedic Astrology I and II, with K.N. Rao's Learn Successful Predictive Techniques - done
43. Raman, Graha and Bhava Balas - done
44. Jataka Chandrika (tr. Suryanarain Rao, 1900) - done
45. Raman, Three Hundred Important Combinations - done

- 40 Raman, How to Judge a Horoscope Vol I (houses 1-6; 11th ed. 1991): done - parashara/raman_how_to_judge_i.json: Raman's functional benefics, malefics and neutrals for each Lagna (cross-checked with BPHS 34: one contradiction, Mars for Aquarius, recorded; BPHS stays primary), yogakarakas and raja-yoga pairs, and for houses 1 to 6 the lord in the twelve houses, combinations, planets in the house and dasha results; also build and life phases (1st), sources of money and Arudha Lagna (2nd), courage and siblings (3rd), education fields, vehicles and the mother (4th), emotional nature by the 5th sign and children (5th), rivals, disease by planet and Raman's medical-astrology notes (6th). Not used: longevity, death of relatives or children, years of illness, imprisonment. Test section 42.
- 41 Astrology and Timing of Marriage (K.N. Rao's research team, Vani 2008; scanned copy, OCR'd with Tesseract): done - parashara/marriage_timing_knrao.json: the eight dasha and transit parameters (including Rao's double transit and the Vivah Saham), the team's further observations with their success rates, the conditional dashas and when each applies, the results on 218 marriages (six or more parameters in 85.8%), the study's limits (married people only, no control years) and the engine's window scoring. The 50 case studies and 150 tabulated charts were not transcribed.
- 42 Sanjay Rath, Crux of Vedic Astrology: Timing of Events I-II, and K.N. Rao, Learn Successful Predictive Techniques: done - parashara/timing_rath_knrao.json: rules for choosing and trusting the dasha (Moon in the 8th/12th lowers confidence; kendradi dasha recorded), Sudarshan progression of Jupiter and Saturn, the Tajaka sahams (school-choice; death and adultery sahams excluded), badhaka table, argala and co-operator summaries, divisional-chart areas and the D10 houses, the Kunda birth-time check, Rath's career, wealth (sources by house) and marriage (upapada, darapada) rules, and Rao's Saturn-Venus caution. Narayana dasa is used throughout TOE but its calculation is in Rath's Jaimini Upadesa Sutras (Tier 2) - pending. Not used: ch. III longevity and all death-timing methods. Rao's book is mostly case histories and memoir; only its stated rules are kept.
- 43 Raman, Graha and Bhava Balas (13th ed. 1992): done - parashara/shadbala.json raman_graha_bhava_balas: residential strength of planets within a house (midpoint full, junction nil), Raman's conventions (Sun and Moon cheshta, Mercury as benefic for house aspects), his strength thresholds in rupas (the Sun at 5 against BPHS 6.5 recorded as school-choice), and his worked 'Standard Horoscope' as an engine test vector: inputs, all six components, totals in virupas and rupas, Ishta and Kashta recomputed from the stated formula (four printed slips noted) and the twelve house strengths. The calculation chapters (ahargana, mean motions, sighrochcha tables) restate BPHS 27 and are not needed with a modern ephemeris. Test section 43 checks the component totals.
- 44 Jataka Chandrika (Laghu Parashari), tr. Suryanarain Rao 1900 (scanned; OCR'd with Tesseract): done - parashara/yogas.json functional_nature.laghu_parashari_jataka_chandrika. Its aspects, functional-nature rules and per-Lagna lists agree with BPHS 34; added its dasha refinements (a malefic dasha between two yogakaraka dashas, dusthana lords joined with raja-yoga planets, nodes in kendras or trikonas with trine or kendra lords, raja-bhanga by the 8th or 11th lord, the Venus-Saturn inversion) and the translator's note on the corrupt Cancer reading. Not used: the maraka and 'who kills' verses.
- 45 Raman, Three Hundred Important Combinations: done - yogas.json raman_300_combinations: Raman's yoga-interpretation method (unit scoring of the yoga planets, shadbala decides which planet delivers in its dasha, residential strength decides how much), his full 12-Lagna functional-nature matrix (compared with his own How to Judge Vol I table and BPHS 34), and the yogas the library lacked: Budha-Aditya and Chandra-Mangala (labelled 'popular yoga'), with Kemadruma cancellation confirmed. The ~300 yoga definitions come from classical texts already stored; they were parsed (162 readable entries in the OCR layer) and checked, not re-transcribed.

**Tier 1 complete (books 40-45).**

## 9. Section E - Tier 2 books from the owner's repository

Approved by the owner on 2026-12-07 ("Continue with Tier 2, Jaimini books first"). Same rules as Section D: one book at a time, paraphrased, no text stored.

Numbering follows the 63-book count agreed with the owner (Jaimini counted as four books).

46. Iranganti Rangacharya, A Manual of Jaimini Astrology - done
47. B. Suryanarain Rao, Jaiminisutras complete (Adhyaya 1 Pada 3 sutras 22-44 added) - done
48. K.N. Rao, chara dasha (article, with Gary Gomes's article from Rao's teaching) - done
49. Sanjay Rath, Jaimini Maharishi's Upadesa Sutras - blocked: the repository copy is a 9-page preview
50. R.G. Rao, Bhrigu Nandi Nadi - done
51. Bhrigu Saral Paddhati - done (web summary only)
52. R.G. Rao, Essence of Nadi Astrology - done
53. Satya Jataka / Dhruva Nadi - done
54. Core of Nadi Astrology - done
55. S.P. Khullar, Key to KP Cuspal System - done
56. S.P. Khullar, Kalamsa and Cuspal Interlinks - pending
57. Baskaran, Applications of Cuspal Interlinks - pending
58. S.P. Khullar, Your True Horoscope (rectification) - pending
59. Stri Jataka - pending
60. Jataka Alankara - pending
61. Sanketa Nidhi - pending
62. Parashari Conditional Dashas - pending
63. Encyclopedia of Vedic Astrology, dasha systems - pending

- 46-48 Jaimini group: done - jaimini/core.json. chara_dasha.variants: K.N. Rao's method without the exaltation/debilitation year (with Gomes's dual-lord tie-break by degree; Gomes's Pisces sequence slip noted), Iranganti's method 1 (identical to the stored BPHS 46 default; his worked example reproduces), method 2 (padakrama sequence, years counted from the lord) and the female-chart start from the 4th, all school-choice. iranganti_manual: the aspecting-planet orders (kevala, yogada), yogada and kevala character notes, drekkana-Lagna results, argala raja yogas (Poornargala, Tripadargala, Ardhargala, Padargala, nirabhasa), divya, tripravana and tara lagnas, karakamsa additions (2nd by degree, kind of home, 7th, 9th, 12th, authorship, health, law, police and astrology careers), arudha additions (income from the 11th of the AL by planet and sign, spending from the 12th, dhana and nirdhana yogas, the 7th-lord exception conflict with BPHS 29), upapada additions, female-chart significations, and the trikona, chara paryaya, sthira paryaya and tara dashas with their results. sutras_1_3_22_44: the arudha argala, multi-lagna raja yogas and lord-based yogas. narayana_dasha_status: still no calculation source (Rath's Upadesa Sutras in the repository is a 9-page preview). Not used: Iranganti ch. 7-8 (longevity, ayur dashas), death, widowhood, imprisonment, caste and adultery verdicts, sutras 1.3.42-43 as predictions. Test section 44 reproduces his chara dasha examples, six padakrama sequences and the tara Lagna example.
- 50 R.G. Rao, Bhrigu Nandi Nadi (text layer), with the IJCRME 2022 summary of Rao's rules: done - nadi/bhrigu_nandi_nadi.json, a school-choice 'Nadi view' layer. Karaka-centred reading (the planet's sign and lord, planets with it, in its 2nd, 12th, 7th and trines, exchanges), Rao's 20 rules (retrograde and exchange rules, flanking planets, the Rahu-Ketu divide), the Nadi friendship table (two printing slips corrected), Jupiter-round timing of events by the natal planets Jupiter meets (Rao's age rule of thumb is up to two years off his own examples, so the engine uses ephemeris ingress dates), sibling order from planets ahead of and behind Jupiter, Saturn as the karaka of work with planet, sign and Saturn-in-sign career tables. Gender-dependent karakas (Jupiter or Venus as the native, Mars as husband) are skipped for visitors who do not identify as male or female. Not used: death, longevity, widowhood and abortion timings, caste and name-guessing, verdicts on legitimacy and affairs. The ~500 chart readings were scanned for principles, not transcribed. Test section 45.
- 51 Bhrigu Saral Paddhati: done - nadi/bhrigu_saral_paddhati.json. The repository file is a three-page web summary (watchingsky.in, 2016), not the original text, and no fuller copy is there. Stored: the 12-year house-age cycle (remainder of the running age names the house; refine by its lord and the natural-zodiac house of its sign) and 30 specific-age rules (a house counted from a natal planet at a given age). Used only as a low-weight 'themes of the year' layer that can raise a theme the dashas and transits already show. The summary's claim that BPHS describes the method is not repeated (no such chapter in the stored BPHS). Test section 46.
- 52 R.G. Rao, Essence of Nadi Astrology (2007, text layer): done - nadi/essence_of_nadi.json, part of the 'Nadi view'. Stored: the four element 'directions' (planets in trine form one combination), aspects from the 3rd, 7th and 11th, combination notation and order, the karakas (including Rahu for the paternal grandfather and Ketu for the maternal grandmother), Rao's planet keywords and his own short enmity table (narrower than the IJCRME table; Rao's own is used), the keyword-joining method with 14 worked combinations, the Jupiter-support rule (Jupiter 2nd/5th/7th/9th to a 3-4 planet combination), Saturn's houses for work, 14 named four-planet yogas, Kodanda yoga and Rao's Kaala Sarpa reading (first definition in the library, softened to a tendency). Not used: the ~250 chart-specific year-by-year timelines (most end with an age of death), caste, elopement and affair verdicts, and the book's remedy recommendations. Test section 47.
- 53 Satyacharya, Satya Jatakam (Basis of Dhruva Nadi; Ranjan English version, OCR layer, Adhyayas I-V) with the 12-page Satya Jataka summary: done - nadi/satya_jatakam.json. Stored: the 'birth star' as the star of the stronger of the Lagna and the Moon, with the Lagna-star Vimshottari start as an off-by-default option (the text itself calls it a departure); the four determinants of fortune; house-strength rules (lord and dispositor, lord within six houses of its house, lord in the vipat/pratyari/vadha stars); Pancha Siddhanta; varga strength fractions; the nine taras and the stellar quality of planets and dasha lords (uttama/madhyama/adhama, sign position from the stars, three factors for dashas and four for bhuktis); Rahu and Ketu as agents and Rahu in the twelve houses; stellar transits, Jupiter over the trines of natal planets, Saturn over the trines of Rahu in a bad star; the Lagna-lord raja yogas. Checked: its friendship table is identical to BPHS 3; its Moon-sign transit table agrees with the stored gochara rules. Not used: death, funeral and longevity items, caste and immorality verdicts; the 144 house-lord placements are not transcribed (BPHS stays primary). Test section 48.
- 54 R.G. Rao, Core of Nadi Astrology (text layer): done - nadi/core_of_nadi.json, used by the marriage match and the 'Nadi view'. Stored: extra Nadi karakas, the partner method (Venus for the wife in a male chart, Mars for the husband in a female chart; planets joined, in trine and in the 7th, the 2nd minor), 60 Venus combinations and 62 Mars combinations as softened partner tendencies (fidelity, rift and late-marriage items marked as marriage-match risk factors only), four combinations Rao flags for marriage strain in any chart, and two temperament notes. Gender-dependent tables are skipped for visitors who do not identify as male or female and are not applied to same-sex couples. Not used: the ~100 single-chart case readings, past-life and spirit items, death and danger items, body-shaming and caste remarks, 'marriage not advisable' verdicts and remedy suggestions. Test section 49.

**Nadi group complete (books 50-54).**
- 55 S.P. Khullar with R.S. Gaunt, Key to Learn Sub Sub & Cuspal Interlinks Theory (text layer): done - kp/khullar_kcil.json, a school-choice 'KP - Khullar (KCIL)' mode offered only for exact or rectified birth times. Stored: Khullar ayanamsa formula (reproduces the four ayanamsa values printed on the book's charts to 1 arc-second; about 5' more than the stored KP fit), sub and sub-sub division, positional and stellar status, the nodes acting as their sign and star lords, the sub-lord rules ('star proposes, sub disposes'; involvement and commitment), the sub-sub lord as end result, cusp promise from the cusp sub-sub lord in three steps, Appendix B's primary and supporting cusps (70 event rows), dasha-level and transit-chain rules, and the rectification conditions (the sex-of-native arc check kept as an optional, gender-dependent aid). Not used: suicide, death, zero-longevity and death-time-chart rules, and the rape, criminality and imprisonment rows. Test section 50.
