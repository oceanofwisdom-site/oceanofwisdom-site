# Our own chart set (v8): inclusion rules

Written and committed before any record was collected (12 December 2026), on the owner's choice of the same day
to build a chart set of our own from public sources, instead of copying a compiled astrology database.

## Why
The 138 charts used in v2 to v7 came from Astro-Databank. Astro-Databank licenses its data for research by paid
subscription, and VedAstro's copy of it is offered for personal viewing only. A person's birth date and time are
public facts, so we gather them ourselves from the primary public sources that state them, citing each one.

## Who can be included
- A well-known adult (18 or over on the day of collection) with at least one dated life event below.
- No children, and no one whose only public record is private (the set is for public figures).

## Sources that count
Each birth time must come from one of these, read by us, with the address kept beside the record:
- **T1, official:** a contemporary official announcement or record of the birth (a palace, government or hospital
  bulletin, a published birth certificate or birth register entry), read directly or quoted by a news outlet.
- **T2, contemporary news:** a news report written within a week of the birth that states the time.
- **T3, first-hand account:** an autobiography, or a biography quoting the person or a parent, that states the time.

Wikipedia counts only where its sentence cites one of the above and we can read that source or a quote of it.

## Sources that never count
Astro-Databank, VedAstro, Astrotheme, Astro-Seek, AstroSage, any other astrology database or chart site, any
"rectified" time, and any time given without a source. We do not look these up even to compare.

## Time rating (ours)
- **AA:** a stated clock time from T1, an official record. Only AA enters the test (owner's rule, 12 December 2026).
- **A:** a stated clock time from T2, contemporary news. Kept, marked, and left out.
- **B:** a stated clock time from T3. Kept, marked, and left out.
- **C:** a vague time ("early morning", "about midnight"), or two sources that disagree by more than 30 minutes.
  Kept, marked, and left out.

## Place and time zone
- Place: the birth town or hospital as the source gives it; coordinates from that town's public gazetteer entry
  (cited), to two decimals.
- Time zone and summer time: from the IANA time zone database for that place and date (Python zoneinfo), which
  records historical clock changes. Where the source itself states the time standard (for example "GMT"), the
  source wins and the difference is noted.

## Life events (as in v2, so the same tests run unchanged)
- **marriage:** the date of the first marriage.
- **child:** the birth date of the first child.
- **career:** the date of the first public career milestone (first professional appointment, first major title,
  debut, or accession to an office), as defined in v2.
Each event date is cited (a news report, an official record, or Wikipedia with its citation). Deaths, illnesses and
divorces are not recorded.

## Where the set is kept
The records (names, sources, data) are kept in the project's private files, not in this public repository and not
on the live site. The repository keeps only these rules, the code and the anonymous results.

## Test
When the set is gathered, the books already tested on the 138 charts are re-run on it with the same split-half
plan as v7: discover on odd ids, confirm on even ids, the same windows, luck level and shuffle test, published
either way.
