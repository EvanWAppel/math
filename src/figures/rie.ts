import { n1 } from "../format";
import { C, L, Q, T, X } from "../svg";
import { clampX } from "./pair";
import type { Drag, Draw } from "./types";

const { cos, PI, abs, min, max } = Math;

export const draw: Draw = (s, w) => {
  const rule = s.rule;
  const h = min(400, max(260, w * 0.56)),
    b = s.v("rb"),
    n = s.v("rn"),
    sx = (v: number) => 10 + ((w - 20) * v) / T,
    sy = (v: number) => h / 2 - 6 - v * (h / 2 - 26);
  let o = "";
  for (let i = 0; i < n; i++) {
    const v = cos((b * (i + rule)) / n),
      x = sx((b * i) / n),
      W = sx((b * (i + 1)) / n) - x;
    o += `<rect x="${n1(x)}" y="${n1(min(sy(0), sy(v)))}" width="${n1(W)}" height="${n1(abs(sy(v) - sy(0)))}" fill="${v < 0 ? C.bt : C.b}" stroke="${v < 0 ? C.b : C.p}" stroke-width="${n > 40 ? 0.5 : 1.5}"/>`;
  }
  const ticks: [string, number][] = [
    ["π", PI],
    ["2π", T],
  ];
  return [
    h,
    L(10, sy(0), w - 10, sy(0), "g", 2) +
      o +
      Q(cos, 0, T, sx, sy, "k", 4) +
      ticks.map(([q, v]) => X(sx(v), h - 4, q, v > 6 ? "end" : "middle", "", "s")).join("") +
      X(w - 10, sy(1) - 8, "cos x", "end", "m") +
      (b > 2.1 ? X(sx(min(b, 4.7) / 2 + 0.785), sy(-0.3) + 0, "", "middle") : "") +
      L(sx(b), sy(1), sx(b), sy(-1), "k", 1.5, 'stroke-dasharray="3 5"'),
    [sx(b), sy(0)],
  ];
};

export const drag: Drag = (x, _y, _s, w) => ({
  put: "rb",
  value: max(0.1, clampX(((x - 10) / (w - 20)) * T)),
});
