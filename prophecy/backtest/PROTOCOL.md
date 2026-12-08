# Back-test pilot protocol (fixed before any results were computed)

Written 2026-12-08, before the birth data was parsed or any hit was counted. Changes after this point must be logged at the end with a reason.

## Sample
- About 20 public figures whose Astro-Databank Rodden rating is **AA or A**. Others are dropped, not "fixed".
- Birth data (date, local time, UT offset, place coordinates) from Astro-Databank; event dates from English Wikipedia, cross-checked with Astro-Databank where it gives them. Where the two disagree, Wikipedia's cited date is used and the disagreement is logged.
- Events: **E1 first marriage** (wedding day) and **E2 birth of first child**. No deaths, illnesses or other private events.

## Chart
- `chart.py`: PyEphem positions, Lahiri ayanamsa, mean node, whole-sign houses from the Lagna, Vimshottari (Moon's star, 365.25-day years) to antardasha level.
- Sign aspects: every planet the 7th; Mars also 4th and 8th; Jupiter 5th and 9th; Saturn 3rd and 10th. The nodes are given no aspect.

## Rules under test (from the library)
Both rules are tested by calendar month, for ages 16 to 50.

**Marriage (K.N. Rao's dasha + double transit; parashara/marriage_timing_knrao.json)**
- D (dasha): the mahadasha lord or the antardasha lord is in the set S7 = {7th lord; planets in the 7th; planets aspecting the 7th sign; Venus; planets in the same sign as the 7th lord}.
- T (double transit): in the middle of the month, transit Jupiter and transit Saturn each occupy or aspect the 7th sign or the sign holding the 7th lord, counted from the Lagna or from the Moon.
- The rule fires when D and T both hold.

**First child (the same structure on the 5th house)**
- D: mahadasha or antardasha lord in S5 = {5th lord; planets in the 5th; planets aspecting the 5th sign; Jupiter; planets in the same sign as the 5th lord}.
- T: Jupiter and Saturn each occupy or aspect the 5th sign or the sign of the 5th lord (from the Lagna or the Moon).

## Measures
- **Base rate** for each person and rule: the share of months from 16 to 50 in which the rule fires. The **expected hits** are the sum of the base rates over the events.
- **Observed hits**: events whose month the rule flags.
- **Lift** = observed / expected. A lift near 1 means no better than chance for this chart.
- Each component (D alone, T alone) is reported as well as D+T.

## Controls
1. **Shuffled dates**: the event ages are permuted among the people (10,000 permutations), keeping each chart; the p-value is the share of permutations with at least as many hits as observed.
2. **Random charts**: for each person, 200 charts at random times in a window of 5 years either side of the true birth date, same place; the event dates are kept. The real charts' hit rate is compared with the random charts' rate.

## Reading the result
- With about 40 events this pilot can only show a large effect. A lift under about 1.5, or a permutation p-value above 0.05, is reported as "no evidence yet", not as proof either way.
- The result decides whether to scale up (more people, more event types, the other dasha and transit rules), not whether astrology "works".

## Change log
- 2026-12-08, before any real event was scored (only a smoke test on two invented dates): the library rules as written fire in roughly 60-85% of all months (D alone is very broad: the 7th lord, occupants, aspecting planets, Venus and planets with the 7th lord cover most of the nine planets; T has up to four target signs). That caps the possible lift near 1.2-1.7 whatever the truth. The library rules stay the primary test; a stricter variant is added, fixed now: **D-strict**: the mahadasha or antardasha lord is the 7th lord (5th lord for children), the karaka (Venus / Jupiter), or a planet in the 7th (5th) - no aspects, no conjunctions; **T-strict**: Jupiter and Saturn each occupy or aspect the 7th (5th) sign counted from the Lagna only. Both variants are reported; neither may be changed after the results are seen.
