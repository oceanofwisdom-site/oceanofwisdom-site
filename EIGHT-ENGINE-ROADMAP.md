# Ocean of Wisdom — Canonical Eight-Engine Roadmap

Build in this exact order. Do not renumber, substitute, merge or reinterpret an engine without the user's explicit approval.

| Order | Finalized name | Status |
|---:|---|---|
| 1 | World Economic Power & Development Explorer | Isolated Playwright passed; awaiting user-approved release |
| 2 | World Ancient Languages & Living Scripts Engine | Initial explorer built; isolated Playwright validation in progress |
| 3 | Millennial Sustainable Building Simulator | Existing implementation; retain as Engine 3 |
| 4 | Renewable Resources & Civilisation Engine | Not started |
| 5 | World Literature Encyclopedia (75 Indian + 25 international) | Not started |
| 6 | Earth's Natural Gateways & Global Connectivity Engine | Not started |
| 7 | Environment, Microbiology & Industry: Evolution Through Time | Not started |
| 8 | Earth's Materials & the Making of Civilisation | Existing learning page/materials content to be developed as Engine 8 |

## Delivery rules

1. Build one engine at a time in the exact order above.
2. Give each engine a dedicated branch and isolated Playwright workflow.
3. Test functionality, data loading/failure states, keyboard accessibility and responsive layout across the six configured browser profiles.
4. Never weaken, skip or delete meaningful tests to obtain a green result.
5. Use traceable sources. Distinguish measured data, historical estimates, interpretations and user-defined scenarios.
6. Do not merge or deploy an engine until isolated tests pass and the user approves release.
7. Preserve Ocean of Wisdom's current design, Surya Siddhanta calendar, Bhasha tool and Aksharamala. Engine 2 must extend language discovery without replacing or altering those tools.
8. The ecology/Predator–Prey learning page is not one of these eight engines.

## Engine 2 implementation

Branch: `feat/engine-2-world-languages-scripts`

Page: `world-ancient-languages.html`

Tests: `tests/browser/engine2-languages.spec.js`

Workflow: `.github/workflows/engine2-languages-playwright.yml`

The current page links to all eleven existing Indian language profiles and presents sixteen global-language starter profiles. These are the first release layer, not a claim that all individual language research profiles are complete.
