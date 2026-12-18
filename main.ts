// Deny Everything: The Cat on the Keyboard — make.fun entry.
// Zero dependencies, no network. Draws the one-frame picture in code
// (scene.ts on draw.ts primitives, encoded by png.ts) and writes it to
// $MAKEFUN_OUTPUT_DIR/entry.png (default /output/entry.png).
// 1024x1024 PNG, deterministic across runs.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { encodePng } from "./png.ts";
import { renderScene } from "./scene.ts";

const { width, height, rgb } = renderScene();
const png: Buffer = encodePng(width, height, rgb);

// Gate self-check (kit: whole PNG, at most 1 MiB, at most 1024x1024).
if (width > 1024 || height > 1024)
  throw new Error(`gate self-check failed: ${width}x${height} over 1024x1024`);
if (png.length > 1024 * 1024)
  throw new Error(`gate self-check failed: ${png.length} bytes over 1 MiB`);
if (png[0] !== 137 || png[1] !== 80 || png[2] !== 78 || png[3] !== 71)
  throw new Error("gate self-check failed: not a PNG signature");

const outDir: string = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.png"), png);

// Read-back self-check: the file on disk must be the PNG just encoded.
if (!readFileSync(join(outDir, "entry.png")).equals(png))
  throw new Error("gate self-check failed: written file differs from encoded PNG");

console.log(`wrote ${width}x${height} PNG (${png.length} bytes) to ${join(outDir, "entry.png")}`);
