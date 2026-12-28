# math

Trigonometry and calculus, drawn from one circle: an explorable lesson where you drag points and
move sliders through radians, sine and cosine, tangent, waves, derivatives, integrals, the
fundamental theorem and Taylor series, then practice, with cited sources. Live at
<https://math.evanappel.me> once deployed.

A TypeScript port of a claude.ai artifact, which lives frozen at `legacy/index.html`. The port is
proven faithful against that file: both pages run side by side under test, and every rendered
element has to match, after every interaction, at three viewport widths.

## Develop

```sh
pnpm install
pnpm dev        # Vite dev server
pnpm check      # lint, typecheck, tests, build: what CI runs
node scripts/og.ts   # re-render public/og.png
```

## Layout

| Path | What |
|---|---|
| `src/format.ts`, `src/svg.ts`, `src/math.ts` | Number formatting, SVG string primitives, the Riemann sum and Taylor polynomial |
| `src/figures/` | One pure `draw(state, width, geo)` per figure, plus drag mappers, in legacy's order of float operations |
| `src/ui/page.ts`, `src/quiz.ts` | The page wiring and the practice quiz, in legacy's order |
| `src/styles.css`, `index.html` | Legacy's sheet and markup, plus the classes that replace its inline styles (D-003) |
| `test/oracle/` | The jsdom harness: boot contract, snapshot projection, scenarios |
| `test/golden/page/` | Recordings of legacy, quantized so they pass on any platform (D-009) |
| `public/` | `_headers` (strict CSP), favicon, `og.png` |
| `CONTENT-REVIEW.md` | Every claim, formula, quiz answer and source, for a human check (D-004) |

Project docs: `PRD.md`, `TASKS.md`, `DECISIONS.md`, `BLOCKED.md`.
