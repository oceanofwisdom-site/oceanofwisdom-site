# Nakshatra Knowledge Library

Predictive rules for the Janma Nakshatra (birth star), compiled from five texts for the Prophecy Engine. The files can also be added to a Claude Project's knowledge.

| File | Contents |
|---|---|
| `compiled_knowledge/00_Master_Predictive_Principles.md` | Sources and policy; Tara Bala; star-lord mechanics; special stars; dasha and transit triggers; sensitive degrees; muhurta classes; matching; remedies; open conflicts |
| `compiled_knowledge/01_Nakshatras_01_to_07.md` | Ashwini to Punarvasu |
| `compiled_knowledge/02_Nakshatras_08_to_14.md` | Pushya to Chitra |
| `compiled_knowledge/03_Nakshatras_15_to_21.md` | Swati to Uttara Ashadha |
| `compiled_knowledge/04_Nakshatras_22_to_27.md` | Shravana to Revati |
| `tools/` | The data (`nak_data.py`) and renderer (`nak_render.py`). Rebuild with `python3 -I tools/nak_render.py compiled_knowledge` |
| `raw_sources/` | The downloaded texts. Git-ignored: three of the books are modern and in copyright. |

Each star has five sections:
1. technical attributes
2. classical predictions (Brihat Jataka quoted; the other books paraphrased)
3. if-then combinations
4. pada 1–4 breakdown, with navamsa, vargottama, Pushkar and gandanta flags
5. remedies

Spans, padas, navamsas, Pushkar degrees and vishaghati degrees are computed by the renderer, not typed by hand.

The reporting policy in section 0 of the master file is binding:
- no death or lifespan predictions
- verdicts are reference-only
- remedies only if the visitor opts in
