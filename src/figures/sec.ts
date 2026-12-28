import type { Col } from "../svg";
import { G, L, O, Q, X } from "../svg";
import type { Drag, Draw } from "./types";

const { sin, cos, PI, min, max } = Math;

export const draw: Draw = (s, w, geo) => {
  const h = min(430, max(290, w * 0.62)),
    x = s.v("gx"),
    d = s.v("gh"),
    x0 = -0.4,
    x1 = 9,
    U = w / (x1 - x0),
    sx = (v: number) => (v - x0) * U,
    k = min(U * 1.5, h / 3.4),
    sy = (v: number) => h / 2 - v * k,
    y = sin(x),
    y2 = sin(x + d),
    m = (y2 - y) / d,
    ln = (sl: number, c: Col, wd: number, e = "") =>
      L(sx(x0), sy(y + sl * (x0 - x)), sx(x1), sy(y + sl * (x1 - x)), c, wd, e);
  geo.sec = { sx: (v) => v / U + x0 };
  return [
    h,
    L(0, sy(0), w, sy(0), "g", 2) +
      Q(sin, x0, x1, sx, sy, "r", 5) +
      ln(cos(x), "b", 2.5, 'stroke-dasharray="6 6"') +
      (d > 0.08
        ? G(
            [
              [sx(x), sy(y)],
              [sx(x + d), sy(y)],
              [sx(x + d), sy(y2)],
            ],
            "t",
          ) +
          L(sx(x), sy(y), sx(x + d), sy(y), "k", 2) +
          L(sx(x + d), sy(y), sx(x + d), sy(y2), "k", 2)
        : "") +
      ln(m, "k", 3) +
      O(sx(x), sy(y), 8, "p", "k", 3) +
      (d * U > 26 ? X(sx(x + d / 2), sy(y) + (y2 > y ? 20 : -9), "h", "middle", "m") : "") +
      X(sx(2.5 * PI), sy(1) - 14, "sin x", "middle", "m", "r"),
    [sx(x + d), sy(y2)],
  ];
};

export const drag: Drag = (x, _y, s, _w, geo) => {
  const g = geo.sec;
  if (!g) throw new Error("sec drag before draw");
  return { put: "gh", value: max(0.01, min(2.5, g.sx(x) - s.v("gx"))) };
};
