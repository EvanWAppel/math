import { readFileSync } from "node:fs";
import { legacyPath } from "../helpers/paths";

/** The frozen artifact, as text. Never written (D-002). */
export function legacyHtml(): string {
  return readFileSync(legacyPath, "utf8");
}

/** The page's inline `<script>` bodies, in order. Legacy has exactly one, a bare block. */
export function legacyScripts(html = legacyHtml()): string[] {
  return [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1] ?? "");
}
