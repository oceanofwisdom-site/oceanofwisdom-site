# Obedience audit: how much of the rule library the live engine actually applies

Owner's request, 2026-12-12: "do a complete check how much of all rules does the engine actually obey in the live
website - I want it to be 100% at any cost."

## What was measured, and how

The denominator is the 812 rules of the audit table (audits/phase1_rules.csv), the rules the engine is built on.
Each one was checked three ways. The tools are kept in scripts/obedience/.

1. **The live site is the repository.** The GitHub Pages deploy run for the latest main commit succeeded each time.
   The audit session cannot reach oceanofwisdom.site directly, so this rests on the deploy record.
2. **Wiring: does the engine ever read the rule?**
   - The compiled library was wrapped so that every entry the code reads is recorded.
   - The whole engine was then run over 360 births: every level, gender and marital status; time known and unknown;
     remedies on and off; all 32 question topics; marriage and business matches.
   - The real page was also run in Chromium over 36 readings, to catch what the page code reads.
   - Code rules were checked by V8 line coverage, to see whether the cited line runs.
3. **Behaviour: is the rule's own text in the reading every time its condition holds?** This is now a permanent test,
   prophecy/tests/obedience_test.js, run in CI on every push to main and every pull request to main. It covers:
   - the Lagna, the Moon sign and the birth star;
   - every planet's house and every house lord's placement;
   - the main periods and sub-periods;
   - the Lagna's functional roles;
   - the coming months' sub-sub-periods and transits;
   - the faster planets' transits.

## Before

Of the 812 rules, 714 were applied (87.9%). 98 were not, and 2 library entries were wrong while the engine was right:

| Not applied | Rules | Why |
|---|---|---|
| Maha-dasha results (BPHS 47.7-89) and three general rules (47.2, 47.3, 47.3-4) | 12 | compiled but never shown; the report had sub-periods only |
| Functional roles by Lagna (BPHS 34) | 12 | never read |
| Transits of the Sun, Moon, Mercury and Venus (Phaladeepika XXVI.9-24) | 48 | only Jupiter, Saturn, Rahu and Mars were ever used |
| Their favourable houses and obstruction places, and Ketu's favourable houses | 9 | as above; Ketu was never weighed beside Rahu |
| Transit modifiers (XXVI.30, 31, 32, 41) and the time in the sign (XXVI.25) | 5 | never applied |
| Yogas: raja yoga of the 5th and 9th lords, benefics in angles, Adhi, Lagnadhi, wealth yogas of the Lagna lord | 5 | in the library, never computed |
| Birth-star descriptions for Mula, Dhanishta, Krittika, Hasta, Vishakha, Purva Bhadrapada | 6 | **bugs**: read but never shown (details below) |
| BPHS 20.29 (the Lagna and 9th lords exchanged, Jupiter in the 7th: wealth and vehicles) | 1 | in the library, used nowhere |
| Obstruction places for Rahu and Ketu | 2 | the library was wrong, not the engine: the verse gives none |

The six birth-star bugs:

- **A spelling mismatch.** The calculator names the stars "Mula" and "Dhanishta"; the library keys were "Moola" and
  "Dhanishtha". Everyone born under those stars got no birth-star description.
- **An over-broad filter.** The code hid every description containing the word "omitted". That was meant for Ardra
  and Ashlesha, which are only character verdicts. It also hid Krittika, Hasta and Vishakha, which have one verdict
  removed. Phase 3's markers added Dhanishta and Purva Bhadrapada to that list.

## What was done (all tested)

**The birth stars**
- The library keys now use the calculator's spelling.
- A description is hidden only when the whole text is withheld.
- A test checks that every star the calculator names has a description.

**The main periods (BPHS 47)**
- Each maha period in the ten-year horizon is judged by its own verses, or by the general rule (47.5-6) where none
  applies.
- It shows its good and bad results and its health tendencies, by level, as the sub-periods do.
- It says the effects follow the lord's strength (47.3).
- It says when in the period they come, by the lord's decanate (47.3-4).

**The functional roles (BPHS 34)**
- The Lagna's functional benefics, malefics and yoga karaka are shown.
- Each sub-period names its lord's role.

**Transits (Phaladeepika XXVI)**
- A new "coming weeks and days" part covers the Sun, Mercury and Venus over two months and the Moon over a week. Each
  shows its result for the house, its favourable houses and its obstruction, with the verse's exceptions.
- Ketu is weighed beside Rahu, with Rahu's texts ("Rahu and Ketu are treated alike", XXVI.2).
- Every transit, in the year view, the coming months and the coming weeks, now passes through the four modifiers:
  - XXVI.32: debility, an enemy's sign or combustion;
  - XXVI.31: exaltation or its own sign;
  - XXVI.30: the aspect of a benefic, a malefic or an enemy;
  - XXVI.41: Ashtakavarga points.
- Every transit shows when in the stay its effect is felt (XXVI.25).
- Two engine readings are labelled as such: "many points" is taken as 5 or more of 8, the point at which Phaladeepika
  XXIII.11's own scale turns good; and the order the four modifiers are applied in is the engine's, since the verses
  do not rank them.
- Rahu and Ketu never count as aspecting each other, since they always stand opposite, as for vedha.

**Ashtakavarga**
- The point tables (BPHS 66, verified in the library against BPHS and Saravali 53) are now compiled.
- A test checks that every chart's totals equal the standard 48, 49, 39, 54, 56, 52 and 39.

**The five yogas** are computed as their verses state, and **BPHS 20.29** now counts on the vehicles card.

**The Rahu and Ketu obstruction entries**, which were not in the verse, were removed from the library.

**The KP house sets** in the question module were found identical to the library's KP groups. A test now keeps them
identical.

## After

**812 of 812 rules are applied.** The final 360-birth run, with the page run in Chromium, places them like this:

- **682 data rules** are read whenever their condition holds.
- **50 code rules** have their cited lines run.
- **17 rules** are applied by code that carries the same rule, though their library entry is never read. Each was
  checked by hand:

  | Rules | Where they are applied |
  |---|---|
  | The 7 KP groups | the question module, under the new test |
  | KP timing, ruling planets, and star and sub | prophecy/js/kp.js |
  | The Kuja cancellations and the harmony factors | prophecy/js/match.js, checked in Phase 3 |
  | The four karma texts | prophecy/js/lifeq2.js |
  | The general dasha rule | the judge in prophecy/js/reading.js |

- **63 rules** the automated check could not place. Most are code rules: the Nadi rules, the divisional charts, the
  hand and face reader and the life-question verses. Others are library keys with dots, or keys renamed today. They
  were each checked against their sources in earlier audits. They run inside modules that this run almost fully
  executes (reading.js 99% of lines, lifeq2.js 100%, nadi.js 94%, match.js 99%; the divisional charts and the hand and face reader
  through the page run and their own tests). The ones with no test of their own were checked directly:
  - the two-indications health rule, the four-planet ascetic yoga, the Nadi friendship tiers and Rahu and Ketu taking
    on their sign lord's strength: their code lines run;
  - BPHS 21.8 and 23.10: applied, with rare conditions;
  - BPHS 20.29: was not applied anywhere, and now is.

The behaviour check is the strongest of these: every rule that applied in 300 births was shown every time. That
covers 579 data rules, across all the families listed above. The permanent test (prophecy/tests/obedience_test.js,
90 births) runs on every push. The yogas are checked by their counts over 1,500 births; every yoga in the library now
appears.

**The five yogas, checked independently (added later on 2026-12-12).** prophecy/tests/yoga_obedience_test.js writes
each of the five yoga conditions out again from the library's own condition text, with its own sign lords and its own
aspects (BPHS 26.2-5; only the node-aspect switch is read from the engine's settings). Over 4,000 births it checks both
ways that the reading shows each yoga exactly when its condition holds, and that the benefics-in-angles yoga names
its stronger form (BPHS 39.48) exactly when the Sun, Mars and Saturn are all in the 3rd, 6th or 11th. All pass:

| Yoga | Source | Births where it held |
|---|---|---|
| The 5th and 9th lords, and the exchanged 4th and 10th lords | BPHS 39.33-37 | 794 |
| Jupiter, Venus and Mercury in angles | BPHS 39.21 | 144 (the stronger form once) |
| Lagnadhi | BPHS 36.37 | 4 |
| Wealth yogas of the Lagna lord | BPHS 41.9-15 | 36 |
| Adhi, from the Moon | BPHS 37.5 | 262 |

To be sure the test can fail, four deliberate mistakes were put into a scratch copy of the engine, one at a time:
Adhi's houses narrowed to the 6th and 7th; Lagnadhi's widened to the 9th; any one named planet allowed instead of all
for the Lagna lord's wealth yoga; and a one-way aspect allowed between the 5th and 9th lords. The test failed on each.
The engine file was then restored unchanged.

## Beyond the 812: the wider library

The rule library also holds many statements that were never meant to run, and so are not "disobeyed". Some are kept
for study only, by the site's own rules: death, imprisonment, a child's sex, caste, character verdicts. Others are other
schools' variants, recorded beside the engine's choice. A few are real candidates the engine does not use yet:

- **KP Reader III's other life-area house sets:** own building, regaining a position, change of residence and
  scholarship are now used (owner's choice, 2026-12-12; tested in `askq_test.js`). Farming, whom one buys from and
  sells to, and fees are not: the book gives planets or a link between houses, which the one-cusp vote can't read.
- **Phaladeepika XXIII.11's eight-step scale** is now shown beside each transit (owner's choice, 2026-12-12; tested in
  `obedience_test.js`, all eight grades reached). Saravali 54's reading of natal points is not used yet.
- **Phaladeepika XXVI.33-34 (serious transits, at the Candid level),** and the nakshatra methods of XXVI.35-48
  (the limbs, latta and sarvatobhadra): not chosen.

The remaining items are the owner's to choose.
