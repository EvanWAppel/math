import { f } from "../format";
import { L, O, Q, T, X } from "../svg";
import { clampX, pair } from "./pair";
import type { Drag, Draw } from "./types";

const { sin, cos, min, hypot } = Math;

export const draw: Draw = (s, w) => {
  const p = pair(w),
    x = s.v("sx"),
    m = cos(x),
    y = sin(x),
    k = p.s1(0) - p.s1(1),
    ux = (w - 20) / T,
    l = min(w * 0.17, 120) / hypot(ux, k * m),
    dx = l;
  return [
    p.h,
    p.ax +
      Q(sin, 0, T, p.sx, p.s1, "r", 5) +
      L(p.sx(x - dx), p.s1(y - m * dx), p.sx(x + dx), p.s1(y + m * dx), "k", 4) +
      L(p.sx(x), p.s1(y), p.sx(x), p.s2(m), "k", 1.5, 'stroke-dasharray="3 5"') +
      Q(cos, 0, T, p.sx, p.s2, "g", 2) +
      (x > 0.01 ? Q(cos, 0, x, p.sx, p.s2, "b", 5) : "") +
      L(p.sx(x), p.s2(0), p.sx(x), p.s2(m), "b", 5) +
      O(p.sx(x), p.s2(m), 8, "b") +
      X(w - 10, p.s1(1) + 4, `height, sin x = ${f(y)}`, "end", "h", "r") +
      X(w / 2, p.s2(1) + 4, `slope = ${f(m)}`, "middle", "h", "b"),
    [p.sx(x), p.s1(y)],
  ];
};

export const drag: Drag = (x, _y, _s, w) => ({
  put: "sx",
  value: clampX(((x - 10) / (w - 20)) * T),
});
