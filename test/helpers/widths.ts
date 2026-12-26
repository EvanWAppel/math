/**
 * jsdom has no layout, so each figure's `clientWidth` comes from this table (PRD, "Widths").
 * Values follow legacy's CSS grid: `.band` pads `max(5vw,16px)` each side, `.in` caps at
 * 1240 px, `.ch` splits 5fr/7fr with a `clamp(28px,5vw,80px)` gap above 820 px, `.split` is
 * 1fr/1fr with a 6vw gap, and `#fan` bleeds to the band's full width.
 */
export const FIGURES = [
  "hero",
  "rad",
  "sq",
  "tan",
  "chord",
  "wave",
  "fan",
  "sec",
  "slo",
  "rie",
  "ftc",
  "tay",
] as const;
export type FigureId = (typeof FIGURES)[number];
export type Widths = Record<FigureId, number>;

export const VIEWPORTS = { desktop: 1280, mid: 600, phone: 375 } as const;
export type Viewport = keyof typeof VIEWPORTS;

const all = (w: number, over: Partial<Widths>): Widths =>
  Object.fromEntries(FIGURES.map((id) => [id, over[id] ?? w])) as Widths;

/** Rounded as `clientWidth` rounds: 634.67 → 635, 537.6 → 538, 337.5 → 338. */
export function widthsFor(vp: Viewport): Widths {
  switch (vp) {
    case "desktop":
      return all(635, { hero: 1152, chord: 538, fan: 1280 });
    case "mid":
      return all(540, { fan: 600 });
    case "phone":
      return all(338, { fan: 375 });
  }
}
