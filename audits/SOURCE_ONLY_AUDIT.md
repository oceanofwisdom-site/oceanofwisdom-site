# Source-only audit (2026-12-12)

The owner's rule, 2026-12-12: the engine predicts nothing without a valid source. Valid sources are the classical
texts, peer-reviewed research papers and the written claims of well-renowned astrologers. Every part of the library or
engine that could not be traced to one is removed. Core values: Honesty, Originality, Wisdom ("HOW").

Before this audit, 772 of 812 engine rules (95%) and all but 80 library sections were verified against a text. Each of
the 40 engine rules and 80 library sections left was put in one of four groups.

## 1. Removed: predictions with no valid source

Engine (24 rules, marked REMOVED in phase1_rules.csv):

| Rule | Why it had no source |
|---|---|
| Sade sati, ardhashtama, ashtama shani names | popular names; the texts describe ordinary Saturn transits |
| Chandrashtama | popular name (library section removed) |
| Karma: Ketu the past and Rahu the direction; atmakaraka lessons; which debts the chart stresses; karmic intensity; Saturn's house and house themes | modern teaching or the engine's own measure |
| Renunciation: "powerful" = 3 of 4 kinds of strength | engine threshold; the texts give no measure |
| K.N. Rao's parameters for children, career and home | his team states them for marriage only |
| Jupiter over Mars for a home | engine extension |
| Buy or build | engine reading |
| 6th and 10th lords linked means service | no text |
| Ketu in the 12th or Jupiter in the 9th: spiritual pull | no text |
| Love: period lords on the 5th, 7th or Venus (Parashara) | engine reading in the form of K.N. Rao's rule |
| Love: "karmic" periods | popular modern reading |
| Pushkara navamsa | secondary sources only |
| Career fields by the planets in the D10 | modern practice, no text |
| Nadi rules 5, 8, 10, 11-12/15-16 (debility cancelled), 18, 20a and the Saturn-aspect trigger | only in a 2022 journal summary, not in R.G. Rao's own books; Rao contradicts rule 8 |

What replaced the karma section: the four debts of the Shatapatha Brahmana (I.7.2.1-5, Eggeling's translation), stated
for everyone and never read from a chart, with the way each is repaid shown only when remedies are chosen; and the
Atmakaraka by BPHS 32.

The love timeline now lists a period when KP Reader IV reads it, and shows the Nadi transit beside it on its own. The
engine's "two traditions must agree" rule went with the Parashara reading.

Library (sections removed, each file says so under `removed_no_source`):

- numerology/core.json: the Lo Shu grid, digit meanings, planes and Kua number; bhagyank; personal years
- nadi/bhrigu_saral_paddhati.json: the whole file (a three-page web summary, not the original text)
- chinese/bazi.json: pair matching (engine design)
- western/core.json: Uranus, Neptune and Pluto; the engine's own natal and transit orbs; secondary progressions
- parashara/tier3_articles.json: the parts from unsigned web pages and student notes (manglik cancellations,
  pushkar navamsa, gandanta case studies, age cycles, the "common modern reading" of retrograde planets) and Boney's
  extra condition from his own experience
- parashara/karma.json: atmakaraka lessons, node axis, Saturn's house, house themes, debts in the chart
- parashara/timing.json: the Saturn period names and chandrashtama
- nadi/bhrigu_nandi_nadi.json: rules 5, 8, 10, 15, 16, 18 and the summary-only halves of 11-12 and 20

## 2. Kept: calculation settings with a published source

These decide how the chart is computed, not what is predicted. Each names its source.

- Ayanamsa: Lahiri, Calendar Reform Committee report (1955)
- Houses: whole sign, the classical Parashari reading of the rashi chart; KP: Placidus (Krishnamurti)
- Vimshottari balance: BPHS 46.16, the time-based rule
- Planetary war: BPHS 27.20 and the note to 11.14-16
- Chara karakas and chara dasha with variants: BPHS 32 and 46; K.N. Rao; Gary Gomes (taught by Rao)
- Nodes not counted in the BPHS yoga that excludes only the Sun: the classical commentators
- Bazi day boundary and solar time: the Zi Ping convention; Bazi basics: Yuan Hai Zi Ping, Zi Ping Zhen Quan, Tong Shu
- Western houses, planets and terms: Ptolemy, Tetrabiblos; Lilly, Christian Astrology
- Princely-state clocks: no text gives them, so the default follows Lahiri's Indian Standard Time and the page shows
  both Lagnas

Renowned astrologers, now labelled by name: B.V. Raman (Budha-Aditya and Chandra-Mangala, Three Hundred Important
Combinations); Sanjay Rath (each life area in its divisional chart, Timing of Events); Meena (the seventh-house cases);
A. Jagadeesan and K. Jothimani (the Nadi career tables, kept on the owner's earlier decision as drawn from Rao's work).

Stanza-cited items recorded but not used (Jataka Desa Marga, Prasna Marga, Saravali) stay, as they have sources.

## 3. Kept: safety holds that do not predict

Health shown only with two separate indications; the Candid body-area wording; the varga stability window; the love
check of the visitor's own past; understanding the question asked; the camera thresholds for face features (the
visitor decides). None of these says anything about the future.

## 4. Redrafted or removed: the engine combining traditions (HOW, 2026-12-12)

These were the engine's own ways of adding the traditions together. No text states them. On the owner's word
("Anything against the core value HOW has to be redrafted or deleted, now", 2026-12-12) they are gone. The rule now:
each tradition's own cited reading is listed; the engine gives no votes, points, weights, grades, meters, thresholds,
counts of agreeing traditions or turning point. A direction is named only where it is the text's own judgement, or where
every fact the text gives points the same way; otherwise the page says mixed.

Removed:
- the verdicts, labels and counts of the life questions (promised, obstacles, "3 of 4 traditions"), and the wealth,
  learning, home, fame, power, vehicles, abroad and spiritual grades and meters
- the turning point (card and asked-question answer)
- the "two traditions agree" rule for windows: each tradition's own next window is shown instead
- the KP vote thresholds (2 houses = yes), the Parashara share-weighting of a period and the transit weights by speed
  (Rahu and Ketu at half) in the coming months; the coming-month tone and strip
- the asked-question verdicts and counts
- the marriage match grade (good, fair or weak agreement by share of 36 points: Muhurta Chintamani gives no pass mark);
  the page now names only the grave faults the texts name
- the business match points (KP and the Moon-sign lords added into one verdict)
- the samudrika tally of favourable and unfavourable verses by area; each area lists the features the texts tie to it
- the old synthesis plan in decisions.json (votes, weights by a rule's status, "strongly indicated" for five traditions)
- the jaimini_judge_points switch (two net points for a chara period)
- the muhurta wedding-chart score (Brihat Samhita CIII): the planets are listed one by one; Ketu, which the verses do not
  name, is no longer treated like Rahu (this rule is stored in the library but not yet used by any page)

Redrafted:
- strong and weak planets in the main reading follow Phaladeepika XXVI.30-32 only (exalted, moolatrikona or own; combust,
  debilitated or in an enemy's sign); the house-based extensions are removed
- the Jaimini chara-period verdict, the Nadi karaka tone, the varga house grade (Phaladeepika XV.1-5), the varga
  marriage lean and the dasamsa service or business lean (Rath): a direction only when every factor agrees, never by count
- the kind of work (service or business): named only when every tradition names the same kind
- the Nadi enmity tiers now only name the kind of enmity; they never weigh a reading

Kept, and disclosed as the engine's own: the camera's rough suggestion of a face feature on the samudrika page. It is a
measuring aid, not a reading: the verses give no measurements, and the visitor confirms or changes each feature before
anything is read. Also kept: tradition matching (method disclosed as the engine's own; its place on the page waits for
the owner) and the back-test scripts, which are the record of the tests.

Still held: the KP readings for farming, buying and selling and fees, because they rest on the engine's choice of
cusps.
