import { beforeAll, describe, expect, it } from "vitest";
import { tsPageHtml } from "./helpers/tsPage";
import { legacyHtml } from "./oracle/legacySource";
import { boot, type Page } from "./oracle/page";

// D-011: legacy's Close the gap stalls at h = 0.08 once the slider snaps to its step; the port
// finishes at 0.01. Everything before the stall still matches legacy frame for frame.
let ts = "";
beforeAll(async () => {
  ts = await tsPageHtml();
}, 60_000);

const start = (html: string, gh?: string) => {
  const p = boot(html, { reducedMotion: false });
  p.document.getElementById("play")?.click();
  p.flushFrames();
  if (gh) {
    const el = p.document.getElementById("gh") as HTMLInputElement;
    el.value = gh;
    el.dispatchEvent(new p.window.Event("input", { bubbles: true }));
  }
  p.document.getElementById("shrink")?.click();
  return p;
};
const gh = (p: Page) => (p.document.getElementById("gh") as HTMLInputElement).value;

describe("Close the gap (D-011)", () => {
  it("finishes at h = 0.01 and stops requesting frames", () => {
    const p = start(ts);
    expect(p.flushFrames()).toBeLessThan(200);
    expect(gh(p)).toBe("0.01");
    expect(p.document.getElementById("oh")?.textContent).toBe("0.01");
    expect(p.frames(5)).toBe(0);
    expect(p.errors).toEqual([]);
  });

  it("matches legacy frame for frame until legacy stalls", () => {
    const a = start(legacyHtml()),
      b = start(ts);
    const seen: string[] = [];
    for (let i = 0; i < 400 && gh(a) !== seen.at(-1); i++) {
      seen.push(gh(a));
      expect(gh(b)).toBe(gh(a));
      a.frames(1);
      b.frames(1);
    }
    expect(gh(a)).toBe("0.08");
    expect(gh(b)).toBe("0.01");
  });

  it("restarts from 2.2 after finishing, since 0.01 < 0.1", () => {
    const p = start(ts);
    p.flushFrames();
    p.document.getElementById("shrink")?.click();
    expect(Number(gh(p))).toBeGreaterThan(2);
    p.flushFrames();
    expect(gh(p)).toBe("0.01");
  });

  it("still finishes when started from a small gap", () => {
    const p = start(ts, "0.12");
    p.flushFrames();
    expect(gh(p)).toBe("0.01");
  });
});
