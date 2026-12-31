# Hand-over to the repository chat (2026-12-13 to 2026-12-15)

For the next Claude session working in oceanofwisdom-site/oceanofwisdom-site. It covers the AdSense set-up and the
site quality pass. Read it together with audits/HANDOVER.md (the engine rule audit, to 2026-12-12), whose standing
rules still apply. Where the two differ, this note is newer.

## 1. Where things stand

- **Main** includes everything below. The last commits of this work are 4b65aed, 6bd3848 and 5b231c0; later commits on
  main (visitor counter, a4f72b1 and earlier) come from another session.
- **Work branch:** ccr-715807c5-ua1sbm. Main is updated only with the owner's explicit yes for the specific commits,
  every time. Approval for one batch does not carry over to the next.
- **Other sessions push to main too** (the visitor counter, a "Claude Duet" session). Before pushing, fetch main; if it
  has moved, merge it into the branch (do not rebase or force), re-run the checks, then ask or push as approved.
- **Checks:** `node scripts/site-audit.mjs` (delete playwright-report first), every `prophecy/tests/*_test.js`,
  `python3 prophecy/tests/rules_test.py`, and
  `npx playwright test tests/browser/ --project=desktop-chromium --trace off` (also `android-pixel-chrome`).
  All passed on the final state (56 of 56 browser tests on desktop and phone).

## 2. AdSense (decided 2026-12-13)

- **Publisher ID:** ca-pub-1230299395709402 (changed on 31 December 2026 from ca-pub-4412677031512976, at the owner's request) (ads.txt and the verification meta tag on index.html).
- **Ad code** (the adsbygoogle loader) is in the head of every page except the engine's own pages (prophecy/), the
  offline page and Google's verification file (googlefc697bcb5c73cf72.html).
- **Owner's settings in AdSense:**
  - Auto ads ON, as the owner's compromise.
  - Anchor ads and vignette ads OFF. Side rail ads stay on.
  - Auto optimise OFF.
  - oceanofwisdom.site/prophecy/ excluded as a second safeguard.
  - Google's consent message (EEA, UK, Switzerland) ON.
- **Rule:** no ad inside the questionnaire, report, PDF or the owl's panel.
- **Wording:**
  - Privacy (section "Advertising") now carries Google's required disclosures: third-party cookies, Ads Settings, the
    partner-sites link and consent. AdSense is also listed under "What is sent to other services".
  - About says "Google ads help keep it that way, and they are kept away from your reading."
  - scripts/site-audit.mjs section 5b fails if ad code is present while the old sentences ("carries no advertising",
    "does not show advertisements today") come back.
- **Status:** the site was resubmitted for review on 2026-12-13 ("Review requested"). Google says a few days to four
  weeks. If it is rejected, get the exact reason from Sites, the Policy centre or Google's email before changing anything.
- **Notes updated:** GRAND_LAUNCH_PLAN.md (ads section, decided) and audits/HANDOVER.md.

## 3. Site quality pass (owner asked for every review score to reach at least 8 of 10)

Scores from Claude's honest review of the site, before and after this work (the owner asked for at least 8 in each):

| Area | Before | After |
|---|---|---|
| Honesty and sourcing | 8 | 9 |
| Originality | 8 | 8.5 |
| Technical quality | 8 | 8.5 |
| Depth of content | 7 | 8 |
| Visual design | 6 | 8 |
| Ease of use on first arrival | 5 | 8.5 |
| Readiness for AdSense | 5 | 8 |

What changed:

- **Banner** (ocean-global.js, ocean-global.css): the full banner opens the homepage only (`oowIsHome`: path `/` or
  `/index.html`). Every other page gets a slim strip, ocean-wisdom-sky-strip.webp (34 KB), with class `oow-hero-slim`,
  marked aria-hidden. Headings get `:where(h1,h2,h3,h4){line-height:1.22}` so they no longer inherit the body's 1.8.
- **Exact claims:**
  - The homepage line is "Free forever · Your reading stays on your device · 25 languages by Google Translate" (it said
    "Private", which ads made untrue for the site as a whole).
  - Image Credits lists the site's own artwork. **The owner made the banner, logo, owl and engine medallions with Nano
    Banana (Google's AI image generator)**, as the owner confirmed on 2026-12-14; the page says so.
  - The Shree Yantra and Sri Yantra, the planet pictures and the Bihu and Durga Puja drawings are listed only as "made
    for the site and supplied by its author". Ask the owner before saying more about them.
- **Depth:**
  - The 18 tools/*.html pages gained a worked example, background, common mistakes and sources (456 to 599 words). The
    example numbers were taken from running the tools themselves.
  - The 11 classical-languages/culture/*.html pages gained literature, arts and food panels and a further-reading panel
    (Sahitya Akademi histories and other standard works), 520 to 620 words. They also now load ocean-global.css and
    ocean-global.js, so they have the site's header, menu, fonts and footer.
  - Cultures of the World is not thin: its country cards render about 1,900 words in the browser.
- **Weight:** logo-160.webp (12 KB, header) and logo-96.webp (6 KB, footer) replace the 281 KB logo.png in
  ocean-global.js; logo.png stays for other uses. Pages now weigh about 0.9 to 1.5 MB, down from 1.4 to 1.9 MB.
  sw.js CACHE_VERSION is oow-v13, and the three new files are in CORE_ASSETS.

## 4. Gotcha: image-credits.html is generated

`.github/workflows/open-image-browser-audit.yml` runs `scripts/mirror_open_images.py` on pushes to main and commits
the result as github-actions[bot]. The script **rewrites image-credits.html from a template**. A run on 2026-12-14
(afc8361) wiped the own-artwork section, the styling, the header and the ad code. The fix (5b231c0) put all four into
the template inside the script. **Edit the template in scripts/mirror_open_images.py, never only image-credits.html.**
You can run the script locally: it reported 0 new images and rewrote only the credits page.

## 5. Open items

1. **AdSense review:** wait for Google's answer, then act only on the reason it gives.
2. **Image provenance:** ask the owner whether the Shree Yantra, Sri Yantra, planet pictures or SVG drawings were also
   made with an AI tool, and move them into the "made with an AI image tool" list if so.
3. **Not done in the quality pass:**
   - hinduism.html is a single page of about 18,000 words (318 KB of HTML); splitting it would help readers and speed.
   - classical-languages/translator.html (177 words) was left alone because site-audit treats it as protected.
4. **audits/HANDOVER.md is partly out of date:**
   - the engine is now called the Astrology Engine;
   - there is one Explicit report;
   - the face, palm and thumb page is gone;
   - the "Claude Duet" session's values are "Honesty, Originality and Wisdom (HOW)", while decisions.json `core_values`
     still says free knowledge, honesty, transparency. That wording is not reconciled: ask the owner which to keep.
5. **Older engine questions** are still open in audits/HANDOVER.md section "What's left".

## 6. Rules that also apply here

- The owner's email is private: never put it in external requests or in the repository.
- Do not bring up anything from the owner's private chat.
- No model names in commits, pull requests or repository files, other than the required commit trailer.
- Paraphrase copyrighted books; never commit their raw text.
- No charts of real private people; celebrity charts are allowed.
- Every claim about the site must be exact. If a change makes a sentence on the site untrue, fix the sentence in the
  same change.
