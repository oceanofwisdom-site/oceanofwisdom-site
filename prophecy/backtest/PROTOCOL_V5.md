# Back-test v5: do Tajika Nilakanthi's annual-chart rules mark the year of an event better than luck?

Written and committed before any code for the test was built or run (2026-12-12). Asked for by the owner: add books
with a reputation for timing that are not yet in the library, then test them. This is the first of the two books
chosen, Nilakantha's Tajika Nilakanthi (16th century). Edition read: Sanskrit text with Mahidhar Sharma's Hindi
commentary, Khemraj, Bombay, about 1931 (archive.org item tajika_nilakanthi, public domain). Rules below are our own
paraphrase, with the book's chapter and verse. No rule enters the engine or the site unless it passes this test and
the owner says yes.

## The book's method in short (what the code must do)
- **Annual chart** (Varsha tantra 1.1-4): cast for the moment the transiting Sun returns to the natal Sun's sidereal
  longitude in each year of life, at the birth place. Weekday and tithi need not match.
- **Muntha** (Varsha tantra 2.1): natal lagna sign moved on one sign for each completed year.
- **Tajika aspects** (Samjna tantra 2.9-10): from a planet, the 5th and 9th signs (open friendly), 3rd and 11th
  (secret friendly), 4th and 10th (secret enemy), 1st and 7th (open enemy). 2nd, 6th, 8th and 12th: no aspect.
- **Varshesha, lord of the year** (Samjna tantra 1.62; Varsha tantra 1.5-7): five office-bearers are the natal lagna
  lord, the annual lagna lord, the muntha's lord, the tri-rashi lord (table of 1.61: Aries-Cancer by day Sun, Venus,
  Saturn, Venus, by night Jupiter, Moon, Mercury, Mars; Leo-Scorpio reversed; Sagittarius-Pisces Saturn, Mars,
  Jupiter, Moon day and night) and the lord of the Sun's sign for a day entry or the Moon's sign for a night entry.
  The one that aspects the annual lagna becomes varshesha; the Moon is not made varshesha.
- **Vivaha saham** (Samjna tantra 3.17): Venus minus Saturn plus the lagna, day and night; one sign is added when the
  lagna does not lie between Saturn's sign and Venus's sign counted forward from Saturn (3.3-4).

## Simplifications declared in advance (the engine's, not the book's)
1. The book picks among several aspecting office-bearers by pancha-vargiya bala (hadda, drekkana and other tables).
   We use a stated proxy instead: dignity first (exalted, own sign, other, debilitated), then the number of offices
   held (Varsha tantra 1.7 gives this as another opinion), then the closeness of the aspect to exact. If none of the
   five aspects the lagna, the same order picks among all five. The Moon is skipped.
2. Aspects are counted by sign. Orbs (deeptamsha), ithasala and the other yogas are not used, so the rules below that
   need ithasala are left out.
3. Day or night entry: the Sun counts as above the horizon when it is 180 to 360 degrees ahead of the ascendant along
   the ecliptic.
4. A planet's "strength", where a verse asks for it, is not tested; only the placement is.

## Rules under test (each one is a yes/no mark for an annual chart)
Marriage (Varsha tantra, 7th house chapter):
- **M1** (v1): the varshesha is Venus.
- **M2** (v3): the natal lagna lord is in the annual 7th house.
- **M3** (v4): the natal Venus's sign is in a kendra or trikona (1, 4, 5, 7, 9, 10) from the annual lagna.
- **M4** (v8): Jupiter is in the muntha's sign or casts a friendly aspect (3, 5, 9, 11) on it.
- **M5** (v12, and Samjna tantra 3.39): both Venus and Mars aspect the sign of the vivaha saham (any Tajika aspect).

First child (5th house chapter):
- **C1** (v1): the varshesha is any planet but Saturn and is in the annual 5th or 11th house.
- **C2** (v3): the annual 5th sign is the natal Jupiter's sign.
- **C3** (v4): the annual lagna sign is the natal sign of Jupiter, Mercury or Venus.
- **C4** (v5): the annual Moon or Venus is in its own or exaltation sign in the annual 5th house.

Career (10th house chapter, and the muntha results of Varsha tantra 2):
- **K1** (10th v1): the varshesha is in the annual 10th house.
- **K2** (10th v3): the muntha is in the natal Sun's sign and in the annual 1st or 10th house.
- **K3** (2.14): the muntha is in the annual 10th house.
- **K4** (10th v4): the annual Moon is in the natal Mars's sign.

For each event, **ANY** marks a year when at least one of that event's rules marks it.

## Sample and stability
`dataset_v2.json`: 138 Astro-Databank charts rated AA or A, with dated marriage, first child and career events. Every
event in the age range is used (marriage and child 16 to 50, career 16 to 70). Each chart is cast at the recorded
time and 2 minutes either side; a year's mark counts only when all three agree, and a year where they disagree is left
out of both the hits and the luck level. The event's year of life runs from one solar return to the next.

## Halves
- **Discover**: people whose numeric id is odd. **Confirm**: people whose numeric id is even.
- On the discover half, every rule and ANY is tested. Carried to the confirm half: those with lift above 1 and p below
  0.10.

## Measures
- Hits: events whose year of life the rule marks. Luck level: for each event, that person's own share of marked
  years across the event's age range; summed over events. Lift = hits / luck level.
- p: 10,000 shuffles of the event ages among the events of the same type in the same half, marks fixed; share of
  shuffles with as many hits or more. Seeded (mulberry32, seed 20261212).

## Success
A rule is supported only if, on the confirm half, its lift is above 1 and its p is below 0.05 divided by the number
of rules carried. If nothing is carried, or nothing passes, the book is reported as not supported on this sample.
Results are published either way, in `REPORT_V5.md`.

## Limits declared in advance
- 138 charts is a small sample; an effect that is real but weak may be missed.
- Only three event types are dated in the sample.
- Rules that need ithasala, sahams other than vivaha (the putra and rajya saham formulas are unreadable in this
  edition's scanned text), or the full strength tables are not tested.
