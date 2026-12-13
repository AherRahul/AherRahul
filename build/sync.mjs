/**
 * Pull the profile content and pictures in, so the build runs on its own.
 *
 *   data/profile.json, data/content.json  copied from the portfolio as they are
 *   art/portrait.jpg                      the hero photo, cropped and graded
 *   art/project-<name>.jpg                one thumbnail per portfolio project
 *   art/algoinsight.jpg                   the AlgoInsight home page, for its panel
 *
 * data/algoinsight.json is not copied from anywhere: it is kept by hand.
 *
 * The pictures are cut to 1.5-2x the size they are drawn at, because the
 * build base64-inlines them. Their static overlays (tint, vignette, fade,
 * scanlines) are baked in here: drawn live in the SVG they would be re-painted
 * on every animation frame, since GitHub redraws the whole image each frame.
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

fs.mkdirSync(out('data'), { recursive: true });
fs.mkdirSync(out('art'), { recursive: true });

// The panel colour, and the HUD's two neon colours.
const BG = '#070b1a';
const CYAN = '#22e4ff';
const PINK = '#ff3d8b';

/** Horizontal scanlines as an SVG overlay: a dark line every `period` px. */
const scanlines = (w, h, period, line, alpha) =>
  `<pattern id="sl" width="${w}" height="${period}" patternUnits="userSpaceOnUse"><rect width="${w}" height="${line}" fill="#000" opacity="${alpha}"/></pattern><rect width="${w}" height="${h}" fill="url(#sl)"/>`;

// 1. Content.
for (const f of ['profile.json', 'content.json']) {
  fs.copyFileSync(path.join(portfolio, 'data', f), out('data', f));
  console.log('data/' + f);
}
const profile = JSON.parse(fs.readFileSync(out('data', 'profile.json'), 'utf8'));

// 2. Portrait: the frame is 340 x 440, saved at 1.5x (510 x 660).
{
  const W = 510;
  const H = 660;
  const k = W / 340; // frame px -> saved px
  const f = PORTRAIT.face;
  const fx = ((f.x + f.w / 2) * k) / W; // face centre, 0..1
  const fy = ((f.y + f.h / 2) * k) / H;
  // The office background is bright: pull it down to the panel's navy around
  // the person, darken the ceiling lights, add the HUD's cyan/pink wash, fade
  // the bottom for the name plate, and lay scanlines over it all.
  const overlay = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>
    <radialGradient id="v" cx="${fx}" cy="${fy + 0.22}" r=".78" gradientTransform="translate(${fx} ${fy + 0.22}) scale(1 1.15) translate(${-fx} ${-fy - 0.22})">
      <stop offset=".25" stop-color="${BG}" stop-opacity="0"/><stop offset=".62" stop-color="${BG}" stop-opacity=".5"/><stop offset="1" stop-color="${BG}" stop-opacity=".93"/></radialGradient>
    <linearGradient id="top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${BG}" stop-opacity=".7"/><stop offset=".3" stop-color="${BG}" stop-opacity="0"/></linearGradient>
    <linearGradient id="wash" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${CYAN}" stop-opacity=".2"/><stop offset=".45" stop-color="${CYAN}" stop-opacity="0"/><stop offset=".6" stop-color="${PINK}" stop-opacity="0"/><stop offset="1" stop-color="${PINK}" stop-opacity=".28"/></linearGradient>
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset=".62" stop-color="${BG}" stop-opacity="0"/><stop offset=".82" stop-color="${BG}" stop-opacity=".78"/><stop offset="1" stop-color="${BG}" stop-opacity=".96"/></linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#v)"/><rect width="${W}" height="${H}" fill="url(#top)"/>
  <rect width="${W}" height="${H}" fill="url(#wash)"/><rect width="${W}" height="${H}" fill="url(#fade)"/>
  ${scanlines(W, H, 6, 3, 0.16)}</svg>`;
  await sharp(out(PORTRAIT.file))
    .rotate()
    .extract(PORTRAIT.crop)
    .resize(W, H)
    .modulate({ brightness: 0.86, saturation: 0.9 })
    .linear(1.1, -12)
    .composite([{ input: Buffer.from(overlay) }])
    .jpeg({ quality: 80, mozjpeg: true })
    .toFile(out('art', 'portrait.jpg'));
  console.log('art/portrait.jpg');
}

// 3. Project thumbnails: cards draw them 214 x 116, saved at 2x (428 x 232),
//    with the card's scanlines and bottom fade baked in.
{
  const W = 428;
  const H = 232;
  const overlay = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${BG}" stop-opacity=".12"/><stop offset=".5" stop-color="${BG}" stop-opacity=".12"/><stop offset="1" stop-color="${BG}" stop-opacity=".62"/></linearGradient>
  </defs><rect width="${W}" height="${H}" fill="url(#fade)"/>${scanlines(W, H, 8, 2.6, 0.14)}</svg>`;
  for (const pr of profile.projects) {
    const name = path.basename(pr.image, path.extname(pr.image)); // "project-artgenio"
    await sharp(path.join(portfolio, 'public', pr.image))
      .resize(W, H, { fit: 'cover', position: 'top' })
      .flatten({ background: BG })
      .composite([{ input: Buffer.from(overlay) }])
      .jpeg({ quality: 74, mozjpeg: true })
      .toFile(out('art', name + '.jpg'));
    console.log(`art/${name}.jpg`);
  }
}

// 4. AlgoInsight: a dark-mode screenshot of the live home page (1440 x 900 CSS
//    px, any pixel ratio), top 800 CSS px kept. The browser window in the
//    panel draws it 470 x 261; saved at 1.5x, with light scanlines baked in
//    and the bottom fading into the window, as if the page goes on below.
{
  const ai = JSON.parse(fs.readFileSync(out('data', 'algoinsight.json'), 'utf8'));
  const W = 705;
  const H = 392;
  const WINDOW = '#0a0e24'; // the browser window's fill in sections/algoinsight.mjs
  const src = sharp(out(ai.screenshot));
  const { width } = await src.metadata();
  const k = width / 1440; // device pixels per CSS px
  const overlay = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset=".72" stop-color="${WINDOW}" stop-opacity="0"/><stop offset=".97" stop-color="${WINDOW}" stop-opacity=".97"/></linearGradient>
  </defs><rect width="${W}" height="${H}" fill="url(#fade)"/>${scanlines(W, H, 5, 1.6, 0.12)}</svg>`;
  await src
    .extract({ left: 0, top: 0, width, height: Math.round(800 * k) })
    .resize(W, H)
    .composite([{ input: Buffer.from(overlay) }])
    .jpeg({ quality: 76, mozjpeg: true })
    .toFile(out('art', 'algoinsight.jpg'));
  console.log('art/algoinsight.jpg');
}
