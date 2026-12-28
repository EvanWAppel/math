import { legacyHtml } from "./legacySource";
import { boot, type Page } from "./page";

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
  /** Legacy's live angle and Riemann rule, which the DOM doesn't hold exactly. */
  state: () => { th: number; rule: number };
}

const END = "\n}</script>";
const EXPORT =
  "\nwindow.__legacy={f,n1,L,O,G,X,Q,area,wedge,piX,riemann,poly,C,state:()=>({th,rule})};";

/** Appends one export line inside the script block, in memory only. The file is never written. */
export function exposedLegacyHtml(): string {
  const html = legacyHtml();
  const at = html.lastIndexOf(END);
  if (at < 0 || html.indexOf(END) !== at) throw new Error("legacy script block end not found once");
  return html.slice(0, at) + EXPORT + html.slice(at);
}

/** Read the exports off a page booted from `exposedLegacyHtml()`. */
export function internalsOf(page: Page): LegacyInternals {
  const out = (page.window as unknown as { __legacy?: LegacyInternals }).__legacy;
  if (!out || page.errors.length)
    throw new Error(`legacy internals failed: ${page.errors.map(String).join("; ")}`);
  return out;
}

export function loadLegacyInternals(): LegacyInternals {
  return internalsOf(boot(exposedLegacyHtml()));
}
