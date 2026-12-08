# Back-test v2 protocol: scaled sample, five timing systems (fixed before scoring)

Written 2026-12-08, after the pilot (PILOT_REPORT.md) and before any v2 data was parsed or scored. The owner chose PILOT_REPORT steps 2 (scale up) and 3 (test the other timing systems). Changes after this point go in the change log with a reason.

## Sample
- Every Astro-Databank page retrieved from `names2.txt` plus the pilot pages, kept only if the **Rodden rating is AA or A** and the page gives a birth time, place and zone. Target 100+ charts.
- Events come from the page's own **Events** list and relationship list (dated by Astro-Databank). An event is used only if its date has at least a month. Wikipedia is not used in v2 (rate limits); the pilot showed ADB and Wikipedia agreeing to the month in every checked case.
- Three event types, at most one of each per person:
  - **MARRIAGE**: the earliest "Relationship : Marriage" event.
  - **CHILD**: the earliest birth among the person's children in the relationship list (parent->child), excluding entries noted as adopted or step-children.
  - **CAREER**: the earliest event of type "Work : Gain social status", "Work : Prize", "Work : Great Achievement" or "Work : New Career".
- Age windows: marriage and child 16-50, career 16-70. Events outside them are dropped.
- Gender (for the one gender-dependent rule) is taken from the page's "Gender: M/F".

## Systems and rules (each tested by calendar month)
House numbers are whole signs from the Lagna unless stated. "Fires" means the rule says the month is a likely time for that event.

1. **KN-L, K.N. Rao library rule**: exactly as the pilot (dasha set with aspects and conjunctions; double transit from the Lagna or Moon, on the house or its lord). Houses: marriage 7 (karaka Venus), child 5 (Jupiter), career 10 (karaka Saturn).
2. **KN-S, strict**: as the pilot's strict variant, same houses and karakas.
3. **JCD, Jaimini chara dasha** (jaimini/core.json, BPHS 46 / Murthy, the stored default): mahadasha and antardasha signs computed as stored (start from the Lagna; direction by the 9th; years by the count to the lord minus one, with exaltation +1, debilitation -1, own sign 12; the stored dual-lord rules; 12 equal antardashas starting from the 2nd sign from the dasha sign, direction by the 9th from the dasha sign). Seven chara karakas by degree in sign (Sun-Saturn). Fires if the mahadasha sign or the antardasha sign holds, or receives the sign aspect (rashi drishti) of, the relevant karaka, or is the relevant house sign:
   - marriage: darakaraka (lowest degree), or the 7th sign, or the upapada (arudha of the 12th, stored rules);
   - child: putrakaraka (5th karaka), or the 5th sign;
   - career: amatyakaraka (2nd karaka), or the 10th sign.
4. **KP, significators** (kp/core.json, KP Readers): Placidus cusps, KP ayanamsa (stored fit), Vimshottari to antardasha. A planet signifies the houses its star lord occupies and owns, and the houses it occupies and owns (Placidus bhava, cusp ownership by sign on the cusp). Fires if the antardasha lord signifies at least two houses of the event set and the mahadasha lord at least one. Sets: marriage {2, 7, 11}; child {2, 5, 11}; career {2, 6, 10, 11}.
5. **NJ, Nadi Jupiter rounds** (nadi/bhrigu_nandi_nadi.json): transit Jupiter in the sign of the natal karaka:
   - marriage: natal Venus for men, natal Mars for women;
   - child: natal Jupiter (Jupiter's return);
   - career: transit Saturn in the sign of natal Jupiter, Sun or Venus (BNN's Saturn rule: "promotions or recognition").

## Measures and controls
As the pilot: base rate per person, expected hits, observed hits, lift, shuffled-date permutation p (10,000 permutations within each event type), random-chart comparison (100 random charts per event, birth time drawn within 5 years either side, event kept within the age window).

## Primary tests and correction
15 primary tests (5 systems x 3 event types, the full rule). A result counts as evidence only if its permutation p is below **0.0033** (0.05 / 15, Bonferroni) **and** its lift is above 1. Component results (dasha-only, transit-only) are reported but are exploratory.

## Validation before scoring
- Chara dasha: reproduces the stored worked examples (test section 44 cases) and the KN Rao sequence rules.
- Placidus: cusps checked against the cusps printed for Raman's or Khullar's example charts in the library, allowing for the ayanamsa difference.

## Change log
- 2026-12-08, before any v2 scoring (dataset built only to check the parser): (1) MARRIAGE is dropped when the Events list has an earlier marriage given with the year only, because then the earliest dated marriage is not the first (Einstein 1903, Jolie 1996). (2) CHILD is the earliest birth from either the relationship list or a "Family : Change in family responsibilities" event that names a birth (not adoption, step-child or grandchild), because some pages list a first child only as an event (Streep). (3) KP nodes also take the houses of their sign lord (kp/core.json nodes_rule), stated here because the protocol text omitted it. Known residual noise: a page can still omit a child entirely (Jolie's first biological child, 2006, is not on her page); such errors are not hand-corrected, to keep the rule mechanical.
