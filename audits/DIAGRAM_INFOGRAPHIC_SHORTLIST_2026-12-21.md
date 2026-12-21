# Engine diagrams: which ones can stand alone as infographics

Date: 21 December 2026. Internal working note, not a public page.

## What was checked

- **48 diagram cards** (`figure.diagram-card`) on the seven engine pages that have fixed diagrams:
  - Economy 5
  - Languages 3
  - Building 6
  - Microbiology 13
  - Metallurgy 8
  - Healing 8
  - Music 5
- The Astrology Engine has no fixed diagrams; its chart is drawn live for each person.
- Each card was rendered in Chromium and screenshotted. Every SVG text label was also tested for contrast.

### Tests applied to each diagram

1. **Self-explaining.** Can a stranger understand it with no page text around it?
2. **Clear title.** Does the title say what the picture shows?
3. **Labels.** Is every part named in the picture itself?
4. **Shape of the story.** Does it show a flow, comparison, ranking or tree that the eye can follow?
5. **Facts and source.** Are its facts fixed, and is the source named in the caption?
6. **Not live.** Does it work without a slider, dataset download or the reader's input?
7. **Fits a post.** Does it fit a square or 4:5 frame without the text becoming too small?

## Result in one line

| Verdict | Count | What it means |
|---|---|---|
| **A: ready now** | 27 | Self-explaining as it is |
| **A after a colour fix** | 7 | Self-explaining once its faint labels are made readable |
| **B: needs reworking** | 11 | Useful, but needs the page, is too dense, or needs a source first |
| **C: not suitable** | 3 | Live tools or the reader's own inputs |

## A bug found on the live site (fix before any reuse)

Some labels are drawn in cream (#f8f3e2 / #faf6ea) on a light background, so on the live pages they are almost invisible. This is a real bug, not an animation: these pages have no dark theme.

| Diagram | Labels that cannot be read |
|---|---|
| Microbiology: The water cycle | evaporation, transpiration, precipitation, runoff |
| Microbiology: The nitrogen cycle | ① fixation, ② and ③ nitrification, ④ plant uptake, ⑤ denitrification |
| Microbiology: Stirred-tank bioreactor | Motor / drive, Rushton impeller, pH probe, Cooling jacket, Air sparger |
| Metallurgy: Making aluminium | the two-line note under the cell (anodes burn away) |
| Metallurgy: Refining copper | both Cu²⁺ arrow labels |
| Healing: Great exchange of medical knowledge | all ten arrow labels (Greek texts into Arabic, etc.) |
| Healing: Global life expectancy | the six values (≈29 … ≈73) and the three "What drove the rise?" points |
| Healing: Pyramid of evidence | "stronger evidence ↑" |

Smaller cases on the Economy page, "What drives economic power":

- "resources" is gold text on a gold circle.
- "infrastructure" is low contrast on green.

The fix is a colour change only: dark text (#0e3d45 or #353026) on light grounds. No wording changes.

## A: ready now (27)

| # | Diagram | Why it works on its own |
|---|---|---|
| 1 | **Metallurgy: Mohs hardness scale** | A rising staircase from 1 to 10 with everyday markers (fingernail 2.5, copper 3, glass or knife 5.5, quartz sand 7). It reads instantly. |
| 2 | **Metallurgy: Inside a blast furnace** | Cut-away with temperatures, inputs and outputs, plus five numbered reactions beside it. A textbook-quality single picture. |
| 3 | **Metallurgy: Reactivity series and extraction** | Metals ranked top to bottom, each with the year it was first obtained, grouped into three extraction methods. Tells a whole chapter in one frame. |
| 4 | Metallurgy: From ore to metal | Six numbered steps in a loop: mine, crush, concentrate, extract, refine, alloy. |
| 5 | Metallurgy: Melting points of metals | A clean ranked bar chart. Mercury at −39 °C is the hook. |
| 6 | **Healing: From traditional herb to tested medicine** | Four steps, then three real cases: willow bark to aspirin, sarpagandha to reserpine, qinghao to artemisinin. Honest and striking. |
| 7 | **Healing: The balancing forces of the body** | Five traditions side by side (3 doshas, 3 life forces, 3 nyepa, 4 humours, 5 phases). It carries its own caveat that similar ideas do not prove a common origin. |
| 8 | Healing: Who uses which diagnostic method? | A matrix of 6 methods by 7 systems with a three-symbol key. |
| 9 | Healing: Milestones of modern medicine | A vertical timeline of 14 entries from 1543 to 2020. Fits a 4:5 frame well. |
| 10 | **Languages: Five families of writing systems** | Five coloured columns, one real example each (漢字, かカ, ककिकु, ثتب, Aa), and what one sign stands for. |
| 11 | **Languages: From Brahmi to today's Indian scripts** | A family tree with each script written in its own letters. Strong for an Indian audience. |
| 12 | Languages: Top languages by total speakers | Ranked bars coloured by family. Source named (Ethnologue 2025). Numbers match Ethnologue's 2025 figures. |
| 13 | **Economy: The Great Reversal** | India ≈24% (1700) and China ≈33% (1820) of world output, falling to a trough around 1950, then rising. The shaded colonial era makes the story plain. Maddison source named. |
| 14 | Building: A building designed as one system | House cut-away with four numbered parts (roof, wall, plinth, foundation) and how water moves. |
| 15 | **Microbiology: Slow sand filter** | Five numbered layers from raw water to safe water. Shows the living layer (schmutzdecke) clearly. |
| 16 | Microbiology: Trickling filter | Four numbered steps: spray, biofilm, air flow, treated water. |
| 17 | **Microbiology: The carbon cycle** | Atmosphere at the top, sources and sinks below, with every arrow labelled. |
| 18 | Microbiology: The ozone layer | Sun, UV, ozone band, protected surface. Simple and clear. |
| 19 | Microbiology: Energy pyramid | Four levels with the "energy lost as heat" line. |
| 20 | Microbiology: DNA and the central dogma | DNA, then RNA, then protein, with the four bases. |
| 21 | Microbiology: Recombinant DNA workflow | Five numbered steps, with insulin as the example. |
| 22 | Microbiology: Prokaryotic vs eukaryotic cells | A two-panel comparison with one-line differences. |
| 23 | Microbiology: The three-domain tree of life | Very simple. See the Wisdom note below before posting. |
| 24 | Microbiology: Levels of organisation | A six-step ladder. Thin on its own; best paired with the energy pyramid. |
| 25 | **Music: Seven modes of one ladder** | The T/S step pattern for each mode, with Tamil palai, Carnatic raga and Western mode names. Rare and self-explaining. |
| 26 | Music: The three Greek genera | Three number lines with cents marked. Clear to anyone who knows a "note". |
| 27 | Music: A world timeline of music theory | 16 dated entries from Pythagoras to UNESCO 2021. A vertical list that fits 4:5. |

## A after the colour fix (7)

| Diagram | Why it works once readable |
|---|---|
| **Healing: The pyramid of evidence** | Five layers from tradition up to reviews. It carries the site's own honest line: tradition is a starting point, not the end. |
| **Healing: Global life expectancy at birth** | ≈29 years (1800) to ≈73 (2019), with three causes. One of the strongest single-picture stories on the site. |
| Microbiology: The water cycle | Every child knows it, so it is easy to share. |
| Microbiology: The nitrogen cycle | Five numbered bacterial steps, once the step labels can be seen. |
| Microbiology: Stirred-tank bioreactor | An anatomy picture of the vessel. Without its labels it is a blank vessel. |
| Metallurgy: Making aluminium | Bauxite, then alumina, then the Hall–Héroult cell. The "5% energy to recycle" line is a good hook. |
| Metallurgy: Refining copper (and catching gold) | Anode, cathode, and the anode mud that holds gold. A surprising fact in one picture. |

## B: needs reworking before it stands alone (11)

| Diagram | What is missing |
|---|---|
| Economy: Pre-modern trade network | Numbered nodes with no key. The caption says it is "not a geographic map", so a stranger would misread it as one. Needs a legend or a real map base. |
| Economy: What drives economic power | Six generic circles with no facts. Says little without the page. |
| Building: Rammed earth / Stone masonry / Reinforced concrete | Three small single-icon cards. Better merged into one "three ways to build a wall" picture. |
| Building: Durability vs embodied carbon | The "durability index" is the site's own screening score, and the carbon figures have no named source. Before it goes out as an infographic it needs a named dataset (for example the ICE database of Hammond and Jones), and "durability" must be labelled as the site's indicative score. |
| Metallurgy: Milestones in metallurgy | Ten dated entries on a wide strip. Too small in a square; split into two frames or a carousel. |
| Healing: Milestones in the history of medicine | Same problem: twelve entries on a wide strip. |
| Healing: Great exchange of medical knowledge | Even with readable labels, ten arrows of small text is too dense for a phone. Needs simplifying. |
| Music: Stacking fifths | Accurate and beautiful, but it needs musical knowledge (fifths, the comma). Good for music audiences only, with a short explainer. |
| Music: Scales on a ruler of cents | Eleven rows of dots. Needs the reader to know what a cent is; too dense for a phone. |

## C: not suitable (3)

| Diagram | Why |
|---|---|
| Economy: GDP per person | Draws live data from Our World in Data for the reader's chosen year and country. There is no fixed picture to post. (It showed "Dataset unavailable" in this sandbox only because the sandbox cannot reach that site.) |
| Economy: Constant-growth path to 2047 | A what-if curve from the reader's own inputs. Posting it would look like a forecast. |
| Building: Live scenario dashboard | A score from the reader's own settings, and the site's own index. Not a fact. |

## HOW notes for any infographic made from these

- **Honesty.** Keep each diagram's caution line with it ("not to scale", "approximate", "illustrative and rounded", "simplified"), and put the source on the image itself, not only in the post text.
- **Originality.** All 48 are the site's own SVG drawings, so they are free to reuse. Add the site name and the page link.
- **Wisdom: the tree of life.** The card follows Woese's three-domain tree. Several recent studies place eukaryotes inside the Archaea, among the Asgard archaea (Eme et al., *Nature*, 2023), which gives a two-domain tree. A post should say this is debated rather than present the three-domain tree as settled.
- **Wisdom: the energy pyramid.** If a post adds "about 10% passes up each level", cite Lindeman (1942) and call it a rough rule, not a law.

## Best twelve to start with

1. Mohs hardness scale
2. Inside a blast furnace
3. Reactivity series and extraction
4. From traditional herb to tested medicine
5. The balancing forces of the body
6. Pyramid of evidence (after fix)
7. Global life expectancy (after fix)
8. Five families of writing systems
9. From Brahmi to today's Indian scripts
10. The Great Reversal
11. Slow sand filter
12. Seven modes of one ladder
