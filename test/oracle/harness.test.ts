import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { root } from "../helpers/paths";
import { VIEWPORTS, widthsFor } from "../helpers/widths";
import { quantizeText } from "./encode";
import { loadLegacyInternals } from "./internals";
import { legacyHtml, legacyScripts } from "./legacySource";
import { boot, snapRange } from "./page";
import { playPage } from "./playPage";
import { boundaryScenarios, scenarios } from "./scenarios";
import { snapshot } from "./snapshot";

const html = legacyHtml();
const json = (x: unknown) => JSON.stringify(x);

describe("the oracle", () => {
  it("is the imported artifact, byte for byte", () => {
    const sha = createHash("sha256").update(html).digest("hex");
    expect(sha).toBe("427c90f9ea08336a2a269a1889d2c9cf87d20d10c106da3713eee249db19d748");
  });

  it("has exactly one inline script, a bare block", () => {
    const s = legacyScripts(html);
    expect(s).toHaveLength(1);
    expect(s[0]?.trimStart().startsWith("{")).toBe(true);
    expect(s[0]?.trimEnd().endsWith("}")).toBe(true);
  });

  it("boots without errors and draws all twelve figures", () => {
    const page = boot(html);
    expect(page.errors).toEqual([]);
    for (const id of Object.keys(widthsFor("desktop")))
      expect(page.document.querySelector(`#${id} g`)?.innerHTML.length).toBeGreaterThan(20);
  });

  it("boots deterministically: two boots snapshot identically", () => {
    expect(json(snapshot(boot(html).document))).toBe(json(snapshot(boot(html).document)));
  });

  it("maps every legacy markup style to a class, and allows only svg height via the CSSOM", () => {
    // snapshot() throws on anything else; running every scenario proves the map is complete.
    for (const vp of Object.keys(VIEWPORTS) as (keyof typeof VIEWPORTS)[])
      for (const sc of scenarios(vp)) expect(() => playPage(html, sc)).not.toThrow();
  }, 300_000);

  it("autoplays only with motion allowed", () => {
    const still = boot(html);
    expect(still.frames(3)).toBe(0);
    expect(still.document.getElementById("play")?.textContent).toBe("Play");
    const moving = boot(html, { reducedMotion: false });
    expect(moving.frames(3)).toBeGreaterThan(0);
    expect(moving.document.getElementById("play")?.textContent).toBe("Pause");
  });

  it("each op changes the page exactly when it should", () => {
    // pointerup never redraws; ops marked `still` (cancels, paused frames, ignored input) must not.
    const wrong: string[] = [];
    const all = (Object.keys(VIEWPORTS) as (keyof typeof VIEWPORTS)[]).flatMap((vp) =>
      scenarios(vp),
    );
    for (const sc of [...all, ...boundaryScenarios()]) {
      const t = playPage(html, sc).snaps.map((s) => json(s));
      sc.ops.forEach((op, i) => {
        const same = t[i + 1] === t[i];
        const up = op.op === "pointer" && op.type === "pointerup";
        if (up) return;
        if (same !== Boolean(op.still))
          wrong.push(`${sc.id}:${i + 1}:${op.op}${same ? " (no change)" : " (changed)"}`);
      });
    }
    expect(wrong).toEqual([]);
  }, 300_000);

  it("narrow branches flip at the boundary widths", () => {
    const b = Object.fromEntries(
      boundaryScenarios().map((s) => [s.id, json(playPage(html, s).snaps.at(-1))]),
    );
    for (const [lo, hi] of [
      ["width-hero-619", "width-hero-620"],
      ["width-rad-459", "width-rad-460"],
      ["width-tay-460", "width-tay-461"],
      ["width-fan-699", "width-fan-700"],
    ] as const)
      expect(b[lo]).not.toBe(b[hi]);
  });

  it("goldens catch a one-character change to a figure label", () => {
    const sc = scenarios("desktop").find((s) => s.id === "tangent@desktop");
    if (!sc) throw new Error("no tangent scenario");
    const hashes = (src: string) =>
      playPage(src, sc).snaps.map((n) =>
        createHash("sha256")
          .update(quantizeText(JSON.stringify(n)))
          .digest("hex")
          .slice(0, 16),
      );
    const stored = JSON.parse(readFileSync(resolve(root, "test/golden/page/tangent.json"), "utf8"));
    expect(hashes(html)).toEqual(stored.desktop.hashes);
    expect(hashes(html.replace("'tan θ = '", "'tan θ= '"))).not.toEqual(stored.desktop.hashes);
  });

  it("exposes legacy internals from an in-memory copy", () => {
    const L = loadLegacyInternals();
    expect(L.f(-0.0001)).toBe("0.00");
    expect(L.f(-1.5, 1)).toBe("−1.5");
    expect(L.poly(1, 0.3)).toBe(0.3);
    expect(L.C.r).toBe("var(--red)");
  });

  it("quantizes long decimals to 9 significant digits and leaves short ones as written", () => {
    expect(quantizeText('"0.1362348330220434 12 -3.5 0.50 1.000"')).toBe(
      '"0.136234833 12 -3.5 0.50 1.000"',
    );
  });

  it("snaps range values as a browser does", () => {
    expect(snapRange("1.542", "0", "2.5", "0.01")).toBe("1.54");
    expect(snapRange("1.545", "0", "2.5", "0.01")).toBe("1.55");
    expect(snapRange("6.283185307179586", "0", "6.2832", "0.01")).toBe("6.28");
    expect(snapRange("0.0752", "0.01", "2.5", "0.01")).toBe("0.08");
    expect(snapRange("68.7549", "0", "360", "0.5")).toBe("69");
    expect(snapRange("68.6", "0", "360", "0.5")).toBe("68.5");
    expect(snapRange("-5", "-3.14", "3.14", "0.01")).toBe("-3.14");
    expect(snapRange("50", "0", "360", "0.5")).toBe("50");
  });

  it("legacy's Close the gap stalls at h = 0.08 once values snap", () => {
    const page = boot(html, { reducedMotion: false });
    page.document.getElementById("play")?.click();
    page.flushFrames();
    page.document.getElementById("shrink")?.click();
    page.frames(400);
    const gh = page.document.getElementById("gh") as HTMLInputElement;
    expect(gh.value).toBe("0.08");
    expect(page.frames(1)).toBe(1);
    expect(gh.value).toBe("0.08");
  });
});
