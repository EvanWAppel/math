// Drawing helpers: every function returns an SVG string. Ported verbatim from legacy, except
// that coloured text gets a `fill-*` class instead of an inline style (D-003).
import { n1 } from "./format";

const { sin, cos, PI, min, max } = Math;
export const T = 2 * PI;

export const C = {
  r: "var(--red)",
  b: "var(--blue)",
  y: "var(--yel)",
  k: "var(--ink)",
  g: "var(--line)",
  s: "var(--soft)",
  p: "var(--paper)",
  w: "#fff",
  t: "var(--tint)",
  bt: "var(--btint)",
} as const;
export type Col = keyof typeof C;

/** A colour key, or a literal paint: `none` or a hex colour such as `#ffffff2e`. */
export type Paint = Col | "none" | `#${string}`;
const paint = (v: Paint): string => (C as Record<string, string>)[v] || v;

type Fn = (t: number) => number;

export const L = (x1: number, y1: number, x2: number, y2: number, c: Col = "k", w = 2, x = "") =>
  `<line x1="${n1(x1)}" y1="${n1(y1)}" x2="${n1(x2)}" y2="${n1(y2)}" stroke="${C[c]}" stroke-width="${w}" ${x}/>`;

export const O = (
  x: number,
  y: number,
  r: number,
  fill: Paint = "none",
  st: Paint = "none",
  w = 2,
) =>
  `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(max(0, r))}" fill="${paint(fill)}" stroke="${paint(st)}" stroke-width="${w}"/>`;

export const G = (pts: number[][], fill: Paint, st: Paint = "none", w = 2, x = "") =>
  `<polygon points="${pts.map((p) => p.map(n1).join()).join(" ")}" fill="${paint(fill)}" stroke="${paint(st)}" stroke-width="${w}" ${x}/>`;

export const X = (
  x: number,
  y: number,
  s: string | number,
  a = "start",
  cls = "",
  c: Col | "" = "",
) =>
  `<text x="${n1(x)}" y="${n1(y)}" text-anchor="${a}" class="${c ? (cls ? `${cls} fill-${c}` : `fill-${c}`) : cls}" >${s}</text>`;

export const Q = (fn: Fn, a: number, b: number, sx: Fn, sy: Fn, c: Col, w = 3, x = "") => {
  let d = "";
  const N = 160;
  for (let i = 0; i <= N; i++) {
    const t = a + ((b - a) * i) / N;
    d += (i ? "L" : "M") + n1(sx(t)) + " " + n1(max(-900, min(1800, sy(fn(t)))));
  }
  return `<path d="${d}" fill="none" stroke="${C[c]}" stroke-width="${w}" stroke-linejoin="round" ${x}/>`;
};

export const area = (fn: Fn, a: number, b: number, sx: Fn, sy: Fn, c: Col, x = "") => {
  let d = `M${n1(sx(a))} ${n1(sy(0))}`;
  for (let i = 0; i <= 120; i++) {
    const t = a + ((b - a) * i) / 120;
    d += `L${n1(sx(t))} ${n1(sy(fn(t)))}`;
  }
  return `<path d="${d}L${n1(sx(b))} ${n1(sy(0))}Z" fill="${C[c]}" ${x}/>`;
};

export const wedge = (x: number, y: number, r: number, a: number, c: Col) =>
  a >= T - 0.001
    ? O(x, y, r, c)
    : `<path d="M${x} ${y}L${x + r} ${y}A${r} ${r} 0 ${a > PI ? 1 : 0} 0 ${n1(x + r * cos(a))} ${n1(y - r * sin(a))}Z" fill="${C[c]}"/>`;

const TICKS: [string, number][] = [
  ["π/2", PI / 2],
  ["π", PI],
  ["3π/2", 1.5 * PI],
  ["2π", T],
];

export const piX = (sx: Fn, y: number, _w: number, h?: number) =>
  TICKS.map(
    ([s, v]) =>
      L(sx(v), y - 4, sx(v), y + 4, "k", 2) +
      (h ? "" : X(sx(v) - (v > 6 ? 2 : 0), y + 21, s, v > 6 ? "end" : "middle", "", "s")),
  ).join("");
