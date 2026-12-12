# Plan: the tradition that matches your past (owner's idea, 2026-12-12)

Status: plan only. Nothing is built until the owner approves it.

## The idea, in the owner's words

"For each detail of the visitor 3 to 5 charts will get prepared in each of the traditional methods in the
background; when the charts in the background start disagreeing the engine would ask some questions to clear the
disagreement ... Then the engine delivers the chart that scored the most as the final report to each visitor."

## 1. The charts built in the background

One reading per tradition, each from its own books only, nothing mixed:

| Tradition | What times an event | Source already in the engine |
|---|---|---|
| Parashara | Vimshottari periods with Jupiter and Saturn's double transit | K.N. Rao's team (marriage only, as they state it) |
| KP | the sub-period lord signifying the event's houses | Krishnamurti, KP Readers III and IV |
| Jaimini | the chara dasha sign holding the karaka or the house | BPHS 46; K.N. Rao on chara dasha |
| Nadi | Jupiter or Saturn reaching a natal planet | R.G. Rao, Bhrigu Nandi Nadi |

Each tradition is built three times: at the birth time given, and a few minutes either side (the stability window the
engine already uses), because few people know their birth time to the minute. That gives up to 12 background charts.
Where the three versions of one tradition disagree, that disagreement also becomes a question.

The dasha cross-check: the same event is timed by Vimshottari (Parashara and KP), chara dasha (Jaimini) and the
transits (Nadi), so every tradition's own timing method is tested.

## 2. The questions

Step 1, optional: the year of a few big past events, each with "I don't remember" and "Prefer not to say":
- marriage; the birth of a first child; a first job; a big job change or promotion; moving home or buying one;
  finishing a degree; living abroad.

Step 2, the crux questions, asked only where the traditions disagree:
- The engine finds past years where one tradition says an event was likely and the others don't, and picks the few
  that separate the traditions most. Example: "Did you change jobs or move house between 2015 and 2017?"
- At most six questions. Answers: Yes, No, Not sure, Prefer not to say. "Not sure" and "Prefer not to say" are not
  counted.

Never asked: deaths, illness, accidents, abuse, divorce, anything about a child's sex, caste or religion. Under 18:
no questions (the PG report stays as it is). Answers stay on the visitor's device and are never sent anywhere.

## 3. How matches are counted

For each tradition: a match is an event it timed (or a year it marked) that the visitor confirms; a miss is a
confirmed event it did not mark, or a marked year the visitor says nothing happened in.

Fairness against luck: a tradition that marks many years would match often by chance. So each tradition's score is
its matches minus the matches it would get by chance at that rate. This is the same check the back-test used.

The final report goes to a tradition only if it leads clearly: at least 4 answered questions, at least 2 more
matches than the next tradition, and better than chance. Otherwise the report says plainly that no tradition stands
out for this chart, and shows each tradition side by side with its own book.

## 4. The report

- First: the tradition that matched best, its readings and its books, with a line saying how many of the visitor's
  answers it matched and that this choice is the engine's own method.
- Then: the other traditions as second options, each with its own book.
- The visitor can change their answers or pick another tradition at any time.
- The levels (Reserved, Candid, Explicit), the disclaimer and the warnings stay exactly as they are.

## 5. What has a source and what does not

- Each reading: its own classical text or renowned astrologer, as now.
- Testing a chart against known past events: K.N. Rao's team built and tested their timing rules this way, on charts
  with known events; the engine's back-test follows the same idea.
- Choosing a tradition by counting matches, the 4-answer and 2-match limits, and the chance check: no book states
  these. They are the engine's own method, and the page says so beside the result.

## 6. Checks before it goes live

- Run the method on the back-test charts with known events: does the chosen tradition time the held-back events
  better than chance? The result is published either way, as the back-test is now.
- Tests: no question ever asks about the never-asked topics; answers never leave the device; a tie or too few
  answers always gives "no tradition stands out".
- This replaces the combined verdicts (section 4 of SOURCE_ONLY_AUDIT.md) only once the owner says so.
