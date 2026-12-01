# Ocean of Wisdom — Final Eight-Engine Roadmap

This document is the canonical development order for the eight interactive learning engines. Do not renumber, substitute, merge, or reinterpret an engine without explicit approval.

| Order | Finalized name | Development status |
|---:|---|---|
| 1 | World Economic Power & Development Explorer | In development |
| 2 | World Ancient Languages & Living Scripts Engine | Not started |
| 3 | Millennial Sustainable Building Simulator | Existing implementation; retain as Engine 3 |
| 4 | Renewable Resources & Civilisation Engine | Not started |
| 5 | World Literature Encyclopedia (75 Indian + 25 international) | Not started |
| 6 | Earth's Natural Gateways & Global Connectivity Engine | Not started |
| 7 | Environment, Microbiology & Industry: Evolution Through Time | Not started |
| 8 | Earth's Materials & the Making of Civilisation | Existing learning page/materials content to be developed as Engine 8 |

## Delivery rules

1. Build in the exact order above, one engine at a time.
2. Give each engine a dedicated development branch and isolated Playwright workflow.
3. Test functional behaviour, calculations, data loading/failure states, keyboard accessibility and responsive layout across the six configured browser profiles.
4. Do not weaken, skip, or delete meaningful tests to obtain a green run.
5. Use traceable sources; distinguish measured data, historical estimates, interpretations and user-defined scenarios.
6. Do not merge or deploy an engine until its isolated tests pass and the user approves the release.
7. Preserve the existing Ocean of Wisdom visual identity, Surya Siddhanta calendar, Bhasha tool and Aksharamala. Engine 2 must extend language discovery and script learning without damaging or replacing those tools.
8. Keep the Millennial Sustainable Building Simulator as Engine 3. Do not relabel the unrelated ecology/Predator–Prey learning page as one of the eight engines.

## Current work

Engine 1 is being validated on branch `feat/engine-1-world-economic-power`. Its isolated workflow is `.github/workflows/engine1-economic-playwright.yml`, and its browser tests are in `tests/browser/engine1-economic.spec.js`.
