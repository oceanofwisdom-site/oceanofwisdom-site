# Back-test v5 report: Tajika Nilakanthi's annual-chart rules

Plan: `PROTOCOL_V5.md` (committed e223e20 before any code). Code: `tajika.js`, `run_v5.js` (committed 38f556b before the
run). Raw numbers: `results_v5.json`. Runtime about 8 seconds.

## Result: not supported on this sample
None of the 13 rules, and none of the three "any rule" combinations, marked the year of an event better than luck on
the confirm half. The book's rules, as we could test them, did no better than chance here.

## Sample
136 people from the 138 Astro-Databank AA/A charts, 281 dated events in range (discover half: 48 marriages, 58 first
children, 38 career events; confirm half: 41, 58, 38).

## Discover half (people with odd ids)
Four results met the carry-forward line (lift above 1, p below 0.10):
- marriage M2 (natal lagna lord in the annual 7th): 7 hits against 3.67 by luck, lift 1.91, p 0.091
- marriage ANY: 41 against 37.86, lift 1.08, p 0.090 (it marks 86% of years, so it says little)
- child ANY: 31 against 25.78, lift 1.20, p 0.061
- career K1 (varshesha in the annual 10th): 8 against 4.23, lift 1.89, p 0.046

## Confirm half (people with even ids), pass line p below 0.05 / 4 = 0.0125
- marriage M2: 4 against 3.13, lift 1.28, p 0.44. Not confirmed.
- marriage ANY: 40 against 36.75, lift 1.09, p 0.15. Not confirmed.
- child ANY: 27 against 25.80, lift 1.05, p 0.56. Not confirmed.
- career K1: 3 against 3.67, lift 0.82, p 0.64. Not confirmed.

Not carried, shown for openness: marriage M4 (Jupiter on the muntha) came out at lift 1.29, p 0.051 on the confirm
half after lift 0.93 on the discover half. A rule that flips between halves like this is what luck looks like, and it
would not have met the 0.0125 line in any case.

Every rule's numbers on both halves are in `results_v5.json`.

## What this does and does not show
- It tests the rules we could read and build: sign-based aspects, a declared stand-in for the book's strength tables,
  and no ithasala, orbs or sahams other than vivaha. A fuller build could behave differently; this one gives no reason
  to expect it.
- 136 charts is small. A weak real effect could be missed, so "not supported" is not "disproved".
- Per the owner's rule (no prediction without a valid, tested source), none of these rules goes into the engine.
