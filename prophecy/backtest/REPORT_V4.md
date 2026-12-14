# Back-test v4 report: choosing the tradition that matches a person's past

Protocol: `PROTOCOL_V4.md` (committed before the run, d398c0f). Results: `results_v4.json` (taken out of the public code on 2026-12-14, see `DATA_REMOVED.md`). Run 2026-12-12.

## Result: not supported
Choosing the tradition that matched a person's other events did **not** time their held-back event better than luck,
and did no better than picking a tradition at random.

| | Held-back events | Hits | Luck would give | Lift | p (luck) |
|---|---|---|---|---|---|
| Relaxed rule (top scorer chosen) | 198 | 98 | 100.9 | 0.97 | 0.73 |
| Parashara alone (K.N. Rao, marriage) | 86 | 60 | 61.5 | 0.98 | 0.70 |
| KP alone | 245 | 94 | 99.2 | 0.95 | 0.45 |
| Jaimini alone | 245 | 232 | 227.8 | 1.02 | 0.24 |
| Nadi alone | 245 | 54 | 49.4 | 1.09 | 0.37 |

- **Choosing helps?** A random tradition in place of each choice gave 107.8 hits on average; the chosen ones gave 98
  (p 0.95). Choosing did not help.
- **Live rule:** it chose for 0 of 245 held-back events, because at most two events are shown per person and the page
  needs four answers. This was expected and declared in the protocol.
- Sample: 100 people (of 138) had two or more dated events inside the engine's age ranges; 245 held-back events.
- Chosen: KP 65, Jaimini 65, Nadi 68, Parashara 0. Parashara can be scored only on a marriage, and when the marriage is
  the event held back it has nothing to be scored on, so it could never be chosen here.
- Jaimini marks about 93 years in 100 for these events, so at year resolution a Jaimini "hit" says almost nothing.

## What this means for the page
The success line set in advance (lift above 1, both p values below 0.05) was not met. On this sample, matching a
person's past does not pick a tradition that times their future better. The module (`prophecy/js/tradmatch.js`) and
its tests are on the work branch only and are not shown on the page.

## Limits
Only marriage, first child and career are dated in the sample; the crux yes/no questions could not be tested; at most
two events were shown per person; 100 people is small, so a modest real effect could be missed.
