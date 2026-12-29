// @vitest-environment node
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build } from "vite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { root } from "./helpers/paths";
import { legacyHtml } from "./oracle/legacySource";
import { playPage } from "./oracle/playPage";
import { scenarios } from "./oracle/scenarios";

// The goldens run a lib-mode IIFE bundle; this plays the minified bundle `pnpm build` ships,
// inlined as a classic script, so a difference between the two builds can't hide.
let out = "";
let shipped = "";
beforeAll(async () => {
  out = mkdtempSync(join(tmpdir(), "math-shipped-"));
  const env = process.env.NODE_ENV;
  process.env.NODE_ENV = "production";
  try {
    await build({
      root,
      mode: "production",
      logLevel: "silent",
      build: { outDir: out, emptyOutDir: true },
    });
  } finally {
    process.env.NODE_ENV = env;
  }
  const js = readdirSync(join(out, "assets")).filter((f) => f.endsWith(".js"));
  expect(js).toHaveLength(1);
  const code = readFileSync(join(out, "assets", js[0] ?? ""), "utf8");
  expect(code).not.toMatch(/^\s*(import|export)\b/m);
  const html = readFileSync(join(out, "index.html"), "utf8").replace(
    /<script type="module"[^>]*><\/script>\s*/,
    "",
  );
  shipped = html.replace(
    "</body>",
    `<script>${code.replaceAll("</script", "<\\/script")}</script>\n</body>`,
  );
}, 60_000);
afterAll(() => rmSync(out, { recursive: true, force: true }));

describe("the shipped bundle in lockstep with legacy", () => {
  it("every desktop scenario", () => {
    const legacy = legacyHtml();
    const bad = scenarios("desktop")
      .filter((sc) => !sc.fixedBy)
      .filter(
        (sc) =>
          JSON.stringify(playPage(legacy, sc).snaps) !==
          JSON.stringify(playPage(shipped, sc).snaps),
      );
    expect(bad.map((s) => s.id)).toEqual([]);
  }, 300_000);
});
