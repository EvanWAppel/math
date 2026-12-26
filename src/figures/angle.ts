import type { Geo } from "./types";

/** Legacy `angleFrom`: the angle of a pointer around a figure's centre. */
export const angleFrom =
  (k: "hero" | "sq" | "tan") => (x: number, y: number, _s: unknown, _w: number, geo: Geo) => {
    const c = geo[k];
    if (!c) throw new Error(`angleFrom: ${k} not drawn`);
    return { th: Math.atan2(c.y - y, x - c.x) };
  };
