import { f } from "../format";
import { G, L, O, X } from "../svg";
import { angleFrom } from "./angle";
import type { Draw } from "./types";

const { sin, cos, tan, abs, min, max } = Math;

export const draw: Draw = (st, w, geo) => {
  const th = st.th;
  const h = min(w * 0.86, 520),
    U = min(h / 4.4, w / 3.4),
    cx = w * 0.42,
    cy = h / 2,
    s = sin(th),
    c = cos(th),
    t = tan(th),
    p = (x: number, y: number): [number, number] => [cx + U * x, cy - U * y],
    ok = abs(c) > 0.004,
    lim = h / 2 / U,
    ty = max(-lim - 1, min(lim + 1, t)),
    far = ok && abs(t) > lim - 0.15;
  geo.tan = { x: cx, y: cy };
  return [
    h,
    L(cx + U, 0, cx + U, h, "g", 3) +
      O(cx, cy, U, "none", "k", 2) +
      L(0, cy, w, cy, "g", 1.5) +
      (ok
        ? G([p(0, 0), p(1, 0), p(1, t)], "t") +
          L(...p(0, 0), ...p(1, t), "k", 1.5, 'stroke-dasharray="4 5"') +
          (c < 0 ? L(...p(0, 0), ...p(c, s), "k", 1.5) : "") +
          L(cx + U, cy, cx + U, cy - U * ty, "y", 10) +
          (far ? "" : O(...p(1, t), 6, "k"))
        : "") +
      L(cx, cy, ...p(c, 0), "b", 7) +
      L(...p(c, 0), ...p(c, s), "r", 7) +
      L(cx, cy, ...p(c, s), "k", 4) +
      X(
        cx + U + 16,
        ok ? max(24, min(h - 14, cy - (U * t) / 2 + 5)) : cy - 20,
        ok ? `tan θ = ${far ? f(t, 1) : f(t)}` : "no value",
        "start",
      ) +
      X(
        cx + U + 16,
        (h - 6 > cy + 30 && t > -1.2) || !ok ? h - 8 : 18,
        "wall at x = 1",
        "start",
        "",
        "s",
      ),
    p(c, s),
  ];
};

export const drag = angleFrom("tan");
