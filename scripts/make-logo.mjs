// Builds every web version of the logo from the ONE source file: public/brand/logo-original.jpg
// (white background, orange "LT" icon on top, navy "ONLINE", orange "LAPTOP TRADERS").
// Nothing is redrawn or retyped: every output is cut from the source pixels.
//
//   npm run logo:build
//
// Outputs (public/brand/): logo, logo-light, logo-icon, logo-horizontal, logo-horizontal-light (.png + .webp),
// logo-icon-192.png, og-image.png. Favicons (src/app/): icon.png, apple-icon.png, favicon.ico.
// The source file is only read, never written.
import { mkdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const SRC = path.join(ROOT, "public/brand/logo-original.jpg");
const BRAND = path.join(ROOT, "public/brand");
const APP = path.join(ROOT, "src/app");

// ---------------------------------------------------------------------------------------------
// 1. Remove the white background with soft (anti-aliased) edges.
//    The logo has only two ink colours on white. Every pixel is a blend: pixel = a * ink + (1 - a) * white.
//    For each pixel we find which ink it belongs to and its coverage `a`, then output the PURE ink colour
//    with alpha = a. Edges keep their smoothness but carry no white, so there is no halo on dark backgrounds.
// ---------------------------------------------------------------------------------------------
const { data: rgb, info } = await sharp(SRC).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width;
const H = info.height;
const N = W * H;

/** Median colour of the pixels that clearly belong to one ink (sampled from the file itself). */
function medianInk(test) {
  const rs = [], gs = [], bs = [];
  for (let i = 0; i < N; i++) {
    const r = rgb[i * 3], g = rgb[i * 3 + 1], b = rgb[i * 3 + 2];
    if (test(r, g, b)) { rs.push(r); gs.push(g); bs.push(b); }
  }
  const med = (a) => a.sort((x, y) => x - y)[a.length >> 1];
  return [med(rs), med(gs), med(bs)];
}
const ORANGE = medianInk((r, g, b) => r > 220 && g > 90 && g < 150 && b < 60);
const NAVY = medianInk((r, g, b) => r < 30 && g < 50 && b > 50 && b < 110);
const hex = (c) => "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase();
console.log(`ink colours sampled from the logo: orange ${hex(ORANGE)}, navy ${hex(NAVY)}`);

const INKS = [ORANGE, NAVY];
const alpha = new Float32Array(N); // coverage 0..1
const inkOf = new Uint8Array(N); // 0 = orange, 1 = navy
const LOW = 0.05; // JPEG noise in the white background
const HIGH = 0.93; // JPEG noise inside solid shapes
for (let i = 0; i < N; i++) {
  const p = [rgb[i * 3], rgb[i * 3 + 1], rgb[i * 3 + 2]];
  let best = Infinity;
  for (let k = 0; k < INKS.length; k++) {
    const d = INKS[k].map((c) => 255 - c); // white -> ink direction
    const q = p.map((c) => 255 - c); // white -> pixel
    const a = (q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2);
    const ac = Math.min(1, Math.max(0, a));
    const err = (q[0] - ac * d[0]) ** 2 + (q[1] - ac * d[1]) ** 2 + (q[2] - ac * d[2]) ** 2;
    if (err < best) { best = err; alpha[i] = ac; inkOf[i] = k; }
  }
  alpha[i] = Math.min(1, Math.max(0, (alpha[i] - LOW) / (HIGH - LOW)));
}

/** RGBA buffer of the whole logo. `navyAs` recolours the navy ink (e.g. white for the light version). */
function render(navyAs = NAVY) {
  const out = Buffer.alloc(N * 4);
  for (let i = 0; i < N; i++) {
    const c = inkOf[i] === 0 ? ORANGE : navyAs;
    out[i * 4] = c[0]; out[i * 4 + 1] = c[1]; out[i * 4 + 2] = c[2];
    out[i * 4 + 3] = Math.round(alpha[i] * 255);
  }
  return out;
}

// ---------------------------------------------------------------------------------------------
// 2. Find the three parts by scanning rows: icon, "ONLINE", "LAPTOP TRADERS".
// ---------------------------------------------------------------------------------------------
const rowHas = (y) => { for (let x = 0; x < W; x++) if (alpha[y * W + x] > 0.5) return true; return false; };
const bands = [];
for (let y = 0, start = -1; y <= H; y++) {
  const on = y < H && rowHas(y);
  if (on && start < 0) start = y;
  if (!on && start >= 0) { bands.push([start, y - 1]); start = -1; }
}
const parts = bands.filter(([a, b]) => b - a > 20); // ignore specks
if (parts.length !== 3) throw new Error(`expected 3 parts (icon, ONLINE, LAPTOP TRADERS), found ${parts.length}`);
/** Tight box of visible pixels between two rows. */
function box(y0, y1) {
  let x0 = W, x1 = -1, t = H, b = -1;
  for (let y = y0; y <= y1; y++) for (let x = 0; x < W; x++) {
    if (alpha[y * W + x] > 0.02) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); t = Math.min(t, y); b = Math.max(b, y); }
  }
  return { left: x0, top: t, width: x1 - x0 + 1, height: b - t + 1 };
}
const iconBox = box(...parts[0]);
const wordBox = box(parts[1][0], parts[2][1]);
const fullBox = box(parts[0][0], parts[2][1]);

// ---------------------------------------------------------------------------------------------
// 3. Helpers: crop + even transparent margin, horizontal layout, writers.
// ---------------------------------------------------------------------------------------------
const raw = (buf) => sharp(buf, { raw: { width: W, height: H, channels: 4 } });

/** Crop `b` out of the full-size RGBA buffer and add an even margin (fraction of the larger side). */
async function cropWithMargin(buf, b, margin, square = false) {
  const m = Math.round(Math.max(b.width, b.height) * margin);
  let w = b.width + 2 * m, h = b.height + 2 * m;
  if (square) w = h = Math.max(w, h);
  const piece = await raw(buf).extract(b).png().toBuffer();
  return sharp({ create: { width: w, height: h, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: piece, left: Math.round((w - b.width) / 2), top: Math.round((h - b.height) / 2) }])
    .png()
    .toBuffer();
}

/** Icon on the left, the two text lines (cut from the same image) on the right: for short bars like the header. */
async function horizontal(buf) {
  const icon = await raw(buf).extract(iconBox).png().toBuffer();
  // Text block is scaled to 80% of the icon height; gap = 14% of the icon height.
  const textH = Math.round(iconBox.height * 0.8);
  const text = await raw(buf).extract(wordBox).resize({ height: textH, kernel: "lanczos3" }).png().toBuffer();
  const textW = (await sharp(text).metadata()).width;
  const gap = Math.round(iconBox.height * 0.14);
  const m = Math.round(iconBox.height * 0.04);
  const w = m + iconBox.width + gap + textW + m;
  const h = m + iconBox.height + m;
  return sharp({ create: { width: w, height: h, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([
      { input: icon, left: m, top: m },
      { input: text, left: m + iconBox.width + gap, top: Math.round((h - textH) / 2) },
    ])
    .png()
    .toBuffer();
}

const written = [];
async function save(file, pipeline) {
  await pipeline.toFile(file);
  written.push(file);
}
/** Writes NAME.png and NAME.webp at the given size (export at 2x the size shown on the site). */
async function savePair(name, png, resize) {
  const pngFile = path.join(BRAND, `${name}.png`);
  await save(pngFile, sharp(png).resize({ ...resize, kernel: "lanczos3" }).png({ compressionLevel: 9, palette: true, quality: 100, dither: 0 }));
  // Lossless WebP made from the palette PNG: identical pixels, smaller than the PNG (lossy WebP blurs flat logo colours).
  await save(path.join(BRAND, `${name}.webp`), sharp(pngFile).webp({ lossless: true, effort: 6 }));
}

/** ICO file holding PNG images (supported by all current browsers and Windows Vista+). */
function ico(pngs) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(pngs.length, 4);
  const entries = [];
  let offset = 6 + 16 * pngs.length;
  for (const { size, data } of pngs) {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0); e.writeUInt8(size >= 256 ? 0 : size, 1);
    e.writeUInt8(0, 2); e.writeUInt8(0, 3); e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6);
    e.writeUInt32LE(data.length, 8); e.writeUInt32LE(offset, 12);
    entries.push(e); offset += data.length;
  }
  return Buffer.concat([header, ...entries, ...pngs.map((p) => p.data)]);
}

// ---------------------------------------------------------------------------------------------
// 4. Outputs. Display sizes on the site -> exported at 2x.
// ---------------------------------------------------------------------------------------------
await mkdir(BRAND, { recursive: true });
const dark = render(); // navy text: for white backgrounds
const light = render([255, 255, 255]); // white text: for blue / navy backgrounds

const full = await cropWithMargin(dark, fullBox, 0.03);
const fullLight = await cropWithMargin(light, fullBox, 0.03);
const icon = await cropWithMargin(dark, iconBox, 0.06, true);

// a) full stacked logo: 404 page shows it 180px wide -> 360px
await savePair("logo", full, { width: 360 });
// b) light stacked logo: footer shows it 140px wide -> 280px
await savePair("logo-light", fullLight, { width: 280 });
// c) icon only, square (manifest / install icon): 512px
await savePair("logo-icon", icon, { width: 512, height: 512 });
await save(path.join(BRAND, "logo-icon-192.png"), sharp(icon).resize(192, 192, { kernel: "lanczos3" }).png({ compressionLevel: 9 }));
// Horizontal (icon + text side by side) for short bars: header shows it 60px tall -> 120px
await savePair("logo-horizontal", await horizontal(dark), { height: 120 });
await savePair("logo-horizontal-light", await horizontal(light), { height: 120 });

// d) favicons (Next.js app icon file conventions in src/app)
await save(path.join(APP, "icon.png"), sharp(icon).resize(512, 512, { kernel: "lanczos3" }).png({ compressionLevel: 9, palette: true, quality: 100, dither: 0 }));
const appleInner = Math.round(180 * 0.8);
await save(
  path.join(APP, "apple-icon.png"),
  sharp({ create: { width: 180, height: 180, channels: 4, background: "#FFFFFF" } })
    .composite([{ input: await sharp(icon).resize(appleInner, appleInner, { kernel: "lanczos3" }).png().toBuffer(), gravity: "centre" }])
    .flatten({ background: "#FFFFFF" })
    .png({ compressionLevel: 9 }),
);
const icoPngs = [];
for (const size of [16, 32, 48]) {
  icoPngs.push({ size, data: await sharp(icon).resize(size, size, { kernel: "lanczos3" }).png({ compressionLevel: 9 }).toBuffer() });
}
await writeFile(path.join(APP, "favicon.ico"), ico(icoPngs));
written.push(path.join(APP, "favicon.ico"));

// e) Open Graph / Twitter preview: 1200x630, white, full logo centred
const ogLogo = await sharp(full).resize({ height: 500, kernel: "lanczos3" }).png().toBuffer();
await save(
  path.join(BRAND, "og-image.png"),
  sharp({ create: { width: 1200, height: 630, channels: 4, background: "#FFFFFF" } })
    .composite([{ input: ogLogo, gravity: "centre" }])
    .flatten({ background: "#FFFFFF" })
    .png({ compressionLevel: 9, palette: true, quality: 100, dither: 0 }),
);

for (const file of written) {
  const { size } = await stat(file);
  const meta = file.endsWith(".ico") ? { width: "16/32/48", height: "" } : await sharp(file).metadata();
  console.log(`${path.relative(ROOT, file).replaceAll("\\", "/").padEnd(40)} ${String(meta.width + (meta.height ? "x" + meta.height : "")).padEnd(10)} ${(size / 1024).toFixed(1)} KB`);
}
