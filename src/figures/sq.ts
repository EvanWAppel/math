import { n1 } from "../format";
import { C, G, O, X } from "../svg";
import { angleFrom } from "./angle";
import type { Draw } from "./types";

const { sin, cos, abs, min } = Math;

export const draw: Draw = (st, w, geo) => {
  const th = st.th;
  const h = min(w * 0.86, 540),
    U = h / 2.95,
    cx = w / 2,
    cy = h / 2,
    s = sin(th),
    c = cos(th),
    p = (x: number, y: number): [number, number] => [cx + U * x, cy - U * y],
    k = c * s >= 0 ? 1 : -1,
    ss = s < 0 ? -1 : 1,
    cs = c < 0 ? -1 : 1;
  geo.sq = { x: cx, y: cy };
  const y = h + 16,
    bx = 8,
    bw = w - 16;
  return [
    h + 72,
    O(cx, cy, U, "none", "g", 2) +
      G([p(0, 0), p(c, s), p(c - s * k, s + c * k), p(-s * k, c * k)], "y") +
      G([p(0, 0), p(c, 0), p(c, -ss * abs(c)), p(0, -ss * abs(c))], "b") +
      G([p(c, 0), p(c, s), p(c + cs * abs(s), s), p(c + cs * abs(s), 0)], "r") +
      G([p(0, 0), p(c, 0), p(c, s)], "p", "k", 4, 'stroke-linejoin="round"') +
      (abs(s) > 0.3
        ? X(...p(c + (cs * abs(s)) / 2, s / 2 - 0.03), "sin²", "middle", "", "p")
        : "") +
      (abs(c) > 0.3 ? X(...p(c / 2, (-ss * abs(c)) / 2 - 0.03), "cos²", "middle", "", "p") : "") +
      `<g class="ink-fixed">${X(...p((c - s * k) / 2, (s + c * k) / 2 - 0.03), "1", "middle")}</g>` +
      `<rect x="${bx}" y="${y}" width="${n1(bw * s * s)}" height="26" fill="${C.r}"/><rect x="${n1(bx + bw * s * s)}" y="${y}" width="${n1(bw * c * c)}" height="26" fill="${C.b}"/>` +
      X(bx, y + 46, "0", "start", "", "s") +
      X(w - 8, y + 46, "1", "end", "", "s"),
    p(c, s),
  ];
};

export const drag = angleFrom("sq");
