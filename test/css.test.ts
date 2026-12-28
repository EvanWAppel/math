// @vitest-environment node
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { build } from "vite";
import { describe, expect, it } from "vitest";
import { root } from "./helpers/paths";
import { legacyHtml } from "./oracle/legacySource";
import { STYLE_CLASSES } from "./oracle/snapshot";

const legacyCss = (() => {
  const h = legacyHtml();
  return h.slice(h.indexOf("<style>") + 7, h.indexOf("</style>"));
})();
const ours = readFileSync(resolve(root, "src/styles.css"), "utf8");
const MARK = "\n/* ---- port additions: classes replacing legacy's inline styles (D-003) */\n";

describe("stylesheet", () => {
  it("is legacy's CSS verbatim, then only the replacement classes", () => {
    expect(ours.startsWith(legacyCss + MARK)).toBe(true);
  });

  it("gives each replacement class exactly the declaration it replaces", () => {
    const added = ours
      .slice(legacyCss.length + MARK.length)
      .trim()
      .split("\n");
    const want = Object.entries(STYLE_CLASSES).map(([decl, cls]) =>
      cls.startsWith("fill-") ? `:root svg text.${cls}{${decl}}` : `.${cls}{${decl}}`,
    );
    expect(added.sort()).toEqual(want.sort());
  });

  it("puts .mt-36 after .btns, since both are (0,1,0) and the later margin-top must win", () => {
    expect(ours.indexOf(".mt-36{")).toBeGreaterThan(ours.indexOf(".btns{"));
  });

  it("fill classes outrank every legacy rule that sets fill on svg text", () => {
    // Legacy's own text fills are `svg text` (0,0,2) and `.field svg text` (0,1,2); an inline
    // style beat both, so the class selector must too: `:root svg text.fill-x` is (0,2,2).
    const fills = [...legacyCss.matchAll(/([^{}]+)\{[^}]*\bfill:/g)].map((m) =>
      (m[1] ?? "").trim(),
    );
    expect(fills.filter((s) => /\btext\b/.test(s)).sort()).toEqual([".field svg text", "svg text"]);
  });

  it("ships unminified and unchanged through the build, after the font faces", async () => {
    const outDir = mkdtempSync(join(tmpdir(), "math-css-"));
    const env = process.env.NODE_ENV;
    process.env.NODE_ENV = "production";
    try {
      await build({
        root,
        mode: "production",
        logLevel: "silent",
        build: { outDir, emptyOutDir: true },
      });
      const css = readdirSync(join(outDir, "assets")).filter((f) => f.endsWith(".css"));
      expect(css).toHaveLength(1);
      // The self-hosted @font-face rules (D-008) come first, then our sheet unchanged.
      const built = readFileSync(join(outDir, "assets", css[0] ?? ""), "utf8").trim();
      expect(built.endsWith(ours.trim())).toBe(true);
      expect(built.slice(0, built.length - ours.trim().length)).toMatch(
        /^((\/\*[^*]*\*\/|@font-face\s*\{[^}]*\})\s*)+$/,
      );
    } finally {
      process.env.NODE_ENV = env;
      rmSync(outDir, { recursive: true, force: true });
    }
  }, 30_000);
});
