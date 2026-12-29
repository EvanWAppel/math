import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { root } from "./helpers/paths";
import { tsPageHtml } from "./helpers/tsPage";
import { VIEWPORTS, type Viewport } from "./helpers/widths";
import { quantizeText } from "./oracle/encode";
import { legacyHtml } from "./oracle/legacySource";
import { playPage } from "./oracle/playPage";
import { boundaryScenarios, type Scenario, scenarios } from "./oracle/scenarios";

// Port tests only read test/golden/page; the legacy golden test is its only writer.
const legacy = legacyHtml();
let ts = "";
beforeAll(async () => {
  ts = await tsPageHtml();
}, 60_000);

const sha = (s: string) => createHash("sha256").update(s).digest("hex").slice(0, 16);
const hashes = (html: string, sc: Scenario) => {
  const trace = playPage(html, sc);
  for (const t of sc.expectText ?? []) expect(trace.text).toContain(t);
  return trace.snaps.map((n) => sha(quantizeText(JSON.stringify(n))));
};
const stored = (name: string) =>
  JSON.parse(readFileSync(resolve(root, `test/golden/page/${name}.json`), "utf8"));

/** First op whose snapshot differs, with a short window of each side, for a readable failure. */
function firstDiff(a: unknown[], b: unknown[]): string | null {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const x = JSON.stringify(a[i]),
      y = JSON.stringify(b[i]);
    if (x === y) continue;
    let j = 0;
    while (j < x.length && x[j] === y[j]) j++;
    return `snapshot ${i}: legacy …${x.slice(j - 80, j + 120)}… ts …${y.slice(j - 80, j + 120)}…`;
  }
  return null;
}

const vps = Object.keys(VIEWPORTS) as Viewport[];
// Scenarios a logged fix changes are legacy-only (D-005); test/closeGap.test.ts pins the fix.
const all = [...vps.flatMap((vp) => scenarios(vp)), ...boundaryScenarios()].filter(
  (s) => !s.fixedBy,
);

describe("the TS page in lockstep with legacy", () => {
  it.each(all.map((s) => [s.id, s] as const))("%s", (_id, sc) => {
    expect(firstDiff(playPage(legacy, sc).snaps, playPage(ts, sc).snaps)).toBeNull();
  });
});

describe("the TS page matches the committed goldens", () => {
  it.each(all.map((s) => [s.id, s] as const))("%s", (id, sc) => {
    const [name, vp] = id.split("@");
    const g = stored(name ?? id);
    expect(hashes(ts, sc)).toEqual(vp ? g[vp].hashes : g.hashes);
  });
});
