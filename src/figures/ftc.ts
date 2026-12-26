import { f } from "../format";
import { area, L, O, Q, T, X } from "../svg";
import { clampX, pair } from "./pair";
import type { Drag, Draw } from "./types";

const { sin, cos, PI, min } = Math;

export const draw: Draw = (s, w) => {
  const p = pair(w),
    x = s.v("fx"),
    y = sin(x);
  return [
    p.h,
    p.ax +
      area(cos, 0, min(x, PI / 2), p.sx, p.s1, "b") +
      (x > PI / 2 ? area(cos, PI / 2, min(x, 1.5 * PI), p.sx, p.s1, "bt") : "") +
      (x > 1.5 * PI ? area(cos, 1.5 * PI, x, p.sx, p.s1, "b") : "") +
      Q(cos, 0, T, p.sx, p.s1, "b", 4) +
      L(p.sx(x), p.s1(cos(x)), p.sx(x), p.s2(y), "k", 1.5, 'stroke-dasharray="3 5"') +
      Q(sin, 0, T, p.sx, p.s2, "g", 2) +
      (x > 0.01 ? Q(sin, 0, x, p.sx, p.s2, "r", 5) : "") +
      L(p.sx(x), p.s2(0), p.sx(x), p.s2(y), "r", 5) +
      O(p.sx(x), p.s2(y), 8, "r") +
      X(w / 2, p.s1(1) + 4, `height, cos x = ${f(cos(x))}`, "middle", "h", "b") +
      X(w - 10, p.s2(1) + 4, `area so far = ${f(y)}`, "end", "h", "r"),
    [p.sx(x), p.s1(cos(x))],
  ];
};

export const drag: Drag = (x, _y, _s, w) => ({
  put: "fx",
  value: clampX(((x - 10) / (w - 20)) * T),
});
