import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { VIEWPORTS, type Viewport } from "../helpers/widths";
import { quantizeText } from "./encode";
import { legacyHtml } from "./legacySource";
import { playPage } from "./playPage";
import { boundaryScenarios, type Scenario, scenarios } from "./scenarios";

// The only writer of test/golden/page (`pnpm golden:record`). Port tests only read them.
const html = legacyHtml();
const sha = (s: string) => createHash("sha256").update(s).digest("hex").slice(0, 16);
/** Scenarios whose final snapshot is stored whole, so a diff shows what changed (D-009). */
const FULL = new Set(["boot"]);

const golden = (sc: Scenario, name: string) => {
  const trace = playPage(html, sc);
  for (const t of sc.expectText ?? []) expect(trace.text).toContain(t);
  const snaps = trace.snaps.map((n) => quantizeText(JSON.stringify(n)));
  return {
    hashes: snaps.map(sha),
    ...(FULL.has(name) ? { final: JSON.parse(snaps.at(-1) ?? "null") } : {}),
  };
};

const names = scenarios("desktop").map((s) => s.id.replace(/@.*/, ""));
const vps = Object.keys(VIEWPORTS) as Viewport[];

describe("legacy page matches its goldens", () => {
  it.each(names)(
    "%s",
    async (name) => {
      const out = Object.fromEntries(
        vps.map((vp) => {
          const sc = scenarios(vp).find((s) => s.id === `${name}@${vp}`);
          if (!sc) throw new Error(`no ${name}@${vp}`);
          return [vp, golden(sc, name)];
        }),
      );
      await expect(`${JSON.stringify(out, null, 1)}\n`).toMatchFileSnapshot(
        `../golden/page/${name}.json`,
      );
    },
    60_000,
  );

  it.each(boundaryScenarios().map((s) => [s.id, s] as const))("%s", async (id, sc) => {
    await expect(`${JSON.stringify(golden(sc, id), null, 1)}\n`).toMatchFileSnapshot(
      `../golden/page/${id}.json`,
    );
  });
});
