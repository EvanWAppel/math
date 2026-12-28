# PRD — math

**Status:** drafted from the Requirements interview, 2026-12-25. **Target:** live at
`https://math.evanappel.me` by Sunday 2026-12-27, and listed on the evanappel.me Interactives
tab.

## What it is

An explorable lesson that teaches trigonometry and calculus from one circle, drawn in bold
yellow, red and blue flat geometry, like a mid-century textbook. The hero is a unit circle
whose point the reader drags (or watches spin) while the sine and cosine waves it traces unroll
beside it. Eleven sections follow, each with a live SVG figure and sliders: radians, sine and
cosine (Pythagorean squares), tangent, a history panel on the word "sine", the four numbers
that shape a wave, a field of tangent lines, the derivative as a closing secant, the slope of
sine, Riemann sums, the fundamental theorem and Taylor series. A six-question practice quiz and
15 numbered sources close the page.

The page already exists as a claude.ai artifact ("Trigonometry and calculus",
`W4ynSGnyHYWbyDGkjzWmXK`), imported as `legacy/index.html` (version `1798229596-c007`,
SHA-256 `427c90f9…db19d748`). It is one 48 KB file with markup, CSS, MathML and one inline
script. This project rebuilds it as a TypeScript codebase without changing what a reader sees.

## Goals

1. **Faithful port.** The rebuilt page matches the artifact's figures, drags, sliders, buttons,
   hero animation, "Close the gap" animation, readouts, MathML, quiz, citations, dark mode,
   reduced motion and responsive layout.
2. **Proof of faithfulness.** The legacy page is the oracle. A harness boots it in jsdom,
   drives it through fixed journeys at three widths, and records what it renders. The
   TypeScript build must reproduce every recording (D-002).
3. **Real unit tests.** The number formatter, the SVG primitives, the Riemann sum, the Taylor
   polynomial, and each figure's drawing function (state + width → height, markup, handle) live
   in pure TypeScript modules that can be tested without a browser.
4. **Content checked by Evan.** `CONTENT-REVIEW.md` lists every dated or attributed claim,
   every formula, every quiz answer and every source link. Evan ticks each row before the
   domain goes on (D-004). The agent lists them and does not judge them.
5. **Shipped.** Served from Cloudflare Workers static assets at the subdomain, with HTTPS,
   strict security headers, social previews and cookieless analytics. A card on the
   evanappel.me Interactives tab follows launch.

## Non-goals (v1)

- New sections, new figures, new copy or a redesign. Bug fixes the port uncovers are allowed,
  and each one is logged in `DECISIONS.md` (D-005).
- Persistence of quiz answers or slider positions, shareable URLs, accounts or server-side code
  (D-006).
- PR preview URLs. The custom domain is the only URL (D-007).

## Users

Curious general readers arriving from a shared link, on phones as often as desktops: students
meeting radians or derivatives for the first time, and adults who half-remember them.

## Functional requirements

Carried over from the artifact unchanged:

| Area | Behavior |
|---|---|
| Hero | Unit circle, sine/cosine triangle, unrolled waves; drag the point or use the angle slider; Play/Pause; autoplay unless `prefers-reduced-motion`; readouts for degrees, radians, sine, cosine; the animation advances only while the hero is near the viewport and the tab is not hidden; any figure drag or angle-slider input pauses it and the button reads Play |
| Shared angle | Hero, Pythagorean-squares and tangent figures share one angle; any of their three sliders or drags moves all three |
| Radians | Arc-length slider 0–2π; radius-length strings laid round the rim and unrolled; drag wraps at the ends |
| Sine and cosine | Squares on each leg and on the radius; sin², cos², sum readouts; proportion bar |
| Tangent | Radius extended to the wall x = 1; "no value" near 90°/270°; off-scale values labelled |
| History panel | Static chord/half-chord figure on the red field |
| Waves | A, B, C, D sliders; three preset buttons (Plain sine, Make cosine, Tall and quick); period bracket |
| Tangent field | Static fan of tangent lines on the blue field (64 lines below 700 px, 120 above) |
| Derivative | Gap h and point x sliders; draggable second point; secant, limiting and error readouts; "Close the gap" animation (instant under reduced motion; restarts from h = 2.2 when h < 0.1) that stops only on `pointerdown` or `keydown` on the gap slider; slider `input` and the figure drag do not stop it |
| Slope of sine | Point slider and drag; tangent above, cosine record below |
| Integral | n and b sliders; drag the right edge; Left / Midpoint / Right rule buttons with `aria-pressed`; sum, exact and error readouts |
| Fundamental theorem | Edge slider and drag; signed area shading; running total traces sine |
| Series | Terms slider 1–10; band where the polynomial is within 0.01 of sine; degree and range readouts |
| Drawing | Every figure draws at boot and redraws on resize (`ResizeObserver`). An `IntersectionObserver` (200 px margin) tracks which figures are near the viewport: an off-screen hero, squares or tangent figure skips angle redraws and catches up when it scrolls back in |
| Drag | Mouse drags work anywhere on a figure's SVG; touch and pen drags only start on the handle (`.hit`/`.grab`) |
| Practice | Six questions, three answers each; lock on answer; right/wrong marking; explanation; live score; Start over |
| Sources | 15 sources; each in-text `<sup>` link gets a `title` and `aria-label` naming its source |
| Theme | Light and dark via `light-dark()` and `data-theme`; hero and quiz bands force light |
| Layout | Breakpoints at 900 px and 820 px; per-figure narrow branches (hero < 620, radians < 460, series labels ≤ 460, fan < 700); sticky nav from 900 px |

Changes from the artifact, all chosen in the interview:

- Drop the `window.claude.hot` hooks (`snapshot`, `ready`, `data`) and the `claude:search`
  meta. The page boots straight into its default state, as legacy does without the runtime. No
  persistence replaces them (D-006).
- Self-host Jost, STIX Two Text and STIX Two Math instead of Google Fonts (D-008).
- Add Open Graph and Twitter meta, an `og:image`, a favicon and a meta description.
- Cloudflare Web Analytics by zone injection on the custom domain, no snippet (as traffic-jam
  D-011).
- Strict CSP without `'unsafe-inline'` (D-003). Legacy writes inline `style` attributes in four
  places: the Practice buttons' `margin-top:36px`, the Sources intro's `margin-top:20px`, the
  `--ink` override round the squares figure's "1" label, and `style="fill:…"` on coloured SVG
  labels from the `X()` text helper. Static ones become classes. The coloured labels become
  fill classes (`svg text` sets `fill` in CSS, so a presentation attribute would lose).
  `el.style.height` is a CSSOM write and stays.

## Technical approach

- **Stack:** Vite + vanilla TypeScript (strict), pnpm, Vitest (jsdom for DOM tests), Biome,
  `tsc --noEmit`, prek, GitHub Actions CI as a required check on `main`. No UI framework.
  Versions match macro-economics.
- **Layout:**
  - `legacy/index.html`: the artifact, frozen. It is the oracle and never edited.
  - `src/format.ts`: `f`, `n1`.
  - `src/svg.ts`: `L`, `O`, `G`, `X`, `Q`, `area`, `wedge`, `piX` and the colour table.
  - `src/math.ts`: `riemann`, `poly`, the Taylor error range.
  - `src/figures/`: one module per figure, each `draw(state, w) → [h, markup, handle?]` with no
    DOM access, plus drag mappers.
  - `src/quiz.ts`: questions and the render function, verbatim.
  - `src/ui/`: figure mounting, observers, drag, sliders, buttons, animations, readouts, boot.
  - `src/styles.css`: the artifact's CSS verbatim, plus the classes replacing inline styles.
  - `index.html`: markup and MathML verbatim, minus the inline script.
  - `test/golden/`: recordings taken from the legacy page.
- **Page oracle (D-002).** One jsdom harness boots both pages under the same stubs, installed
  in `beforeParse` because the script runs during parsing: `ResizeObserver`; a controllable
  `IntersectionObserver` (all figures visible by default, and scenarios can scroll one out or
  back in); `clientWidth` on each SVG from the per-figure width table below;
  `getBoundingClientRect`, `setPointerCapture` and a `PointerEvent` fallback for drags;
  `matchMedia` (reduced motion on by default, so nothing autoplays; read once at boot, so
  animation scenarios boot with motion on); manual `requestAnimationFrame`,
  `cancelAnimationFrame` and `performance.now`; a settable `document.hidden`; range-input value
  sanitization (clamp, then round to the nearest step, as browsers do and jsdom doesn't); a real URL.
  jsdom's `pretendToBeVisual` stays off, since it also changes `document.hidden` and installs
  its own animation frames.
- **Widths.** jsdom has no layout, so each figure's `clientWidth` comes from a table computed
  from the CSS grid (`test/helpers/widths.ts`) for three viewports: 1280 px (hero 1152, `.ch`
  figure column ≈ 635, chord ≈ 538, fan 1280), 600 px (single column: 540, fan 600) and 375 px
  (≈ 338, fan 375). Boundary cases pin each narrow branch: hero at 619/620, radians at 459/460,
  series labels at 460/461, fan at 699/700. The drag mappers read `clientWidth` too, so they use
  the same table. The TS page is bundled to one IIFE and inlined
  with its CSS, so both pages run as classic scripts in jsdom's realm.
- **What a snapshot records.** A normalized projection of `<body>`: text, `hidden`, `id`,
  `class`, `aria-*`, `role`, `title`, `href`, `disabled`, `data-*`, input `value`s, `output`
  text, each SVG's `viewBox`, CSSOM height and inner markup with attributes sorted. Inline
  styles are recorded as sorted property maps. `class` is compared as a set, because a
  replacement fill class joins an existing one such as `h`. Each legacy `style="fill:var(--x)"`
  and the `--ink` override are mapped to the class that replaces it, so both pages project to
  the same thing (D-003).
- **Scenarios.** Boot; hero angle at 0°, 50°, 89.5°, 90°, 90.5°, 135°, 180°, 225°, 270°,
  315° and 360° (the `T − 1e-6` clamp; the middle quadrants exercise the squares figure's
  label and polygon branches); hero, squares and tangent drags, by mouse anywhere and by touch
  on and off the handle; Play, a fixed number of animation frames, Pause; play then a drag or
  an angle-slider input, which pauses it; play with the hero scrolled out, then back in; play
  with `document.hidden`; the squares and tangent figures scrolled out while the angle changes,
  then scrolled back in; motion on versus reduced motion at boot; each slider at min, mid and
  max; the radians drag wrap at both ends; each wave preset; derivative drag; "Close the gap"
  (motion on) run to the end, interrupted by `pointerdown` and by `keydown` on the gap slider,
  fought by a figure drag mid-run, and pressed again with h < 0.1 (restart from 2.2); "Close
  the gap" under reduced motion (jumps to 0.01); each Riemann rule at small and large n; the
  theorem edge past π/2 and 3π/2; series at 1, 4 and 10 terms; every quiz answer right and
  wrong, the score line and Start over; source-link titles. Every scenario runs at the three
  viewports, and the boundary widths run boot plus one input per affected figure.
- **Lockstep and goldens (D-009).** The proof is a same-machine lockstep run, legacy against
  TS, compared exactly. The committed golden files quantize numbers to 9 significant digits,
  so they pass on any platform and work as an alarm for harness changes (traffic-jam D-009).
- **Legacy internals.** To cross-check pure helpers (`f`, `poly`, `riemann`, the drawing
  primitives), a test helper reads `legacy/index.html` as text and boots an in-memory copy in
  jsdom with one export line appended inside the script block (consumer-credit D-008). The file
  on disk is never changed.
- **Bug fixes vs. the oracle (D-005).** If the port finds one, the fix gets a DECISIONS entry
  Evan confirms and its own unit test, and is kept out of the goldens.
- **CSP guard.** A build-output test scans `dist/` for inline `<script>` or `<style>`, `style=`
  and `on*=` attributes and `data:` URLs. The figure `draw()` markup strings must contain no
  `style=`. In rendered scenarios the only `style` attribute allowed is `height` on a figure's
  `<svg>` root, which is the CSSOM write (jsdom can't tell the two apart). Vite's `assetsInlineLimit` is `0`. jsdom does not enforce CSP,
  so this test is the check.
- **CSS parity.** The built CSS keeps every legacy rule, including `light-dark()`, the
  `data-theme` overrides, both breakpoints and the reduced-motion rule. The replacement classes
  carry the same declarations the inline styles did.
- **Hosting:** a Cloudflare Worker that serves `dist/` as static assets, with no Worker
  script, connected to GitHub through Workers Builds. `main` deploys to production.
  `workers_dev` and `preview_urls` are off. Evan attaches `math.evanappel.me` and the Workers
  Builds connection in the dashboard (D-007). No API token is stored anywhere.
  `public/_headers` sets a strict CSP (`default-src 'none'`, self plus the analytics beacon),
  HSTS, nosniff, a referrer policy, COOP and `frame-ancestors 'none'`, the header set proven
  live on federal-budget.
- **Node:** pinned in `.node-version` and `engines`. `tsconfig` targets ES2022.
- **og:image:** a hand-written SVG card of the hero rendered to PNG with `@resvg/resvg-js`.

## Data

No data is fetched. The content is the prose, the MathML, the quiz and the 15 sources, all in
the artifact. They are ported verbatim, and `CONTENT-REVIEW.md` is Evan's check (D-004).

## Definition of done

- [ ] Page goldens green: the TS page reproduces every scenario at all three widths, in
      lockstep and against the committed goldens.
- [ ] Unit tests, Biome and `tsc` green; prek hooks installed; CI required on `main`.
- [ ] Every row of `CONTENT-REVIEW.md` ticked by Evan.
- [ ] `https://math.evanappel.me` serves the build over HTTPS (curl-verified: 200, title,
      security headers, fonts and assets served from self, beacon injected).
- [ ] Evan has looked at the live page on a phone and a desktop, including MathML rendering.
- [ ] `*.workers.dev` origin status recorded in `project.toml`.
- [ ] `project.toml`, README and the domain atlas updated.
- [ ] Card PR opened in enki, adding `math` to the Interactives tab; Evan merges.

## Open questions

- Does `@fontsource` ship STIX Two Math? If not, vendor the OFL woff2 and log it (T-P01).
- Workers Builds failed on every `main` build for superfund, a Worker created by dashboard
  upload. If it fails here too, only Evan can read the build log (T-L02).
