# Back-test v6: does Vettius Valens's distribution of time from the Lots mark the time of an event better than luck?

Written and committed before any code for the test was built or run (2026-12-12). Second of the two books the owner
chose to add and test: Vettius Valens, *Anthologies* (2nd century). Edition read: Mark T. Riley's English
translation, first edition by Ile Spasev (Skopje, 2019), made with the translator's approval; link supplied by the
owner. Riley notes that the translation may have mistakes, mostly in the mathematical sections. No licence notice was
seen, so the book is used in our own paraphrase only, with book and chapter, and no text of it is copied into the
site. No rule enters the engine or the site unless it passes this test and the owner says yes.

## The book's method in short (what the code must do)
- **Lot of Fortune** (II.3, given there for day births, after Nechepso): the distance from the Sun to the Moon,
  measured off from the Ascendant. Whole-sign places throughout.
- **Lot of Daimon** (named with Fortune in IV.4, where Fortune stands for the Moon and Daimon for the Sun).
- **Which Lot for which matter** (IV.4): bodily matters, including "enjoyment, pleasure, beauty, or love affairs",
  are released from Fortune; employment and rank from Daimon.
- **Years of each sign** (IV.6 and the table in IV.10): Aries 15, Taurus 8, Gemini 20, Cancer 25, Leo 19, Virgo 20,
  Libra 8, Scorpio 15, Sagittarius 12, Capricorn 27, Aquarius 30, Pisces 12.
- **First level** (IV.4): starting at the Lot's sign, each sign in zodiac order holds the period for its years.
- **Second level** (IV.4 example, IV.10): inside a first-level period, starting with that period's sign, each sign in
  order holds as many months as its years. When all twelve have had their months (17 years 7 months) and the
  period still runs, the rest is given starting from the sign opposite the period's sign (IV.4).
- **Length of a year** (IV.9): the year of the distribution has 360 days, so elapsed time is real days divided by
  360. A month is 30 days.
- **What marks a good period for rank** (IV.7): a distribution from Daimon that reaches the Midheaven counted from
  Fortune, or Fortune's own sign, with benefics, the Sun or the Moon in aspect, brings power and rank; one that comes
  to the Ascendant, the Midheaven or the other angles forecasts rank to a lesser degree; the places square with the
  Lots are the most effective. Places preceding an angle bring trouble.
- **The period's ruler** (IV.10): when the ruler of the period (the chronocrator) is a benefic, the Sun or the Moon,
  it brings fame, leadership and association with the great; a malefic brings trouble.

## Simplifications declared in advance (ours, not the book's)
- **Night formula of the Lots**: II.3 gives Fortune for day births only. We use the common reversal at night
  (Fortune: Ascendant + Sun - Moon; Daimon: Ascendant + Moon - Sun) and Daimon by day as Ascendant + Sun - Moon.
  These are declared conventions, not read in this edition.
- **Day or night**: day when the Sun is 180 to 360 degrees ahead of the ascendant (above the horizon), as in v5.
- **Zodiac**: the engine's sidereal zodiac (its ayanamsa). The same test in the tropical zodiac is run and reported
  as a side check only; it does not count toward success.
- **Angles**: signs 1, 4, 7 and 10 counted from Fortune's sign. **Aspect**: whole-sign conjunction, sextile (3, 11),
  square (4, 10), trine (5, 9) and opposition (7). **Benefics**: Jupiter and Venus.
- **Second-level ruler** stands for the period's ruler in K5, since the events are dated to the day.
- **Marriage**: Valens gives no rule written for marriage in these chapters. M1 and M2 apply the rank rule of IV.7
  to Fortune's release, because IV.4 puts love affairs under Fortune. They are marked as our reading.
- **First child**: no rule in the chapters read, so not tested.

## Rules under test (each one is a yes/no mark for a moment in time)
Career, released from Daimon:
- **K1** (IV.7): the second-level sign is an angle from Fortune.
- **K2** (IV.7): the second-level sign is Fortune's sign or the 10th from it.
- **K3** (IV.7): K1, and Jupiter, Venus, the Sun or the Moon is in that sign or aspects it.
- **K4** (IV.7): the first-level sign is an angle from Fortune.
- **K5** (IV.10): the ruler of the second-level sign is Jupiter, Venus, the Sun or the Moon.

Marriage, released from Fortune (our reading, see above):
- **M1**: the second-level sign is an angle from Fortune.
- **M2**: M1, and Jupiter or Venus is in that sign or aspects it.

Plus **ANY** for each event type: one or more of that type's rules is true.

## Sample and stability
`dataset_v2.json`: 138 Astro-Databank charts rated AA or A, with dated marriage and career events. Every event in
the age range is used (marriage 16 to 50, career 16 to 70). Each chart is cast at the recorded time and 2 minutes
either side; a mark counts only when all three agree, and a year where they disagree is left out of both the hits and
the luck level.

## Where the luck level comes from
An event at age a plus a fraction f of a year (years of 365.2422 days from birth) is compared with the same rule at
age b plus the same fraction f, for every b in the event's age range. This keeps the time of year the same while the
releasing periods move.

## Halves
- **Discover**: people whose numeric id is odd. **Confirm**: people whose numeric id is even.
- On the discover half, every rule and ANY is tested. Carried to the confirm half: those with lift above 1 and p below
  0.10.

## Measures
- Hits: events the rule marks. Luck level: for each event, that person's own share of marked ages across the event's
  age range; summed over events. Lift = hits / luck level.
- p: 10,000 shuffles of the event ages among the events of the same type in the same half, marks fixed; share of
  shuffles with as many hits or more. Seeded (mulberry32, seed 20261212).

## Success
A rule is supported only if, on the confirm half, its lift is above 1 and its p is below 0.05 divided by the number
of rules carried. If nothing is carried, or nothing passes, the book is reported as not supported on this sample.
Results are published either way, in `REPORT_V6.md`.

## Limits declared in advance
- 138 charts is a small sample; an effect that is real but weak may be missed.
- Valens also reads the transits and the stars in each period sign at length; only the rules above are tested.
- The night formula of the Lots and the zodiac are declared choices; a different choice could change the result.
