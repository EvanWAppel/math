import { L, piX, T, X } from "../svg";

const { PI, min, max } = Math;

/** Two stacked axes sharing x in [0, 2π], for the slope and theorem figures. */
export const pair = (w: number) => {
  const H = min(230, max(160, w * 0.34)),
    k = H / 2.7,
    sx = (v: number) => 10 + ((w - 20) * v) / T,
    a = H / 2,
    b = H * 1.5 + 34;
  const ticks: [string, number][] = [
    ["π/2", PI / 2],
    ["π", PI],
    ["3π/2", 1.5 * PI],
    ["2π", T],
  ];
  return {
    H,
    sx,
    s1: (v: number) => a - k * v,
    s2: (v: number) => b - k * v,
    h: H * 2 + 44,
    ax:
      L(10, a, w - 10, a, "g", 2) +
      L(10, b, w - 10, b, "g", 2) +
      piX(sx, b, w, 1) +
      piX(sx, a, w, 1) +
      ticks.map(([q, v]) => X(sx(v), H * 2 + 40, q, v > 6 ? "end" : "middle", "", "s")).join(""),
  };
};

/** Legacy `clampX`. */
export const clampX = (v: number) => max(0, min(6.28, v));
