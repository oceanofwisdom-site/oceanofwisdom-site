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
(not used); start of IST (Raman 1 Jan v Pillai 1 Jul 1906); clocks of princely states.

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
