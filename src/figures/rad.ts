import { n1 } from "../format";
import { C, L, O, T, wedge, X } from "../svg";
import type { Drag, Draw } from "./types";

const { sin, cos, PI, min, floor, atan2 } = Math;

export const draw: Draw = (s, w, geo) => {
  const nar = w < 460,
    R = min(w * 0.3, 190),
    cx = w / 2,
    cy = R + 30,
    t = s.v("rr"),
    lw = nar ? 14 : 20,
    y = 2 * R + 92,
    x0 = 8,
    x1 = w - 8,
    sx = (v: number) => x0 + ((x1 - x0) * v) / T;
  let a = "",
    b = "";
  for (let i = 0; i <= floor(t) && i < 7; i++) {
    const e = min(t, i + 1),
      big = 0;
    if (e - i < 0.004) continue;
    const c = i % 2 ? "k" : "y",
      P = (v: number) => `${n1(cx + R * cos(v))} ${n1(cy - R * sin(v))}`;
    a += `<path d="M${P(i)}A${n1(R)} ${n1(R)} 0 ${big} 0 ${P(e)}" fill="none" stroke="${C[c]}" stroke-width="${lw}"/>`;
    b += L(sx(i), y, sx(e), y, c, lw);
    if (e - i > 0.5) {
      const m = (i + e) / 2;
      a += X(cx + (R - lw / 2 - 16) * cos(m), cy - (R - lw / 2 - 16) * sin(m) + 5, i + 1, "middle");
    }
  }
  const px = cx + R * cos(t),
    py = cy - R * sin(t);
  geo.rad = { x: cx, y: cy };
  const ticks: [string, number][] = [
    ["0", 0],
    ["π", PI],
    ["2π", T],
  ];
  return [
    y + 48,
    wedge(cx, cy, R * 0.62, t, "t") +
      O(cx, cy, R, "none", "g", 2) +
      a +
      L(cx, cy, cx + R, cy, "k", 3) +
      L(cx, cy, px, py, "k", 3) +
      X(cx + R * 0.45, cy + (t > 5.4 ? -8 : 20), "r", "middle", "m") +
      L(x0, y, x1, y, "g", 2) +
      b +
      ticks
        .map(
          ([q, v]) =>
            L(sx(v), y + lw / 2, sx(v), y + lw / 2 + 8, "k", 2) +
            X(sx(v), y + lw / 2 + 25, q, v ? (v > 6 ? "end" : "middle") : "start"),
        )
        .join("") +
      X(sx(PI), y - lw / 2 - 12, "the same arc, unrolled", "middle", "", "s"),
    [px, py],
  ];
};

/** Near a full turn, a pointer just past 0 means 2π; near 0, one just below 2π means 0. */
export const drag: Drag = (x, y, s, _w, geo) => {
  const c = geo.rad;
  if (!c) throw new Error("rad drag before draw");
  let a = atan2(c.y - y, x - c.x);
  if (a < 0) a += T;
  const o = s.v("rr");
  if (o > 5 && a < 1.2) a = T;
  if (o < 1.2 && a > 5) a = 0;
  return { put: "rr", value: a };
};
