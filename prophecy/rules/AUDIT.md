# Rule library audit

Status of the core rule library before the questionnaire is designed.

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

Update: Brihat Jataka and Jataka Parijata have now been used to cross-check the yogas, dashas and Ashtakavarga (see section 6).

| Book | What it could add |
|---|---|
| Brihat Jataka (Iyer 1885; Suryanarain Rao 1919) | Cross-checks for yogas, dasha effects and planet natures. |
| Jataka Parijata (1932) | Further yogas and dasha rules. |
| "What the Stars Foretell: Transits, Gochara and Ashtakavarga" | Ashtakavarga transit method. |
| Simmonite, Prognostications on Revolutions (solar returns) | **Used** — western/solar_return.json. |
| Cheiro, Palmistry for All | Duplicates Language of the Hand. |
| Ptolemy's Tetrabiblos (beyond aspects) | Planet natures, terms, timing. |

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

## 4. Design gaps (no book covers these; they are engine decisions)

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
- Budha-Aditya and Chandra-Mangala: absent from BPHS, Phaladeepika, Brihat Jataka and Jataka Parijata; still excluded.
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

## 8. Still unread (lower value; for the site owner to decide)

- Phaladeepika IX (Lagna signs: mostly appearance and character verdicts), X (7th house) and XII (children) — would cross-check BPHS 18 and 16, already in the library; XIV (diseases) and XIII (longevity) — XIII is never predicted; XVI (general house effects), XXIII–XXIV (Ashtakavarga effects), XXV (upagrahas), XXVII (ascetic yogas).
- Phaladeepika XI (women's horoscopes): gender-based; skipped under the gender policy unless the site owner wants it for visitors who choose 'female'.
- Brihat Jataka chapters beyond those cross-checked (e.g. XII Nabhasa yogas, XVI–XIX nakshatra and sign effects).
