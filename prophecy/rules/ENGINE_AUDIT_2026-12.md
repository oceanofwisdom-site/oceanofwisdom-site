# Prophecy Engine audit, December 2026

The owner's brief: review every file; find and fix every bug; follow each source text exactly; collect only what
the rules need; measure accuracy honestly. Rules without a trustworthy source are listed, never invented.
All fixes are on the work branch `ccr-715807c5-ua1sbm` (not on main without the owner's approval).

References used for the astronomy: N.C. Lahiri, *Advance Ephemeris 1951-2050* and *Tables of Ascendants*;
B.V. Raman, *110-Year Ephemeris 1891-2000*; L.D. Swamikannu Pillai, *An Indian Ephemeris 1800-2000* (all four
supplied by the owner and read in full). Rule texts: the library's full texts (BPHS tr. Santhanam, Phaladeepika
tr. Sastri 1937, KP Readers, K.N. Rao's team on marriage timing, Uttara Kalamrita, Muhurtha, and others).

## 1. The most serious problems (all fixed)

1. **Indian birth times 1870-1947 could be an hour wrong** (calc.js). The time-zone database put all of India on
   Bengal's war time from October 1941 and missed Calcutta time and Bengal time; before 1906 it used Madras time
   for every town. Now Lahiri's table of Indian clocks (*Tables of Ascendants* p. v), Raman's war-time dates, and
   Bombay time for Mumbai 1906-Sept 1941 (owner's research, consistent with Lahiri); a form question lets the
   visitor say which clock the record uses, including ghatikas after sunrise.
2. **Dasha dates used a 365.25-day year with no textual source** (calc.js, jaimini.js). Lahiri's ephemeris states
   that dasha periods are based on the Savana year of 360 days; now 360.
3. **The general dasha rule read the wrong chart** (reading.js). BPHS 47.5-6 judges the dasha lord 'at the
   commencement of the Dasha'; the engine used its birth position.
4. **Raja yoga did not follow BPHS 34.11-15** (reading.js): conjunction counted anywhere, one form missing, and the
   evil-house exclusion missing.
5. **Rahu's good transits were always 'blocked'** (reading.js): it was given the Sun's vedha points, each of which
   is always occupied by Ketu; Phaladeepika gives the nodes no vedha.
6. **K.N. Rao's marriage timing did not match his team's book** (lifeq.js), in both the dasha and the double-transit
   condition, and the Jaimini marriage condition (parameter 2) was a different rule.
7. **KP read Rahu and Ketu as agents of their sign lord only** (kp.js); KP Reader II: conjoined planet first, then
   aspecting planet, then sign lord.
8. **Planetary positions were 0.2-0.3' off Lahiri's basis** (calc.js): the ayanamsa constant was 0.24' low and
   nutation was not removed (Lahiri: 'apparent nirayana longitude').

## 2. Findings table

| File | Line | Problem | Source | Fix | Severity |
|---|---|---|---|---|---|
| js/calc.js | 130 (lahiriIndiaOffset), 125 (nearBombay) | Indian clocks 1870-1947 wrong by up to 1 h | Lahiri ToA p. v; Raman 110-Yr p. vii; owner (Bombay) | Lahiri's table; Bombay time to Sept 1941; clock question | High |
| js/calc.js | 25 (YEAR_DAYS) | Dasha year 365.25 d, unsourced | Lahiri AE preface and pp. 97-99; BPHS 46.16 | 360-day Savana year (also jaimini.js) | High |
| js/reading.js | 175 (general) | BPHS 47.5-6 applied to natal positions | BPHS 47.5-6 | Lord's position when the period begins | Medium |
| js/reading.js | 221 (raja yoga) | Conjunction anywhere; 'trinal lord in angle' missing; 34.15 missing | BPHS 34.11-15 | As the verses | Medium |
| js/reading.js | 429 (transits) | Rahu good transits always blocked by Ketu | Phaladeepika XXVI.2-8 | No vedha for the nodes | Medium |
| js/lifeq.js | 65 (kn), 80 (jcd) | K.N. Rao P1/P4 and Jaimini P2 not as the book | K.N. Rao's team, Astrology and Timing of Marriage | As the book (rashi chart) | Medium |
| js/kp.js | 85 (agentsOf) | Nodes always agents of the sign lord | KP Reader II | Conjoined, else aspecting, else sign lord | Medium |
| js/calc.js | 43, 55 (lahiri, trueAyanamsa) | Ayanamsa 0.24' low; nutation not removed | Lahiri AE p. 52, p. 109; Sun tables 1991-94, 2003-06 | 23.857092; true ayanamsa | Medium |
| js/calc.js | 32 (MOOLA) | Moon MT from 4 deg, Mercury from 16 deg | BPHS 3.51-54 | 3 deg and 15 deg | Medium |
| js/calc.js | 261 (sunrise) | Sunrise by upper limb with refraction | Lahiri AE p. 91 | Centre of the Sun, true horizon | Low |
| js/calc.js | 240 (adhika) | Adhika months not marked | Lahiri AE p. ix | Marked | Low |
| js/calc.js | 104 (clockChange) | Repeated/skipped hour resolved silently, inconsistently | - (correctness) | Flagged; clock before the change | Low |
| js/calc.js | zoneOffsetMinutes | Seconds of old LMT offsets lost (to ~7' of lagna) | - | Seconds kept | Low |
| js/reading.js | 54 (aspects) | Nodes given 5/7/9 (unsourced; lifeq used 7th only) | BPHS 26.2-5 | 7th only, everywhere (also lifeq2.js) | Low |
| js/jaimini.js | 140 (argala) | 5th/9th pair and vipreet argala missing; ties counted as unobstructed | BPHS 31.2-9 | As the verse | Low |
| js/varga.js | 160-163 | Vargottama cited to 'secondary sources'; 'strengthens the whole chart' gloss | Phaladeepika III, XX.22, VII.5 | Primary citations; wording as VII.5 | Low |
| rules/parashara/yogas.json | neecha_bhanga | 'after early difficulty' not in the verse | Phaladeepika VII.26-30 | Wording as the verse | Low |
| backtest/chart.py | positions | Python harness used astrometric places | - | Apparent places; JS v Python now 0.18' | Low |
| js/app.js | 186 (shifted) | Lagna-stability shift re-derived the clock | - | shiftMs keeps the clock | Low |
| .github/workflows | browser-tests.yml | Node and rule tests never ran in CI | - | Added | Low |
| js/app.js | help text | An unescaped apostrophe broke the page (caught by tests before commit) | - | Fixed; syntax_test.js added | (process) |

## 3. Corrected code
Commits on `ccr-715807c5-ua1sbm`, 2026-12-09: 719002e (ayanamsa, Indian clocks, clock changes, moolatrikona),
8cad7b2 (true ayanamsa, 360-day year, sunrise, ghatika input), the adhika commit, the Bombay-time commit, the
reading.js fidelity commit, the K.N. Rao/Jaimini commit, the KP-agents commit, the argala/vargottama commit,
the CI commit, and the back-test v3 commits (protocol 2706579, then results).

## 4. Questionnaire changes
- New, for South Asian births: 'Which clock is the birth time written in?' - the ordinary clock (default), ghatikas
  and palas after sunrise (traditional horoscopes), IST, Bombay time, local time of the birthplace (Travancore,
  Hyderabad...), Madras railway time, Calcutta time.
- Checked: every other field is used by a rule or by the report (name, intention: display only).
- Not added: anything the rules do not use.

## 5. Texts table (sources the engine's predictions rely on)

| Text (edition) | In the library as | Local full text | Checked in this audit |
|---|---|---|---|
| BPHS (R. Santhanam) | parashara/* | yes | ch. 3, 6, 7 (vimshopaka; combustion table), 8, 15 (open: 15.3), 26, 31, 34, 36, 37, 39, 46.16, 47.5-6, 54, 57, 60, 75: verified or fixed |
| Phaladeepika (V.S. Sastri 1937) | parashara/* | yes | V.9, VI.57, VII.5, VII.26-30, XIV.1, XVIII.17, XX.22, XXVI.1-8: verified or fixed |
| Brihat Jataka (Iyer 1885) | moon signs, yogas | yes | vargottama definition; not otherwise re-checked |
| Jataka Parijata (1932) | parashara/jataka_parijata | yes | not re-checked (Gajakesari basic form cited VII.116) |
| Saravali (Santhanam) | parashara/* | yes | not re-checked |
| Uttara Kalamrita (P.S. Sastri) | parashara/* | yes | node-aspect note found (not used) |
| KP Readers I-VI (Krishnamurti) | kp/* | yes | house sets (II, III, IV), node agents (II): verified or fixed |
| K.N. Rao's team, Astrology and Timing of Marriage | parashara/marriage_timing_knrao | yes | parameters 1, 2, 4, 6: fixed/verified |
| Bhrigu Nandi Nadi (R.G. Rao) | nadi/* | yes | marriage and career rounds: example-based |
| Muhurta Chintamani; Raman, Muhurtha | match/* | yes | nadi and gana groups: verified |
| Rath, Timing of Events I-II | parashara/timing_rath_knrao; step 5 | yes (PDF) | not re-checked (step 5 labelled modern practice) |
| Lahiri, Advance Ephemeris; Tables of Ascendants | (astronomy) | yes (owner) | read in full; tested |
| Raman, 110-Year Ephemeris | (astronomy) | yes (owner) | read; 21 rows tested |
| Swamikannu Pillai, Indian Ephemeris | (calendar) | yes (owner) | ch. I read; 1953 tithi/nakshatra tested |
Other traditions in the library (Western, Arab, BaZi, numerology, palmistry) were not re-checked in this audit.

## 6. Test plan and measured results
- **Astronomy:** Lahiri's ayanamsa table (7 years, within 0.1'); his three worked ascendants (within 1'); his 1968
  Indian Ephemeris values (Sun, Moon within 0.4'); 83 monthly Sun values (mean offset -0.11' and -0.04'); Raman's
  tropical longitudes, 21 rows x 6 planets (within about 1'); British summer time 1936-85 (36/36); Pillai 1953
  (10 new/full moons same day, within 2.1 h; nakshatras within 5.2 h, the Surya Siddhanta gap); 25 edge cases
  (polar latitudes, clock changes, date line, 1800 and 2100). All permanent tests in prophecy/tests.
- **Rules:** BPHS 6 restated verse by verse = varga.js on 2000 longitudes; friendships recomputed from BPHS 3.55;
  new tests for raja yoga, the general rule, node aspects, Rahu transits, KP agents, adhika, ghatikas, Bombay time.
- **Suites:** 17 node suites and the rule-library test pass; engine browser tests 8/8 on desktop Chromium; the
  GitHub workflow covers six devices (iPhone and iPad included).
- **Honest accuracy (back-test v3, pre-registered):** none of 15 tests beat chance at the agreed threshold
  (smallest p 0.030 against 0.0033); real charts did no better than random ones. See backtest/REPORT_V3.md.

## 7. Rules without a trustworthy classical source (for the owner)
Engine design: 'strong/weak' from dignity, combustion and house; wealth/learning grades; turning point; two
traditions agreeing makes a window; KP thresholds; K.N. Rao's marriage parameters applied to children, career and
home; Jupiter over Mars for a home; per-tradition votes; karma measure and debts; face/palm thresholds.
Popular/modern (labelled): sade sati names; Ketu = past, Rahu = direction; 'karmic' love link; pushkara navamsa;
each life area in its divisional chart (Rath); Lo Shu, Kua, destiny number.
Ambiguous in the texts: 'evil house' in BPHS 34.15 (34.4 v 34.7); nodes in Sunapha/Anapha; the Moon in an angle
cancelling Kemadruma; BPHS 15.3 '5th lord' (Santhanam) used for the 4th lord; Rahu's aspects per P.S. Sastri's note
(settled 2026-12-11, owner's decision A: the 7th only, as BPHS 26.2-5); start of IST (settled 2026-12-10: 1 Jan 1906, Raman and Lahiri; the '1 Jul (Pillai)' could not be found in the local copy and is withdrawn); clocks of princely states.

## 8. Follow-ups approved by the owner (2026-12-09)
1. **BPHS 7.8** implemented (varga.js bphs7, report section 'What BPHS reads from the other divisions'): a house
   whose lord is in a malefic shashtiamsa diminishes, one whose lord is in a benefic's shodashamsa flourishes
   (translator's note: 'benefic' = a sign of a benefic). Benefic/malefic shashtiamsas: the translator's marks
   (33 benefic, 27 malefic). Houses of people are only said to 'need more care'.
2. **The other divisions** (BPHS 7.1-8 with 6.52's good divisions: exaltation, moolatrikona or own sign, or a sign
   of the lord of an angle from the Arudha Lagna; combust planets excluded): hora (the 2nd lord), bhamsa,
   khavedamsa, akshavedamsa, shashtiamsa; the trimsamsa (misfortunes) only at Candid and Explicit. Method as the
   translator shows for learning (house lords in a good division of that varga). There is no D90 in BPHS; the
   engine has BPHS's sixteen (D1-D60) and adds no unsourced division.
3. **K.N. Rao parameters 1 and 2 in the navamsa** (lifeq.js): D9 Lagna, its lord, the D9 7th and its lord; the D9
   7th lord for the chara condition; used only when the birth time fixes the D9 Lagna.
4. **Verse check of the remaining period rules and the smaller modules:**
   - 78 period rules (BPHS 52-61): every condition the engine uses was checked to appear in its verse (automatic
     term check, then the 12 flagged rules read by hand): 77 confirmed; Jupiter-Mars good conditions (56.64-68)
     cannot be checked - the page is missing from the scan.
   - askq.js KP house sets: all found in the Readers; two citations corrected (health 1-5-11 is Reader V; change
     of work 3-10-12 is Reader VI).
   - love.js: KP separation and short-separation-then-reunion rule confirmed (Reader IV); its Parashara rule
     (period lords on the 5th/7th or with Venus) relabelled as an engine reading - K.N. Rao states his rule for
     marriage only.
   - coming.js: sub-sub-periods in proportion to the dasha years (BPHS 61, confirmed through 62.1); transits as
     Phaladeepika XXVI.
   - match.js: Bhakoot = Muhurta Chintamani's 'षष्टाष्टे नवपंचमे व्ययधने' (6-8, 9-5, 12-2) with the same-lord /
     friendly-lord exception; nadi and gana groups confirmed. (Raman's South Indian Rasi Kuta is directional - a
     different school, not used.)
   - samudrika/features: 'right hand of a man, left of a woman' cited to Iyer's note to Brihat Samhita 70.10 - the
     note is not legible in the local scan: cannot verify here.
   - nadi.js: rules are R.G. Rao's example-based readings (already labelled school choice); not re-checked line by line.

## 9. Second audit (2026-12-10)
The owner sent the same brief again. This pass covered what the first one did not: an independent ephemeris, the
modules not read line by line (nadi.js, coming.js, love.js, lifeq2.js, places.js, match-app.js, vault.js,
offline.js, sky-ahead.js, samudrika.js), and the texts not re-checked (Brihat Jataka, Jataka Parijata, R.G. Rao).

### 9.1 Most serious problems found (all fixed)
1. **Wrong retrograde flag near a station** (calc.js): direction came from a one-day forward step; 36 of 2022
   test charts disagreed with Swiss Ephemeris's instantaneous speed. Retrograde feeds combustion limits, the Nadi
   rules (6, 18-20) and the chart. Now a two-hour central difference: 0 disagreements. Same fix for 'the sky now'.
2. **Ascendant and KP cusps up to 1.6' off at high latitude** (calc.js, kp.js): the mean obliquity was used with
   the apparent sidereal time. Now the true obliquity; worst 0.29' on 2022 charts (0.01' on the permanent set).
3. **Rahu's good transits always blocked in 'the coming months'** (coming.js): the first audit fixed this in
   reading.js only. Also the Sun could obstruct Saturn, which Phaladeepika XXVI.5 excludes; Mars got no vedha check.
4. **Unknown birth time presented as certain** (match-app.js, app.js): every kuta counts from the Moon's
   nakshatra, which changes on most days; the match now names the change(s) and the time. The main report says
   whether the Moon changed sign or nakshatra that day, or how many years the dasha dates can be off; with a time
   range, how many months they move.

### 9.2 Findings table
| File | Line | Problem | Source or reason | Fix | Severity |
|---|---|---|---|---|---|
| js/calc.js | chart(), speed | Retrograde by a 1-day forward step; 36/2022 wrong | Swiss Ephemeris speeds | Central difference, ±1 h | High |
| js/calc.js, js/kp.js | ascendant(), placidus() | Mean obliquity with apparent sidereal time: to 1.6' (lat 65) | Swiss Ephemeris houses | True obliquity (A.e_tilt) | Medium |
| js/coming.js | 46-63 | Vedha for Rahu (always Ketu); Sun obstructing Saturn; Mars unchecked | Phaladeepika XXVI.3-5 | As the verses, as reading.js | Medium |
| js/match-app.js | render | Unknown time: noon Moon's nakshatra shown as certain | correctness | Names each change and its time | Medium |
| js/app.js | compute | Unknown/rough time: no statement of dasha-date uncertainty | correctness | Sign/nakshatra change or years/months shown | Medium |
| js/nadi.js | build, karaka | Rules 5 and 18 missing; rule 8 tested the wrong list | IJCRME 2022 rules 5, 8, 18 | Implemented, tested | Low |
| rules/nadi/essence_of_nadi.json | enmity_rao note | Said Rao's short enemy table is used; the engine uses the IJCRME table | build_reading_rules.py | Note corrected; owner question | Low |
| js/reading.js | gajakesari | Jataka Parijata VII.116's second form never coded; 'weaker' not in JP | JP VII.116-117; Santhanam's note | Coded; meaning as VII.117 | Low |
| js/lifeq2.js | spiritual | Cited Brihat Jataka XV but applied only Phaladeepika's condition | BJ XV.1 'powerful'; Ph. XXVII.2 | Both shown, which applies | Low |
| js/places.js | load, villages | A failed fetch was cached: villages never loaded after going online | correctness | Failures not cached; test | Low |
| js/love.js | timeline | null.concat when the Lagna is unknown (unreachable today) | robustness | Guarded | Low |
| js/app.js, js/match-app.js | validate | A future date of birth was accepted | input validation | Refused | Low |
| js/app.js | drawSky | Same 1-day retrograde step | as row 1 | as row 1 | Low |
| js/offline.js, sw.js | comments | 'about 2 MB' offline; it is 2.75 MB | measured | 'about 3 MB' | Info |

### 9.3 Corrected code
Commits on `ccr-715807c5-ua1sbm`: 0a994a1 (obliquity, retrograde, Swiss Ephemeris test), a17ef5e (Nadi rules,
vedha, unknown-time warnings, places retry), fe6697b (Gaja Kesari, ascetic yoga, love guard), and this report.

### 9.4 Questionnaire
Kept (each used by a rule): date, time, accuracy of the time (stability of Lagna, D9 and now the dasha-date
spread), place (lat, lon, zone, Indian clock region), which clock / ghatikas (Lahiri's clocks; Pillai's ghatikas),
gender (Nadi's partner karaka, Venus or Mars; Samudrika's verses for men and for women; skipped for 'another identity'), status
(marriage timing is not offered to the married), level, remedies opt-in, 'I understand', 18+.
Edited: date of birth must not be in the future (main form and match). Deleted: none. Added: none - the rules
need nothing more. Display only, no rule: name and intention (the owner kept them; both stay on the device).
Rectification: none is offered, so there is no method to check.

### 9.5 Texts checked in this pass
| Text | Used by the engine for | Checked | Status |
|---|---|---|---|
| Brihat Jataka (Iyer 1885) | Moon-sign portraits (XVII), work (X, cross-check), ascetic yoga (XV) | XVII.1 and 8 against the code's text; XV.1 | verified (paraphrased and softened, by the owner's rules); XV fixed |
| Jataka Parijata (1932) | Gaja Kesari basic form (VII.116-117) | VII.116-117 | verified; second form added |
| BPHS (Santhanam) | Gaja Kesari full form (36.3-4) | 36.3-4 | verified, code matches |
| Phaladeepika (Sastri 1937) | vedha (XXVI.3-5), ascetic yoga (XXVII.2) | read | verified; coming.js fixed |
| R.G. Rao's rules as numbered by A. Jagadeesan and K. Jothimani, IJCRME 7(2) 2022 | nadi.js karaka reading | rules 1-20 read | 1-9, 18-20 implemented; 10-17 not (listed) |
| R.G. Rao, Core of Nadi Astrology / Essence of Nadi Astrology | friendship tables | Mercury's enemies | the two books disagree (owner question) |
| Saravali, Uttara Kalamrita, Sarvartha Chintamani, Bhavartha Ratnakara, Kalaprakasika, Stri Jataka | in the library | not cited by any compiled engine rule | cited-but-unused by the engine (library and guide pages only) |
| Western, Arab, BaZi, numerology rule files | other pages of the site | not loaded by the engine | outside the engine |

### 9.6 Test plan and measured results
- **Independent ephemeris:** Swiss Ephemeris 2.10.03 (Moshier, no data files) on 2022 charts, 1800-2099 (22 edge
  cases: midnight, one second before midnight, leap days 1904/2000/2024, 1800-1888, Tromso, Svalbard, McMurdo,
  Ushuaia, Quito, the date line both sides). Worst: Sun 0.10', Mars 0.22', Mercury 0.24', Jupiter 0.19', Venus
  0.35', Saturn 0.22', mean node 0.01', Lahiri ayanamsa 0.014', ascendant 0.29', Placidus cusps 0.30' (below 66°).
  The Moon is within 0.18' to 2049 and 1.1' by 2100: the two programs extrapolate future Delta-T differently, which
  nobody can settle yet. No sign, nakshatra or ascendant-sign disagreement; retrograde flags 0 disagreements.
  KP ayanamsa: the engine follows Krishnamurti's own table, which differs from Swiss Ephemeris's KP ayanamsa by
  up to 0.58' (1815) - the book is followed. Sunrise (disc centre, no refraction, as Lahiri): within 0.3 s on 32.
  Permanent: prophecy/tests/swisseph_test.js (302 charts) and scripts/build_swisseph_reference.py.
- **Suites:** 19 node suites and the rule-library test pass; engine browser tests 10/10 on desktop Chromium (new:
  the match warns of a Moon change on 1 July 1992, when the Moon crossed all of Punarvasu; the dasha note).
- **Accuracy:** back-test v3 re-run on the new code (backtest/results_v3_rerun_2026-12-10.json): real-chart hits
  identical, two random-chart rates moved by 0.001. Still no rule beats chance (smallest p 0.030 against the
  pre-registered 0.0033). No accuracy figure is claimed anywhere on the site.
- **Still unproven:** every interpretive rule (the back-test found none better than chance); Nadi rules 10-17;
  the Jupiter-Mars period verses (56.64-68, page missing); Iyer's note to Brihat Samhita 70.10 (illegible).

### 9.7 New questions for the owner
1. Nadi friendship: Rao's Core of Nadi (Mercury's enemies: Moon, Ketu, Jupiter, Mars; used now, with the IJCRME
   table) or the short enemy table of Essence of Nadi Astrology (Mercury's enemies: Mars, Ketu)?
2. Jataka Parijata VII.116, second Gaja Kesari form: does 'aspected by Venus, Jupiter and Mercury' mean all three
   (coded now) or any of them?
3. Brihat Jataka XV.1 'powerful': the engine reads it as exalted, moolatrikona or own sign. Is that the reading
   you want, or shadbala?
4. Nadi rules 10-17 (the node axis; exchanges cancelling debility or combustion; a retrograde karaka acting from
   the previous sign): implement them, or leave them out as now?
5. Saturn's Nadi transit rule says 'over or aspect from' natal Jupiter, Venus or the Sun; the engine times only
   'over'. Add the aspects (7th and trines, Nadi's 'same direction')?
Engine-design items added to section 7's list: the Nadi weights and tone thresholds; 'Ketu in the 12th or
Jupiter in the 9th' and 'the 6th and 10th lords linked' in life questions 2.

## 10. The owner's answers to 9.7 (2026-12-10), as implemented
Each answer was checked against the texts before coding; where the reasoning offered went beyond what the texts
say, the texts were followed and the difference is noted.
1. **Nadi enmity in two tiers** (owner's design): an enemy in Rao's short table (Essence of Nadi Astrology) counts
   -1; an enemy only in the longer table (IJCRME / Core of Nadi) counts -0.5 and is worded 'mild friction'. Jupiter
   and Rahu: friends in the longer table, enemies in the short one - the short table wins (-1). No new prediction
   texts were added for the tiers (the suggested 'mental restlessness' wordings have no source).
2. **Gaja Kesari, Jataka Parijata VII.116**: all three of Venus, Jupiter and Mercury must aspect the Moon (kept).
3. **Brihat Jataka XV.1 strength**: Varahamihira's own measures (II.19-21: positional, directional, motional,
   temporal; natural strength for ties) rather than BPHS shadbala, because no worked shadbala example is available
   to test a shadbala implementation against. 'Powerful' = three or more of the four kinds (engine choice).
   Planetary war per BPHS 79.9 (within 1 deg; Venus always wins, otherwise the northern planet), with ecliptic
   latitude now computed (C.G. Rajan's 1925 Mars-Saturn example reproduced: Saturn wins; Rajan prints Saturn's
   latitude as 2 deg 25', the engine and Swiss Ephemeris give 2 deg 05'). Exceptions: XV.2 (strongest combust:
   reverence without initiation; defeated and aspected: the wish is not fulfilled) and XV.1 (defeated, not
   aspected: taken up, later left). The ascetic orders themselves (Sakya, Ajivika ...) are not named: owner's rule
   of no religion predictions. Not used: 'greatest brilliancy' (undefined in the text), lords of year and month.
4. **Nadi rules 10-17 and Saturn's aspects**, as the rules are printed (IJCRME 2022): 10 - Jupiter and Saturn on
   opposite sides of the Rahu-Ketu axis: work 'set outside'; 11, 12, 15, 16 - in an exchange of signs each planet
   is read in its own sign and debility is removed; 17 - follows from that (the arriving planet meets an exalted
   one); 13 - combustion removed (the Nadi layer does not use combustion); 14 - a retrograde karaka takes the
   planets in the sign behind it as company (weight 2, an engine choice for the text's 'half-sighted').
   Exchanges apply to the natal reading only; transit timing stays on the birth signs (Rao's Chart 4).
   Saturn's aspect for the transit rule uses Rao's own definition (Essence of Nadi Astrology, preface): a planet
   is aspected from the 3rd, 7th and 11th signs, the nodes excepted - not the 1-5-9 / 2 / 7 / 12 set suggested,
   which is the natal 'combination' rule, nor Parashari 3rd/10th. Only natal Jupiter, Venus and the Sun, as the
   rule names them. Rules 10-17 contain nothing on degree order within a sign, so none was added.
- **Tests:** nadi_test (rules 10, 14, 15, Saturn's aspects), lifeq2_test (Rajan's planetary war; XV.1-2 on a
  hand-built chart), all 19 suites, engine browser tests 10/10. Back-test v3 re-run: unchanged (its Nadi tests time
  Jupiter only), so the new Saturn-aspect timing is **not yet measured** against real lives.

## 11. Strict textual mode (owner, 2026-12-10)
The owner asked that only rules stated in the editions held be encoded, with anything from secondary notes behind
a flag. `strict_textual_mode` (rules/decisions.json, compiled into reading.json) is **on**. Each Nadi rule was
re-checked against R.G. Rao's own books (Bhrigu Nandi Nadi; Core of Nadi Astrology; Essence of Nadi Astrology):

| Rule (IJCRME numbering) | In Rao's own books? | Strict mode |
|---|---|---|
| 1, 3, 4, 7: the karaka read from the planets with it, in its 7th, its 12th, 'on either side', in its trines | yes (BNN preface: the sign, its lord, planets in it, in the 7th and 12th; directions in Core/Essence; 'no planets on either side', Essence) | on |
| 6, 19, 20 (retrograde half): a retrograde planet acts on the sign behind it | yes ('Whenever a planet becomes retro, the aspect of that planet would be on the rear sign', Essence) | on |
| 14: a retrograde karaka meets the sign behind it | yes (same; BNN: retrograde Jupiter 'gets the Gemini power') | on |
| Exchange of signs: each planet read in its own sign | yes (Core pp. 23-24, 37-38; BNN, the Mars-Moon example) | on |
| 11, 12, 15, 16: exchange removes debility | no - Rao: 'the debilitation cannot be considered wholly' | experimental |
| 5: exalted karaka hemmed in by enemies stays in the middle | no (Core: an exalted planet with an enemy loses exaltation power - a different rule) | experimental |
| 8: exalted karaka alone is neutral | contradicted ('As Mars is exalted and is all alone, the native will obtain great fame', BNN) | experimental |
| 10: Jupiter and Saturn on opposite sides of the node axis | no (Rao's example: Jupiter alone on one side, all others on the other) | experimental |
| 18: a direct planet exchanging with a retrograde one is retrograde | not found | experimental |
| 20 (first half): a direct enemy in the 2nd does no harm | not found | experimental |
| Saturn's transit aspect (3rd, 7th, 11th) to natal Jupiter, Venus, the Sun | the aspects are Rao's (Essence, preface), the trigger is not; Rao states Saturn's transit *over* natal Jupiter | experimental |
| 13: exchange removes combustion | the Nadi layer does not use combustion | - |
Also kept: the owner's two-tier enmity (both tables are Rao's own books; the tiers are the owner's design, marked so)
and Brihat Jataka XV with Varahamihira's strengths (Iyer's translation; 'powerful' = 3 of 4 kinds is an engine
threshold, flagged). The report tells the visitor that Saturn's aspects are left out in strict mode.
Tests: nadi_test runs every experimental rule with `{ strict: false }` and checks that strict mode leaves each one
out; all 19 suites, the rule-library test and the engine browser tests (10/10) pass; back-test v3 unchanged.

## 12. Correction (full audit, Phase 1, 2026-12-10)
Section 10.3 said no worked shadbala example was available. Wrong: B.V. Raman's *Graha and Bhava Balas* (13th ed.), with
worked examples on his Standard Horoscope, is in the local library, as is BPHS 27. A shadbala implementation can be
tested against Raman's figures (planned for Phase 3). Also: Iyer's note to Brihat Samhita (70).10 is legible (VERIFIED);
see audits/PHASE1_PROVENANCE.md.
