#!/usr/bin/env node
/**
 * Turn client/stock photos into fast, sharp web images.
 * For each .jpg/.jpeg/.png in <in-dir> it writes AVIF + WebP copies at several
 * widths into <out-dir>, never upscaling, and prints a ready <picture> snippet
 * with width/height set (no layout jumps). Local only: nothing is uploaded.
 *
 *   node optimize-images.mjs <in-dir> <out-dir> [--widths 640,1080,1600,2200] [--quality 62]
 *
 * One-time install (outside the repo):
 *   npm i --prefix ~/.cache/creativity-qa sharp@0.34.5
 */
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { createRequire } from "node:module";

const argv = process.argv.slice(2);
const arg = (n, d) => { const i = argv.indexOf(n); return i > -1 && argv[i + 1] ? argv[i + 1] : d; };
const [inDir, outDir] = argv.filter((a, i) => !a.startsWith("--") && !argv[i - 1]?.startsWith("--"));
if (!inDir || !outDir) { console.error("usage: node optimize-images.mjs <in-dir> <out-dir> [--widths 640,1080,1600,2200] [--quality 62]"); process.exit(2); }
const deps = process.env.QA_DEPS || path.join(os.homedir(), ".cache", "creativity-qa");
let sharp;
try { sharp = createRequire(path.join(deps, "package.json"))("sharp"); }
catch { console.error(`sharp not found. Run once:\n  npm i --prefix ${deps} sharp@0.34.5`); process.exit(1); }

const widths = arg("--widths", "640,1080,1600,2200").split(",").map(Number);
const q = Number(arg("--quality", "62"));
fs.mkdirSync(outDir, { recursive: true });
let before = 0, after = 0;
for (const file of fs.readdirSync(inDir).filter((f) => /\.(jpe?g|png)$/i.test(f))) {
  const src = path.join(inDir, file);
  const name = path.parse(file).name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const img = sharp(src).rotate(); // respect phone EXIF rotation, then strip metadata (GPS etc.)
  const { width: W, height: H } = await img.metadata();
  before += fs.statSync(src).size;
  const ws = [...new Set(widths.filter((w) => w < W).concat(Math.min(W, Math.max(...widths))))].sort((a, b) => a - b);
  for (const w of ws) {
    for (const [fmt, opts] of [["avif", { quality: q - 12, effort: 5 }], ["webp", { quality: q + 10 }]]) {
      const out = path.join(outDir, `${name}-${w}.${fmt}`);
      await sharp(src).rotate().resize({ width: w }).toFormat(fmt, opts).toFile(out);
      after += fmt === "avif" ? fs.statSync(out).size : 0;
    }
  }
  const h = Math.round((H / W) * ws.at(-1));
  const set = (fmt) => ws.map((w) => `${name}-${w}.${fmt} ${w}w`).join(", ");
  console.log(`\n<!-- ${file} (${W}x${H}) -->
<picture>
  <source type="image/avif" srcset="${set("avif")}" sizes="100vw">
  <source type="image/webp" srcset="${set("webp")}" sizes="100vw">
  <img src="${name}-${ws.at(-1)}.webp" width="${ws.at(-1)}" height="${h}" alt="DESCRIBE THE PHOTO" loading="lazy" decoding="async">
</picture>`);
}
console.log(`\nOriginals ${(before / 1048576).toFixed(1)} MB -> all AVIF sizes together ${(after / 1048576).toFixed(1)} MB.`);
console.log(`Hero image: drop loading="lazy", add fetchpriority="high". Fix "sizes" to the real layout width.`);
