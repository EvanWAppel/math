/**
 * A normalized snapshot of everything under `<body>` (PRD, "What a snapshot records").
 * Inline styles set through the CSSOM are recorded as sorted property maps. Legacy's inline
 * styles written as markup map to the classes that replace them in the port (D-003), so both
 * pages project to the same thing. `class` is compared as a sorted set.
 */

/** Legacy's colour table (`C` in the script), used by `X()` for `style="fill:…"`. */
const COLORS: Record<string, string> = {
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
};

/** Raw legacy `style` text → the class the port uses instead (D-003). */
export const STYLE_CLASSES: Readonly<Record<string, string>> = {
  "margin-top:36px": "mt-36",
  "margin-top:20px": "mt-20",
  "--ink:#14130f": "ink-fixed",
  ...Object.fromEntries(Object.entries(COLORS).map(([k, v]) => [`fill:${v}`, `fill-${k}`])),
};

/** The only style the CSSOM writes: a figure `<svg>`'s height (`el.style.height`). */
const CSSOM_PROPS = new Set(["height"]);

export type Node =
  | string
  | {
      t: string;
      a: Record<string, string>;
      s?: Record<string, string>;
      p?: Record<string, string | boolean>;
      c: Node[];
    };

function cssom(el: Element): Record<string, string> | undefined {
  const st = (el as HTMLElement).style;
  const names: string[] = [];
  for (let i = 0; i < st.length; i++) names.push(st.item(i));
  names.sort();
  for (const n of names)
    if (!CSSOM_PROPS.has(n) || el.tagName.toLowerCase() !== "svg")
      throw new Error(
        `snapshot: unexpected style ${n} on <${el.tagName}${el.id ? `#${el.id}` : ""}>`,
      );
  return Object.fromEntries(names.map((n) => [n, st.getPropertyValue(n)]));
}

function attrs(el: Element): { a: Record<string, string>; s?: Record<string, string> } {
  const out: [string, string][] = [];
  const classes = new Set((el.getAttribute("class") ?? "").split(/\s+/).filter(Boolean));
  let s: Record<string, string> | undefined;
  const raw = el.getAttribute("style");
  if (raw !== null) {
    const cls = STYLE_CLASSES[raw];
    if (cls) classes.add(cls);
    else s = cssom(el);
  }
  for (const { name, value } of [...el.attributes])
    if (name !== "style" && name !== "class") out.push([name, value]);
  if (classes.size) out.push(["class", [...classes].sort().join(" ")]);
  out.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return s ? { a: Object.fromEntries(out), s } : { a: Object.fromEntries(out) };
}

/** Live state that attributes don't show: what scripts set on form controls. */
function props(el: Element): Record<string, string | boolean> | undefined {
  const tag = el.tagName.toLowerCase();
  if (tag === "input") {
    const i = el as HTMLInputElement;
    return { value: i.value, disabled: i.disabled };
  }
  if (tag === "button") return { disabled: (el as HTMLButtonElement).disabled };
  return undefined;
}

const XHTML = "http://www.w3.org/1999/xhtml";

/** Whitespace-only text collapses to one space rather than vanishing: it renders inline. */
export function project(node: globalThis.Node, parentNs = XHTML): Node | null {
  if (node.nodeType === 3) return (node.textContent ?? "").replace(/\s+/g, " ") || null;
  if (node.nodeType !== 1) return null;
  const el = node as Element;
  const tag = el.tagName.toLowerCase();
  if (tag === "script") return null;
  const { a, s } = attrs(el);
  // A tag in the wrong namespace (an HTML <line>) renders nothing, so the namespace is recorded.
  if (el.namespaceURI !== parentNs) a["@ns"] = el.namespaceURI ?? "";
  const out: Node = { t: tag, a, c: [] };
  if (s) out.s = s;
  const p = props(el);
  if (p) out.p = p;
  for (const ch of el.childNodes) {
    const x = project(ch, el.namespaceURI ?? parentNs);
    if (x !== null) out.c.push(x);
  }
  return out;
}

export function snapshot(doc: Document): Node {
  const body = project(doc.body);
  if (!body) throw new Error("snapshot: no body");
  return body;
}
