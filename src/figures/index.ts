import * as chord from "./chord";
import * as fan from "./fan";
import * as ftc from "./ftc";
import * as hero from "./hero";
import * as rad from "./rad";
import * as rie from "./rie";
import * as sec from "./sec";
import * as slo from "./slo";
import * as sq from "./sq";
import * as tan from "./tan";
import * as tay from "./tay";
import type { Drag, Draw } from "./types";
import * as wave from "./wave";

export interface Figure {
  draw: Draw;
  drag?: Drag;
}

/** In legacy's declaration order, which is also its first-draw order. */
const MODULES = {
  hero,
  rad,
  sq,
  tan,
  chord,
  wave,
  fan,
  sec,
  slo,
  rie,
  ftc,
  tay,
};

export type FigureId = keyof typeof MODULES;
export const FIGURES: Record<FigureId, Figure> = MODULES;
