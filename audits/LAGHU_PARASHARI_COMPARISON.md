# Laghu Parashari (Jataka Chandrika) against the engine (2026-12-11)

Source: B. Suryanarain Row, *Jatakachundrika or Moonlight to Astrology*, English translation with the Devanagari
text, 2nd ed., Madras 1900 (archive.org `Astrology_Books_by_B_Suryanarayana_Row`; public domain). Read in the session,
paraphrased here; the text itself is not stored in the repository. Stanza 78 names the author Venkatesa Sastrulu,
"guided by the works of Parasara" (stanza II). Row notes that the text has "undergone many changes" (Virgo, st. 56).

## General stanzas: agreement with decisions already made

| Stanza | Rule (paraphrased) | Engine |
|---|---|---|
| IV | Every planet aspects the 7th; Saturn also the 3rd and 10th, Jupiter the 5th and 9th, Mars the 4th and 8th | the same (owner's decision A on the nodes' aspects: nothing extra for Rahu) |
| V | Lords of the 5th and 9th always good; of the 3rd, 6th and 11th always evil | the same (EVIL = 3, 6, 11, owner's decision on BPHS 34.2-7) |
| VI | Benefics owning angles turn evil, malefics owning angles turn good | BPHS 34 general rules |
| VII | The 2nd and 12th lords act by association and the house they occupy | BPHS 34 |
| VIII | The 8th lord is evil (12th from the 9th) unless he also rules the Lagna | BPHS 34 |
| XII | Rahu and Ketu give the results of the house they occupy, the planets with them and the aspects on them, more strongly | BPHS 34.16 (engine); the aspects on the node are an addition |
| XIII-XIV | Angular and trinal lords together give raja yoga, all the more when not mixed with other lords | BPHS 34.11-12 |

## Yoga karakas: 12 of 12 agree

Engine (a planet owning an angle and a trine): Taurus Saturn, Cancer Mars, Leo Mars, Libra Saturn, Capricorn Venus,
Aquarius Venus; none for the other six. Laghu Parashari names the same single raja-yoga givers and none for the rest.

## Named pairs (tested by placing the pair together in a chart): 9 of 12 agree

| Ascendant | Pair | Laghu Parashari | BPHS 34 (Santhanam) | Engine | |
|---|---|---|---|---|---|
| Aries | Jupiter + Saturn | no yoga (st. 41-42) | no yoga | no yoga | agree |
| Gemini | Saturn + Jupiter | no yoga, as for Aries (st. 46) | no yoga, as for Aries (34.25-26) | **raja yoga** | **engine wrong** |
| Cancer | Jupiter + Mars | raja yoga (st. 50) | Jupiter auspicious; Mars "can do wonders" with Jupiter (34.27-28 and note) | **no yoga** (the 6th-lord cancellation, BPHS 34.15) | **lagna verse overridden** |
| Leo | Mars + Jupiter | much good (st. 54) | - | raja yoga | agree |
| Leo | Venus + Jupiter | not a raja yoga (st. 53) | - | no yoga | agree |
| Virgo | Mercury + Venus | raja yoga (st. 57) | - | raja yoga | agree |
| Libra | Moon + Mercury | raja yoga (st. 59) | - | raja yoga | agree |
| Scorpio | Sun + Moon | raja yoga (st. 61) | - | raja yoga | agree |
| Sagittarius | Sun + Mercury | raja yoga (st. 63) | - | raja yoga | agree |
| Capricorn | Venus + Mercury | much happiness (st. 66) | - | raja yoga | agree |
| Aquarius | Venus + Mars | raja yoga (st. 68) | Mars malefic; Venus the only raja-yoga planet (34.41-42) | no yoga | **the books disagree** |
| Pisces | Jupiter + Mars | raja yoga (st. 70) | - | raja yoga | agree |

## Decided (owner, 2026-12-11) - now in the engine (prophecy/js/reading.js LAGNA_PAIRS; tests in reading_test.js)

1. Gemini: no raja yoga from Jupiter and Saturn together - both books say so. A fix.
2. Cancer: Jupiter with Mars gives a raja yoga - Laghu Parashari says so, and BPHS's own verse for Cancer calls Jupiter
   auspicious; the general 6th-lord cancellation should not override the verse written for that ascendant. A fix.
3. Aquarius: Venus with Mars - BPHS 34.41-42 (no yoga), the owner's decision A; Laghu Parashari 68 (yes) is the
   switch `aquarius_venus_mars` and is shown under "Where the books disagree" for Aquarius charts.

After these: the named pairs agree 12 of 12 (Aquarius by BPHS).
