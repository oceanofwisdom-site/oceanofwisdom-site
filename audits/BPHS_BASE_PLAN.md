# Plan: Brihat Parashara Hora Shastra as the engine's base

Status: plan only, written 12 December 2026 on the owner's idea of the same day. Nothing is built
and nothing goes on the live site without the owner's yes.

## The owner's idea, in short

Read all of BPHS (both volumes), make every rule in it part of the engine, including every
divisional chart the book gives, and treat it as the base, the way Valmiki's Ramayana is taken as
the original. On top of it, use only the corrections that renowned astrologers have published:
K.N. Rao and "the other Rao", taken here to mean B. Suryanarain Rao (his public-domain books are
already in the library; the owner can say if another was meant).

## Edition

R. Santhanam's English translation (2 volumes, 97 chapters), the edition the library already
cites. It is in copyright, so, as now, the engine stores each rule in our own words with its
chapter and verse and never copies the translation. The Sanskrit verses themselves are old and
free to quote. Santhanam's own notes count as a renowned astrologer's notes and are marked as his.

Two honest points for the report's "About" page: editions of BPHS differ (some have more
chapters and different numbering), and scholars date the text as we have it to a compilation
made over centuries. The engine follows Santhanam's numbering throughout and says so.

## Where the library stands today (chapter count of 12 December 2026)

| Group | Chapters | Count |
|---|---|---|
| Used in readings | 2, 3, 6-8, 12-18, 20-24, 26, 27, 29-34, 36, 37, 39-41, 46, 47, 50, 52-61, 66, 72, 75, 79, 81-84, 97 | 52 |
| Stored, not used | 1, 4, 5, 11, 25, 28, 35, 38, 42, 45, 48, 49, 51, 62-65, 67-69, 71, 73, 74, 76-78, 80, 86-96 | 38 |
| Kept out by the owner's rule on death | 9, 10, 19, 43, 44, 70, 85 | 7 |
| Not in the library | none | 0 |

Correction (12 December 2026): the first count listed 86-96 as missing. They were already stored,
in parashara/remedies_bphs.json (circumstances, three Candid effects, gandanta definitions,
remedies) and reference_only/curses_and_births_bphs.json (the deaths and the abandonments, shown
only in "What the texts also say"). The first count missed them because they are cited as a range
("85-96"). On re-reading chapters 85-96 in full, three notes were brought closer to the text:
chapter 90's effect, chapter 88's rites, and the deity named in chapter 93.

Divisional charts: BPHS chapter 6 gives sixteen, D-1 to D-60 (D-1, 2, 3, 4, 7, 9, 10, 12, 16, 20,
24, 27, 30, 40, 45, 60). The engine already casts all sixteen (varga.js) and weighs them by
Vimshopaka strength (chapter 7). BPHS gives none beyond D-60; charts such as D-81 or D-108 are
later practice and would not be added under this plan.

## The steps

1. **Chapters 85-96 (done 12 December 2026).** Re-read in full; they were already stored, and three
   notes were corrected. Their three reportable effects (86 amavasya, 90 solar ingress, 91 eclipse)
   and their rites are stored but not yet in the reading; that waits on the owner's yes, like
   step 2. Anything about death stays only in "What the texts also say" at Explicit.
2. **The 27 stored chapters.** For each, decide with a line of reasoning in this file:
   - it gives a reading for a chart (for example nabhasa yogas, planetary states, the finer dasha
     levels, the ashtakavarga reductions, Sudarshana chakra, women's charts): bring it into the
     reading, with its source shown;
   - it is background only (creation, the incarnations, the meaning of "hora"): it stays on the
     "About the traditions" page and predicts nothing.
3. **BPHS first.** Where BPHS and another book speak of the same point, the report gives BPHS's
   reading first and the other book's beside it, labelled "another text adds" or "another text
   differs". Nothing from the other books is removed without the owner's yes; they stay valid
   sources under the HOW rule.
4. **Published corrections only.** A correction by K.N. Rao or B. Suryanarain Rao (or Santhanam's
   own note) is used only where his book ties it to a named BPHS verse or rule, and the report
   shows both: the verse, then "correction by ..., book, page". Corrections are never invented or
   inferred.
5. **The rule on death stays as it is.** Chapters 9, 10, 19, 43, 44, 70 and 85, and any verse
   elsewhere that predicts death, life span, a family death, child loss, rape or killing, are never
   applied to a chart; they appear only in the general "What the texts also say" section of the
   Explicit report, with their sources.
6. **Tests.** A test that lists every one of the 97 chapters and fails if a chapter has no record
   (used, background, kept out by the owner's rule, or not yet read). All existing checks must pass.

## What it would change in today's engine

- More of the reading would come from BPHS, and each line would show whether BPHS, another book
  or a correction is speaking.
- Lines that now come from Phaladeepika, Brihat Jataka or Saravali on a point BPHS also covers
  would move to second place beside the BPHS line.
- It would not make the timing more accurate. In our back-tests (v2 to v7) no timing rule,
  including BPHS's dashas, beat chance on 138 documented lives. The aim is faithfulness to the
  source, which the page will say plainly.

## Order and size

Each step is its own commit on the work branch, with the owner's yes before anything goes live.
Step 1 is done; step 2 comes next. The book is
read from the archive.org copy listed in prophecy/rules/SOURCES.md; if that copy cannot be
opened from here, the owner will be asked for one.
