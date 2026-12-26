// @vitest-environment node
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { JSDOM } from "jsdom";
import { build } from "vite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { root } from "./helpers/paths";

/** What `pnpm build` ships, built once into a temp dir. */
let out = "";
let doc: Document;
const files = (dir = out): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)],
  );
const text = (ext: RegExp) =>
  files()
    .filter((f) => ext.test(f))
    .map((f) => [f, readFileSync(f, "utf8")] as const);

beforeAll(async () => {
  out = mkdtempSync(join(tmpdir(), "math-dist-"));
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
  doc = new JSDOM(readFileSync(join(out, "index.html"), "utf8")).window.document;
}, 30_000);
afterAll(() => rmSync(out, { recursive: true, force: true }));

describe("CSP guard: the build needs nothing a strict CSP blocks (T-P04)", () => {
  it("has no inline scripts or style blocks", () => {
    for (const s of doc.querySelectorAll("script"))
      expect(s.getAttribute("src"), s.outerHTML).toBeTruthy();
    expect(doc.querySelectorAll("style")).toHaveLength(0);
  });

  it("has no style= or on*= attributes", () => {
    for (const el of doc.querySelectorAll("*"))
      for (const a of el.getAttributeNames()) {
        expect(a, el.outerHTML.slice(0, 80)).not.toBe("style");
        expect(a, el.outerHTML.slice(0, 80)).not.toMatch(/^on/);
      }
  });

  it("builds no inline styles or handlers at runtime either", () => {
    // The page writes figure SVG and quiz buttons with innerHTML; a CSP would block style= there.
    for (const [f, t] of text(/\.js$/)) {
      expect(t, f).not.toMatch(/style=/);
      expect(t, f).not.toMatch(/\son[a-z]+=/);
      expect(t, f).not.toMatch(/setAttribute\(\s*["']style/);
    }
  });

  it("inlines no data: URLs and loads nothing third-party", () => {
    for (const [f, t] of text(/\.(html|css|js)$/)) {
      expect(t, f).not.toMatch(/data:/);
      expect(t, f).not.toMatch(/fonts\.(googleapis|gstatic)\.com/);
    }
  });
});

/** Built CSS with whitespace around punctuation removed, so rules match on one line. */
const tightCss = () =>
  text(/\.css$/)
    .map(([, t]) => t)
    .join("")
    .replace(/\s*([{};:,])\s*/g, "$1");

describe("launch polish", () => {
  it("self-hosts the three families in the faces the page uses (T-P01, D-008)", () => {
    const faces = [...tightCss().matchAll(/@font-face\{([^}]*)\}/g)].map((m) => m[1] ?? "");
    const has = (family: string, style: string, weight: number) =>
      faces.some(
        (f) =>
          f.includes(`font-family:'${family}'`) &&
          f.includes(`font-style:${style}`) &&
          f.includes(`font-weight:${weight}`),
      );
    for (const w of [400, 500, 600]) expect(has("Jost", "normal", w), `Jost ${w}`).toBe(true);
    expect(has("STIX Two Text", "normal", 400)).toBe(true);
    expect(has("STIX Two Text", "italic", 400)).toBe(true);
    expect(has("STIX Two Text", "normal", 600)).toBe(true);
    // Legacy's bold italic is synthesized; no 600 italic face is added (D-008).
    expect(has("STIX Two Text", "italic", 600)).toBe(false);
    expect(has("STIX Two Math", "normal", 400)).toBe(true);
    for (const f of faces) expect(f).toMatch(/url\(\/assets\/[^)]+\.woff2\)/);
    expect(files().filter((f) => f.endsWith(".woff2")).length).toBeGreaterThan(0);
  });

  it("covers every non-ASCII character the page shows with a self-hosted face", () => {
    // Checked against all faces together, not per family: Jost has no Greek, so θ and π in SVG
    // labels fall back down the --sans stack, exactly as with legacy's Google-hosted Jost.
    const ranges = [...tightCss().matchAll(/@font-face\{[^}]*unicode-range:([^;}]+)/g)].flatMap(
      (m) =>
        (m[1] ?? "").split(",").map((r) => {
          const [a, b] = r.trim().replace(/^U\+/i, "").split("-");
          return [Number.parseInt(a ?? "", 16), Number.parseInt(b ?? a ?? "", 16)] as const;
        }),
    );
    const page =
      readFileSync(join(root, "index.html"), "utf8") +
      readFileSync(join(root, "src/quiz.ts"), "utf8");
    const figures = readdirSync(join(root, "src/figures")).map((f) =>
      readFileSync(join(root, "src/figures", f), "utf8"),
    );
    const chars = new Set(
      [...[page, ...figures].join("")].filter((c) => (c.codePointAt(0) ?? 0) > 127),
    );
    const missing = [...chars].filter((c) => {
      const cp = c.codePointAt(0) ?? 0;
      return !ranges.some(([a, b]) => cp >= a && cp <= b);
    });
    expect(missing).toEqual([]);
  });

  it("carries a description, social meta and a favicon (T-P02)", () => {
    const meta = (k: string) =>
      doc.querySelector(`meta[name="${k}"], meta[property="${k}"]`)?.getAttribute("content");
    expect(meta("description")).toMatch(/trigonometry and calculus/i);
    expect(meta("og:title")).toBe("Trigonometry and calculus, drawn from one circle");
    expect(meta("og:url")).toBe("https://math.evanappel.me/");
    expect(meta("og:image")).toBe("https://math.evanappel.me/og.png");
    expect(meta("twitter:card")).toBe("summary_large_image");
    expect(doc.querySelector('link[rel="icon"]')?.getAttribute("href")).toBe("/favicon.svg");
    expect(existsSync(join(out, "favicon.svg"))).toBe(true);
  });

  it("ships a 1200×630 og.png", () => {
    const png = readFileSync(join(out, "og.png"));
    expect(png.subarray(1, 4).toString()).toBe("PNG");
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toStrictEqual([1200, 630]);
  });

  it("ships strict security headers (T-P03)", () => {
    const headers = readFileSync(join(out, "_headers"), "utf8");
    // Parse into rules: a header only counts if it sits indented under its path line.
    const rules = new Map<string, string[]>();
    let path = "";
    for (const line of headers.split("\n")) {
      if (!line.trim() || line.startsWith("#")) continue;
      if (/^\s/.test(line)) rules.get(path)?.push(line.trim());
      else {
        path = line.trim();
        rules.set(path, []);
      }
    }
    const all = rules.get("/*") ?? [];
    const csp = all.find((h) => h.startsWith("Content-Security-Policy: "))?.slice(25) ?? "";
    expect(csp).not.toMatch(/unsafe-/);
    expect(csp).toContain("default-src 'none'");
    expect(csp).toContain("script-src 'self' https://static.cloudflareinsights.com;");
    // The zone-injected beacon reports to same-origin /cdn-cgi/rum.
    expect(csp).toContain("connect-src 'self';");
    for (const d of [
      "style-src 'self'",
      "font-src 'self'",
      "img-src 'self'",
      "frame-ancestors 'none'",
    ])
      expect(csp).toContain(d);
    expect([...rules.values()].flat().join("\n")).not.toMatch(/no-transform/);
    expect(rules.get("/assets/*")).toStrictEqual([
      "Cache-Control: public, max-age=31536000, immutable",
    ]);
    for (const h of [
      "Strict-Transport-Security: max-age=31536000; includeSubDomains",
      "Cross-Origin-Opener-Policy: same-origin",
      "X-Content-Type-Options: nosniff",
      "Referrer-Policy: strict-origin-when-cross-origin",
    ])
      expect(all).toContain(h);
  });
});
