import { type BootOptions, boot } from "./page";
import { apply, type Scenario } from "./scenarios";
import { type Node, snapshot } from "./snapshot";

export interface PageTrace {
  id: string;
  /** One snapshot after boot, then one after each op. */
  snaps: Node[];
  text: string;
}

/** Boot `html` under the shared contract, run the scenario, snapshot after every op. */
export function playPage(html: string, sc: Scenario, extra: BootOptions = {}): PageTrace {
  const page = boot(html, { ...sc.boot, ...extra });
  const snaps: Node[] = [snapshot(page.document)];
  for (const op of sc.ops) {
    apply(page, op);
    snaps.push(snapshot(page.document));
  }
  if (page.errors.length)
    throw new Error(`${sc.id}: page errors: ${page.errors.map(String).join("; ")}`);
  const text = page.document.body.textContent ?? "";
  page.window.close();
  return { id: sc.id, snaps, text };
}
