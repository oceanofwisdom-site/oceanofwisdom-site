# Back-test v4: does choosing the tradition that matches a person's past time their next event better?

Written and committed before the run (2026-12-12), as v3 was. Plan: `audits/TRADITION_MATCH_PLAN.md`. Code under test:
`prophecy/js/tradmatch.js`, which uses the engine's own timing rules in `prophecy/js/lifeq.js`.

## The question
The owner's idea: read each person's chart in every tradition, ask about their past, and give the report from the
tradition that matched their past best. If that works, the chosen tradition should mark the year of an event it was
not shown more often than luck, and more often than a tradition picked at random.

## Sample
`dataset_v2.json`: 138 Astro-Databank charts rated AA or A, with dated marriage, first child and career events. Only
the 105 people with at least two dated events are used, because one event must be held back and one shown.
Each chart is cast at the recorded time and 2 minutes either side (the engine's stability window for a time given to
the minute); a tradition's answer counts only when all three charts agree, as on the page.

## Method (leave one out)
For each person and each of their events in the engine's age range (marriage and child 16 to 50, career 16 to 70):
1. Hold that event back. Give the other events to `tradmatch.score` as stated years.
2. Choose a tradition, among those with a rule for the held-back event:
   - **Live rule**: the rule on the page (at least 4 answers, a lead of 2 or more, better than luck). With at most 2
     events shown it can never choose; the test reports how often it chooses (expected: never).
   - **Relaxed rule**: the top scorer, if its score is above zero and strictly ahead of the next; otherwise no choice.
3. Score the chosen tradition on the held-back event's year: a hit if it marks any month of that calendar year.

## Measures
- Hits of the chosen tradition, against the hits expected from each chosen tradition's own rate of marked years for
  that event (lift = observed / expected).
- p (luck): 10,000 shuffles of the held-back event years among the cases of the same event type, choices fixed.
- p (choosing helps): 10,000 draws that replace each choice with a random tradition among those with a rule for that
  event and with a stable answer for that year; share of draws with as many hits or more.
- For comparison: each tradition alone on the same held-back events (lift and p by shuffling).
- Seeded random numbers (mulberry32, seed 20261212), so the run can be repeated exactly.

## Success
The idea is supported only if the relaxed rule's lift is above 1 with p (luck) below 0.05 and p (choosing helps) below
0.05. Anything else is reported as not supported. Results are published either way, in `REPORT_V4.md`.

## Limits declared in advance
- Only three event types are dated in the sample; home, degree, moving abroad and job change cannot be tested.
- K.N. Rao's parameters (Parashara) time marriage only, so Parashara can be chosen only when marriage is held back.
- The crux yes/no questions cannot be tested: the sample records when events happened, not the years they did not.
- At most two events are shown per person, fewer than the live rule needs; the relaxed rule stands in for it.
- 105 people is small: a real but modest effect could be missed.
