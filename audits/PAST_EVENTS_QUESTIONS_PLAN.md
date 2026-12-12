# Plan: questions about what has already happened

Status: built on the work branch on the owner's yes (12 December 2026); tested by prophecy/tests/past_test.js. Nothing goes on the live site without the owner's separate yes.
Written 12 December 2026, on the owner's ask of the same day.

## What this can and cannot do

The 812 rules stay exactly as their books give them. No answer changes what a rule says
or what the chart is judged to promise, because turning a visitor's past into a new reading
would be the engine writing its own astrology, which the site's rule (HOW: Honesty,
Originality, Wisdom) forbids. Our back-tests (v2 to v7) found that the timing rules do not
beat chance, and tradition matching (v4) did not help either, so these questions are not
sold as making the engine more accurate.

What the answers do: stop the report forecasting something the visitor has already lived,
and say openly where the visitor's life and the texts disagree. The question "Are you
married?" already works this way (app.js: marriage timing is left out for "Married").

## The four questions

Each has three answers, with "Prefer not to say" chosen by default, so nobody has to answer.
They sit in panel 1, under "Are you married?", and are shown only when the birth date gives
an age of 18 or more (the PG report for a child asks none of them).

| Question | Answers | What it changes | What it never changes |
|---|---|---|---|
| Do you have children? | Yes · Not yet · Prefer not to say | "Yes": the Children card leaves out the years the texts favour and says why, as the marriage card does. The Ask box's "when will I have children" answer says the same. | The chart's verses on the 5th house. The sex of a child is never asked or predicted. The number of children is not asked. |
| Do you own your home? | Yes · Not yet · Prefer not to say | "Yes": the Your own home card leaves out "When" and says why. The promise and "Where" lines stay. | The 4th-house verdict and its sources. |
| What field do you work in now? | The list already in lifeq2.js (FIELDS), plus "Not working now" and "Prefer not to say" | The Fields that suit you card marks the field you named and shows the texts' own verdict for it beside the rest. Nothing is ranked higher because you work in it. | Career growth windows stay, since a rise in work can come more than once. |
| Do you live abroad now? | Yes · No · Prefer not to say | The Living or working abroad card shows your answer beside the texts' verdict. If they differ, it says so plainly, for example: "You said you live abroad. The texts' verdict for your chart is Mainly in your own country." | The verdict itself and its sources. |

Where an answer and the texts disagree, the page never hides the texts or rewrites them. It
shows both, which is the honest thing to do.

## Privacy

The answers stay on the visitor's device, like the face, palm and thumb data. They are kept
only with the saved form (SAVE_FIELDS in app.js, local storage) and are never sent anywhere.
That also means they cannot grow the back-test's chart set; the site collects nothing.

## Where the changes go

- prophecy/index.html: four fieldsets after the marital question, hidden under 18.
- prophecy/js/app.js: read the answers (beside `status`, line 61); add them to SAVE_FIELDS,
  the summary table (line 154) and the help answers (lines 858 and 1711); the Children card
  (`lq-children`), Your own home (`lq-home`), Fields (`lq-work`) and Living abroad
  (`lq-abroad`); the Ask answers for children, home and abroad (lines 880 to 905).
- prophecy/js/lifeq.js `all()`: no change to the rules; the Children windows are simply
  not drawn for "Yes".
- prophecy/js/lifeq2.js `all()`: no change to the rules; the home windows are not drawn
  for "Yes".
- askq.js: the typed "when" questions follow the same answers, so the card and the Ask box
  never differ.

## Tests to add

- A test that runs the same chart with every answer and checks that every verdict, vote and
  source is identical; only the "When" lines and the added notes may differ.
- A test that a birth date under 18 shows none of the four questions.
- The existing test set (`prophecy/tests/*_test.js`, `rules_test.py`, `scripts/site-audit.mjs`)
  must still pass.

## Left out on purpose

- The year an event happened (for example the year of marriage). Using it to correct the
  birth time is rectification, a separate method that would need its own sourced rules and
  its own back-test first.
- Health, money, religion and caste. Not asked, under the site's standing rules.
