# The work rule: why Phaladeepika takes the strongest 10th lord and Brihat Jataka uses all three

Research for the owner, 2026-12-12. Sources are paraphrased, with verse and page numbers for the copies read.

## 1. The verse: Brihat Jataka X.1 (Varahamihira, 6th century)

The Sanskrit, from Sitaram Jha's edition with Bhattotpala's commentary, p. 237, has two halves:

- **First half.** Planets in the 10th from the Lagna or the Moon give wealth through, in order of the planets from the
  Sun: the father, the mother, an enemy, a friend, a brother, the wife, a servant.
- **Second half.** The way of earning is that of the lord of the navamsa held by the lord of the 10th, counted from the
  Lagna, the Moon and the Sun.

The verse has no word for strength. Its verb, *vikalpaniya*, Bhattotpala glosses as "to be considered"
(*vichintya*).

## 2. How the translators read it

| Translator | Reading |
|---|---|
| N. Chidambaram Iyer, 1885 | The second half applies only if there is no planet in the 10th. Note (c): the native's work is all three of the navamsa lords. |
| V. Subrahmanya Sastri, 2nd ed. | Translates the two halves as "firstly ... secondly", with no "if empty". His own note takes the strongest, and he then reports Bhattotpala's objection in full. |
| Sitaram Jha (Hindi, with Bhattotpala) | As Bhattotpala: if no planet is in the 10th from the Lagna or the Moon, then the navamsa lords of the three 10th lords. |

## 3. Bhattotpala (10th century), the classical commentator: "all, not the strongest"

His commentary on X.1 (Jha, pp. 237-238), paraphrased:

1. A planet in the 10th from the Lagna or the Moon gives wealth in its own way. If several are there, every one of
   them gives it, each in its own sub-period (antardasha).
2. "If no planet is in the 10th from the Lagna or the Moon, who gives the wealth?" The verse's second half answers:
   from each of the Lagna, the Moon and the Sun, the navamsa lord of the 10th lord.
3. He reports a view held by others: take only the stronger of the Lagna and the Moon, and only the strongest of the
   three 10th lords. **He calls it wrong**, for two reasons:
   - the verse says nothing about strength;
   - people are seen to earn in many ways.
4. He quotes Garga in support: the planets in the 10th from the Lagna or the Moon all give wealth in their own dashas,
   and the 10th lords from the Lagna, the Sun and the Moon also give wealth, through the lords of their navamsas, in
   their own dashas.

So the "strongest only" view was already held in Bhattotpala's time, and he rejects it. His reading of the verse is conditional: if
the 10th is empty, read the three lords. Garga, whom he quotes, lets both kinds give wealth in their own periods.

## 4. Mantreswara, Phaladeepika V.1 (about the 14th century): "the strongest"

Mantreswara rewrites Varahamihira's verse with strength written in:

- the source of wealth comes from the 10th from the Lagna or the Moon, **whichever is stronger**;
- the profession comes from the navamsa lord of the 10th lord from the Lagna, the Moon or the Sun, **whichever is
  strongest**;
- there is no "if the 10th is empty".

V.9 adds that a strong navamsa lord brings wealth without effort, and a weak one little wealth. He adopts the view
Bhattotpala rejected, probably for a practical reason: one clear answer.

Jataka Parijata X.3 (Vaidyanatha) repeats Brihat Jataka. Its translator, V. Subrahmanya Sastri, adds a note to find
the strongest, and quotes Garga.

## 5. B.V. Raman, a renowned modern author (How to Judge a Horoscope II, ch. XIV, pp. 246-248)

Raman combines both books:

- **Like Brihat Jataka**, he first asks whether the 10th is empty, occupied by one planet, or by several.
- **Like Phaladeepika**, he says the reckoning "from the strongest of these three centres gives good results" in
  common experience.
- **Like Iyer and Bhattotpala**, when the planets are of about equal strength, "there will be a blending of influences
  and more than one occupation may be indicated".

In his worked chart (No. 115) all three centres point to Mars, and he names the Lagna as the strongest.

## 6. Peer-reviewed research

A search found no peer-reviewed study of this rule. The evidence is the commentary tradition above.

## 7. What the engine does now (prophecy/js/lifeq2.js, work and fields)

- **The kind of work** (government, private, business) is judged from the strongest of the three 10th lords, as
  Phaladeepika says. Strength here means sign dignity only.
- **The fields list** includes all three navamsa lords, with weight 3 for the strongest and 1 for the others. This is
  already close to Raman's blend.
- **Not used:** Brihat Jataka's first half (planets in the 10th as sources of wealth), and Garga's and Bhattotpala's
  timing, by which each one comes forward in its own dasha.

## 8. The choice

- **A. Phaladeepika.** Keep the strongest as the single answer. This is what the engine does now.
- **B. Brihat Jataka, as Bhattotpala reads it.** Planets in the 10th from the Lagna and the Moon give the sources of
  wealth. If there are none, all three navamsa lords give the work, equally, with no strongest.
- **C. Raman's synthesis, with Garga's timing (recommended).**
  - Show all three navamsa lords, as Bhattotpala insists.
  - Name the strongest as the leading line, as Mantreswara and Raman do.
  - Say "a blend" when the three are of about equal strength.
  - Add Brihat Jataka's first half: planets in the 10th as sources of income.
  - Add Garga's rule: each source comes forward in its own dasha.

  This uses every authority for what it is, and claims nothing more.

## 9. The owner's decision (2026-12-12): C

Done in prophecy/js/lifeq2.js (work, fields) and shown on the work card (prophecy/js/app.js); tested in
prophecy/tests/lifeq2_test.js.

- All three 10th lords are read. The strongest leads the kind of work.
- Lords of equal strength give a blend, credited to Raman. This happens in 5 of the 46 test charts.
- In the fields list the others are credited to Brihat Jataka X.1 with Bhattotpala.
- Planets in the 10th from the Lagna or the Moon are listed as sources of income. They are worded for everyone: a
  sibling, the spouse, people who work for you.
- Each source and each navamsa lord is shown with its own maha dasha years, after Garga, for working ages 16-75.
