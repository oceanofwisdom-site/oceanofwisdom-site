# Birth data taken out (2026-12-14)

The back-tests v2 to v7 and the pilot used birth charts taken from Astro-Databank (stored without names).
Astro-Databank asks for a paid licence for research use, so on 2026-12-14 the owner had that data taken out
of the public code, in keeping with the site's values (Honesty, Originality, Wisdom).

Removed: dataset_v2.json, dataset_v2_skipped.json, pilot_data.json, pilot_excluded.json, results_v2.json,
results_v3.json, results_v3_rerun_2026-12-10.json, results_v4.json (which listed event years by chart number)
and prophecy/tests/engine_reference.json.

What this means:
- The engine and the site do not read any of these files, so nothing a visitor sees changes.
- The protocols, the scripts and the written reports stay, so the method and the findings can still be read.
  The scripts cannot be run again without the data.
- The calculation check that compared the engine with the Python harness on the 138 charts is replaced by
  prophecy/tests/swisseph_test.js, which checks the engine against Swiss Ephemeris on 302 made-up births.
- Older copies remain in the git history; the history was not rewritten.
