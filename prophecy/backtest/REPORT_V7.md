# Back-test v7 report: Bhrigu Sutras ages (Kapoor edition)

Protocol: `PROTOCOL_V7.md` (commit 5d1e422, written before any code). Code: `bhrigu.js`, `run_v7.js`. Full numbers:
`results_v7.json`.

## Result
**Not supported on this sample, and the sample is too small to judge.** No rule, and neither ANY row, cleared the
discover half (lift above 1 and p below 0.10), so nothing went to the confirm half.

| | Discover hits / luck level (p) | Confirm hits / luck level (p) |
|---|---|---|
| Marriage, any of the 3 rules | 2 / 1.20 (0.70) | 2 / 0.69 (0.55) |
| Career, any of the 8 rules | 1 / 1.09 (0.73) | 1 / 0.87 (0.55) |

114 people, 165 events (marriage 89, career 76). Each rule applied to between 0 and 6 people per half.

## What this means
- The ages run slightly above luck for marriage (4 hits where luck gives about 1.9) and at luck for career (2 where
  luck gives about 2.0). Four hits against two is what chance gives often; it is not evidence either way.
- Every rule names one planet in one house and a three-year window, so it covers only a few people and a few ages.
  With about two hits expected by luck in each half, only a very strong effect could show. This is the limit the
  protocol declared in advance.
- The data cannot test the child sutra (its age is below 16) or the many sutras about travel, health, vehicles,
  relatives and wealth.

## For the engine
Nothing from the Bhrigu Sutras passed, so nothing is added. The engine's library does not use these ages today.
A fair test would need a much larger set of charts with dated events.
