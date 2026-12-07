# 00 · Master Predictive Principles: Janma Nakshatra

The Nakshatra Knowledge Library for the Ocean of Wisdom Prophecy Engine. Read this file first. Files 01–04 hold the 27 individual stars. Each star there has:

1. technical attributes
2. classical predictions
3. if-then combinations
4. a pada breakdown
5. remedies

---

## 0. Sources, editions and how they are used

| Code | Work | Edition used | Status | How used |
|---|---|---|---|---|
| **BJ** | Varahamihira, *Brihat Jataka*, ch. XVI (Rikshasila: the Moon in the stars) and ch. I (exaltation points) | N. Chidambaram Iyer, Madras 1885 (archive.org `brihatjatakavar00iyergoog`) | public domain | quoted verbatim |
| **BS** | Varahamihira, *Brihat Samhita*, Adh. XCVIII (functions and properties of the asterisms), XCIX, CI (birth in the asterisms) | V. Subrahmanya Sastri & M. Ramakrishna Bhat, Bangalore 1946 (archive.org `Brihatsamhita`) | treated as in copyright | paraphrased |
| **HS** | Prithuyasas, *Hora Sara*, Adhyaya XXVIII (Nakshatra Seela) | V. Subrahmanya Sastri, 1949 (archive.org `horasara-of-prithuyasas-by-v.-subrahmanya-sastri`) | treated as in copyright | paraphrased; added after the first build. Some star names are lost in the scan, so slokas are assigned by their order (1 = Ashwini). Slokas 29–30 (death and family-loss claims) are not reproduced. |
| **RK** | Raj Kumar, *Role of Nakshatra in Astrology* | 2013 | in copyright | paraphrased, cited by chapter and section |
| **NR** | Dr N.V.R.A. Raja, *Significance of Nakshatras (Stellar) in Jyothisha* (Meena / Nadi school) | archive.org `astrology-book-collection` | in copyright | paraphrased |
| **DV** | Deepak Vishwanathan, *Secrets of Nakshatras* | 2016 | in copyright | paraphrased; DV has no pada material |
| **MC** | *Muhurta Chintamani* VI (gana, yoni, nadi, tara kuta) | already studied; `prophecy/rules/match/marriage_kuta.json` | — | cross-reference |
| **PD** | *Phaladeepika* XXVI (nakshatra transits) | already studied; `prophecy/rules/parashara/gochara_effects.json` | — | cross-reference |
| **KPK** | *Kalaprakasika* (tara paryaya, muhurta) | already studied; `prophecy/rules/muhurta/kalaprakasika.json` | — | cross-reference |

**Download notes.**
- The requested DLI Brihat Jataka (`in.ernet.dli.2015.406251`) is an English book that was OCR'd as Devanagari, so its text is unusable. Iyer's 1885 translation replaces it.
- The two PDF links point to archive.org download servers that this environment's network blocks. The same books' archive.org text layers were used instead.
- The raw texts are in `../raw_sources/` and are git-ignored, so the modern books are never committed.

**Edition caveat.**
- BS CI slokas 3–6 (Mrigashira to Purva Phalguni) are missing from the scan. The translator says the chapter repeats BJ XVI, so BJ stands in for them.
- The BS XCVIII.1–3 star counts are partly garbled in the OCR, so they are not tabulated.

### Reporting policy (binding on everything in this library)

- **No death, lifespan or family-loss prediction, at any level.** Classical and modern material that does this is **not reproduced**, only pointed to. This covers:
  - gandanta, pada-dosha and same-star-as-parent claims about parents or children
  - Din-mrityu yoga
  - "the Vipat, Pratyak or Vadha dasha brings death"
  - Sarpa-shirsha "short-lived"
  - BS XCVIII.1–3 illness-duration counts
- **Illness can be covered** as health tendencies, mapped to `levels.json` Candid themes.
- **Character, sexual and moral verdicts are marked ⚠.**
  - They are reference-only for the SLOW report.
  - In a **marriage match** they may be used only as *tendencies or risk factors*, worded with care, never as verdicts.
- **Remedies only if the visitor ticks the box.** Gem advice always carries a caution.
- **Gendered wording:** sources say "he" and "wife". The engine uses neutral wording ("spouse", "partner"). Rules that only make sense for one gender are skipped for visitors who don't identify as male or female.

---

## 1. Which nakshatra is the "Janma Nakshatra"?

1. **Moon's nakshatra = Janma Nakshatra.** This is the primary star (BJ XVI; BS CI; DV; RK ch.1 §3.1).
2. Some astrologers use the star of the **stronger of Lagna and Moon** (RK ch.1 §3.1). The engine keeps the Moon's star and reports the Lagna star as a second layer.
3. **Priority order for a full reading** (DV, "How do I use this book"):
   1. Moon star (inner nature)
   2. Lagna star, or the Lagna lord's star (how one meets the world)
   3. Sun star (conscious purpose)
   4. any star holding a cluster of planets, which strongly amplifies that star
4. **Strength condition** (BJ XVI closing note): the Janma Nakshatra results "will fully come to pass only if the Moon be powerful". The engine scales confidence by Moon strength: paksha bala, dignity, and benefic aspect.

### 1a. BS CI translator's rules for the birth Moon

The translator (BS CI notes) classes each star as good or bad for the birth Moon:
- **Bad:** Ardra, Ashlesha, Hasta, Vishakha, Anuradha, Jyeshtha.
- **"Not very good":** Punarvasu.
- **Good:** all the others.

The reasons he gives, usable as general rules:

| Rule | Statement |
|---|---|
| Benefic lords | The Moon gives good results in stars ruled (Vimshottari) by benefics, by itself, and by its friend the Sun. Mars-ruled stars are mildly good. Stars of malefics may be "good" but add little to finances. |
| Scorpio | The whole 8th sign (Vishakha 4, Anuradha, Jyeshtha) is bad for the Moon. It is the Moon's debilitation, and the same applies to the Moon *progressed* into the 8th house. |
| End of the 4th sign, middle of the 6th | The end of Cancer (Ashlesha) and the middle of Virgo (Hasta) are bad for the Moon. |
| Fire stars | Ardra (Rudra, a fiery star) is bad for the watery Moon but **not** for the fiery planets (Sun, Mars). |
| Junction stars | Of the three rikshasandhi stars (Ashlesha, Jyeshtha, Revati), **Revati stays good** because it lies in Jupiter's sign. |
| Saturn's signs | Stars in Capricorn and Aquarius do not make the native generous, even when their lords are benefics (cf. Dhanishta "niggard", Purva Bhadrapada "miser"). |
| Descent | Every star bad for the Moon lies in its descending half (away from exaltation), in the 4th, 6th and 8th signs, except Ardra. |

---

## 2. Stellar (star-lord) mechanics

**Star-lord rules (RK ch.2).**

| # | Rule | Source |
|---|---|---|
| 1 | A planet gives the results of its **star lord**: the houses that lord owns and occupies. The **star lord shows the nature** of the result; the **pada (navamsa) lord decides the final outcome**, and whether it is desirable. | RK ch.2 §8.9; NR (Meena) |
| 2 | **Occupants beat owners.** The most effective planets for a house are those in the star of the house lord, then the occupants of the house, then those otherwise linked. | RK ch.2 §8.9 |
| 3 | The influence rises from **sign → star → pada**. Two planets in the same sign but different stars hardly affect each other; planets sharing a star, a star lord or a pada are linked. | RK ch.2 §1.2; ch.8 §2.1 |
| 4 | **Rahu and Ketu as star lords.** A planet in a node's star gives the results of the house the node occupies, the houses of the node's own star lord and sign dispositor, and those of planets conjunct or aspecting the node. The nodes are "more powerful than the planets they represent". | RK ch.2 §5.1 |
| 5 | **Cusp star lord.** The results of a house are modified by the star lord of its cusp (most sensitive point). In horary, do this especially for the Lagna and the house of the question (karya bhava). | RK ch.2 §8.9, §9.1 |
| 6 | **Lagna-star lord and Moon-star lord strong in a good house:** good and fruitful results. A weak Lagna-star lord damages the house it occupies, more so if it also owns the 8th, the 22nd drekkana or the 64th navamsa. | RK ch.2 §8.2 |
| 7 | **The ruling planet's pada varies its period.** A dasha lord does not act uniformly through its period; results vary with the pada its star is in. Events happen in the periods of the "ruling planets". | NR (Meena 1939) |

### 2a. Jeeva and Deha lords of a house (RK ch.2 §4)

- **Jeeva lord** = the star lord of the house lord.
- **Deha lord** = the star lord of the house lord's sign dispositor.

How the two relate decides how the house fares:

| Jeeva–Deha relation | Result for the house |
|---|---|
| Both in their own stars; exchange of stars or signs; 5/9 from each other | the house prospers very well |
| Conjunct; 1/7, 3/11, 2/12 or 6/8 from each other | the house gradually suffers |

These are not the Jeeva and Deha *signs* of the Kalachakra dasha.

### 2b. Star "aspects" (NR, after N.V. Raghavachary, Meena school)

A planet's star "aspects" other stars counted from it (the star itself = 1):

| Planet in the star | Aspected stars |
|---|---|
| Sun | 7th, 8th, 11th, 16th, 21st, 26th (the OCR reads "2 land 26"; 21st assumed) |
| Moon | 4th, 8th, 10th, 15th, 18th |
| Mars | 3rd, 7th, 8th, 15th |
| Mercury, Jupiter, Venus, Saturn | 3rd and 5th |
| Saturn (special) | 15th and 16th |
| Jupiter (special) | 10th and 19th |

Status: school-choice (Meena / Nadi). Recorded for study; not used by the engine until a second source confirms it.

### 2c. The nature a planet takes from its star (Meena, *Nadi Jyothisha* Part One ch. III)

A planet becomes sattvic, rajasic or tamasic according to the **lord of the star it occupies**, and the result depends on the planet as well. Highlights:
- **Sun, Moon, Jupiter:** good in the stars of the Sun, Moon, Jupiter and Mercury. In the stars of Mars, Ketu, Saturn and Rahu they turn tamasic and give bad results, **even when exalted**. Meena's cases include Jupiter exalted in a Ketu star or in Pushya, the Moon in Ashwini, and Venus exalted in U. Bhadrapada.
- **Mercury:** best in Jupiter's, its own and the Moon's stars; mixed in Venus's; bad in the stars of Rahu, Saturn, Mars and Ketu.
- **Venus:** good in the stars of Mercury, the Sun and Rahu; mixed in Jupiter's and the Moon's; bad in Saturn's, its own and Mars's.
- **Saturn:** good in Ketu's stars, fair in Jupiter's, mixed in the Moon's, Mercury's and the Sun's; bad in its own, Mars's and Venus's.
- **Mars:** best in the Sun's stars, then Mercury's, then Rahu's.

The full table, with Meena's good placements for each lagna, is in `prophecy/rules/nadi/meena_stellar.json`.

**Conflict.** Raja (NR) gives each star one fixed guna by its lord; that is the "Guna" row in files 01–04. Meena's original rule depends on the planet as well. The engine uses Meena's table and falls back to NR only where Meena is silent.

---

## 3. Tara Bala (Navatara)

**Count** from the Janma Nakshatra to the target star, inclusive. Divide by 9; the remainder (9 if none) is the tara.

The target star can be:
- the day's star (muhurta)
- a transiting planet's star
- a dasha lord's natal star
- a partner's star (matching)

The rule is in Raman 1948 and MC III.19 (`timing.json`), KPK XXXIII and RK ch.3 §7.2.

| # | Tara | Stars from birth star | Meaning (Raman / KPK / RK) | Quality | Report wording |
|---|---|---|---|---|---|
| 1 | Janma | 1, 10, 19 | danger to the body (Raman); failure of health and business (KPK); mixed, body welfare (RK) | unfavourable for new starts | "a day to rest and go slowly" |
| 2 | Sampat | 2, 11, 20 | wealth, prosperity, family | good | |
| 3 | Vipat | 3, 12, 21 | dangers, losses, impediments | unfavourable | "avoid big decisions" |
| 4 | Kshema | 4, 13, 22 | well-being, honour, comfort | good | |
| 5 | Pratyak (Pratyari) | 5, 14, 23 | obstacles, troubles | unfavourable | "expect resistance" |
| 6 | Sadhana (Sadhaka) | 6, 15, 24 | realisation of aims, gain, favours | good | |
| 7 | Naidhana (Vadha) | 7, 16, 25 | the worst of the nine; RK: very severe problems | most unfavourable | "a day to avoid new starts" (never danger) |
| 8 | Mitra (Maitra) | 8, 17, 26 | good; wealth and honour | good | |
| 9 | Parama Mitra (Adhi-Mitra) | 9, 18, 27 | very favourable (Raman, KPK); mixed (RK) | very good | |

**Rounds** (KPK XXXIII; RK differs):
- KPK: the 10th star carries half the Janma effect and the 19th half of that. In the second round, only the 1st quarter of the 3rd, the 4th quarter of the 5th and the 3rd quarter of the 7th are avoided. The third round has no faults.
- RK treats all three rounds alike.
- **Engine:** follows KPK, and records RK as a variant.

**Partial exceptions** (Raman): on an otherwise good day, only the first 1, 7, 3 and 8 ghatis (24 minutes each) of the Janma, Vipat, Pratyak and Naidhana stars are harmful.

**Chandra Bala versus Tara Bala** (RK ch.3 §7.1–7.2):
- Transit Moon in the 1st, 3rd, 6th, 7th, 10th or 11th from the natal Moon: favourable.
- In the 2nd, 5th or 9th: neutral.
- In the 4th, 8th or 12th: avoid.
- **When the Moon is strong, Chandra Bala takes precedence; when it is waning or afflicted, Tara Bala does.**
- In every case, avoid the star's vishaghati (§6).

**Birth-star day: the sources conflict.**
- RK ch.6 §5.1 (citing "the classics"): avoid auspicious work on one's Janma Nakshatra day, and be careful on those days during malefic dashas.
- Raman: the birth star is *favourable* for sacred rites, agriculture, buying land and beginning studies.
- **Engine:** no new worldly ventures on the birth star; spiritual and study starts are fine.

**Tara Bala in matching** (MC VI.24; RK ch.9 table 27):
- Count bride→groom and groom→bride. Remainders 3, 5 and 7 are bad.
- Both ways good: 3 points. One way good: 1.5. Both ways bad: 0.
- RK labels this kuta "longevity". **Engine label:** "day-to-day harmony and wellbeing" (policy).

---

## 4. Special stars counted from the birth star or the Sun's star

**Counted from the birth star:**

| Star | Count | Effect | Source |
|---|---|---|---|
| Vainashika | **22nd** from the birth star; its core is the 88th navamsa from the natal Moon | destruction, sabotage; a house or planet here suffers severely | RK ch.1 §3.2, ch.2 §8.7; KPK (22nd, "avoid") |
| Vainashika (variant) | **23rd** from the birth star | malefic vedha: quarrels with relatives | PD sarvatobhadra extract (`gochara_effects.json`) |
| Karma | 10th | malefic vedha: sorrow | PD |
| Sanghatika | 16th | loss | PD |
| Samudayika | 18th | something untoward | PD |
| Adhana | 19th | absence from home | PD |
| Jati | 26th | — | PD |
| Desa | 27th | leaving one's country | PD |
| Abhisheka | 28th (with Abhijit) | benefic vedha: good | PD |

**Conflict, Vainashika:** 22nd (RK, KPK) versus 23rd (PD). The engine flags the 22nd (two sources) and lists the 23rd as a variant.

**Samhara:** the star occupied by the natal Sun. "Its lord is very inauspicious for any native." A house or planet there is afflicted (RK ch.1 §3.2, ch.2 §8.7).

**Suryat Nakshatra Bindus.** Count from the Sun's star (Sun's star = 1). RK ch.2 §3 and PD (`solar_upagrahas`) agree on the positions. Mark each bindu's star in the chart; the house it falls in shows that bindu's theme.

| Bindu | Count | Theme of the house where it falls (RK) |
|---|---|---|
| Vidyunmukha | 5th | foreknowledge of events in that house, but no power to stop them |
| Shula | 8th | a private pain or longing about that house that others cannot see |
| Sannipata | 14th | recurring, obsessive thoughts (in the 6th: constant worry over rivals, cases, debts) |
| Ketu | 18th | prestige and honour through that house. Benefic transits over it bring fame; malefic transits bring worry and loss of reputation. **Event trigger:** a malefic in this star plus a dasha link (RK's Indira Gandhi 1975 example). |
| Ulka | 21st | the house "lights up" under benefic transits; confusion under malefic ones |
| Kampa | 22nd | a persistent fear about that house's fruits even while they come |
| Vajra | 23rd | the native becomes hard and unshakeable in pursuing that house |
| Nirghata | 24th | firm, unalterable determination about that house |

**Nakshatra limbs and lattas (PD XXVI).**
- The 27 stars from the birth star are laid on a figure. The star a transiting planet occupies gives gain, loss or illness. The tables are in `gochara_effects.json`.
- Latta "kicks": the 12th star from the Sun's, 3rd from Mars's, 6th from Jupiter's, 8th from Saturn's; and, counting back, the 5th from Venus's, 7th from Mercury's, 9th from Rahu's, 22nd from the Moon's. When one lands on the birth star it brings strain in that planet's area.

---

## 5. Dasha and transit triggers

| # | Trigger | Rule | Status |
|---|---|---|---|
| 1 | **Vimshottari start** | The first dasha is that of the birth star's lord; its balance = years × the unelapsed fraction of the star (BPHS 46; `timing.json`). So each star's lord colours childhood. | text-verified |
| 2 | **Tara of the dasha lord** | RK ch.6 §5.2 (citing BPHS 44.15–16): the lords of the 3rd, 5th and 7th stars (Vipat, Pratyari, Vadha) are inauspicious, and planets *in* those stars strongly affect their houses. The classical longevity reading is **not reproduced**. The engine uses: "the dasha or bhukti of the 3rd/5th/7th-star lord, or of a planet sitting in those stars, is a period for caution with health and big commitments". | standard; wording is engine-design |
| 3 | **9th star lord** | Its results are felt mainly in its antara and pratyantara, not its mahadasha (RK ch.6 §5.2). | author's rule, recorded |
| 4 | **Dasha lord's own tara** | Compute the tara of the star each dasha lord occupies, counted from the birth star. Sampat, Kshema, Sadhana, Mitra and Parama Mitra give a supportive texture; Vipat, Pratyak and Naidhana a testing one. | engine-design (extends rule 2 with the tara meanings in §3) |
| 5 | **Transits over the birth star or its lord** | Be careful when major malefics (Saturn, Rahu, Ketu, Mars) transit the Janma Nakshatra or its lord, especially in a malefic dasha (RK ch.6 §5.1). Benefics transiting the birth star or the Sampat, Kshema, Sadhana and Mitra stars: support. Wording: "slow down", "take care". | standard |
| 6 | **Transit through bindu stars** | Saturn or Rahu in the Ketu bindu (18th from the Sun's star) or another Suryat bindu, while the dasha or bhukti lord links to that house, times the event (RK ch.2 §3.3). | author's rule, recorded |
| 7 | **Ruling planets (Meena / KP)** | An event happens in the dasha, bhukti and antara of planets that signify the house through their star lords. Both NR and KP agree (`kp/core.json`). | standard (stellar school) |
| 8 | **Horary fructification** | Count from the Sun's star to the Lagna's star at the query: 1: 7 days · 2: 6 months · 3: 20 days · 4: 4 months · 5: 13 days · 6: 16 days · 7: 3 months · 8: 6 months · 9: 5 months · 10: 3 months · 11: 26 days · 12: 5 months · 13: 4 months · 14: 48 months · 15: 12 days · 16: 20 days · 17: 22 days · 18: 17 days · 19: 16 days · 20: 3 months · 21: 5 months · 22: 30 days · 23: 30 days · 24: 30 months · 25: 15 days · 26: 10 days · 27: 27 days. Valid only when the Lagna lord, the 10th lord and the Moon are strong and linked (RK ch.2 §9.4). | author's rule, recorded, not used |

---

## 6. Sensitive degrees

| Point | Where | Effect | Source |
|---|---|---|---|
| **Gandanta (gand-mool)** | last pada of Ashlesha, Jyeshtha and Revati; first pada of Magha, Mula and Ashwini (sign and star junctions together) | a weak, "fragile" point for a planet or the Lagna. A planet here needs other support. Classical family-loss claims are **not reproduced**. | RK ch.1 §3.3 |
| **Vishaghati** | 4 ghatis in every star, at a fixed place (listed per star in files 01–04) | "very inauspicious for any event": avoid for muhurta. A natal Moon here is treated as a health-care flag. | PD, quoted by RK ch.6 §4.3 |
| **Pushkar navamsha** | fire signs 7th and 9th navamsa; earth 3rd and 5th; air 6th and 8th; water 1st and 3rd (24 padas, marked in 01–04) | strongly benefic; a planet here "bestows extraordinarily good results". More planets here raise status and fame. | RK ch.6 §7.1 |
| **Pushkar bhaga** | fire signs 21st degree; earth 14th; air 24th; water 7th | a very benefic degree | RK ch.6 §7.2 |
| **Exaltation and debilitation points** | Sun 10 Aries (Ashwini 4) / 10 Libra (Swati 2); Moon 3 Taurus (Krittika 2) / 3 Scorpio (Vishakha 4); Mars 28 Capricorn (Dhanishta 2) / 28 Cancer (Ashlesha 4); Mercury 15 Virgo (Hasta 2) / 15 Pisces (U. Bhadrapada 4); Jupiter 5 Cancer (Pushya 1) / 5 Capricorn (U. Ashadha 3); Venus 27 Pisces (Revati 4) / 27 Virgo (Chitra 2); Saturn 20 Libra (Swati 4) / 20 Aries (Bharani 3) | dignity at its peak or its lowest | BJ I |
| **Yamaghanta (weekday + star at birth)** | Sunday–Magha, Monday–Vishakha, Tuesday–Ardra, Wednesday–Mula, Thursday–Krittika, Friday–Rohini, Saturday–Hasta | an inauspicious birth combination, "akin to Rahu-kala" | RK ch.6 |
| **Din-roga yoga** | **daytime** birth in Ashlesha 1, U. Bhadrapada 1, Bharani 2, Mula 2, U. Phalguni 3, Shravana 3, Mrigashira 4, Swati 4 | adverse for health (a health-care flag). Night birth cancels it. | RK ch.6 §4.2 |
| **Din-mrityu yoga** | — | a longevity rule: **not reproduced** | RK ch.6 §4.1 |
| **Pada-dosha** | Pushya and Hasta, by pada | family-loss claims: **not reproduced** | RK ch.6 §6 |

---

## 7. General combination rules (all stars)

1. **IF** the Lagna and Moon are in the same star (best in the same pada) **AND** Jupiter with Mercury or Venus occupy one star **THEN** "excellent character, happy, learned, intelligent, wealthy, good family life". This is one of the strongest *positive* character indicators for a marriage match (RK ch.6 §5.2).
2. **IF** malefics occupy the stars immediately before **and** after the birth star **THEN** the native has fewer comforts from the parents (RK ch.2 §8.6). Worded as "less support from family early on".
3. **IF** a child's birth star differs from both parents' **THEN** the child enjoys the most affection from them (RK ch.6 §5.2, the positive half only).
4. **IF** the Sun and Moon are closely conjunct in **Anuradha** (worse in its second half) **THEN** Sarpa-shirsha: poor luck, indifferent health and stunted promise, even in an otherwise strong chart. RK's longevity line is omitted (RK ch.2 §8.5).
5. **IF** the Sun and Moon are closely conjunct in an Aries or Sagittarius Lagna **THEN** the defects of the waning Moon are removed and many good results follow, even over gandanta (RK ch.2 §8.4).
6. **Especially good placements** (RK ch.2 §8.3):
   - Sun well placed in Pushya, Uttara Phalguni, Mula or Revati.
   - Mars in Ashwini, Anuradha or Dhanishta.
   - Moon in Ashwini, Krittika, or a tripushkara star.
   - Venus in Ashwini, Krittika, Pushya, Swati or Revati.
7. **IF** a planet sits in the Vainashika star (22nd) or the Samhara star (the Sun's) **THEN** the house or planet is severely afflicted (RK ch.2 §8.7).
8. **IF** the karaka of the mind is linked with a karaka of wrongdoing **AND** one of them is in Ardra **THEN** a tendency to break rules (RK ch.2 §1.2). Character risk factor only: marriage-match use, careful wording.

---

## 8. Electional (muhurta) classes (BS XCVIII; RK ch.1 §3.4)

| Class | Stars | Suited to |
|---|---|---|
| Dhruva (fixed) | Rohini, U. Phalguni, U. Ashadha, U. Bhadrapada | coronation, foundations, planting, lasting works, marriage |
| Kshipra (swift) | Ashwini, Pushya, Hasta (+ Abhijit) | trade, study, fine arts, skilled work, medical treatment, travel |
| Mridu (tender) | Mrigashira, Chitra, Anuradha, Revati | friendship, union, clothes and ornaments, music, rites |
| Chara (movable) | Punarvasu, Swati, Shravana, Dhanishta, Shatabhisha | travel, vehicles, short-lived things |
| Mishra (tender-sharp) | Krittika, Vishakha | mixed: fire, furnace and medicine work |
| Ugra (fierce) | Bharani, Magha, P. Phalguni, P. Ashadha, P. Bhadrapada | confronting opponents, demolition, fire and weapons |
| Tikshna (sharp) | Ardra, Ashlesha, Jyeshtha, Mula | harsh acts only. The classical list is of hostile acts; the engine never recommends them. |

**Other activity lists in BS:**
- **Male acts** (XCVIII.15): Hasta, Mula, Shravana, Punarvasu, Mrigashira, Pushya.
- **Sacraments and vows** (XCVIII.16): Hasta, Revati, Swati, Anuradha, Pushya, Chitra, Mrigashira, on a Monday, Wednesday, Thursday or Friday.
- **Ear-piercing** (C.6): Pushya, Mrigashira, Chitra, Shravana, Revati.
- **Pushya** suits every auspicious work *except marriage* (RK ch.7 §4.9).
- **Same deity:** a work prescribed for a star should be done on the tithi, karana and muhurta ruled by the same deity (BS XCIX.1–3).
- Wedding, travel and medical lists are in `kalaprakasika.json`. Where BS and Kalaprakasika differ (Mula; Swati for travel), the engine follows Kalaprakasika.

**Star "faces" (RK ch.2 §9.3 table 7):**
- **Downward (adho-mukha):** stars 2, 3, 9, 10, 11, 16, 17, 20, 25. For digging, wells, underground work.
- **Upward (urdhva-mukha):** 4, 6, 8, 12, 21, 22, 23, 24, 26. For temples, houses, roofs, swearing-in.
- **Sideways (tiryak-mukha):** 1, 5, 7, 13, 14, 15, 18, 19, 27. For travel, ploughing, buying vehicles or animals.
- KPK's partly legible list puts Revati among the upward stars, so this needs a clean source before use.

---

## 9. Matching (nakshatra-based kutas)

The full rules are in `prophecy/rules/match/marriage_kuta.json`. Files 01–04 give each star's **gana, yoni (with its hostile yoni) and nadi**.

| Kuta | Rule | Notes |
|---|---|---|
| Nadi | the same nadi scores 0 and is advised against | Raman allows a pada-level check |
| Gana | deva, manushya and rakshasa pairing | KP and Garga exceptions apply |
| Yoni | same yoni 4; hostile pair 0 | Uttara Ashadha is a mongoose in MC but a cow in Kalaprakasika |
| Tara | as in §3 | |

**Character and fidelity factors** (marriage purpose only, as tendencies):
- ⚠ pada tags from NR
- ⚠ BJ verdicts
- RK ch.7's "relationship problems" notes for Dhanishta and Mrigashira (partnership)
- the §7 rule 1 positive combination

---

## 10. Health

- Each star carries a **dosha** (RK ch.11 §6), listed in files 01–04. The engine maps it to a gentle constitutional note ("a Vata-type star: protect sleep, warmth and routine"), never a diagnosis.
- RK ch.8's star-to-body-part disease table is too garbled in the OCR to use; it is pending a clean copy.
- Health tags in NR's padas (weak health, stomach, liver, eyes, hearing, skin) map to the Candid themes in `levels.json`.

---

## 11. Remedies: general principles (RK ch.11 §5)

| Remedy | Practice |
|---|---|
| Deity | Worship the presiding deity of the birth star (BS list), ideally when the Moon transits that star (BS XCIX). |
| Mantra | Mantras of the star lord. |
| Abhisheka | Water, or water with milk, offered to Shiva or the Sun. |
| Charity | Give **in kind** (items of the planet) to deserving people. Helping relatives is duty, not charity. Charity to an unworthy cause shares in its misuse. |
| Gems | Strengthen a planet: only for planets that are functional benefics in the chart. |

The per-star prescriptions are in files 01–04.

---

## 12. Open items and conflicts

| # | Item | Status |
|---|---|---|
| 1 | Vainashika: 22nd or 23rd star | §4 |
| 2 | Uttara Ashadha yoni: mongoose or cow | |
| 3 | Jyeshtha and Anuradha yoni: deer (MC) or hare (Raman) | |
| 4 | Tara third-round faults: KPK versus RK | |
| 5 | Birth-star day: avoid (RK) or good for sacred work (Raman) | |
| 6 | BS star counts (XCVIII.1–3) | garbled; need a clean edition |
| 7 | RK disease table | garbled |
| 8 | NR star aspects | Meena school only; one OCR doubt |
| 9 | Symbols | modern compilations differ (e.g. Pushya: udder or arrow; Magha: throne or plough); both are recorded |
| 10 | Tatva | NR's earth→ether bands are one scheme among several; school-choice |
| 10b | Star guna | NR's fixed guna per star lord versus Meena's planet-dependent table (§2c); the engine uses Meena |
| 11 | RK's Pushya gem (diamond) | looks like a misprint for Saturn's star |
| 12 | Vishaghati start times | **Resolved.** Raman's *Muhurtha* (1948) differs for Mula, P. Ashadha, P. Bhadrapada and U. Bhadrapada. *Muhurta Chintamani* I.48–49, with Kashyapa's verse in its commentary, gives the Phaladeepika values used here (56, 24, 16, 24), so Raman's are a variant or misprint. MC I.49 also scales the span by the star's actual duration, as the degree figures in files 01–04 already do. |
