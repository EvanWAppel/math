import { n1 } from "../format";
import { poly } from "../math";
import { C, L, Q, X } from "../svg";
import type { Draw } from "./types";

const { sin, PI, abs, min, max } = Math;

/** How far from 0 the n-term polynomial stays within 0.01 of sine, in steps of 0.005. */
export const reach = (n: number, M = 4 * PI): number => {
  let e = 0;
  while (e < M && abs(poly(n, e) - sin(e)) <= 0.01) e += 0.005;
  return e;
};

export const draw: Draw = (s, w, geo) => {
  const h = min(380, max(260, w * 0.55)),
    n = s.v("tn"),
    M = 4 * PI,
    sx = (v: number) => w / 2 + ((w / 2 - 6) * v) / M,
    sy = (v: number) => h / 2 - (v * h) / 5.4;
  const e = reach(n, M);
  geo.e = e;
  return [
    h,
    `<rect x="${n1(sx(-e))}" y="0" width="${n1(sx(e) - sx(-e))}" height="${h}" fill="${C.t}"/>` +
      L(0, sy(0), w, sy(0), "g", 2) +
      L(w / 2, 0, w / 2, h, "g", 2) +
      [-3, -2, -1, 1, 2, 3]
        .map(
          (i) =>
            L(sx(i * PI), sy(0) - 4, sx(i * PI), sy(0) + 4, "k", 2) +
            (w > 460 || abs(i) === 2
              ? X(
                  sx(i * PI),
                  h - 6,
                  `${i < 0 ? "−" : ""}${abs(i) > 1 ? abs(i) : ""}π`,
                  "middle",
                  "",
                  "s",
                )
              : ""),
        )
        .join("") +
      Q(sin, -M, M, sx, sy, "r", 8) +
      Q((x) => poly(n, x), -M, M, sx, sy, "k", 3),
  ];
};
