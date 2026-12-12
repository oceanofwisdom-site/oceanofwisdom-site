# Back-test v7: do the ages in the Bhrigu Sutras mark the time of an event better than luck?

Written and committed before any code for the test was built or run (2026-12-12). First of the next two books the
owner chose to test: the *Bhrigu Sutras* (Bhrigu Sutram). Edition read: Dr. G. S. Kapoor's English translation and
commentary (Ranjan Publications), from a 167-page scan the owner linked. It is a modern, copyrighted book, so only bare
facts are taken from it (planet, house, age, kind of event), in our own words, with the sutra number where it was
read. No text of the book is copied into the repository or the site. No rule enters the engine or the site unless it
passes this test and the owner says yes.

The scan ends at page 167, in the middle of the Rahu and Ketu chapter (houses 1 to 6 read; 7 to 12 missing). Every
other planet was read in full (Sun to Saturn, houses 1 to 12). Rahu and Ketu in houses 1 to 6 give no ages.

## The book's method in short
Each sutra reads a planet in a house counted from the ascendant, and some give the year of life in which a result
comes. Kapoor writes these as "in his Nth year", which we read as the year after the (N-1)th birthday, so completed
age N-1. Houses are whole signs from the ascendant, as in Kapoor's charts.

## Rules under test (planet in house, from the ascendant: kind of event, year of life)
Marriage:
- **M1** Moon in the 7th: marriage in the 32nd year.
- **M2** Mars in the 6th (sutra 48): marriage in the 27th year. Kapoor himself doubts this sutra; tested as written.
- **M3** Venus in the 2nd (sutra 17): a good wife in the 32nd year.

Career, rank or honour:
- **K1** Sun in the 4th: rise in respect and success in the 32nd year.
- **K2** Moon in the 2nd: appointed to command, or honoured, in the 18th year.
- **K3** Mars in the 10th (sutra 80): begins to earn in the 18th year.
- **K4** Mercury in the 6th (sutra 42): great favour from the government in the 30th year.
- **K5** Mercury in the 8th (sutra 59): honour and fame in the 25th year.
- **K6** Jupiter in the 1st (sutra 4): very high rank (maharaja yoga) in the 16th year, when Jupiter is exalted
  (Cancer) or, following Kapoor, in its own sign (Sagittarius, Pisces).
- **K7** Jupiter in the 5th (sutra 24): army command or government post in the 18th year.
- **K8** Jupiter in the 7th (sutra 37): respect in the 34th year, when Jupiter is in its own or exaltation sign, or
  shares its sign with a benefic. Benefics here: Venus, Mercury, Moon (our declared reading).

Plus **ANY** for each event type: one or more of that type's rules marks the age.

First child: the only child sutra with an age (Mercury in the 3rd, son in the 15th year) falls below the data's
youngest counted parent age (16), so it cannot be tested on this sample. Not tested. All other age sutras speak of
travel, illness, vehicles, relatives or wealth, which the data does not record, or give open-ended ages ("after 21").

## Simplifications declared in advance (ours, not the book's)
- **Window**: a rule marks an age when the person has the placement and their completed age at the event is within
  one year of N-1, that is ages N-2, N-1 or N. This allows for birthdays, rounding and the reading of "Nth year".
- **Zodiac**: the engine's sidereal zodiac. Kapoor works in the sidereal zodiac, so there is no tropical side check.
- **Career**: the data's career event is the earliest of "gain social status", "prize", "great achievement" or "new
  career" (as in v2). The book's honours, posts and first earnings are matched to that one event.

## Sample and stability
`dataset_v2.json`: 138 Astro-Databank charts rated AA or A. Every event in the age range is used (marriage 16 to 50,
career 16 to 70). Each chart is cast at the recorded time and 2 minutes either side; a placement counts only when all
three agree, and a person whose charts disagree is left out of that rule.

## Where the luck level comes from
For each event, the share of ages in its range that the rule marks for that person (zero if the person lacks the
placement); summed over events. Lift = hits / luck level.

## Halves
- **Discover**: people whose numeric id is odd. **Confirm**: people whose numeric id is even.
- On the discover half, every rule and ANY is tested. Carried to the confirm half: those with lift above 1 and p below
  0.10.

## Measures
- p: 10,000 shuffles of the event ages among the events of the same type in the same half, placements fixed; share
  of shuffles with as many hits or more. Seeded (mulberry32, seed 20261212).

## Success
A rule is supported only if, on the confirm half, its lift is above 1 and its p is below 0.05 divided by the number
of rules carried. If nothing is carried, or nothing passes, the book is reported as not supported on this sample.
Results are published either way, in `REPORT_V7.md`.

## Limits declared in advance
- Each rule applies to about one person in twelve, so each rule sees only a handful of events per half. A real but
  weak effect is very likely to be missed; the ANY rows are the fairest test.
- The scan lacks the end of the Rahu and Ketu chapter.
- The windows and the career match are declared choices; other choices could change the result.
