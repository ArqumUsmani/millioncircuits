#!/usr/bin/env node
// Million Circuits logo exports from Assets/Logo.jpeg.
// The design is never changed: pixels are only keyed, cropped and resized.
//
//   node scripts/logo.mjs [--preview <dir>]
//
// Keying is colour-to-alpha against the sampled background, not a threshold:
// every pixel is treated as (logo colour × alpha) over the off-white paper, and
// both are recovered. Soft glows come out as semi-transparent blue, so there is
// no white halo on any background. JPEG noise in the paper (≤ 5 levels) is
// ramped to zero so the canvas is truly transparent.
import sharp from "sharp";
import pngToIco from "png-to-ico";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const SRC = "Assets/Logo.jpeg";
const NOISE_LO = 5; // ≤ this distance from the paper = background
const NOISE_HI = 14; // ramp alpha in over this range
const PAPER = { r: 0xf5, g: 0xf8, b: 0xfc }; // brand paper, for opaque icons only

const { data, info } = await sharp(SRC).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width;
const H = info.height;

// 1. Sample the background from a frame 24px deep around the edge (median per channel).
const samples = [[], [], []];
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    if (x > 24 && x < W - 24 && y > 24 && y < H - 24) continue;
    const i = (y * W + x) * 3;
    for (let c = 0; c < 3; c++) samples[c].push(data[i + c]);
  }
const BG = samples.map((s) => s.sort((a, b) => a - b)[s.length >> 1]);

// 2. Colour-to-alpha.
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const rgba = Buffer.alloc(W * H * 4);
for (let p = 0; p < W * H; p++) {
  const i = p * 3;
  const c = [data[i], data[i + 1], data[i + 2]];
  // Alpha needed to explain the pixel as colour over BG (logo is darker than paper).
  let a = 0;
  let d = 0;
  for (let k = 0; k < 3; k++) {
    const diff = Math.max(0, BG[k] - c[k]);
    d = Math.max(d, diff);
    a = Math.max(a, diff / BG[k]);
  }
  a *= smooth(NOISE_LO, NOISE_HI, d);
  const o = p * 4;
  if (a <= 0) {
    rgba.writeUInt32BE(0, o);
    continue;
  }
  for (let k = 0; k < 3; k++) {
    const v = (c[k] - (1 - a) * BG[k]) / a; // un-composite from the paper
    rgba[o + k] = Math.round(Math.min(255, Math.max(0, v)));
  }
  rgba[o + 3] = Math.round(a * 255);
}

// 2b. Inside the M, the light traces and node glows are part of the artwork, not
// paper showing through: keying them would punch holes in the mark on dark or
// coloured backgrounds. So everything the mark's outline encloses stays opaque,
// in its original colour. "Outside" = flood fill from the image edge through
// pixels close to the paper (distance < SOLID). The fill stays 2px clear of the
// outline so its anti-aliased edge keeps its keyed alpha. Letter counters in the
// wordmark (O, R) are holes, so this only runs over the mark's columns.
const SOLID = 72;
const outside = new Uint8Array(W * H);
const dist = (p) => {
  const i = p * 3;
  return Math.max(BG[0] - data[i], BG[1] - data[i + 1], BG[2] - data[i + 2]);
};
{
  const stack = [];
  for (let x = 0; x < W; x++) stack.push(x, (H - 1) * W + x);
  for (let y = 0; y < H; y++) stack.push(y * W, y * W + W - 1);
  while (stack.length) {
    const p = stack.pop();
    if (outside[p] || dist(p) >= SOLID) continue;
    outside[p] = 1;
    const x = p % W;
    if (x > 0) stack.push(p - 1);
    if (x < W - 1) stack.push(p + 1);
    if (p >= W) stack.push(p - W);
    if (p < W * (H - 1)) stack.push(p + W);
  }
}
const nearOutside = (p, r) => {
  const x0 = p % W;
  const y0 = (p / W) | 0;
  for (let dy = -r; dy <= r; dy++)
    for (let dx = -r; dx <= r; dx++) {
      const x = x0 + dx;
      const y = y0 + dy;
      if (x >= 0 && x < W && y >= 0 && y < H && outside[y * W + x]) return true;
    }
  return false;
};
// The wordmark starts after the first ≥ 8px empty column run past the mark.
const inkCol = (x) => {
  for (let y = 0; y < H; y++) if (rgba[(y * W + x) * 4 + 3] > 0) return true;
  return false;
};
let markL = 0;
while (markL < W && !inkCol(markL)) markL++;
let markR = markL;
for (let x = markL, empty = 0; x < W; x++) {
  if (inkCol(x)) {
    empty = 0;
    markR = x;
  } else if (++empty >= 8) break;
}
for (let y = 0; y < H; y++)
  for (let x = markL; x <= markR; x++) {
    const p = y * W + x;
    if (outside[p] || nearOutside(p, 2)) continue;
    const o = p * 4;
    const i = p * 3;
    rgba[o] = data[i];
    rgba[o + 1] = data[i + 1];
    rgba[o + 2] = data[i + 2];
    rgba[o + 3] = 255;
  }

// 3. Tight bounds (any visible alpha), overall and for the mark (left of the wordmark gap).
const bounds = (x0, x1) => {
  let l = W, t = H, r = -1, b = -1;
  for (let y = 0; y < H; y++)
    for (let x = x0; x <= x1; x++)
      if (rgba[(y * W + x) * 4 + 3] > 0) {
        if (x < l) l = x;
        if (x > r) r = x;
        if (y < t) t = y;
        if (y > b) b = y;
      }
  return { left: l, top: t, width: r - l + 1, height: b - t + 1 };
};
const all = bounds(0, W - 1);
const mark = bounds(markL, markR);

const keyed = () => sharp(rgba, { raw: { width: W, height: H, channels: 4 } });
const png = (s) => s.png({ compressionLevel: 9, adaptiveFiltering: true });
const resize = (w, h) => ({ width: w, height: h, fit: "contain", kernel: "lanczos3", background: { r: 0, g: 0, b: 0, alpha: 0 } });

await mkdir("public/brand", { recursive: true });
await mkdir("app", { recursive: true });

// Full logo: native resolution is the 2x asset, half of it is 1x.
const full = await png(keyed().extract(all)).toBuffer();
await writeFile("public/brand/logo.png", full);
await png(sharp(full).resize(Math.round(all.width / 2), null, { kernel: "lanczos3" })).toFile("public/brand/logo@1x.png");

// Mark alone.
const markBuf = await png(keyed().extract(mark)).toBuffer();
await writeFile("public/brand/logo-mark.png", markBuf);
await png(sharp(markBuf).resize(resize(512, 512))).toFile("public/brand/logo-mark-512.png");
// The nav's 32px logo disc shows the mark 22px wide: a 2x file, so no image optimiser is needed.
await png(sharp(markBuf).resize(44, null, { kernel: "lanczos3" })).toFile("public/brand/logo-mark-44.png");
// The hero scanner's tile shows the mark 48px wide: a 2x file.
await png(sharp(markBuf).resize(96, null, { kernel: "lanczos3" })).toFile("public/brand/logo-mark-96.png");
// The nav shows the full logo 32px tall (143 wide): a 2x file, 64px tall.
await png(sharp(full).resize(null, 64, { kernel: "lanczos3" })).toFile("public/brand/logo-nav.png");

// Padded-square icons. `fill` = fraction of the square the mark's long side takes.
const square = async (size, fill, bg) => {
  const inner = Math.round(size * fill);
  const m = await sharp(markBuf).resize(resize(inner, inner)).toBuffer();
  return png(
    sharp({ create: { width: size, height: size, channels: 4, background: bg ?? { r: 0, g: 0, b: 0, alpha: 0 } } }).composite([{ input: m, gravity: "centre" }]),
  ).toBuffer();
};
const ico = await pngToIco(await Promise.all([16, 32, 48].map((s) => square(s, 0.94))));
await writeFile("app/favicon.ico", ico);
await writeFile("app/icon.png", await square(512, 0.86));
// Home-screen icons are shown on arbitrary wallpapers: opaque paper behind the mark.
await writeFile("public/icon-192.png", await square(192, 0.72, { ...PAPER, alpha: 1 }));
await writeFile("app/apple-icon.png", await square(180, 0.72, { ...PAPER, alpha: 1 }));

console.log(`background ${BG.join(",")}  logo ${all.width}×${all.height}  mark ${mark.width}×${mark.height} (x ${mark.left}–${mark.left + mark.width - 1})`);

// Optional previews: the keyed logo over paper, dark board and a checkerboard.
const pi = process.argv.indexOf("--preview");
if (pi > 0) {
  const dir = process.argv[pi + 1];
  await mkdir(dir, { recursive: true });
  const pad = 48;
  const w = all.width + pad * 2;
  const h = all.height + pad * 2;
  const checker = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><pattern id="p" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#fff"/><rect width="8" height="8" fill="#ccc"/><rect x="8" y="8" width="8" height="8" fill="#ccc"/></pattern></defs><rect width="100%" height="100%" fill="url(#p)"/></svg>`,
  );
  const panels = [];
  for (const bg of ["#F5F8FC", "#061A33", "#ff00ff", null]) {
    const base = bg ? sharp({ create: { width: w, height: h, channels: 4, background: bg } }) : sharp(checker);
    panels.push(await base.composite([{ input: full, left: pad, top: pad }]).png().toBuffer());
  }
  await sharp({ create: { width: w, height: h * panels.length, channels: 4, background: "#fff" } })
    .composite(panels.map((input, i) => ({ input, left: 0, top: i * h })))
    .png()
    .toFile(path.join(dir, "logo-preview.png"));
  console.log(`preview → ${path.join(dir, "logo-preview.png")}`);
}
