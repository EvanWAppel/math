import { f } from "../format";
import { area, L, Q, T, X } from "../svg";
import type { Draw } from "./types";

const { sin, PI, min, max } = Math;

export const draw: Draw = (s, w) => {
  const h = min(420, max(280, w * 0.6)),
    A = s.v("wA"),
    B = s.v("wB"),
    Cc = s.v("wC"),
    D = s.v("wD"),
    x0 = 6,
    x1 = w - 6,
    M = 4 * PI,
    sx = (v: number) => x0 + ((x1 - x0) * v) / M,
    sy = (v: number) => h / 2 - (v * (h / 2 - 12)) / 3.6,
    g = (x: number) => A * sin(B * x - Cc) + D;
  let p = (Cc / B + PI / 2 / B) % (T / B);
  if (p < 0) p += T / B;
  const q = p + T / B,
    top = sy(D + A);
  return [
    h,
    L(x0, sy(0), x1, sy(0), "g", 2) +
      [1, 2, 3, 4]
        .map(
          (i) =>
            L(sx(i * PI), sy(0) - 4, sx(i * PI), sy(0) + 4, "k", 2) +
            X(sx(i * PI), h - 4, i > 1 ? `${i}π` : "π", i > 3 ? "end" : "middle", "", "s"),
        )
        .join("") +
      Q(sin, 0, M, sx, sy, "g", 2) +
      area(
        (x) => g(x) - D,
        0,
        M,
        sx,
        (v) => sy(v + D),
        "t",
      ) +
      L(x0, sy(D), x1, sy(D), "k", 1.5, 'stroke-dasharray="4 5"') +
      Q(g, 0, M, sx, sy, "r", 5) +
      L(sx(p), sy(D), sx(p), top, "k", 3) +
      (q <= M
        ? L(sx(p), top - 12, sx(q), top - 12, "k", 2) +
          L(sx(p), top - 17, sx(p), top - 7, "k", 2) +
          L(sx(q), top - 17, sx(q), top - 7, "k", 2) +
          X((sx(p) + sx(q)) / 2, top - 20, `period ${f(T / B)}`, "middle")
        : X(sx(p) + 8, top - 10, `period ${f(T / B)}`)) +
      X(sx(p) + 7, (sy(D) + top) / 2 + 5, "A"),
  ];
};
