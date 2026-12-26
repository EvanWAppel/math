import { describe, expect, it } from "vitest";
import { FIGURES } from "../src/figures";
import type { Effect, Geo, SliderId, State } from "../src/figures/types";

const state = (v: Partial<Record<SliderId, number>> = {}, th = 0.8): State => ({
  th,
  rule: 0,
  v: (id) => v[id] ?? 1,
});
const fig = (id: string) => {
  const f = FIGURES[id];
  if (!f) throw new Error(`no figure ${id}`);
  return f;
};
const dragOf = (id: string, x: number, y: number, s: State, w: number): Effect => {
  const f = fig(id);
  const geo: Geo = {};
  f.draw(s, w, geo);
  if (!f.drag) throw new Error(`${id} has no drag`);
  return f.drag(x, y, s, w, geo);
};

describe("figures", () => {
  it("only the eight interactive figures have drags", () => {
    const withDrag = Object.entries(FIGURES)
      .filter(([, f]) => f.drag)
      .map(([k]) => k);
    expect(withDrag).toEqual(["hero", "rad", "sq", "tan", "sec", "slo", "rie", "ftc"]);
  });

  it("a hero drag sets the angle around the circle's centre", () => {
    const geo: Geo = {};
    fig("hero").draw(state(), 1152, geo);
    const c = geo.hero;
    if (!c) throw new Error("no centre");
    expect(dragOf("hero", c.x, c.y - 50, state(), 1152)).toEqual({ th: Math.PI / 2 });
  });

  it("the radians drag wraps at both ends of the turn", () => {
    const geo: Geo = {};
    fig("rad").draw(state({ rr: 5.5 }), 635, geo);
    const c = geo.rad;
    if (!c) throw new Error("no centre");
    const at = (a: number): [number, number] => [c.x + 100 * Math.cos(a), c.y - 100 * Math.sin(a)];
    expect(dragOf("rad", ...at(0.3), state({ rr: 5.5 }), 635)).toEqual({
      put: "rr",
      value: 2 * Math.PI,
    });
    expect(dragOf("rad", ...at(-0.3), state({ rr: 0.5 }), 635)).toEqual({ put: "rr", value: 0 });
    const mid = dragOf("rad", ...at(2), state({ rr: 3 }), 635);
    expect("value" in mid && mid.value).toBeCloseTo(2, 10);
  });

  it("the gap drag clamps h to [0.01, 2.5]", () => {
    expect(dragOf("sec", 0, 0, state({ gx: 3 }), 635)).toEqual({ put: "gh", value: 0.01 });
    expect(dragOf("sec", 635, 0, state({ gx: 0 }), 635)).toEqual({ put: "gh", value: 2.5 });
  });

  it("x drags clamp to [0, 6.28], and the Riemann edge to at least 0.1", () => {
    expect(dragOf("slo", -50, 0, state(), 635)).toEqual({ put: "sx", value: 0 });
    expect(dragOf("ftc", 9999, 0, state(), 635)).toEqual({ put: "fx", value: 6.28 });
    expect(dragOf("rie", 0, 0, state(), 635)).toEqual({ put: "rb", value: 0.1 });
  });

  it("the tangent figure says 'no value' straight up", () => {
    const [, m] = fig("tan").draw(state({}, Math.PI / 2), 635, {});
    expect(m).toContain("no value");
  });

  it("coloured labels carry fill classes and no inline style", () => {
    for (const [id, f] of Object.entries(FIGURES)) {
      const [, m] = f.draw(
        state({
          rr: 3,
          tn: 4,
          rn: 8,
          rb: 1.57,
          fx: 1.1,
          sx: 2.5,
          gh: 1.6,
          gx: 0.6,
          wA: 1,
          wB: 1,
          wC: 0,
          wD: 0,
        }),
        635,
        {},
      );
      expect(m, id).not.toMatch(/style=/);
    }
  });
});
