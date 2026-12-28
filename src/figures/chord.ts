import { n1 } from "../format";
import { L, O, X } from "../svg";
import type { Draw } from "./types";

const { sin, cos, min } = Math;

export const draw: Draw = (_s, w) => {
  const h = min(w * 0.8, 430),
    R = h * 0.43,
    cx = w * 0.44,
    cy = h / 2,
    a = 0.9,
    x = cx + R * cos(a),
    y = R * sin(a);
  return [
    h,
    O(cx, cy, R, "none", "w", 2) +
      `<path d="M${n1(x)} ${n1(cy - y)}A${n1(R)} ${n1(R)} 0 0 1 ${n1(x)} ${n1(cy + y)}Z" fill="#ffffff2e"/>` +
      L(cx, cy, x, cy - y, "w", 2) +
      L(cx, cy, x, cy + y, "w", 2) +
      L(cx, cy, x, cy, "w", 2, 'stroke-dasharray="4 5"') +
      L(x, cy, x, cy + y, "w", 4) +
      L(x, cy - y, x, cy, "y", 12) +
      X(cx + R * 0.985 + 12, cy - R * 0.5, "half-chord,", "start") +
      X(cx + R * 0.985 + 12, cy - R * 0.5 + 20, "the sine", "start") +
      L(x + 8, cy - R * 0.52, cx + R * 0.985 + 8, cy - R * 0.52, "w", 1.5) +
      X(cx + R * 0.985 + 12, cy + R * 0.5, "full chord", "start") +
      L(x + 4, cy + R * 0.47, cx + R * 0.985 + 8, cy + R * 0.48, "w", 1.5),
  ];
};
