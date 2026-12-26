import { describe, expect, it } from "vitest";
import { FIGURES } from "../src/figures";
import type { Geo, SliderId, State } from "../src/figures/types";
import { n1 } from "../src/format";
import { FIGURES as IDS, type Viewport } from "./helpers/widths";
import { exposedLegacyHtml, internalsOf } from "./oracle/internals";
import { boot, type Page } from "./oracle/page";
import { apply, boundaryScenarios, type Scenario, scenarios } from "./oracle/scenarios";
import { project } from "./oracle/snapshot";

const html = exposedLegacyHtml();
const json = (x: unknown) => JSON.stringify(x);

/** A height as the CSSOM serializes it (435.20000000000005px reads back as 435.2px). */
const cssPx = (el: Element, h: number) => {
  const s = (el as unknown as ElementCSSInlineStyle).style;
  s.height = `${h}px`;
  return s.height;
};

/** Run the TS figure on legacy's live state and compare with what legacy drew. */
function compare(page: Page, where: string, out: string[]) {
  const d = page.document;
  const { th, rule } = internalsOf(page).state();
  const st: State = {
    th,
    rule,
    v: (id: SliderId) => +(d.getElementById(id) as HTMLInputElement).value,
  };
  for (const id of IDS) {
    const el = d.getElementById(id) as unknown as SVGSVGElement;
    const fig = FIGURES[id];
    if (!fig) throw new Error(`no figure ${id}`);
    const [h, m, g] = fig.draw(st, el.clientWidth, {} as Geo);
    const probe = d.createElementNS("http://www.w3.org/2000/svg", "g");
    probe.innerHTML = m;
    const theirs = el.firstElementChild;
    if (!theirs) throw new Error(`${id} has no <g>`);
    const ok =
      json(project(probe)) === json(project(theirs)) &&
      el.style.height === cssPx(probe, h) &&
      el.getAttribute("viewBox") === `0 0 ${el.clientWidth} ${h}` &&
      (!g ||
        (el.querySelector(".grab")?.getAttribute("cx") === n1(g[0]) &&
          el.querySelector(".grab")?.getAttribute("cy") === n1(g[1])));
    if (!ok) out.push(`${where} ${id}`);
  }
}

// Off-screen figures keep stale markup in legacy by design, so those scenarios are skipped here;
// the page goldens (G4) cover them.
const usable = (s: Scenario) => !s.ops.some((o) => o.op === "intersect");

describe("figures in lockstep with legacy", () => {
  it.each(["desktop", "mid", "phone"] as Viewport[])(
    "every figure after every op @%s",
    (vp) => {
      const bad: string[] = [];
      const list = [...scenarios(vp), ...(vp === "desktop" ? boundaryScenarios() : [])].filter(
        usable,
      );
      for (const sc of list) {
        const page = boot(html, sc.boot);
        compare(page, `${sc.id}:0`, bad);
        sc.ops.forEach((op, i) => {
          apply(page, op);
          compare(page, `${sc.id}:${i + 1}`, bad);
        });
        page.window.close();
      }
      expect(bad).toEqual([]);
    },
    300_000,
  );
});
