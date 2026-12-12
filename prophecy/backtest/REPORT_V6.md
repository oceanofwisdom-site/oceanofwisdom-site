# Back-test v6 report: Vettius Valens's distribution of time from the Lots

Plan: `PROTOCOL_V6.md` (committed before any code). Code: `valens.js`, `run_v6.js`. Raw numbers: `results_v6.json`.
Source: Valens, *Anthologies*, Mark T. Riley's translation, 2019 edition by Ile Spasev, used in paraphrase only.

## Result
**Not supported on this sample.** On the discover half no rule reached the bar to be carried (lift above 1 and p
below 0.10), so nothing went to the confirm half. On the confirm half every rule fell below luck (lift 0.65 to 0.98).
Nothing from this test goes into the engine.

## Numbers (main test, engine's sidereal zodiac)
114 people, 165 events (marriage 48 discover and 41 confirm; career 38 and 38).

| Rule | Discover hits / luck, p | Confirm hits / luck |
|---|---|---|
| Marriage M1 | 19 / 16.49, p 0.12 | 9 / 13.52 |
| Marriage M2 | 17 / 14.97, p 0.18 | 8 / 11.61 |
| Marriage ANY | 19 / 16.49, p 0.12 | 9 / 13.52 |
| Career K1 | 11 / 12.24, p 0.77 | 9 / 12.62 |
| Career K2 | 3 / 5.77, p 0.97 | 4 / 6.20 |
| Career K3 | 11 / 12.24, p 0.77 | 9 / 12.56 |
| Career K4 | 15 / 12.29, p 0.25 | 13 / 13.25 |
| Career K5 | 16 / 15.36, p 0.35 | 12 / 14.69 |
| Career ANY | 27 / 26.60, p 0.56 | 24 / 27.67 |

## Side check (tropical zodiac, not counted)
Career K5 was carried from the discover half (lift 1.30, p 0.098) and failed on the confirm half (12 hits against
14.49 by luck). Nothing else was carried. The tropical zodiac does not change the conclusion.

## Notes for openness
- K3 marked the same moments as K1 almost everywhere: with four planets counted (Jupiter, Venus, Sun, Moon) and
  whole-sign aspects, nearly every sign is touched by one of them, so K3 adds little.
- The second-level code reproduces Valens's own worked numbers in IV.4 (for a Lot in Gemini, after 17 years 7
  months the rest goes to Sagittarius, 1 year, then Capricorn).
- Valens reads much more in each period (the stars in the period sign, transits, the year's rulers); those parts
  were not tested.
