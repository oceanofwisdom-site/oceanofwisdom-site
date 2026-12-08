# Back-test pilot: results (2026-12-08)

Protocol: `PROTOCOL.md` (fixed before scoring; one logged change, also before scoring). Data: `pilot_data.json` (17 public figures, Astro-Databank Rodden AA/A; event months from Wikipedia and Astro-Databank, sources per person), exclusions in `pilot_excluded.json`. Raw scores: `results_library.json`, `results_strict.json`. Run: `python3 run_pilot.py`.

## Sample
- 17 charts (9 AA, 8 A). 15 first marriages and 15 first-child births had a reliable month (Einstein's first child, Nehru's wedding and both of Angelina Jolie's events lacked one and were dropped).
- 12 other people were planned but their Astro-Databank pages did not load (the site's browser check); 4 were dropped for ratings below A or no birth time.

## Results

"Expected" is the number of hits the rule would score by chance, given how often it fires for each person between ages 16 and 50. Lift = observed / expected; 1.0 means no better than chance.

### Library rule (K.N. Rao: dasha link + Jupiter-Saturn double transit, as stored)
| Event | Hits | Expected | Lift | Shuffled-date p | Real-chart hit rate | Random-chart hit rate |
|---|---|---|---|---|---|---|
| First marriage | 7 / 15 | 6.7 | 1.04 | 0.53 | 47% | 45% |
| First child | 5 / 15 | 4.9 | 1.01 | 0.47 | 33% | 40% |

The rule fires in about 45% of all months for a typical chart, so it "hits" about half of all events whatever their date. Its components alone: dasha link lift 0.93 (marriage) and 0.71 (child); double transit lift 1.23 (p 0.14) and 1.03.

### Strict variant (pre-registered: 7th/5th lord, karaka or occupant as dasha lord; double transit on the 7th/5th from the Lagna only)
| Event | Hits | Expected | Lift | Shuffled-date p | Real-chart hit rate | Random-chart hit rate |
|---|---|---|---|---|---|---|
| First marriage | 0 / 15 | 0.9 | 0 | 1.00 | 0% | 6.8% |
| First child | 1 / 15 | 0.75 | 1.34 | 0.40 | 6.7% | 4.3% |

## Reading
- **No evidence yet** that these two timing rules pick out the months of marriage or first child better than chance, in this sample. Real charts score the same as random charts and as the same charts with shuffled dates.
- This is a small pilot (30 events). It cannot rule out a modest effect; it can only say there is no large one for these two rules as implemented.
- The library rule's main problem is breadth: a rule that fires in half of all months cannot time an event. Even a perfect rule of that breadth could not reach a lift much above 2.

## Limits of the implementation
- Only K.N. Rao's dasha and double-transit parameters were tested, not his full eight (no Vivah Saham, navamsa or conditional-dasha checks), and only at mahadasha/antardasha level.
- Whole-sign houses, Lahiri ayanamsa, mean node, month resolution (transits taken mid-month).
- Public figures are not a random sample, and Astro-Databank ratings, though the best available, are not infallible.

## Suggested next steps (for the owner to decide)
1. Before scaling up, make the rules narrower so they can be tested at all: e.g. require the antardasha lord (not either lord), add the pratyantar level, or score a ranked "likelihood by month" and test whether the event month ranks in the top 10%.
2. Scale to 100+ AA charts with more event types (career milestones, moves abroad), retrieving Astro-Databank pages over several sessions.
3. Test the other timing systems in the library the same way (Jaimini chara dasha, KP significators, Nadi Jupiter rounds), with the same controls.
