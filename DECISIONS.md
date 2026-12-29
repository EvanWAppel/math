# DECISIONS — the Ledger

The durable *why*. One entry per decision with a **real trade-off** — what was chosen, what was rejected, and why. Append-only; newest at the bottom. The agent drafts the entry; the human confirms it.

## D-001 · 2026-12-25 · Rebuild in TypeScript with pnpm + Biome *(confirmed by Evan 2026-12-25; rewrite confirmed 2026-12-26)*
**Chose:** a faithful rewrite to Vite + vanilla strict TypeScript, with pnpm, Vitest (jsdom), Biome, `tsc` and prek, the toolchain of traffic-jam, consumer-credit and macro-economics.
**Rejected:** shipping the single-file artifact with light hardening; npm + ESLint (interior-design, power-mix); a UI framework (the page is SVG strings and plain DOM).
**Why:** pure figure modules can be unit-tested, and the sibling ports share one toolchain. This overrides the portfolio's uv/pytest/ruff/ty defaults for this project only.

## D-002 · 2026-12-25 · Golden master: journey snapshots of the legacy page *(confirmed by Evan 2026-12-26)*
**Chose:** keep the artifact as `legacy/index.html`. Boot it in jsdom, drive it through fixed journeys at three widths, and snapshot what it renders. The TS page must match every snapshot.
**Rejected:** unit tests against hand-computed expectations only; extracting a model to run in `node:vm` (there is no separate model, since every figure reads the DOM for its state).
**Why:** "faithful" needs an oracle, and the page is deterministic once motion and observers are stubbed. Cost: jsdom needs per-figure widths, a controllable `IntersectionObserver`, pointer, `matchMedia`, `document.hidden` and animation-frame (`requestAnimationFrame`/`cancelAnimationFrame`) stubs, and the port must keep the original order of floating-point operations.

## D-003 · 2026-12-25 · Strict CSP, no `'unsafe-inline'` *(confirmed by Evan 2026-12-25)*
**Chose:** move the two static margins and the squares figure's `--ink` override into classes, and emit fill classes for the coloured SVG labels instead of `style="fill:…"`. The snapshot maps each legacy inline style to its replacement class.
**Rejected:** allowing `'unsafe-inline'` styles to keep the markup byte-identical (interior-design).
**Why:** these are the page's only inline style attributes, and `el.style.height` is a CSSOM write that a strict CSP allows. A presentation `fill` attribute would lose to the `svg text{fill:…}` rule, so it has to be a class. Cost: one normalization step in the snapshot.

## D-004 · 2026-12-25 · Content review gate via CONTENT-REVIEW.md *(confirmed by Evan 2026-12-25)*
**Chose:** port the copy verbatim, and list every dated or attributed claim, formula, quiz answer and source link in `CONTENT-REVIEW.md`. Evan ticks every row before the domain is attached. The agent lists the rows and does not judge them.
**Rejected:** porting verbatim with no checklist (consumer-credit D-004).
**Why:** a public maths lesson that cites dates (Hipparchus c. 140 BC, Aryabhata c. 500, Newton October 1666, Leibniz 1675, Archimedes c. 225 BC) and grades answers should be checked by a person once. Cost: the launch waits on Evan's pass.

## D-005 · 2026-12-25 · Bugs the port finds: fix, log, keep out of the oracle *(confirmed by Evan 2026-12-26)*
**Chose:** each fix gets a DECISIONS entry Evan confirms and its own unit test, and is excluded from the goldens. No other changes to behaviour, copy or design.
**Rejected:** bug-for-bug faithfulness with fixes deferred.
**Why:** a crash or a visible glitch is not a behaviour worth keeping. Same rule as traffic-jam D-005 and macro-economics D-005.

## D-006 · 2026-12-25 · No persistence *(confirmed by Evan 2026-12-25)*
**Chose:** drop the `window.claude.hot` hooks and the `claude:search` meta. A reload starts fresh.
**Rejected:** saving quiz answers and slider positions in `localStorage`.
**Why:** the hooks only carried state across artifact republishes, and a fresh claude.ai visit already starts clean. Adding storage would be new behaviour, with restore validation to test. Same call as macro-economics D-006.

## D-007 · 2026-12-25 · Cloudflare Workers static assets; Evan attaches the domain *(confirmed by Evan 2026-12-25)*
**Chose:** an assets-only Worker serving `dist/`, connected through Workers Builds, with `workers_dev: false` and `preview_urls: false`. Evan attaches `math.evanappel.me` in the dashboard.
**Rejected:** declaring the domain in `wrangler.jsonc` `routes` (consumer-credit), which makes deploys depend on the build token's zone DNS rights; keeping workers.dev and PR previews.
**Why:** one public address, and the same pattern as traffic-jam D-012 and macro-economics D-007. Cost: merging to `main` is deploying, so the merge is the approval gate, and PRs get no preview link. Changes are checked locally with `pnpm build && pnpm preview` and curl.

## D-008 · 2026-12-25 · Self-host the three fonts *(confirmed by Evan 2026-12-25)*
**Chose:** serve Jost, STIX Two Text and STIX Two Math from the site via `@fontsource`. If STIX Two Math isn't published there, vendor its OFL woff2 with the licence.
**Rejected:** keeping Google Fonts (interior-design).
**Why:** it removes the only third-party request, so the CSP stays self-only apart from the analytics beacon. Cost: the font weights and styles must match what the Google Fonts URL asked for (Jost 400/500/600; STIX Two Text 400, 600 and 400 italic; STIX Two Math 400). Bold italic text (`.B`/`.R` around `<i>`) is synthesized by the browser in legacy, and the port keeps it that way rather than adding a 600 italic face.

## D-009 · 2026-12-25 · Exact lockstep, quantized golden files *(confirmed by Evan 2026-12-26)*
**Chose:** the proof of faithfulness is a lockstep run, TS against legacy on the same machine and compared exactly. The committed golden files quantize numbers to 9 significant digits, so they pass on any platform and serve as the alarm for harness changes.
**Rejected:** exact committed goldens (traffic-jam's CI went red from a 1-ulp difference between macOS arm64 and ubuntu x64, its D-009).
**Why:** most coordinates are rounded to one decimal by `n1`, but `wedge` emits raw doubles into path data, and readouts print up to three decimals from `sin`, `cos`, `tan` and `hypot`, and portability across V8 builds isn't guaranteed. Trade-off: a drift across a rounding boundary could still flip one golden; the lockstep stays exact either way.

## D-010 · 2026-12-25 · Linear groups, CI as a required check *(confirmed by Evan 2026-12-26)*
**Chose:** one branch and PR per task group, a fresh-context review before each merge, and GitHub Actions (lint, typecheck, test, build) required on `main`.
**Rejected:** fanning G3's twelve figure modules out to worktree subagents.
**Why:** the figures share `src/svg.ts`, the snapshot harness and the colour classes, and each one is small. Parallel worktrees would mostly add merge work against a two-day deadline.

## D-011 · 2026-12-28 · Close the gap finishes at h = 0.01 *(confirmed by Evan 2026-12-28)*
**Chose:** in the "Close the gap" loop, once a shrink step no longer changes h, set h to 0.01 and stop. This is a logged fix under D-005. Legacy's goldens are unchanged. The three scenarios that run into the stall (`close-gap-full`, `-input-and-drag`, `-restart`) carry `fixedBy: "D-011"` and are skipped by the port's comparisons, and `test/closeGap.test.ts` pins the fix and checks the port matches legacy frame for frame up to the stall.
**Rejected:** keeping legacy's behaviour. Browsers snap the slider to 0.01 steps, and 0.08 × 0.965 − 0.002 = 0.0752 rounds back to 0.08, so legacy stops visibly at 0.08 and requests animation frames forever.
**Why:** found by the PR #3 review once the harness snapped range values as browsers do. The button promises to close the gap, and an endless frame loop costs battery for nothing.
