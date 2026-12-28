import { n1 } from "../format";
import type { Draw } from "./types";

const { sin, cos, min, max } = Math;

export const draw: Draw = (_s, w) => {
  const h = max(220, min(440, w * 0.34)),
    U = h / 3.6,
    m = h / 2,
    k = w / U;
  let o = "";
  const N = w < 700 ? 64 : 120;
  for (let i = 0; i <= N; i++) {
    const a = -1 + ((k + 2) * i) / N,
      y = sin(a),
      s = cos(a);
    const at = (x: number) => m - U * (y + s * (x - a));
    o += `<line x1="0" y1="${n1(at(0))}" x2="${w}" y2="${n1(at(k))}" stroke="#fff" stroke-width="1" opacity=".6"/>`;
  }
  return [h, o];
};
