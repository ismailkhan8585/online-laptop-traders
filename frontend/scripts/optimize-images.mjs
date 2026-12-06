#!/usr/bin/env node
// Converts PNG/JPEG images to optimised WebP (transparency is preserved).
//
// Usage (from frontend/):
//   npm run images:optimize                          -> every PNG/JPEG under public/ without an up-to-date .webp
//   npm run images:optimize -- public/hero/foo.png   -> only the given file(s)
//   npm run images:optimize -- --force               -> re-encode even if the .webp is newer
//
// Options (env vars): QUALITY (default 85), MAX_KB (default 250), MAX_WIDTH (default 2000)
// If the result is larger than MAX_KB, quality is lowered in steps of 5 (down to 60) until it fits.
// The original file is never modified; the .webp is written next to it.

import { readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC_DIR = path.join(ROOT, "public");
const QUALITY = Number(process.env.QUALITY ?? 85);
const MAX_KB = Number(process.env.MAX_KB ?? 250);
const MAX_WIDTH = Number(process.env.MAX_WIDTH ?? 2000);
const MIN_QUALITY = 60;
const SOURCE_EXT = /\.(png|jpe?g)$/i;

const args = process.argv.slice(2);
const force = args.includes("--force");
const explicitFiles = args.filter((a) => !a.startsWith("--")).map((f) => path.resolve(ROOT, f));

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (SOURCE_EXT.test(entry.name)) yield full;
  }
}

async function isUpToDate(src, out) {
  try {
    const [s, o] = await Promise.all([stat(src), stat(out)]);
    return o.mtimeMs >= s.mtimeMs;
  } catch {
    return false;
  }
}

const kb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;

async function optimize(src) {
  const out = src.replace(SOURCE_EXT, ".webp");
  const rel = path.relative(ROOT, src);
  if (!force && explicitFiles.length === 0 && (await isUpToDate(src, out))) {
    console.log(`skip  ${rel} (webp is up to date)`);
    return;
  }

  const meta = await sharp(src).metadata();
  const encode = (quality) =>
    sharp(src)
      .resize({ width: MAX_WIDTH, withoutEnlargement: true })
      .webp({ quality, alphaQuality: 90, effort: 6, smartSubsample: true })
      .toBuffer();

  let quality = QUALITY;
  let buffer = await encode(quality);
  while (buffer.length > MAX_KB * 1024 && quality > MIN_QUALITY) {
    quality -= 5;
    buffer = await encode(quality);
  }

  // Write the encoded bytes as-is (sharp(buffer).toFile() would re-encode at default quality).
  await writeFile(out, buffer);
  const { size: srcSize } = await stat(src);
  const fits = buffer.length <= MAX_KB * 1024 ? "" : `  WARNING: still over ${MAX_KB} KB`;
  console.log(
    `done  ${rel} -> ${path.relative(ROOT, out)}  ${meta.width}x${meta.height}  ${kb(srcSize)} -> ${kb(buffer.length)}  (q${quality}, alpha: ${meta.hasAlpha})${fits}`,
  );
}

const files = explicitFiles.length > 0 ? explicitFiles : await Array.fromAsync(walk(PUBLIC_DIR));
if (files.length === 0) console.log("No PNG/JPEG images found.");
for (const file of files) await optimize(file);
