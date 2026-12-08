# Back-test v2: results (2026-12-08)

Protocol: `PROTOCOL_V2.md`, fixed before any scoring (its change log records three clarifications, all made before scoring). Data: `dataset_v2.json` (built by `build_v2.py`), skipped pages with reasons in `dataset_v2_skipped.json`. Scores: `results_v2.json` (by `run_v2.py`). No rule, house, window or threshold was changed after the scores were seen.

## Sample
- **138 charts** with Astro-Databank Rodden rating AA (85) or A (53); 89 men and 49 women; born 1856 to 1987.
- Events inside the age windows: **89 first marriages, 116 first children, 76 career milestones** (281 events; the pilot had 30).
- Skipped: 22 pages rated X (no birth time), 13 DD, 12 C, 11 B; 6 without a usable dated event; 18 names not found at the address in our name list (for example Gandhi and Martin Luther King, who are filed under other names); 5 pages that never got past the site's browser check (G.W. Bush, B. Bardot, J. Roberts, J. Cash, D. Maradona). These losses have nothing to do with the charts' astrology, so they should not bias the result; they only make the sample smaller.

## Results

For each person and event type, "expected" is how many hits the rule would score by chance, given how often it fires for that person's chart across the age window. Lift = observed / expected (1.0 = chance). The permutation p is from 10,000 shuffles of event dates between people. A result counts as evidence only if **p < 0.0033 and lift > 1** (15 tests, Bonferroni).

| Event | System | Hits | Expected | Lift | Permutation p | Real charts | Random charts |
|---|---|---|---|---|---|---|---|
| Marriage (89) | K.N. Rao, library rule | 28 | 35.7 | 0.79 | 0.97 | 31% | 43% |
| | K.N. Rao, strict | 3 | 5.4 | 0.55 | 0.87 | 3% | 6% |
| | Jaimini chara dasha | 60 | 62.9 | 0.95 | 0.61 | 67% | 70% |
| | KP significators | 17 | 19.7 | 0.86 | 0.72 | 19% | 24% |
| | Nadi Jupiter rounds | 12 | 7.6 | 1.58 | 0.060 | 13% | 9% |
| First child (116) | K.N. Rao, library rule | 42 | 44.5 | 0.94 | 0.74 | 36% | 43% |
| | K.N. Rao, strict | 6 | 6.1 | 0.98 | 0.62 | 5% | 6% |
| | Jaimini chara dasha | 83 | 73.7 | 1.13 | 0.056 | 72% | 65% |
| | KP significators | 30 | 28.0 | 1.07 | 0.42 | 26% | 23% |
| | Nadi Jupiter rounds | 10 | 10.2 | 0.98 | 0.84 | 9% | 9% |
| Career (76) | K.N. Rao, library rule | 26 | 33.3 | 0.78 | 0.97 | 34% | 43% |
| | K.N. Rao, strict | 6 | 4.5 | 1.33 | 0.23 | 8% | 6% |
| | Jaimini chara dasha | 54 | 48.0 | 1.12 | 0.11 | 71% | 64% |
| | KP significators | 36 | 32.4 | 1.11 | 0.16 | 47% | 43% |
| | Nadi Jupiter rounds | 16 | 16.0 | 1.00 | 0.59 | 21% | 21% |

## Reading
- **None of the 15 tests passes the pre-registered bar.** The smallest p-values are 0.056 (chara dasha, first child) and 0.060 (Nadi Jupiter rounds, marriage), about seventeen times larger than the threshold. With 15 tests, one or two values near 0.05 are what chance alone would usually produce.
- **Real charts did no better than random charts.** For every system, the hit rate on the real birth charts is close to the hit rate on charts cast for random birth times, and for the K.N. Rao rule it is lower.
- **The pilot's finding holds at eight times the size.** K.N. Rao's double-transit rule, as implemented, scored below chance for all three events (lift 0.78–0.94).
- **Breadth still matters.** Chara dasha fires in about two-thirds of all months, so it "hits" most events whatever their date; a rule that broad cannot time an event even if it is right in spirit. The narrow rules (strict K.N. Rao, Nadi) fire rarely, so they have few hits and wide uncertainty.
- **What this does not show.** It does not show that astrology is false in every form, or that a skilled astrologer reading a whole chart cannot do better. It shows that these five timing rules, applied mechanically as the books state them, did not pick out the months of these 281 life events better than chance.

## Limits
- Month resolution; whole-sign houses for the Parashari and Jaimini rules; Lahiri ayanamsa and mean node; Vimshottari to antardasha only. KP uses Placidus cusps and its own ayanamsa.
- Each system was tested by its stored core rule, not every refinement a practitioner might add.
- Public figures are not a random sample of people, and Astro-Databank events can omit or mis-date things (a page can leave out a child).
- 138 charts can detect a large effect but not a small one: a true lift of about 1.2 or less could be missed.

## What this means for the Prophecy Engine
- Reports should present timing as **what the classical texts say**, not as a forecast that has been shown to work, and should link to these findings.
- No timing system earned extra weight from this test, so the engine keeps the weights it has (by how well each rule is sourced, not by back-test success).
- The two near-misses (chara dasha for children, Nadi Jupiter rounds for marriage) are worth a fresh, pre-registered test on a new sample later; they must not be promoted on this result.
