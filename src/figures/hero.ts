import { area, G, L, O, piX, Q, T, wedge, X } from "../svg";
import { angleFrom } from "./angle";
import type { Draw } from "./types";

const { sin, cos, PI, min } = Math;

export const draw: Draw = (s, w, geo) => {
  const th = s.th;
  const nar = w < 620,
    R = nar ? w * 0.18 : min(w * 0.17, 190),
    cx = R + (nar ? 8 : 14),
    cy = R + 22,
    h = 2 * R + (nar ? 56 : 60),
    x0 = cx + R + (nar ? 26 : 70),
    x1 = w - (nar ? 6 : 12),
    sn = sin(th),
    c = cos(th),
    px = cx + R * c,
    py = cy - R * sn,
    sx = (t: number) => x0 + ((x1 - x0) * t) / T,
    sy = (v: number) => cy - R * v;
  geo.hero = { x: cx, y: cy };
  const lw = nar ? 5 : 8;
  const labels: [string, number][] = nar
    ? [
        ["π", PI],
        ["2π", T],
      ]
    : [
        ["π/2", PI / 2],
        ["π", PI],
        ["3π/2", 1.5 * PI],
        ["2π", T],
      ];
  return [
    h,
    O(cx, cy, R, "p") +
      wedge(cx, cy, R * 0.34, th, "y") +
      G(
        [
          [cx, cy],
          [px, cy],
          [px, py],
        ],
        "t",
      ) +
      wedge(cx, cy, R * 0.26, th, "k") +
      L(cx - R, cy, cx + R, cy, "k", 1) +
      L(cx, cy - R, cx, cy + R, "k", 1) +
      area(sin, 0, th, sx, sy, "p") +
      L(x0, cy, x1, cy, "k", 1.5) +
      piX(sx, cy, w, 1) +
      labels
        .map(([q, v]) => X(sx(v), cy + R + (nar ? 24 : 26), q, v > 6 ? "end" : "middle"))
        .join("") +
      Q(cos, 0, T, sx, sy, "b", nar ? 2 : 3) +
      Q(sin, 0, T, sx, sy, "r", nar ? 3 : 5) +
      L(px, py, sx(th), py, "k", 1.5, 'stroke-dasharray="3 5"') +
      L(cx, cy, px, cy, "b", lw) +
      L(px, cy, px, py, "r", lw) +
      L(cx, cy, px, py, "k", nar ? 3 : 4) +
      O(cx, cy, R, "none", "k", nar ? 2 : 3) +
      L(sx(th), cy, sx(th), py, "r", lw) +
      O(sx(th), py, nar ? 5 : 8, "r") +
      O(sx(th), sy(c), nar ? 4 : 6, "b") +
      (nar
        ? ""
        : X(sx(PI * 0.5), sy(1) - 9, "sine", "middle", "", "r") +
          X(sx(PI) - 2, sy(-1) - 24, "cosine", "middle", "", "b")),
    [px, py],
  ];
};

export const drag = angleFrom("hero");
