# Back-test v3 protocol: the engine's own timing code after the 2026-12-09 audit (fixed before scoring)

Written 2026-12-09, before any v3 score was computed. Changes after this point go in the change log with a reason.

## Why a v3
The audit changed the timing rules to follow their sources (see the commit history of 2026-12-09): K.N. Rao's
marriage parameters 1, 2 and 4 as his team's book states them; Jaimini's chara antardasha rule (parameter 2);
dasha years of 360 days (Lahiri); nirayana positions with the true ayanamsa; KP nodes as agents (Reader II).
v2 tested Python copies of the older rules. v3 runs the engine's own JavaScript (prophecy/js/lifeq.js), so the
test measures exactly what visitors see.

## Sample (reused, declared)
- `dataset_v2.json` unchanged: 138 Astro-Databank charts rated AA or A, with the v2 events (marriage 89,
  first child 116, career 76; the v2 age windows: marriage and child 16-50, career 16-70).
- The sample has been seen before (v2), but the rule changes come from the texts, not from these outcomes.
  A fresh sample remains the better test and is recommended next.

## Systems (each tested by calendar month, exactly as the engine computes them)
1. K.N. Rao (`Ctx.kn`), 2. Jaimini (`Ctx.jcd`), 3. KP (`Ctx.kpr`), 4. Nadi (`Ctx.nj`), for the three events;
5. the engine's window rule: a month in which at least two of the available systems fire (`windows`).
Charts are cast with `calc.chart` at the recorded UTC (offset given by the dataset), Lahiri true ayanamsa,
whole signs; KP with `kp.build` (Placidus, KP ayanamsa); Jaimini with `jaimini.build`. Gender for the Nadi
marriage rule from the dataset.

## Measures and controls (as v2)
- For each person and event: the base rate is the share of months in the age window in which the rule fires;
  expected hits = sum of base rates; observed = events whose month fires; lift = observed / expected.
- Permutation p: 10,000 shuffles of the event ages (months after birth) among the people of that event type, as
  in v2 (every age is already inside the window); p = (shuffles with at least the observed hits + 1) / 10,001.
- Random-chart comparison: 20 random birth times per event (within 5 years either side of the real birth, same
  place, redrawn until the event falls inside the age window), the event date unchanged; the share of real v random
  charts whose event month fires. (v2 used 100; 20 keeps the JavaScript run within a few hours.)

## Primary tests and threshold
15 primary tests (5 systems x 3 events). Evidence only if permutation p < 0.0033 (0.05/15, Bonferroni) and
lift > 1. Everything else is exploratory.

## Reporting
All 15 results are reported, whatever they show, in `REPORT_V3.md`, with the code commit they ran on.

## Change log
(none)
