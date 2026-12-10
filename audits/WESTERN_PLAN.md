# Plan: a Western reading in the Prophecy Engine (for the owner's approval; no code yet)

2026-12-10. The owner asked for a Modern Western reading beside the Vedic one, built on the engine's existing layers.
The rule of the whole engine still holds: every interpretation comes from a text in the library, quoted in our own
words, with its source; anything without a source is labelled or left out.

## 1. What we already have

| Need | Already in the repository |
|---|---|
| Tropical positions | `calc.js tropical()` computes apparent tropical longitudes (the sidereal ones subtract the ayanamsa from them); within 0.35' of Swiss Ephemeris |
| Houses | Placidus cusps (`kp.js placidus()`, tropical, within 0.30' of Swiss Ephemeris below the polar circles) |
| Outer planets | astronomy-engine computes Uranus, Neptune and Pluto; not used by the engine yet |
| Rules | `rules/western/`: core.json (Ptolemy's aspects, Lilly's planets, dignities, houses), lilly_natal.json (manners, riches, profession, health), lilly_marriage.json, synastry.json (Leo, Sepharial, Ptolemy), solar_return.json (Simmonite) - all text-verified, none used by the engine |
| Switches and tests | config.js switches; the Swiss Ephemeris test; the golden-master test |

## 2. Sources and what each can carry

| Text (in the local library) | Can carry |
|---|---|
| Ptolemy, *Tetrabiblos* (Ashmand 1822) | the tropical zodiac, the five aspects, planetary natures |
| William Lilly, *Christian Astrology* (1647) | dignities, houses, his orbs (moieties) table, manners, riches, profession, marriage; his house system is Regiomontanus |
| Alan Leo, *How to Judge a Nativity* (1928) | Uranus and Neptune (129 and 84 mentions), synastry |
| Sepharial, *Astrology* | Uranus and Neptune, marriage comparison |
| Simmonite, *Prognostications on Revolutions* | the yearly solar return |
| **Pluto** | **no text in the library** (all predate or ignore its 1930 discovery) |

## 3. Decisions for the owner

1. **House system.** Placidus (what most tools use today; the library's current choice) or Regiomontanus (Lilly's own,
   so his house rules are read in the houses he meant). Recommendation: Regiomontanus for Lilly's rules, with a
   switch; Placidus shown for comparison.
2. **Pluto.** Show its position without any interpretation (recommended), or leave it out, or supply a text.
3. **Orbs.** Lilly's own moieties table (recommended; the library's "8 deg / 6 deg" is a modern simplification and would
   become a switch), or the simplification.
4. **Which readings.** Proposed first release: the chart wheel; aspects; Lilly's manners, riches and profession; Leo on
   Uranus and Neptune; marriage (Lilly) in the Match report; the solar return for the coming year (Simmonite).
   Health stays as in the Vedic report: tendencies only, by level, with the see-a-doctor note.
5. **Where it appears.** A "Western" tab in the same report (same birth details, no new questions), or a separate page.

## 4. Architecture (the owner's four layers)

1. **Ephemeris core** - unchanged: astronomy-engine, Swiss Ephemeris as the test reference; add tropical outer planets
   to the Swiss Ephemeris test.
2. **Contexts** - `calc.js` gains `tropicalChart(input)` (tropical planets incl. Uranus, Neptune, Pluto, speeds,
   retrograde, Placidus and Regiomontanus cusps). `chart()` stays the Vedic context. Nothing in the Vedic engine reads
   a tropical value: a test will check that no tropical longitude reaches a Vedic rule and vice versa.
3. **Rule engine** - a new `js/western.js` (aspects with Lilly's orbs, dignities, Lilly's natal rules, Leo's outer planets,
   solar return) with its own tests; `match.js` gains the Lilly/Leo synastry.
4. **Config** - switches: house system, orbs, Pluto shown or not, outer planets in natal or transits only.

## 5. Safety rules carried over

No death or life span (Lilly's chapters on whether the native or spouse dies first are already excluded in the library);
health as tendencies only; no fidelity verdicts except as Match risk factors at Candid and above; no child's sex; no
imprisonment; no caste or religion; remedies only on request; no accuracy claim (a Western back-test would be needed
before any).

## 6. Phases and size

| Phase | Work | Rough size |
|---|---|---|
| W1 | tropical context, outer planets, Regiomontanus, tests against Swiss Ephemeris | small |
| W2 | western.js: aspects, dignities, Lilly's natal rules, Leo's Uranus/Neptune; tests; golden births | medium |
| W3 | report tab, wheel drawing, PDF, all devices | medium |
| W4 | synastry in the Match report; solar return | medium |
| W5 | a pre-registered back-test of the Western timing rules, as for the Vedic ones | medium |

Recommendation: finish the Vedic audit (Phases 2-8) first, so the Western layer is built on audited foundations; or run
W1 alongside Phase 2 (astronomy), since both test against Swiss Ephemeris.

## 7. Owner's decisions (2026-12-10)
1. Houses: Regiomontanus (Lilly's own) for Lilly's rules; Placidus shown for comparison - switch western_houses.
2. Pluto: shown without interpretation - switch western_pluto.
3. Orbs: Lilly's own table - switch western_orbs.
4. First readings: the wheel, aspects, Lilly's character / money / profession, Leo on Uranus and Neptune, Lilly's
   marriage rules in the Match report, the solar return.
5. Placement: a Western tab in the same report.
