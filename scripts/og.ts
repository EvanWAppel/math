// Renders public/og.png (1200×630) from a hand-written SVG of the hero. Run: node scripts/og.ts
import { writeFileSync } from "node:fs";
import { Resvg } from "@resvg/resvg-js";

// The hero at 50°: unit circle, sine (red) and cosine (blue) legs, the waves they unroll into.
const R = 150,
  cx = 220,
  cy = 420,
  a = (50 * Math.PI) / 180,
  px = cx + R * Math.cos(a),
  py = cy - R * Math.sin(a),
  x0 = 430,
  x1 = 1150;
const wave = (fn: (t: number) => number) =>
  Array.from({ length: 161 }, (_, i) => {
    const t = (2 * Math.PI * i) / 160;
    return `${i ? "L" : "M"}${(x0 + ((x1 - x0) * t) / (2 * Math.PI)).toFixed(1)} ${(cy - R * fn(t)).toFixed(1)}`;
  }).join("");
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#ffc917"/>
  <text x="60" y="118" font-family="Futura, Century Gothic, Avenir, Helvetica Neue, Arial, sans-serif" font-weight="500" font-size="76" fill="#14130f">Trigonometry and calculus,</text>
  <text x="60" y="200" font-family="Futura, Century Gothic, Avenir, Helvetica Neue, Arial, sans-serif" font-weight="500" font-size="76" fill="#14130f">drawn from one circle</text>
  <circle cx="${cx}" cy="${cy}" r="${R}" fill="#fff"/>
  <polygon points="${cx},${cy} ${px.toFixed(1)},${cy} ${px.toFixed(1)},${py.toFixed(1)}" fill="#fff0b8"/>
  <line x1="${x0}" y1="${cy}" x2="${x1}" y2="${cy}" stroke="#14130f" stroke-width="2"/>
  <path d="${wave(Math.cos)}" fill="none" stroke="#0b55b5" stroke-width="5"/>
  <path d="${wave(Math.sin)}" fill="none" stroke="#d0261a" stroke-width="7"/>
  <line x1="${cx}" y1="${cy}" x2="${px.toFixed(1)}" y2="${cy}" stroke="#0b55b5" stroke-width="10"/>
  <line x1="${px.toFixed(1)}" y1="${cy}" x2="${px.toFixed(1)}" y2="${py.toFixed(1)}" stroke="#d0261a" stroke-width="10"/>
  <line x1="${cx}" y1="${cy}" x2="${px.toFixed(1)}" y2="${py.toFixed(1)}" stroke="#14130f" stroke-width="5"/>
  <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#14130f" stroke-width="4"/>
  <line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${(x0 + (x1 - x0) * (a / (2 * Math.PI))).toFixed(1)}" y2="${py.toFixed(1)}" stroke="#14130f" stroke-width="2" stroke-dasharray="4 7"/>
  <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="13" fill="#14130f"/>
</svg>`;
const png = new Resvg(svg, { font: { loadSystemFonts: true } }).render().asPng();
writeFileSync(new URL("../public/og.png", import.meta.url), png);
console.debug(`og.png: ${png.length} bytes`);
