# Phase 1: source texts and canonical provenance (2026-12-10)

Closed-world rule: a rule is checked only against the texts in this session's local library (the scans and text layers
read for the rule library; not stored in the repository, by the owner's copyright rule) and the owner-supplied PDFs. The
rule texts in the engine are paraphrases (owner's rule: never commit raw text), so "word for word" applies to the
*conditions*; Phase 3 shows each source passage beside the code.

Files: `audits/phase1_rules.csv` (every rule: 742 compiled + 68 in the code, with status, basis and note) and
`audits/phase1_text_refs.csv` (every reference to every text found: file and line numbers).

## 1. Corrections to earlier statements

1. **Raman, *Graha and Bhava Balas* is in the local library** (13th edition, with worked examples on his "Standard Horoscope").
   Audit 3 said no worked shadbala example was available: wrong. Full shadbala can be built and tested against Raman's figures
   (and BPHS 27, also present: Santhanam text lines 17034-21263).
2. **Iyer's note to Brihat Samhita (70).10 is legible** in the text layer: "(a) In the case of a woman, the left hand and in the case
   of a man the right hand shall be examined." The rule is VERIFIED - as Iyer's footnote, not Varahamihira's verse.
3. **Verse numbering offset (owner's caution):** Iyer 1884 numbers the second part twice, e.g. "CHAPTER XXI (68.) On the Features of Man",
   "CHAPTER XXIII (70) On the Features of Women". Neither 68.1 nor 70.1 states right/left: 68.1 lists the twelve features to examine, 70.1
   the toes and feet. The right/left statement is only Iyer's note (a) to 70.10.
4. **BPHS 56.65-71 (Jupiter-Mars) was not missing after all:** the second local scan (archive.org BPHSEnglish, the same Santhanam
   translation, pp. 688-689) has it. Reading it found a real bug, and a search for the same pattern found five more - section 1a.

## 1p. The hand-over questions settled (owner, 2026-12-12)

The two transit readings are kept (5 of 8 points is "many"; the order of XXVI.30, 31, 32 and 41 is the engine's).
BPHS 34 functional roles stay informative. Phaladeepika XXIII.11's points scale is shown beside each transit and does
not change the result. KP Reader III's own building, regaining a position, change of residence and scholarship sets
are used in the questions; farming, buying and selling, and fees are not, since they don't fit the cusp vote. The
change-of-job-or-place question is split into a job change and moving home. See `prophecy/rules/decisions.json`
(`handover_questions_2026_12_12`).


## 1q. Report levels and "What the texts also say" (owner, 2026-12-12)

- The engine is for adults; a birth date under 18 gets only the safe report (Reserved), marked PG.
- Candid: softened words, after a strong warning to read it in good spirit and not as 100% true.
- Explicit: the texts' hard readings as the books state them (Phaladeepika XXVI.33-47, Saravali 54), after a very
  strong warning with danger icons. Where a verse speaks of danger to life, it is shown as a grave time.
- Never applied to a chart, at any level: death, a family member's death, child loss or stillbirth, rape, and
  killing or being hanged. These verses are shown in "What the texts also say" at Explicit, from
  prophecy/rules/reference_only (12 books, each with its source), under a warning that none applies to the visitor.
  Lines naming suicide, caste or a child's sex are left out.

## 1a. Six dasha rules had "or" where the verse has "and" (fixed)

The rule compiler (scripts/build_reading_rules.py) read a comma as "or", so a final qualifier lost its hold on the list before it;
two hand-written exceptions had the same mistake. Each verse below was read in the local Santhanam text:

| Rule | Verse (Santhanam) | Before | Now |
|---|---|---|---|
| Rahu maha dasha, good | 47.40-43: 'associated or aspected by benefices, be in a benefice sign and be in the 1st, the 4th, the 7th, the 10th, the 11th or the 3rd' | any one of the three | all three |
| Jupiter-Venus, good | 56.39-43: 'in kendra, trikona, the 11th from the Ascendant or be in his own sign, and be aspected by a benefic' | house alone sufficed | (house or own sign) and aspected |
| Jupiter-Mars, good | 56.67-68: 'in kendra, trikona, the 11th or the 2nd and be associated with or aspected by benefics' | either sufficed | both |
| Mars-Mars, good | 54.3-4: 'exalted, in his own sign or in his own Navamsa, and be endowed with strength' | strength only for the navamsa | strength in every case |
| Rahu-Mars, bad | 55.80-82: 'in the 6th, the 8th or the 12th from the lord of the Dasa (Rahu) aspected by malefics' | either sufficed | both |
| Sun-Saturn, good | 52.40-42: 'in a friendly sign and in conjunction with a friendly planet' | either sufficed | both |

Checked and left as "or" (the verse lists alternatives): Mercury maha 47.62-65 ('aspected by a benefic, be in the 9th, or be lord of the
10th'), Saturn-Moon bad 57.46-48, Rahu-Mars good 55.76-77. Exactly these six compiled conditions changed (diffed before and after); a
regression test now holds them (reading_test.js). Lesson for Phase 3: the earlier word-by-word term check of the 78 period rules could not
see operator errors, so Phase 3 checks the logic of every condition, not only its words.

## 1c. BPHS 34 (owner's class notes, read beside Santhanam's verses)

- **Evil houses in 34.15 (owner question 1, settled):** Santhanam's verse 34.2-7: "Any planet owning the 3rd, 6th, or the 11th will give evil
  effects"; the 8th and 12th "depend on their association". The class notes agree (3, 6, 11). The engine had used the translator's note 7
  (2, 3, 6, 8, 11, 12): fixed to 3, 6, 11. A Pisces-Lagna test now finds the Jupiter-Mars exchange a raja yoga (Mars's 2nd lordship no longer cancels it).
- **Rahu and Ketu as yoga karakas (34.16-17), missing from the engine:** added - a node in an angle with or aspected by a trine lord, or in a trine
  with an angle lord; test added.
- **Natural benefics and malefics (34.8-10), kendradhipatya and the malefic angle lord (34.14):** the engine already follows them.
- **Still differing (DISPUTED):** the raja yoga forms - Santhanam has both lords in an angle or trine and full aspect; the class notes have
  together in any sign and full or partial aspect. The engine follows Santhanam's translation.

## 1o. Renunciation yoga settled (owner, 2026-12-11)

- Strength required, by BPHS 79.2-3, Brihat Jataka XV.1 and Yavanajataka 22 (the oldest); Phaladeepika XXVII.2's view (four in one house alone) is stated in the reading. Row `life2/ascetic_four_planets` DISPUTED -> VERIFIED.

## 1n. Laghu Parashari and the gold library (owner, 2026-12-11)

- Laghu Parashari (Row 1900) checked against the engine: yoga karakas 12/12; named raja-yoga pairs 9/12 before, 12/12 after the owner's decisions (Gemini Jupiter+Saturn none, Cancer Jupiter+Mars raja: fixes; Aquarius Venus+Mars by BPHS 34.41-42, decision A, with Laghu Parashari 68 as switch `aquarius_venus_mars`). New row `reading/raja_lagna_verses`.
- Yavanajataka (Pingree 1978) chapters 10 and 22 paraphrased (prophecy/rules/gold/); they agree with the decisions on Sunapha and Kemadruma. Chandra Kala Nadi (Santhanam) surveyed and set aside (owner): its readings need the birth time to the nadiamsa.

## 1m. Core values; Jaimini threshold; book counts corrected (owner, 2026-12-11)

- Core values: free knowledge, honesty, transparency (decisions.json `core_values`; About page).
- `jaimini/judge_sign`: two net points (owner decision A), labelled an engine choice. DISPUTED -> VERIFIED.
- Public claims corrected: the engine's rules come from 19 works (BPHS 396 rules and Phaladeepika 265 of 811), so 'more than 60 classical books' became 'about twenty classical and modern books'; Books at a Glance has 60 entries, some Western, Arabic, Chinese, numerology and palmistry, so '60+ Jyotish books' became '60 books of Jyotish and related arts'.

## 1l. Chara dasha settled (owner decision C, 2026-12-11)

- BPHS 46.155-167 for the Jaimini view, with 46.166's +1 / -1 year for an exalted / debilitated lord; K.N. Rao's own chara dasha (no such year: 'I neither add one extra year for exalted planet nor deduct one extra for debilitated') wherever his parameters are applied (lifeq.js). Row `jaimini/chara_dasha` DISPUTED -> VERIFIED. In the five golden charts, marriage windows keep their dates (their Jaimini reasons change); children and career windows move for Chennai 1985 and London 1990.

## 1k. Owner decisions recorded as settled (2026-12-11)

- `yoga/gajakesari_basic` (all three, owner 2026-12-10), `nadi/friendship_tiers` (owner's two tiers), `calc/bombay_time` (owner's research): DISPUTED -> VERIFIED as owner decisions; the other views stay switches.

## 1l. South Indian rasi porutham settled (owner's choice, 2026-12-12)

- The directional rasi porutham (the groom's Moon sign counted from the bride's) is given by B.V. Raman (Muhurtha IX,
  pp. 84-85), K.S. Krishnamurti (KP Reader IV, pp. 33-34), Kalaprakasika XIII and Prasna Marga XXI (quoting Sarvartha
  Siddhi, Madhava, Brihaspati and Muhurta Sangraha). No peer-reviewed study was found for it or for the North Indian
  Bhakoot. It is now shown in the South Indian list in Raman's version, with his exception (one lord, or friendly
  lords), which agrees with Brihaspati's; the report says where the North Indian Bhakoot, which does not count
  direction, judges the same couple differently. Row `match/south_rasi_kuta` DISPUTED -> VERIFIED. No rule is DISPUTED
  now.

## 1k. The work rule settled (owner decision C, 2026-12-12)

- Brihat Jataka X.1 in Sanskrit with Bhattotpala's commentary (Sitaram Jha's edition, pp. 237-238): Bhattotpala rejects
  'the strongest only', because the verse names no strength and people earn in many ways, and quotes Garga: each source
  gives in its own dasha. Phaladeepika V.1 writes 'whichever is strongest' into its verse; B.V. Raman (How to Judge a
  Horoscope II ch. XIV) lets the strongest lead and blends lords of equal strength. The engine now reads all three lords
  with the strongest leading, blends equal ones, lists planets in the 10th as sources of income and gives each its dasha
  years (audits/WORK_RULE_RESEARCH.md). Row `life2/work` DISPUTED -> VERIFIED.

## 1j. Jaimini co-lords settled (owner decision A, 2026-12-11)

- BPHS 46.157: Mars and Ketu both lord Scorpio, Saturn and Rahu Aquarius; 46.158-166 give the years; Raman (Studies in Jaimini Astrology 81-86) and Murthy agree. Row `jaimini/co_lords` DISPUTED -> VERIFIED. Murthy's 'Atmakaraka lord is stronger' is checked after the own-sign rules (left as is).

## 1i. Seven chara karakas settled (owner decision A, 2026-12-11)

- Sun to Saturn, no Rahu: BPHS 32.1-2's first statement; Jaimini Sutra 1.1.11 ('saptanam ashtanam va') allows seven or eight; Suryanarain Rao and Raman read Rahu as filling only a tie (Raman: 'more reasonable', 'hardly occurs'); K.N. Rao uses seven only. Santhanam's example uses eight. Row `jaimini/karakas` DISPUTED -> VERIFIED.

## 1h. Dasha balance by time settled (owner decision A, 2026-12-11); Hyderabad clock note

- BPHS 46.16 (Sanskrit): dasha length x bhayata / bhabhoga - the Moon's elapsed and whole stay in the nakshatra, in ghatikas (Santhanam's example 58/15 of 59/31 ghatis). Santhanam's note calls the arc (longitude) method a simpler one of modern researchers. Row `calc/vimshottari_balance` DISPUTED -> VERIFIED.
- Princely-state clocks stay UNVERIFIED. Owner-supplied summaries say Hyderabad State kept its own local time (about UTC+5:14) for civil records until September 1948; Britannica (cited) refuses automated readers, and IRFCA's FAQ (cited by Wikipedia) says nothing on princely states. Since 2026-12-11 a birth within about 30 km of Hyderabad, 1906 - Sept 1948, gets a note with the Lagna on both clocks; the default stays IST.

## 1g. Mean node settled (owner decision A, 2026-12-11)

- The classical texts give no method. Lahiri's Indian Ephemeris prints the mean node: for 4 Oct 1968 (0h UT) Rahu 345.9, against mean 345.906 and true 346.221 (now a test in switches_test.js). Modern KP practice (S.P. Khullar, KCIL: 'True positions of Rahu and Ketu are used') takes the true node; Krishnamurti's own choice was not found in the KP Readers held. Row `calc/mean_node` DISPUTED -> VERIFIED.

## 1f. Node own signs settled, and the nodes' sign lord (owner, 2026-12-11)

- **Own signs: Aquarius (Rahu), Scorpio (Ketu)**, decision A. BPHS 47.34-36 in Sanskrit (vedicpupil.in, read 2026-12-11): 'kumbhali ca grhau proktau, kanya-minau ca kenacit' - Aquarius and Scorpio are declared their houses, Virgo and Pisces by some - given explicitly 'to know the results of their dashas' (47.34) and followed at once by the dasha result. Uttara Kalamrita VI (Kalidasa; Sastri pp. 151-153) gives the same; Sastri's table credits Virgo/Pisces to Gopala Ratnakara and shows Phaladeepika giving none. Santhanam's note on 34.16 (ownership only for Jaimini) is a translator's opinion the verse contradicts; not followed. Row `calc/node_dignity` DISPUTED -> VERIFIED.
- **New rule `reading/node_dispositor`**: a Rahu or Ketu sub-period leans with the strength of the node's sign lord, Uttara Kalamrita VI p. 154 ('they acquire the strength of the lord of the house in which they are posited'). Correction: an earlier message credited this to 'BPHS 34.10'; Santhanam's '10. ... depositors' is point 10 of his notes, not a verse.

## 1e. Node aspects settled (owner decision A, 2026-12-11)

- **Rahu and Ketu aspect the 7th only** (BPHS 26.2-5, Santhanam). P.S. Sastri's note to Uttara Kalamrita ('According to Parasara, Rahu aspects 5, 7, 9 and 12 fully ...') is not found in this BPHS and stays an option only (switch `node_aspects`). An independent English rendering of the Sanskrit of BPHS 26 (vedicpupil.in, read 2026-12-11) likewise gives every planet the 7th and extra aspects only to Mars, Jupiter and Saturn. Row `reading/aspects` moved from DISPUTED to VERIFIED.

## 1d. Switches for the disputed choices (owner, 2026-12-10)

Each DISPUTED choice that the code can make either way is now a named switch in prophecy/rules/decisions.json ("switches"),
written by scripts/build_reading_rules.py into prophecy/js/config.js, which every module reads. Defaults are the current choices:
raja_yoga_forms (santhanam | class_notes), gajakesari_jp_second_form (all | any), node_aspects (7 | 5_7_9_12), node_own_signs
(aquarius_scorpio | virgo_pisces), node_type (mean | true - the true node, new, agrees with Swiss Ephemeris to 0.34'), dasha_balance
(time | arc), ist_start (1906-01-01 | 1906-07-01), bombay_time (on | off), jaimini_co_lords (on | off), jaimini_judge_points (2),
nadi_enmity (tiers | ijcrme | rao_short), strict_textual_mode. Not yet switchable: eight Jaimini karakas; Brihat Jataka X's work rule.
Tests: prophecy/tests/switches_test.js flips each switch; prophecy/tests/golden_test.js freezes the whole reading of five fixed
made-up births (and one match) in golden_reference.json, so any change to a report fails until reviewed and refreshed with --update.

## 1b. The four texts the owner pointed to

| Item | Result |
|---|---|
| BPHS 56.64-71 | found in the local BPHSEnglish scan; VERIFIED after the fix above |
| Taittiriya Samhita 6.3.10.5 (Keith, HOS 18-19) | owner-supplied PDF, p. 284: "A Brahman on birth is born with a threefold debt, of pupilship to the Rsis, of sacrifice to the gods, of offspring to the Pitrs." VERIFIED; the card now says the verse speaks of a Brahman and the engine applies it to everyone |
| Satapatha Brahmana XI.5.6.1-3 (Eggeling, SBE 44) | owner-supplied PDF (scan, read by OCR), printed pp. 95-96: five great sacrifices - to beings, men, Fathers, gods and the Brahman (daily study). VERIFIED; it names sacrifices, not debts, so the card now calls the fourth debt (to people) the engine's reading |
| Princely-state clocks | Wikipedia's Indian Standard Time article (the owner's suggestion) has nothing on princely states' clocks (it says Calcutta kept its time to 1948, Bombay to 1955 - checked in Phase 2); still UNVERIFIED |
| Bhattotpala's commentary | owner-supplied: Brihat Jataka with Bhattotpala's Vivriti, ed. Sitaram Jha (Sanskrit-Hindi scan, read by Sanskrit OCR checked against the page image). II.19 in Varahamihira's words: "svocca-suhrt-svatrikona-navamsaih sthanabalam svagrhopagataish ca" - exaltation, a friend's sign, own moolatrikona, own navamsa, own sign; no drekkana (Iyer's translation is wrong there; Sastri agrees with the Sanskrit). Bhattotpala: the friend is the temporal friend; any one suffices. XV.1: one strong planet in the group gives one renunciation, none gives none, two give two; the strongest decides the first. He does not define "strong" by the Chapter II strengths (the earlier pasted claim is not borne out). Code corrected; VERIFIED |

## 2. Texts used for astrology and astronomy

"Engine" = files in prophecy/js and the compiled data that cite the text; "Library" = prophecy/rules files; "Pages" = served HTML pages.

| Text | Author | Translator / edition | Local full text | Engine files | Library files | Pages | Notes |
|---|---|---|---|---|---|---|---|
| Brihat Parashara Hora Shastra (BPHS) | attributed to Parashara | R. Santhanam, 2 vols (Ranjan); Sitaram Jha recension | yes (bphs-santhanam; also BPHSEnglish) | 12 | 66 | 14 | Santhanam: 'the available version'; he compared four printed versions and chose Sitaram Jha's. Dating not assessed (no critical source provided). |
| Phaladeepika (Mantreswara) | Mantreswara | V. Subrahmanya Sastri, 1937 | yes | 6 | 47 | 12 | Sastri: Mantreswara of Tinnevelly, 'about the XVI century'. |
| Brihat Jataka (Varahamihira) | Varahamihira | N. Chidambaram Iyer, 1885; B. Suryanarain Rao, 1919; V. Subrahmanya Sastri, 2nd ed. 1996 (owner-supplied) | yes (all three) | 3 | 26 | 5 | Iyer's notes quote Bhattotpala's commentary in places; the commentary itself is not in the library. |
| Brihat Samhita (Varahamihira) | Varahamihira | N. Chidambaram Iyer, 1884 (also V.S. Sastri and M.R. Bhat, 1946) | yes (both) | 3 | 9 | 8 | Iyer numbers the second part twice: 'CHAPTER XXI (68)'. The engine cites the running numbers (68), (70). |
| Jataka Parijata (Vaidyanatha) | Vaidyanatha Dikshita | V. Subrahmanya Sastri, 1932 | yes | 3 | 14 | 4 |  |
| Saravali (Kalyanavarma) | Kalyanavarma | R. Santhanam (English); 1907 Sanskrit edition | yes (saravali-santhanam; saravali-1907) | 0 | 17 | 5 | SOURCES.md wrongly says no English translation is available. |
| Uttara Kalamrita (Kalidasa) | attributed to Kalidasa | P.S. Sastri | yes | 0 | 4 | 4 |  |
| Sarvartha Chintamani (Venkatesa) | Venkatesa Daivajna | B. Suryanarain Row 1899 (chs. I-III); Mahidhar Sharma (Sanskrit-Hindi) | yes | 0 | 4 | 2 |  |
| Bhavartha Ratnakara | attributed to Ramanuja (astrologer) | B.V. Raman (tr.) | yes (bhavartha) | 0 | 3 | 2 |  |
| Jataka Alankara | Ganesa | - | yes (cls/ja) | 0 | 1 | 0 | library cites it once; not used by the engine |
| Sanketa Nidhi | Rama Dayalu | - | yes (cls/sn) | 0 | 2 | 3 |  |
| Jataka Desa Marga | Putumana Somayaji | - | yes (jdm*) | 1 | 7 | 3 |  |
| Prasna Marga | Kerala (anonymous) | B.V. Raman (tr.) | yes (pm1, pm2) | 2 | 7 | 5 |  |
| Hora Sara | Prithuyasas | - | yes (horasara) | 0 | 3 | 2 |  |
| Jaimini Sutras | attributed to Jaimini | B. Suryanarain Rao 1949; 1911 edition; B.S. Rao 1955 | yes | 2 | 1 | 4 |  |
| Muhurta Chintamani | Rama Daivajna | 1954 edition with commentary | yes | 2 | 5 | 5 |  |
| Kalaprakasika | N.P. Subramania Iyer (tr.) | 1917 | yes | 0 | 5 | 4 |  |
| Stri Jataka (Suryanarain Rao) | B. Suryanarain Rao | 1931 | yes (stri) | 0 | 1 | 2 |  |
| Surya Siddhanta | - | - | not in the rules library | 1 | 2 | 13 | cited on 13 pages and in names.js (names only) |
| KP Readers / Krishnamurti Paddhati (K.S. Krishnamurti) | K.S. Krishnamurti | Readers I-VI; KP Vol. I | yes | 9 | 9 | 7 |  |
| Lahiri, Advance Ephemeris / Tables of Ascendants / Indian Ephemeris | N.C. Lahiri | Advance Ephemeris 1951-2050; Tables of Ascendants | yes (owner-supplied PDFs) | 5 | 5 | 6 |  |
| B.V. Raman (110-Year Ephemeris; Muhurtha; How to Judge a Horoscope; Graha and Bhava Balas ...) | B.V. Raman | 110-Year Ephemeris; Muhurtha 1948; How to Judge I-II; Graha and Bhava Balas 13th ed.; 300 Important Combinations; Studies in Jaimini | yes (all named) | 6 | 18 | 10 | modern author (20th century); labelled as Raman wherever used |
| L.D. Swamikannu Pillai, An Indian Ephemeris | L.D. Swamikannu Pillai | 1922 (vols for 1800-2000) | yes (owner-supplied) | 1 | 0 | 0 | used in calc.js; not listed on jyotish/sources.html |
| K.N. Rao (and team), Astrology and Timing of Marriage | K.N. Rao and team | - | yes | 5 | 6 | 8 | modern |
| Sanjay Rath, Timing of Events | Sanjay Rath | Crux of Vedic Astrology: Timing of Events I-II | yes (PDF) | 3 | 3 | 8 | modern; labelled modern practice |
| Prabhakara Murthy, Introduction to Jaimini Astrology | G.V. Prabhakara Murthy | - | yes | 2 | 1 | 4 | modern |
| R.G. Rao, Bhrigu Nandi Nadi / Core of Nadi / Essence of Nadi | R.G. Rao | Bhrigu Nandi Nadi; Core of Nadi Astrology; Essence of Nadi Astrology (2007) | yes (owner's copies) | 7 | 5 | 7 | modern; strict textual mode uses these only |
| Jagadeesan & Jothimani, IJCRME 2022 | A. Jagadeesan, K. Jothimani | IJCRME 7(2), 2022, pp. 23-31 | yes | 2 | 3 | 2 | secondary summary; experimental rules only |

Other astrology, palmistry and divination works recorded in the library (not used by the engine's predictions): Meena, Nadi
Jyothisha; Satya Jatakam; Bhrigu Saral Paddhati (Watching Sky, 2016 - a web article); Khullar, KCIL; Ptolemy, Tetrabiblos (Ashmand 1822);
Lilly, Christian Astrology (1647); al-Biruni, Book of Instruction (Wright); Simmonite; Alan Leo; Sepharial; Benham; Sariraka Sastra (Ayer
1960); Joey Yap, BaZi: The Destiny Code; Lo Shu/Kua. Used by the face, palm and thumb page: Brihat Samhita (68), (70) and Cheiro.

## 3. Other works named on the site

Found by a pattern scan of every page, script and document (named works plus italic and Sanskrit-style titles; the scan cannot
promise to catch a work named in a way it does not recognise - Phase 6 reads every page word by word). These are not astrological
rules: their quotations are copy, checked in Phase 6. Under the closed-world rule a quotation counts as UNVERIFIED unless its source
is supplied or the page links a public-domain text.

| Work | Files | Pages |
|---|---|---|
| Meena (R. Gopalakrishna Row), Nadi Jyothisha | 18 | `jyotish/books.html`, `jyotish/index.html`, `jyotish/kp.html`, `jyotish/matching.html`, `jyotish/nadi.html`, `jyotish/sources.html` |
| Satya Jatakam | 8 | `jyotish/books.html`, `jyotish/index.html`, `jyotish/nadi.html`, `jyotish/sources.html` |
| Bhrigu Saral Paddhati (Watching Sky, 2016) | 9 | `jyotish/books.html`, `jyotish/index.html`, `jyotish/nadi.html`, `jyotish/sources.html` |
| Khullar, KCIL | 8 | `jyotish/books.html`, `jyotish/dashas.html`, `jyotish/kp.html`, `jyotish/sources.html` |
| Ptolemy, Tetrabiblos | 7 | `jyotish/books.html`, `jyotish/sources.html` |
| William Lilly, Christian Astrology | 11 | `jyotish/books.html`, `jyotish/sources.html` |
| Al-Biruni, Book of Instruction (Tafhim) | 6 | `jyotish/books.html`, `jyotish/sources.html` |
| Simmonite, Solar Revolutions | 7 | `jyotish/books.html`, `jyotish/sources.html` |
| Alan Leo | 4 | `jyotish/books.html`, `jyotish/sources.html` |
| Sepharial | 6 | `jyotish/books.html`, `jyotish/sources.html` |
| Cheiro (Count Louis Hamon) | 16 | `jyotish/books.html`, `jyotish/index.html`, `jyotish/sources.html`, `prophecy/features.html`, `prophecy/index.html` |
| Benham, Laws of Scientific Hand Reading | 5 | `jyotish/books.html`, `jyotish/sources.html` |
| Sariraka Sastra (V.A.K. Ayer) | 5 | `jyotish/books.html`, `jyotish/sources.html` |
| Dale, Indian Palmistry | 1 | - |
| BaZi: The Destiny Code (Joey Yap) | 9 | `jyotish/books.html`, `jyotish/sources.html` |
| Lo Shu / Kua (Chinese numerology) | 5 | - |
| Taittiriya Samhita | 8 | `hinduism.html`, `sanatana-dharma.html`, `what-is-bliss.html`, `what-is-truth.html` |
| Shatapatha Brahmana | 4 | - |
| Bhagavad Gita | 2 | `hinduism.html`, `sanatana-dharma.html` |
| Upanishads (any) | 11 | `am-i-connected.html`, `classical-languages/sanskrit.html`, `hinduism.html`, `i-am-that.html`, `prophecy/index.html`, `sanatana-dharma.html`, `what-is-all-this.html`, `what-is-bliss.html` ... |
| Rigveda | 4 | `ancient-cosmology.html`, `hinduism.html`, `sanatana-dharma.html`, `world-music-scales.html` |
| Yajurveda / Samaveda / Atharvaveda | 2 | `hinduism.html`, `sanatana-dharma.html` |
| Brahma Sutras | 2 | `hinduism.html`, `sanatana-dharma.html` |
| Yoga Sutras (Patanjali) | 3 | `healing-traditions.html`, `hinduism.html`, `sanatana-dharma.html` |
| Mahabharata | 8 | `classical-languages/odia.html`, `classical-languages/sanskrit.html`, `classical-languages/telugu.html`, `hinduism.html`, `sanatana-dharma.html` |
| Ramayana | 6 | `classical-languages/malayalam.html`, `classical-languages/sanskrit.html`, `hinduism.html`, `sacred-india-pilgrimage-map.html`, `sanatana-dharma.html` |
| Puranas (any) | 3 | `hinduism.html`, `sanatana-dharma.html` |
| Arthashastra | 2 | `ancient-water-engineering.html` |
| Natya Shastra | 1 | `world-music-scales.html` |
| Charaka Samhita / Sushruta Samhita | 2 | `healing-traditions.html`, `index.html` |
| Dhammapada | 4 | `buddhism.html`, `classical-languages/pali.html`, `what-is-bliss.html`, `who-am-i.html` |
| Tipitaka / Pali Canon / Suttas | 3 | `buddhism.html`, `classical-languages.html`, `classical-languages/pali.html` |
| Agamas (Jain) | 1 | - |
| Tattvartha Sutra | 3 | `am-i-connected.html`, `jainism.html`, `who-am-i.html` |
| Guru Granth Sahib | 10 | `am-i-connected.html`, `hinduism.html`, `i-am-that.html`, `sacred-india-pilgrimage-map.html`, `sanatana-dharma.html`, `sikhism.html`, `what-is-all-this.html`, `who-am-i.html` ... |
| Bible | 10 | `christianity.html`, `hinduism.html`, `i-am-that.html`, `lapis-lazuli.html`, `sanatana-dharma.html`, `what-is-bliss.html`, `who-am-i.html` |
| Quran | 11 | `am-i-connected.html`, `islam.html`, `what-is-all-this.html`, `what-is-bliss.html`, `what-is-truth.html`, `who-am-i.html`, `world-music-scales.html` |
| Avesta / Gathas | 8 | `hinduism.html`, `i-am-that.html`, `sanatana-dharma.html`, `what-is-bliss.html`, `who-am-i.html`, `zoroastrianism.html` |
| Tao Te Ching / Daodejing | 4 | `what-is-all-this.html`, `what-is-bliss.html`, `what-is-truth.html`, `who-am-i.html` |
| Analects (Confucius) | 4 | `am-i-connected.html`, `what-is-bliss.html`, `who-am-i.html` |
| Vivekachudamani | 2 | `hinduism.html`, `sanatana-dharma.html` |
| Ashtavakra Gita | 3 | `hinduism.html`, `sanatana-dharma.html` |
| I Am That (Nisargadatta Maharaj) | 11 | `am-i-connected.html`, `i-am-that.html`, `what-is-all-this.html`, `what-is-bliss.html`, `what-is-truth.html`, `who-am-i.html` |
| GeoNames / city-timezones data | 6 | `prophecy/index.html`, `prophecy/match.html` |

Also named on pages (scan of titles): the principal Upanishads by name (Brihadaranyaka, Chandogya, Isha, Taittiriya, Mandukya, Katha,
Mundaka, Aitareya, Prashna, Kena, Kaushitaki, Maitri, Shvetashvatara), eighteen Puranas by name, Sri Bhashya, Brahmasutra Bhashya, Gita
Bhashya, Upadesasahasri, Shiva Sutras, Heart Sutra, Avatamsaka Sutra, Hatha Yoga Pradipika, Pancha Siddhantika, the Pyramid Texts,
Enuma Elish; and journal articles on the science pages. Full list: `audits/phase1_text_refs.csv`.

## 4. Cross-flags

**Cited but not used by the engine** (library or pages only): Saravali, Uttara Kalamrita, Sarvartha Chintamani, Bhavartha Ratnakara,
Jataka Alankara, Sanketa Nidhi, Hora Sara, Kalaprakasika, Stri Jataka, Meena, Satya Jatakam, BSP, KCIL, all Western, Arab, Chinese and
numerology works, Graha and Bhava Balas, 300 Important Combinations (its two yogas are recorded, not used). Not a defect: they are
studied for the guide pages; each library entry says "recorded, not used" where so.

**Used but not cited where used:**
- Lahiri (Advance Ephemeris, Tables of Ascendants), Raman's 110-Year Ephemeris and Pillai's Indian Ephemeris: used by calc.js and its tests, absent from both jyotish/sources.html and SOURCES.md. **Fixed:** a section "Astronomy and calendar" added to jyotish/sources.html; SOURCES.md completed.
- R.G. Rao's three books, IJCRME 2022, K.N. Rao, Rath, Raman's books, Uttara Kalamrita, Swiss Ephemeris (test reference only): absent from SOURCES.md, which listed only the archive.org downloads (jyotish/sources.html lists them). **Fixed:** added to SOURCES.md.
- The engine-design choices (section 6, UNSOURCED) are cited as "engine design" in the code and on the page, as they should be.

**Misattributed or mis-stated (found in audits 2-4; all corrected):**
- The Nadi rule numbers 1-20 were credited to R.G. Rao; they are Jagadeesan and Jothimani's numbering (IJCRME 2022) of Rao's rules.
- Gaja Kesari basic form: "weaker than the full form" was presented as Jataka Parijata's; it is Santhanam's note to BPHS 36.3-4.
- The ascetic yoga cited Brihat Jataka XV while applying only Phaladeepika XXVII.2's condition.
- askq.js: health 1-5-11 and change of work 3-10-12 were cited to the wrong KP Readers (now Reader V and VI).
- love.js: a Parashara rule was presented as K.N. Rao's; his team states it for marriage only (now labelled an engine reading).
- SOURCES.md: "no English translation of Saravali is available" - Santhanam's is in the library. **Fixed.**

**Modern or popular rules that could pass for classical** (each is labelled on the page; status UNSOURCED): sade sati, ardhashtama and
ashtama shani as names; Ketu = the past, Rahu = the direction; "karmic" periods; atmakaraka lessons; pushkara navamsa; each life area
read in its divisional chart (Rath, modern practice); D10 career fields. No modern rule is presented as a shloka.

**Spurious or interpolated works:** none identified from the editions' own accounts. Santhanam calls BPHS "the available version" and
chose Sitaram Jha's recension from four printed versions; no critical edition or manuscript study is in the library, so recension
questions beyond the translators' own notes are not assessed.

## 5. Status of every rule

| Status | Compiled rules (reading.json) | Rules in the code | Total |
|---|---|---|---|
| VERIFIED | 723 | 49 | 772 |
| DISPUTED | 0 | 0 | 0 |
| UNVERIFIED | 0 | 1 | 1 |
| UNSOURCED | 19 | 20 | 39 |
| **all** | **742** | **70** | **812** |

Of the VERIFIED compiled rules, 572 rested on the check made when the library was built (conditions read against the local text).
Phase 3 (completed 2026-12-11) laid each beside its source passage: 534 confirmed, 38 fixed, none demoted (audits/PHASE3_RESHOW.md,
audits/phase3_results.csv). The rest were re-checked in audits 1-4. The work rule was settled by the owner on 2026-12-12 (section 1k). The house-lord entry 8-8 is intentionally empty: every effect in BPHS 24's verse is one the engine never
predicts (death, loss) or a character verdict.

### DISPUTED: the sources or editions conflict (the engine's choice in the note)

| Rule | Where | Source cited | Note |
|---|---|---|---|
| yoga/gajakesari_basic | reading.json | Jataka Parijata (1932 translation) VII.116 | Jataka Parijata VII.116 second form: all three of Venus, Jupiter, Mercury aspecting (owner: all three) or any one |
| match/south_rasi_kuta | reading.json | Raman, Muhurtha IX | a different school from MC; not used |
| life2/work | reading.json | Phaladeepika (Sastri 1937) chapter V, slokas 1–9, Brihat Jataka (Iyer 1885) chapter X, stanzas 1–4 (cross-check) | Phaladeepika V: always, the strongest leads; Brihat Jataka X: only when the 10th is empty, all three apply - the engine follows Phaladeepika |
| life2/ascetic_four_planets | reading.json | Phaladeepika XXVII.2; Brihat Jataka XV.1 | Brihat Jataka asks that they be powerful; both shown |
| nadi/friendship_tiers | reading.json | R.G. Rao, Bhrigu Nandi Nadi / Core of Nadi Astrology / Essence of Nadi Astrology | Rao's two tables disagree; owner's two-tier design (-1 / -0.5) |
| calc/node_dignity | js/calc.js:34 | BPHS 47.34-39 (Santhanam) | the verse itself: own signs Aquarius/Scorpio, 'some learned' say Virgo/Pisces - switch node_own_signs. The moolatrikona was missing: added. |
| calc/vimshottari_balance | js/calc.js:188 | timing.json balance_rule (school-choice) | texts and practitioners differ (time v. arc); the visitor can switch |
| calc/mean_node | js/calc.js:60 | foundation.json (school-choice) | Lahiri tabulates the mean node; many modern programs use the true node |
| calc/bombay_time | js/calc.js:133 | owner's research, consistent with Lahiri | Lahiri does not tabulate Bombay time; the end date is the owner's research |
| jaimini/karakas | js/jaimini.js:24 | BPHS 32; Murthy | seven v. eight karakas (school-choice) |
| jaimini/co_lords | js/jaimini.js:17 | Jaimini school-choice | library build; side by side in Phase 3 |
| jaimini/chara_dasha | js/jaimini.js:47-69 | BPHS 46.155-167 | chara dasha variants (school-choice) |
| jaimini/judge_sign | js/jaimini.js:93 | BPHS 50 as Murthy summarises; threshold engine | the rules from Murthy's summary; the 2-point threshold is an engine choice |

### UNVERIFIED - SOURCE TEXT REQUIRED

| Rule | Where | Source cited | Note |
|---|---|---|---|
| calc/princely_clocks | js/calc.js:139 | none in the local texts | the visitor can choose local mean time |

### UNSOURCED: no textual authority (engine design, popular or secondary-only)

| Rule | Where | Source cited | Note |
|---|---|---|---|
| disease/two_indications | reading.json | engine design (decisions.json) | engine design: a safety threshold, no text |
| themes_areas | reading.json | engine mapping (decisions.json) | 97 illnesses mapped to 50 areas |
| gochara_popular/sade_sati | reading.json | popular (labelled on the page) | the texts describe ordinary Saturn transits |
| gochara_popular/ardhashtama | reading.json | popular (labelled on the page) | the texts describe ordinary Saturn transits |
| gochara_popular/ashtama_shani | reading.json | popular (labelled on the page) | the texts describe ordinary Saturn transits |
| kp/thresholds | reading.json | engine design | engine design |
| life2/bj_powerful_threshold | reading.json | engine design | Bhattotpala on XV.1: one strong planet gives one renunciation, none gives none, two give two - but he does not define 'strong'; the threshold is the engine's |
| karma/node_axis | reading.json | Modern Vedic practice; not found in BPHS or Phaladeepika | library status popular (labelled on the page) |
| karma/atmakaraka_lessons | reading.json | Modern Jaimini teaching (as widely taught after K.N. Rao and Sanjay Rath); engine summary | library status popular (labelled on the page) |
| karma/debts_in_the_chart | reading.json | Engine choice, using the classical karakas (BPHS 32: Sun the father, Moon the mother, Jupiter the teacher) and house meanings (BPHS 11) | engine choice |
| karma/intensity | reading.json | engine measure | engine design |
| nadi/rule_5 | reading.json | IJCRME 7(2) 2022 (summary of Rao) | IJCRME only; experimental, off |
| nadi/rule_8 | reading.json | IJCRME 7(2) 2022 (summary of Rao) | contradicted by Rao (BNN: exalted Mars all alone gives great fame); experimental, off |
| nadi/rule_10 | reading.json | IJCRME 7(2) 2022 (summary of Rao) | IJCRME form; Rao's example differs; experimental, off |
| nadi/rules_11_12_15_16 | reading.json | R.G. Rao, Bhrigu Nandi Nadi / Core of Nadi Astrology / Essence of Nadi Astrology | Rao: debility 'cannot be considered wholly'; experimental, off |
| nadi/rule_18 | reading.json | IJCRME 7(2) 2022 (summary of Rao) | not found in Rao; experimental, off |
| nadi/rule_20a | reading.json | IJCRME 7(2) 2022 (summary of Rao) | not found in Rao; experimental, off |
| nadi/saturn_aspect_trigger | reading.json | R.G. Rao, Bhrigu Nandi Nadi / Core of Nadi Astrology / Essence of Nadi Astrology | aspect definition is Rao's (3, 7, 11) but not as a Saturn trigger; experimental, off |
| nadi/weights_thresholds | reading.json | R.G. Rao, Bhrigu Nandi Nadi / Core of Nadi Astrology / Essence of Nadi Astrology | weights 3/3/2/1/2 and tone thresholds: engine choice |
| varga/stability_window | js/varga.js:85 | engine design | audit 1 (2026-12-09) |
| varga/pushkara | js/varga.js:132 | popular (labelled) | audit 1 (2026-12-09) |
| varga/areas_in_vargas | js/varga.js:181 | Rath, Timing of Events (modern practice, labelled) | modern practice, not a classical rule; labelled on the page |
| varga/d10_fields | js/varga.js:193 | modern practice | library build; side by side in Phase 3 |
| reading/strong_weak | js/reading.js (Ctx) | engine design | listed since audit 1 |
| lifeq/knrao_other_events | js/lifeq.js:131 | engine extension | his team states them for marriage only |
| lifeq/two_traditions | js/lifeq.js:131 | engine design | audit 1 (2026-12-09) |
| lifeq/jupiter_over_mars_home | js/lifeq.js | engine design | audit 1 (2026-12-09) |
| lifeq/wealth_learning_grades | js/lifeq.js:219-263 | engine design | audit 1 (2026-12-09) |
| lifeq/turning_point | js/lifeq.js:264 | engine design | audit 1 (2026-12-09) |
| lifeq2/grades_tally | js/lifeq2.js:52 | engine design | audit 1 (2026-12-09) |
| lifeq2/buy_or_build | js/lifeq2.js:95 | engine reading (labelled) | library build; side by side in Phase 3 |
| lifeq2/six_ten_link | js/lifeq2.js:147 | none | audit 2 (2026-12-10) |
| lifeq2/ketu12_jupiter9 | js/lifeq2.js:300 | none | audit 2 (2026-12-10) |
| love/parashara | js/love.js:36 | engine reading in the form of K.N. Rao's connection rule | labelled |
| love/karmic | js/love.js:25 | popular (labelled) | audit 1 (2026-12-09) |
| love/calibration | js/love.js:73 | engine design (labelled: a few matches can be chance) | audit 2 (2026-12-10) |
| askq/intent | js/askq.js:119 | engine design | not an astrological rule |
| coming/votes | js/coming.js:86 | engine design | audit 1 (2026-12-09) |
| samudrika/face_thresholds | js/samudrika.js:42 | engine design | the camera only suggests; the visitor decides |

## 6. Still needed from the owner

1. A source for the clocks of the princely states, if one exists - UNVERIFIED (the form offers local mean time instead).
2. Decisions on the DISPUTED rules (section 5): most are long-standing owner questions from audit 1.

