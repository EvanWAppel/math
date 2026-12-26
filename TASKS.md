# TASKS — math

`[ ]` todo · `[~]` in progress · `[x]` done · `[!]` blocked.

All groups run **linear** (D-010). There is one branch and one PR per group, and a
fresh-context review before each merge to `main`. Deadline: live by Sunday 2026-12-27.

## G0 · Requirements
- [x] T-R01 Interview; PRD, TASKS and DECISIONS drafted 2026-12-25
- [x] T-R02 Import the artifact as `legacy/index.html` (frozen oracle, version `1798229596-c007`)
- [x] T-R03 Create public repo `EvanWAppel/math`, protect `main`, auto-delete merged branches (2026-12-26)
- [x] T-R04 Switch `CLAUDE.md`/`AGENTS.md` toolchain rules from Python to TypeScript

## G1 · Scaffold
- [x] T-S01 pnpm + Vite + strict TS + Vitest (jsdom) + Biome; scripts `dev build test lint typecheck check`
- [x] T-S02 prek hooks: Biome, tsc, Vitest
- [~] T-S03 GitHub Actions CI (lint, typecheck, test, build); make `check` a required status on `main` once this group's PR merges (PR #1 carries no workflow, so requiring it earlier would block that PR)
- [x] T-S04 `project.toml` `[commands]` to pnpm; `.gitignore` Python entries out, Node and `.wrangler/` in
- [x] T-S05 Pin Node (`.node-version`, `engines`) and pnpm (`packageManager`); Vite `assetsInlineLimit: 0`

## G2 · Oracle
- [x] T-O01 Page harness and boot contract shared by legacy and TS: classic scripts in jsdom's realm (TS bundled to an inlined IIFE, CSS inlined); stubs in `beforeParse` (`ResizeObserver`, controllable `IntersectionObserver`, per-figure `clientWidth` table in `test/helpers/widths.ts`, `getBoundingClientRect`, `setPointerCapture`, `PointerEvent`, `matchMedia`, settable `document.hidden`, manual RAF/cAF and `performance.now`; `pretendToBeVisual` off); real URL. Test pins the file's SHA-256 and its one script block
- [x] T-O02 Snapshot projection of `<body>`: text, attributes listed in the PRD, input and output state, SVG `viewBox`, height and markup with sorted attributes, `class` as a set, styles as property maps; legacy `style="fill:…"` and the `--ink` override mapped to their replacement classes (D-003)
- [x] T-O03 Legacy-internals helper: in-memory boot with an appended export line, exposing `f`, `n1`, `L`, `O`, `G`, `X`, `Q`, `area`, `wedge`, `piX`, `riemann`, `poly`. Never edits the file
- [x] T-O04 Scenarios (PRD list) × three viewports, plus boundary widths: hero angles incl. 89.5/90/90.5, the four quadrants and the 360° clamp; mouse and touch drags incl. the radians wrap; play + N frames + pause, paused by drag or slider, hero scrolled out, `document.hidden`; squares/tangent scrolled out then in; motion vs reduced motion at boot; sliders min/mid/max; wave presets; "Close the gap" (motion on) full, interrupted by pointerdown/keydown on `#gh`, fought by a drag, restarted from h < 0.1, and under reduced motion; Riemann rules; theorem edge past π/2 and 3π/2; series 1/4/10; every quiz answer, score, Start over; source titles
- [x] T-O05 Record goldens (quantized, D-009); legacy harness test asserts legacy matches its own goldens

## G3 · Pure core (test-first)
- [x] T-C01 `src/format.ts` (`f`, `n1`) cross-checked against legacy internals, incl. `−0.00` → `0.00` and the minus sign
- [x] T-C02 `src/svg.ts` primitives and colour table, cross-checked; coloured `X()` labels emit fill classes, not `style=`
- [x] T-C03 `src/math.ts`: `riemann`, `poly`, Taylor error range; unit tests against known values (midpoint beats left, `poly(1,x) = x`)
- [x] T-C04 `src/figures/*`: twelve pure `draw(state, w)` functions and drag mappers, keeping the original order of floating-point operations

## G4 · UI (test-first, against goldens)
- [x] T-U01 `src/styles.css` verbatim plus replacement classes; `index.html` with markup and MathML verbatim, no inline script
- [x] T-U02 Figure mounting, `IntersectionObserver`/`ResizeObserver` wiring, pointer drag with capture
- [x] T-U03 Shared angle, sliders, readouts, wave presets, Riemann rule buttons, source-link titles
- [x] T-U04 Hero play/pause loop and "Close the gap" animation, honouring reduced motion and `document.hidden`. Reproduces legacy's stall at h = 0.08 until Evan decides fix or keep (BLOCKED.md)
- [x] T-U05 `src/quiz.ts`: questions verbatim, render, score, Start over; no persistence (D-006)
- [x] T-U06 Page golden test: TS page reproduces every scenario at every width, lockstep and committed
- [x] T-U07 CSS parity test: every legacy rule kept; replacement classes carry the replaced declarations

## G5 · Content review
- [x] T-V01 `CONTENT-REVIEW.md`: every dated or attributed claim, every formula, every quiz answer with its explanation, every source with its URL and the claims citing it; one checkbox per row
- [ ] T-V02 Evan ticks every row (BLOCKED.md); any correction is a DECISIONS entry and a golden exclusion

## G6 · Launch polish
- [ ] T-P01 Self-host Jost (400/500/600), STIX Two Text (400, 400 italic, 600) and STIX Two Math via `@fontsource`; if STIX Two Math isn't published there, vendor the OFL woff2 with its licence. Check the subsets cover θ, π, √, ∫, ∑, ′ and the minus sign. Don't add STIX Two Text 600 italic: legacy's faux bold is part of the look (D-008)
- [ ] T-P02 Meta description, OG/Twitter meta, favicon; `og:image` from a hand-written SVG via `@resvg/resvg-js`
- [ ] T-P03 `public/_headers`: strict CSP (self + `static.cloudflareinsights.com` script, `connect-src 'self'`), HSTS, nosniff, referrer, permissions, COOP, `frame-ancestors 'none'`; immutable `/assets/*`
- [ ] T-P04 CSP guard test over `dist/`, the figure `draw()` markup, and every rendered scenario (only `height` on figure `<svg>` roots allowed)

## G7 · Deploy
- [ ] T-L01 `wrangler.jsonc`: assets `./dist`, no script, `workers_dev` and `preview_urls` off (D-007); wrangler pinned; `compatibility_date` no later than the bundled `workerd`; `wrangler dev` curl check of headers on `/`, `/assets/*`, `og.png` and the 404
- [ ] T-L02 Evan merges the group PRs, connects the repo in Workers Builds (build `pnpm build`, deploy `npx wrangler deploy`) and attaches `math.evanappel.me` (BLOCKED.md)
- [ ] T-L03 Evan checks the live domain by eye on a phone and a desktop, MathML included
- [ ] T-L04 curl smoke test of the live domain: headers, HTTP→HTTPS, injected beacon, `*.workers.dev` closed
- [ ] T-L05 Update `project.toml` (`deploy`, `origin_urls_closed`) and README; refresh the domain atlas
- [ ] T-L06 enki PR: `math` project card in `data/projects.ts`, id added to `data/interactives.ts`, screenshot; Evan merges

## Backlog
- (bugs the port finds go here, each with a DECISIONS entry before it is fixed)
