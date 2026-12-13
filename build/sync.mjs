/**
 * Pull the profile content and pictures from the portfolio, so this repo can
 * build on its own afterwards.
 *
 *   data/profile.json, data/content.json  copied as they are
 *   art/portrait.jpg                      the hero photo, cropped to the person
 *   art/project-<name>.jpg                one thumbnail per project
 *
 * The pictures are cut down to 1.5-2x the size they are drawn at, because the
 * build base64-inlines them into the SVG (GitHub's <img> cannot load files).
 *
 * Usage: npm run sync   (PORTFOLIO_DIR=... to read another checkout)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { PORTFOLIO_DIR, PORTRAIT_CROP } from './config.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const portfolio = path.resolve(root, process.env.PORTFOLIO_DIR || PORTFOLIO_DIR);
const out = (...p) => path.join(root, ...p);

fs.mkdirSync(out('data'), { recursive: true });
fs.mkdirSync(out('art'), { recursive: true });

// 1. Content.
for (const f of ['profile.json', 'content.json']) {
  fs.copyFileSync(path.join(portfolio, 'data', f), out('data', f));
  console.log('data/' + f);
}
const profile = JSON.parse(fs.readFileSync(out('data', 'profile.json'), 'utf8'));

// The panel colour behind the photos, so transparent edges blend in.
const BG = '#070b1a';

// 2. Portrait: frame is 340 x 440, saved at 1.5x.
await sharp(path.join(portfolio, 'public/assets/hero.png'))
  .extract(PORTRAIT_CROP)
  .resize(510, 660)
  .flatten({ background: BG })
  .jpeg({ quality: 80, mozjpeg: true })
  .toFile(out('art', 'portrait.jpg'));
console.log('art/portrait.jpg');

// 3. Project thumbnails: cards draw them 214 x 116, saved at 2x.
for (const pr of profile.projects) {
  const name = path.basename(pr.image, path.extname(pr.image)); // "project-artgenio"
  await sharp(path.join(portfolio, 'public', pr.image))
    .resize(428, 232, { fit: 'cover', position: 'top' })
    .flatten({ background: BG })
    .jpeg({ quality: 74, mozjpeg: true })
    .toFile(out('art', name + '.jpg'));
  console.log(`art/${name}.jpg`);
}
