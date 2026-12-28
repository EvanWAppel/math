// @vitest-environment node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { root } from "./helpers/paths";
import { tsPageHtml } from "./helpers/tsPage";
import { legacyHtml } from "./oracle/legacySource";

const index = readFileSync(resolve(root, "index.html"), "utf8");
const body = (h: string, end: string) => h.slice(h.indexOf("<body>") + 6, h.indexOf(end));

describe("index.html", () => {
  it("carries legacy's body verbatim, with the two static styles as classes (D-003)", () => {
    const want = body(legacyHtml(), "<script>{")
      .replace('<div class="btns" style="margin-top:36px">', '<div class="btns mt-36">')
      .replace('<p style="margin-top:20px">', '<p class="mt-20">');
    expect(body(index, "</body>")).toBe(want);
  });

  it("has no inline style, inline script or event-handler attribute", () => {
    expect(index).not.toMatch(/\sstyle=/);
    expect(index).not.toMatch(/<script(?![^>]*\bsrc=)/);
    expect(index).not.toMatch(/\son[a-z]+=/);
  });

  it("drops the artifact runtime hooks (D-006)", () => {
    expect(index).not.toMatch(/claude/);
  });

  it("the page under test is the TS bundle, not legacy's script", async () => {
    const ts = await tsPageHtml();
    expect(ts).not.toContain("<script>{");
    expect(ts).toContain("renderQuestions");
    expect(ts).not.toContain("claude");
  }, 60_000);
});
