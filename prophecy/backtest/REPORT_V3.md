# Back-test v3: results (2026-12-09)

Protocol: `PROTOCOL_V3.md`, committed (2706579) before any score was computed. Code: the engine's own JavaScript
(`prophecy/js/lifeq.js`, `kp.js`, `jaimini.js`, `calc.js`) after the 2026-12-09 audit, run by `run_v3.js`.
Scores: `results_v3.json`. Sample: the v2 sample reused (138 Astro-Databank charts rated AA or A); that reuse is
declared in the protocol.

## Results

Lift = observed hits / hits expected from how often the rule fires for each person (1.0 = chance). Permutation p:
10,000 shuffles of the event ages among the people. Evidence needs p < 0.0033 and lift > 1 (15 tests, Bonferroni).

| Event | System | Hits | Expected | Lift | Permutation p | Real charts | Random charts |
|---|---|---|---|---|---|---|---|
| Marriage (89) | K.N. Rao (parameters 1 and 4) | 37 | 43.6 | 0.85 | 0.97 | 42% | 47% |
| | Jaimini (parameter 2) | 75 | 79.3 | 0.95 | 0.95 | 84% | 90% |
| | KP significators | 21 | 20.8 | 1.01 | 0.37 | 24% | 27% |
| | Nadi Jupiter rounds | 12 | 7.7 | 1.57 | 0.071 | 13% | 8% |
| | Engine window (two systems agree) | 50 | 52.5 | 0.95 | 0.71 | 56% | 59% |
| First child (116) | K.N. Rao | 51 | 57.9 | 0.88 | 0.93 | 44% | 53% |
| | Jaimini chara dasha | 74 | 73.8 | 1.00 | 0.61 | 64% | 64% |
| | KP significators | 30 | 30.4 | 0.99 | 0.67 | 26% | 27% |
| | Nadi Jupiter return | 11 | 10.2 | 1.08 | 0.72 | 9% | 8% |
| | Engine window | 53 | 55.3 | 0.96 | 0.80 | 46% | 49% |
| Career (76) | K.N. Rao | 33 | 40.6 | 0.81 | 0.97 | 43% | 57% |
| | Jaimini chara dasha | 56 | 48.1 | 1.16 | 0.030 | 74% | 66% |
| | KP significators | 39 | 33.6 | 1.16 | 0.12 | 51% | 41% |
| | Nadi Saturn rounds | 17 | 16.0 | 1.06 | 0.46 | 22% | 20% |
| | Engine window | 52 | 47.5 | 1.09 | 0.19 | 68% | 64% |

## Reading
- **None of the 15 tests passes the pre-registered bar**, as in v2. The smallest p is 0.030 (Jaimini, career), about
  nine times the threshold; with 15 tests one value of that size is what chance alone often gives.
- **The rules now follow their books, and still do not time events better than chance.** K.N. Rao's parameters as
  his team states them, the 360-day dasha year and the true ayanamsa did not change the picture: the K.N. Rao rule
  again scores below chance for all three events (lift 0.81-0.88).
- **Real charts do no better than random charts.** For most rules the hit rate on the real birth charts is at or
  below the rate for charts cast at random times.
- **The Nadi marriage rule (Jupiter over Venus or Mars) again leads (lift 1.57, p 0.071)**, as in v2 (p 0.060). It is
  the same sample, so this is not a replication; it is the one rule worth a fresh, pre-registered test.
- **Broad rules cannot time events.** The Jaimini marriage rule (K.N. Rao parameter 2) fires in most months (84% of
  real and 90% of random charts at the event month); a rule that broad hits almost any date.

## Limits
Month resolution; whole-sign houses; the rashi chart only (the K.N. Rao parameters also use the navamsa); public
figures; Astro-Databank event dates; 138 charts detect a large effect, not a small one (a true lift of about 1.2 or
less could be missed); the sample was used before (v2).

## What this means for the Prophecy Engine
- Timing must keep being presented as **what the texts say**, never as a tested forecast; every window keeps its
  note that these rules did not beat chance in our back-tests.
- A fresh pre-registered sample is the next step, with the Nadi marriage rule as its single primary hypothesis.
