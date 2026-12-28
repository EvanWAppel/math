/** Every slider a figure reads. */
export type SliderId =
  | "theta"
  | "t2"
  | "t3"
  | "rr"
  | "wA"
  | "wB"
  | "wC"
  | "wD"
  | "gh"
  | "gx"
  | "sx"
  | "rn"
  | "rb"
  | "fx"
  | "tn";

/** What a figure reads: the shared angle, the Riemann rule, and slider values (legacy `val`). */
export interface State {
  th: number;
  rule: number;
  v: (id: SliderId) => number;
}

/** Positions a draw leaves behind for drags and readouts (legacy `geo`). */
export interface Geo {
  hero?: { x: number; y: number };
  rad?: { x: number; y: number };
  sq?: { x: number; y: number };
  tan?: { x: number; y: number };
  sec?: { sx: (v: number) => number };
  /** Series: how far from 0 the polynomial stays within 0.01 of sine. */
  e?: number;
}

/** Height, markup, and the drag handle's position when there is one. */
export type Drawn = [h: number, m: string, g?: [number, number]];

export type Draw = (s: State, w: number, geo: Geo) => Drawn;

/** What a pointer position does: set the shared angle, or set a slider (legacy `put`). */
export type Effect = { th: number } | { put: SliderId; value: number };

export type Drag = (x: number, y: number, s: State, w: number, geo: Geo) => Effect;
