import { legacyHtml } from "./legacySource";
import { boot } from "./page";

/** Legacy's pure helpers, reached from a booted in-memory copy (PRD, "Legacy internals"). */
export interface LegacyInternals {
  f: (v: number, d?: number) => string;
  n1: (v: number) => string;
  L: (...a: unknown[]) => string;
  O: (...a: unknown[]) => string;
  G: (...a: unknown[]) => string;
  X: (...a: unknown[]) => string;
  Q: (...a: unknown[]) => string;
  area: (...a: unknown[]) => string;
  wedge: (...a: unknown[]) => string;
  piX: (...a: unknown[]) => string;
  riemann: (n: number, b: number, m: number) => number;
  poly: (n: number, x: number) => number;
  C: Record<string, string>;
}

const END = "\n}</script>";
const EXPORT = "\nwindow.__legacy={f,n1,L,O,G,X,Q,area,wedge,piX,riemann,poly,C};";

/** Appends one export line inside the script block, in memory only. The file is never written. */
export function loadLegacyInternals(): LegacyInternals {
  const html = legacyHtml();
  const at = html.lastIndexOf(END);
  if (at < 0 || html.indexOf(END) !== at) throw new Error("legacy script block end not found once");
  const page = boot(html.slice(0, at) + EXPORT + html.slice(at));
  const out = (page.window as unknown as { __legacy?: LegacyInternals }).__legacy;
  if (!out || page.errors.length)
    throw new Error(`legacy internals failed: ${page.errors.map(String).join("; ")}`);
  return out;
}
