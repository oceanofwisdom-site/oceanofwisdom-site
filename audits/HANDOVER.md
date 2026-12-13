# Hand-over note: the Prophecy Engine rule audit (to 2026-12-12)

For the next Claude session. Read this first, then audits/OBEDIENCE_AUDIT.md and prophecy/rules/decisions.json.

## 1. The project and the goal

- **The site:** Ocean of Wisdom, a static GitHub Pages site built with Jekyll; repository oceanofwisdom-site/oceanofwisdom-site.
  The Prophecy Engine (prophecy/) is a client-side Vedic astrology reading built from paraphrased classical books.
- **The owner's goal:** an engine that follows its books exactly and says honestly where it doesn't. The owner's words
  for the latest request: "I want it to be 100% at any cost".
- **Core values,** which decide every choice: free knowledge, honesty, transparency (decisions.json, core_values).
  Claims about the site must be exact. Where something is the engine's own choice and not a book's, the site says so.
- **Source policy** (decisions.json, source_policy, owner 2026-12-12): rules are decided by original works in good
  translations, renowned astrologers, and peer-reviewed research. Weaker sources (for example journals on predatory
  lists) are not used to decide a rule; where one is kept, the library says why. Never claim more than a source supports.

## 2. Standing rules: do not break these

**Readings**
- No death or life-span predictions.
- Illness only as tendencies, by level.
- Remedies only when the visitor opts in.
- Never predict imprisonment.
- Never predict a child's sex.
- No caste or religion predictions; ascetic orders are never named.
- Houses that stand for people are never read as loss. Gentler wording is right for people; softening is not honest for
  money, learning or speech.
- Fidelity and character items only in the Match report, at Candid and above, as risk factors.
- Gender-dependent rules are skipped for visitors who do not identify as male or female.
- Strict textual mode by default.

**Privacy and copyright**
- Face, palm and thumb data stays on the device.
- No charts of real private people in the repository (celebrities are allowed). No private names or places.
- Paraphrase copyrighted books; never commit raw text. Audit files store verse numbers and verdicts only.
- The owner's email is private: never put it in external requests or in the repository.
- Do not bring up anything from the owner's private chat.

**The site**
- Free forever.
- AdSense (owner's decision, 2026-12-13): Google's ad code is on every page except the engine's pages (prophecy/), the
  offline page and Google's verification file. Auto ads are ON (the owner's compromise); in AdSense the owner excludes
  oceanofwisdom.site/prophecy/ as a second lock, and was advised to turn off vignette and anchor ads and Auto optimise
  so no full-screen ad stands before a reading and no bar covers the owl. No ad ever goes inside the questionnaire,
  the report, the PDF or the owl's panel. Google's consent message for the EEA, UK and Switzerland is on.
- The About and Privacy pages now say the site uses Google AdSense (the old "carries no advertising" and "does not show
  advertisements today" sentences are gone). scripts/site-audit.mjs section 5b fails if either old sentence comes back
  while ad code is present.
- The name stays "Prophecy Engine".

**Git**
- Work on branch ccr-715807c5-ua1sbm.
- **Main only with the owner's explicit approval for those commits.** Fast-forward with
  `git fetch -q origin main && git merge-base --is-ancestor origin/main HEAD && git push -q origin HEAD:main`.
  Approval is per batch: an earlier "yes" does not cover new work, and the harness blocks unapproved main pushes.
- End every commit message with the attribution trailer your session's instructions give (a Co-Authored-By line and a
  Claude-Session line; see `git log -1` for this session's form).
- No model identifiers in commit messages, files or PRs, other than that trailer.

## 3. Where things are now

- **Main is at 855e06d** (the owner approved the hard-transit, star-limb, latta, Saravali 54, wording and report-levels
  commits on 2026-12-12). All four CI runs passed on it.
- **The work branch is ahead of main by** the source-only audit (owner's rule, 2026-12-12): every engine rule and
  library section without a valid source removed; see audits/SOURCE_ONLY_AUDIT.md. It waits for the owner's approval
  to go to main. The engine's ways of combining traditions (verdicts, grades, scores, turning point) wait for the
  owner's decision (section 4 of that file).
- **Report levels (owner, 2026-12-12):** the engine is for 18+; a birth date under 18 gets only the safe report
  (Reserved) marked PG. Candid has a strong warning and tick; Explicit has a very strong warning with danger icons
  and ticks. The hard readings appear only at Explicit. Death, a family member's death, child loss or stillbirth,
  rape, and killing or being hanged are never applied to a chart; they are in "What the texts also say", the
  reference-only library shown on request at Explicit with sources (prophecy/data/texts_also_say.json, built by
  scripts/build_reading_rules.py). Lines naming suicide, caste or a child's sex stay out of it.

## 4. What has been done (in order)

1. **Phase 3, complete (audits/PHASE3_RESHOW.md, audits/phase3_results.csv).** All 572 once-checked rules were laid
   beside their verses: 534 confirmed, 38 fixed, none demoted. The principles that came out of it are recorded in that
   file.
2. **Disputes settled by the owner** (each recorded in decisions.json and audits/PHASE1_PROVENANCE.md section 1):
   - **The Nadi career tables** come from the 2022 IJCRME summary of R.G. Rao, not Rao's own pages. Kept on the owner's
     reason (drawn from Rao's work) and labelled as the summary. IJCRME is not known to meet the source policy, and
     the library says so.
   - **Dina porutham:** KP Reader IV's table, with the 2nd shown as good and the 22nd counted from either partner
     avoided (vadha-vainasika, Kalaprakasika XIII and KP IV, after Kasyapa). Research: audits/DINA_22ND_RESEARCH.md.
     The IJSR 2016 paper is not used (it is on predatory-journal lists).
   - **The work rule, decision C:**
     - all three 10th lords count (Bhattotpala on Brihat Jataka X.1);
     - the strongest leads (Phaladeepika V.1; Raman);
     - lords of equal strength blend (Raman);
     - planets in the 10th are sources of income;
     - each comes forward in its own dasha (Garga), shown for ages 16-75.

     Research: audits/WORK_RULE_RESEARCH.md.
   - **The South Indian Rasi porutham,** in Raman's version (Muhurtha IX pp. 84-85, directional, with his exception for
     one lord or friendly lords). The report notes where the North Indian Bhakoot differs. No rule in the audit table
     is DISPUTED now.
3. **The obedience audit (audits/OBEDIENCE_AUDIT.md; commit 7a05377, not yet on main).** Before it, 714 of the 812
   rules were applied; now all 812 are. Fixed:
   - six birth-star descriptions never shown (the Mula and Dhanishta spelling; an over-broad "omitted" filter);
   - maha-dasha results (BPHS 47) now shown;
   - functional roles (BPHS 34) now shown;
   - fast-planet transits (Sun, Mercury, Venus, Moon) now shown;
   - Ketu now weighed beside Rahu;
   - the transit modifiers (Phaladeepika XXVI.30-32, 41) and the felt-in-the-sign timing (XXVI.25) now applied;
   - Ashtakavarga now computed, for XXVI.41;
   - five yogas now computed, and BPHS 20.29 on the vehicles card;
   - Rahu and Ketu obstruction entries that are not in the verse removed from the library.

   The new permanent test is prophecy/tests/obedience_test.js.

## 5. Decisions taken in the audit, and why (the owner may want to review)

- **"Many Ashtakavarga points" (XXVI.41) is read as 5 or more of 8,** where Phaladeepika XXIII.11's own scale turns
  good. Labelled as an engine reading.
- **The order of the transit modifiers** is XXVI.32, then 31, then 30, then 41; the verses do not rank them. Labelled as
  the engine's choice. Aspects are those of the other transiting planets by sign, including the special aspects of
  Mars, Jupiter and Saturn.
- **Rahu and Ketu never count as aspecting each other,** since they always stand opposite. The same reasoning is why the
  verse gives nodes no vedha.
- **The functional roles (BPHS 34) are shown and named per period, but do not change verdicts.** The verse-specific
  verdicts stay as they were, so the roles add information without overriding the books.
- **Maha periods use the same judge as sub-periods** (ctx.judge, with the maha lord as both P and M). Jupiter's timing
  note "In the bad case..." is shown only when the period is not wholly good.
- **The five yogas** follow the verses strictly. Adhi and Lagnadhi need all three benefics (Jupiter, Venus, Mercury)
  in the named houses, after Santhanam's note. The 5th/9th-lord raja yoga leaves out its first clause, which the main
  raja yoga already covers. Lagnadhi is rare (1 in 1,500 test births).
- **Fast-planet health notes** are hidden when a modifier makes the transit "come to nothing".
- **The fast-planet section shows each house's text even when it "comes to nothing",** marked "(here it comes to
  nothing)", for transparency.

## 6. The files involved

**Engine (prophecy/js)**

| File | What it holds |
|---|---|
| reading.js | the reading: nature, yogas, periods, maha periods (`out.mahas`), functional roles, `transits()` (year view), `fastTransits()` (weeks and days), `gochara()` (the transit judge), `bav()` (Ashtakavarga) |
| coming.js | the coming-months windows; uses `Rd.gochara` |
| lifeq2.js | the life-question cards, including the work rule (decision C) and BPHS 20.29 |
| match.js, match-app.js | the marriage and business match, including Dina and the Rasi porutham |
| app.js | the page: the main-periods section (#pe-rd-maha), the transit cards, `transitWords()` |
| calc.js | the calculator (now exports COMBUST) |

**Rules**
- prophecy/rules/**/*.json is the source library. Edit there, then run `python3 scripts/build_reading_rules.py`, which
  writes prophecy/data/reading.json and prophecy/js/config.js.
- prophecy/rules/decisions.json holds the owner's decisions, the switches, the core values and the source policy.

**Tests**
- Engine suites: `for f in prophecy/tests/*_test.js; do node "$f"; done` and `python3 prophecy/tests/rules_test.py`.
  The golden reference (golden_test.js) is refreshed with `--update`; say what changed and why in the commit.
- Browser tests: `npx playwright test tests/browser/ --project=desktop-chromium --trace off` (the server starts itself,
  port 4173).
- Site audit: `node scripts/site-audit.mjs`. A local playwright-report/ folder makes it fail, so delete it first.

**Audit tools (scripts/obedience/)**
- wiring.js: records every library path the engine reads over N births. Run it with `OUT=dir` and
  `NODE_V8_COVERAGE=dir/cov` set.
- browser.js: the same in the real page. Serve the site first with
  `python3 -m http.server 4173 --bind 127.0.0.1`.
- linecov.js: turns the V8 coverage into "did this line run" for each engine file.
- classify.py: classifies each of the 812 audit rows from the outputs of the three tools above.

**Audit records (audits/)**

| File | What it holds |
|---|---|
| phase1_rules.csv | the 812-rule table, with status, basis and notes |
| PHASE1_PROVENANCE.md | the status totals and the decision log (section 1) |
| PHASE3_RESHOW.md, phase3_results.csv | Phase 3 |
| OBEDIENCE_AUDIT.md | the obedience audit |
| DINA_22ND_RESEARCH.md, WORK_RULE_RESEARCH.md | research notes |
| GOLD_LIBRARY_PLAN.md, LAGHU_PARASHARI_COMPARISON.md | the library plan |

**Source texts** are local scratch copies, never committed, and are lost when the session ends. Re-fetch them through
archive.org's text view: `https://archive.org/stream/<id>/<file>_djvu.txt`, taking the `<pre>` block. archive.org
download links redirect to hosts this environment blocks. Useful identifiers:
- `brihatjatakaofvarahamihiravivruttiofbhattolpalasitaramjha_202003_434_V` (Brihat Jataka with Bhattotpala's Sanskrit
  and Hindi);
- `BrihatJataka2ndEd.ByVSubrahmanyaSastri`;
- `BrihatJatakaOfVarahamihiraBySwamiVijnananda`.

Allowed network hosts are listed in the session's environment. oceanofwisdom.site itself is not reachable.

## 7. What is left next

1. **Get the owner's approval to put the branch's new commits on main,** then watch CI.
2. **Still open:**
   - KP Reader III's farming, buying and selling, and fees: they need a method beyond the one-cusp vote, and none is
     invented without the owner;
   - Phaladeepika XXVI's sarvatobhadra: the Sastri translation gives no layout for the chakra, so it needs another
     source, which the owner chooses;
   - Explicit wording "as the books state it" for the remaining softened items (accidents, character, fidelity),
     each with its source, if the owner wants it beyond what is now shown.
3. **Older pending items:**
   - Yavanajataka: paraphrase the remaining chapters (task 42);
   - mine Saravali further;
   - gold-plan items: Tajika Nilakanthi, Bhattotpala, a fresh pre-registered Nadi marriage test;
   - audit Phases 4-8 and the Western reading W1-W5;
   - Firebase `feedback` rules (the owner must add them).
4. **Optional checks:** run the obedience tools again after any engine change.

## 8. Open questions for the owner

- Approval to put the branch's new commits on main.
- A source for the sarvatobhadra chakra's layout.
- A reading for KP's farming, buying and selling, and fees.
