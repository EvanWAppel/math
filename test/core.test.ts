import { describe, expect, it } from "vitest";
import { reach } from "../src/figures/tay";
import { f, n1 } from "../src/format";
import { poly, riemann } from "../src/math";
import { area, C, G, L, O, piX, Q, wedge, X } from "../src/svg";
import { loadLegacyInternals } from "./oracle/internals";
import { STYLE_CLASSES } from "./oracle/snapshot";

const legacy = loadLegacyInternals();

/** Legacy markup with each inline fill swapped for its class, as the port writes it (D-003). */
const asPort = (m: string) =>
  m.replace(/class="([^"]*)" style="([^"]*)">/g, (_all, cls: string, style: string) => {
    const k = STYLE_CLASSES[style];
    if (!k) throw new Error(`unmapped style ${style}`);
    return `class="${[cls, k].filter(Boolean).join(" ")}" >`;
  });
const NUMS = [
  0,
  -0,
  1e-9,
  -1e-9,
  0.004,
  -0.004,
  0.005,
  -0.005,
  0.125,
  1.005,
  -2.675,
  3.14158,
  1e21,
  -123.456,
  0.1 + 0.2,
];

describe("format", () => {
  it("f matches legacy at 0–3 decimals", () => {
    for (const v of NUMS) for (const d of [0, 1, 2, 3]) expect(f(v, d)).toBe(legacy.f(v, d));
  });

  it("f prints a true minus and never −0", () => {
    expect(f(-1.5, 1)).toBe("−1.5");
    expect(f(-0.0001)).toBe("0.00");
    expect(f(-0)).toBe("0.00");
  });

  it("n1 matches legacy, numbers and numeric strings", () => {
    for (const v of NUMS) {
      expect(n1(v)).toBe(legacy.n1(v));
      expect(n1(String(v))).toBe(legacy.n1(String(v) as unknown as number));
    }
  });
});

describe("svg primitives match legacy", () => {
  const sx = (t: number) => 10 + 3.7 * t;
  const sy = (v: number) => 120 - 41.3 * v;

  it("L, O, G with keys, literal paints and extras", () => {
    expect(L(1.04, 2.06, 3, 4)).toBe(legacy.L(1.04, 2.06, 3, 4));
    expect(L(1, 2, 3, 4, "r", 5, 'stroke-dasharray="3 5"')).toBe(
      legacy.L(1, 2, 3, 4, "r", 5, 'stroke-dasharray="3 5"'),
    );
    for (const [fill, st] of [
      ["p", "k"],
      ["none", "none"],
      ["#ffffff2e", "w"],
      ["y", "none"],
    ] as const) {
      expect(O(5.55, 6.66, -1, fill, st, 3)).toBe(legacy.O(5.55, 6.66, -1, fill, st, 3));
      expect(
        G(
          [
            [1, 2],
            [3.33, 4.44],
          ],
          fill,
          st,
          4,
          'x="1"',
        ),
      ).toBe(
        legacy.G(
          [
            [1, 2],
            [3.33, 4.44],
          ],
          fill,
          st,
          4,
          'x="1"',
        ),
      );
    }
  });

  it("X matches legacy when uncoloured, and swaps the inline fill for a class when coloured", () => {
    expect(X(1, 2, "a")).toBe(legacy.X(1, 2, "a"));
    expect(X(1, 2, 3, "end", "m")).toBe(legacy.X(1, 2, 3, "end", "m"));
    for (const c of Object.keys(C) as (keyof typeof C)[])
      for (const cls of ["", "h"]) {
        const ours = X(1, 2, "s", "middle", cls, c);
        expect(ours).not.toMatch(/style=/);
        expect(ours).toBe(asPort(legacy.X(1, 2, "s", "middle", cls, c)));
      }
  });

  it("Q, area, wedge and piX", () => {
    expect(Q(Math.sin, 0, 6.28, sx, sy, "r", 5)).toBe(legacy.Q(Math.sin, 0, 6.28, sx, sy, "r", 5));
    expect(Q((x) => 1e4 * x, -1, 1, sx, sy, "k")).toBe(
      legacy.Q((x: number) => 1e4 * x, -1, 1, sx, sy, "k"),
    );
    expect(area(Math.cos, 0.3, 4.2, sx, sy, "bt", 'x="y"')).toBe(
      legacy.area(Math.cos, 0.3, 4.2, sx, sy, "bt", 'x="y"'),
    );
    for (const a of [0, 1, Math.PI, 4, 2 * Math.PI - 0.0011, 2 * Math.PI - 0.0009, 2 * Math.PI])
      expect(wedge(10.123, 20.456, 30.789, a, "y")).toBe(
        legacy.wedge(10.123, 20.456, 30.789, a, "y"),
      );
    expect(piX(sx, 50, 300)).toBe(asPort(legacy.piX(sx, 50, 300)));
    expect(piX(sx, 50, 300, 1)).toBe(legacy.piX(sx, 50, 300, 1));
  });
});

describe("math", () => {
  it("riemann and poly match legacy bit for bit", () => {
    for (const n of [1, 3, 8, 41, 80])
      for (const b of [0.1, 1.57, 4, 6.28])
        for (const m of [0, 0.5, 1])
          expect(Object.is(riemann(n, b, m), legacy.riemann(n, b, m))).toBe(true);
    for (const n of [1, 2, 4, 10])
      for (const x of [-12.5, -1, 0, 0.3, 2, 12.5])
        expect(Object.is(poly(n, x), legacy.poly(n, x))).toBe(true);
  });

  it("midpoint beats left for cos on [0, π/2]", () => {
    const exact = Math.sin(Math.PI / 2);
    expect(Math.abs(riemann(8, Math.PI / 2, 0.5) - exact)).toBeLessThan(
      Math.abs(riemann(8, Math.PI / 2, 0) - exact),
    );
  });

  it("one term is the tangent line, and more terms reach further", () => {
    expect(poly(1, 0.7)).toBe(0.7);
    expect(reach(1)).toBeGreaterThan(0.3);
    expect(reach(1)).toBeLessThan(reach(4));
    expect(reach(4)).toBeLessThan(reach(10));
  });
});
