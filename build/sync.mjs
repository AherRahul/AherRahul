/**
 * Pull the profile content and pictures in, so the build runs on its own.
 *
 *   data/profile.json, data/content.json  copied from the portfolio as they are
 *   art/portrait.webp                     the card photo, cropped and graded
 *
 * The photo is WebP, cut to 1.5x the size it is drawn at, because the build
 * base64-inlines it and it is a large share of the card's bytes. Static
 * overlays (tint, vignette, fades) are baked in here: drawn live in the SVG
 * they would be re-painted on every animation frame.
 *
 * Usage: npm run sync   (PORTFOLIO_DIR=... to read another checkout)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { PORTFOLIO_DIR, PORTRAIT } from './config.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const portfolio = path.resolve(root, process.env.PORTFOLIO_DIR || PORTFOLIO_DIR);
const out = (...p) => path.join(root, ...p);
const written = new Set(); // art files made by this run; older ones are removed at the end

fs.mkdirSync(out('data'), { recursive: true });
fs.mkdirSync(out('art'), { recursive: true });

// The panel colour and the portfolio's accents.
const BG = '#0a0a0c';
const INDIGO = '#6366f1';
const PINK = '#f472b6';

const save = async (img, name, quality) => {
  await img.webp({ quality, effort: 6 }).toFile(out('art', name));
  written.add(name);
  console.log('art/' + name);
};

// 1. Content.
for (const f of ['profile.json', 'content.json']) {
  fs.copyFileSync(path.join(portfolio, 'data', f), out('data', f));
  console.log('data/' + f);
}

// 2. Portrait: the frame is 340 x 440, saved at 1.5x (510 x 660).
{
  const W = 510;
  const H = 660;
  const k = W / 340; // frame px -> saved px
  const f = PORTRAIT.face;
  const fx = ((f.x + f.w / 2) * k) / W; // face centre, 0..1
  const fy = ((f.y + f.h / 2) * k) / H;
  // The office background is bright: pull it down to the panel's black
  // around the person, darken the ceiling lights, add an indigo/pink wash,
  // and fade the bottom for the name plate.
  const overlay = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>
    <radialGradient id="v" cx="${fx}" cy="${fy + 0.22}" r=".78" gradientTransform="translate(${fx} ${fy + 0.22}) scale(1 1.15) translate(${-fx} ${-fy - 0.22})">
      <stop offset=".25" stop-color="${BG}" stop-opacity="0"/><stop offset=".62" stop-color="${BG}" stop-opacity=".5"/><stop offset="1" stop-color="${BG}" stop-opacity=".93"/></radialGradient>
    <linearGradient id="top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${BG}" stop-opacity=".7"/><stop offset=".3" stop-color="${BG}" stop-opacity="0"/></linearGradient>
    <linearGradient id="wash" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${INDIGO}" stop-opacity=".24"/><stop offset=".45" stop-color="${INDIGO}" stop-opacity="0"/><stop offset=".6" stop-color="${PINK}" stop-opacity="0"/><stop offset="1" stop-color="${PINK}" stop-opacity=".2"/></linearGradient>
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset=".62" stop-color="${BG}" stop-opacity="0"/><stop offset=".82" stop-color="${BG}" stop-opacity=".78"/><stop offset="1" stop-color="${BG}" stop-opacity=".96"/></linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#v)"/><rect width="${W}" height="${H}" fill="url(#top)"/>
  <rect width="${W}" height="${H}" fill="url(#wash)"/><rect width="${W}" height="${H}" fill="url(#fade)"/></svg>`;
  const img = sharp(out(PORTRAIT.file))
    .rotate()
    .extract(PORTRAIT.crop)
    .resize(W, H)
    .modulate({ brightness: 0.86, saturation: 0.9 })
    .linear(1.1, -12)
    .composite([{ input: Buffer.from(overlay) }]);
  await save(img, 'portrait.webp', 72);
}

// 3. Pictures from earlier runs that nothing uses now (the photo originals in art/source/ stay).
for (const f of fs.readdirSync(out('art'))) {
  const p = out('art', f);
  if (fs.statSync(p).isFile() && !written.has(f)) {
    fs.rmSync(p);
    console.log('removed art/' + f);
  }
}
