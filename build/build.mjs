/**
 * Build the GitHub profile: one animated SVG card (assets/profile-card.svg)
 * and README.md, which shows it as a link to the portfolio.
 *
 * The card is four panels stacked in one image (sections/):
 *   hero   photo, name, roles, tagline, AlgoInsight, stats, the portfolio button
 *   about  bio, how he works, and the profile facts
 *   stack  his stack by group, and two rows of logos
 *   reach  where he teaches (AlgoInsight's channels, articles), his profiles
 * It holds who he is, not what he has done: projects, career and writing live
 * on the portfolio, one click away.
 *
 * GitHub shows README images through <img>, so the SVG can't run scripts or
 * load anything: letters are drawn as outlines (lib/text.mjs), the photo is
 * base64-inlined WebP, soft glows are pre-rendered (lib/bake.mjs), and all
 * motion is CSS keyframes in short bursts (lib/kit.mjs).
 *
 * Usage: npm run build   (run `npm run sync` first after the portfolio changes)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createTextKit } from './lib/text.mjs';
import { createBakeKit } from './lib/bake.mjs';
import { createIconKit } from './lib/icons.mjs';
import { makeKit, sharedDefs, CSS, W, esc } from './lib/kit.mjs';
import { SITE_URL, RAW_BASE } from './config.mjs';
import { hero, heroDefs } from './sections/hero.mjs';
import { about } from './sections/about.mjs';
import { stack } from './sections/stack.mjs';
import { reach } from './sections/reach.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const at = (...p) => path.join(root, ...p);
const font = (pkg, file) => at('node_modules/@fontsource', pkg, 'files', file);

// The portfolio's fonts (all SIL OFL), keyed as lib/kit.mjs describes.
const T = createTextKit({
  d: font('space-grotesk', 'space-grotesk-latin-700-normal.woff'),
  e: font('space-grotesk', 'space-grotesk-latin-500-normal.woff'),
  g: font('geist-sans', 'geist-sans-latin-400-normal.woff'),
  h: font('geist-sans', 'geist-sans-latin-600-normal.woff'),
  j: font('geist-sans', 'geist-sans-latin-700-normal.woff'),
  m: font('geist-mono', 'geist-mono-latin-400-normal.woff'),
  n: font('geist-mono', 'geist-mono-latin-600-normal.woff'),
});
const B = createBakeKit();
const I = createIconKit(T);
const k = makeKit(T, B);

const p = JSON.parse(fs.readFileSync(at('data/profile.json'), 'utf8'));
const content = JSON.parse(fs.readFileSync(at('data/content.json'), 'utf8'));
const art = (name) => fs.readFileSync(at('art', name)).toString('base64');
const ctx = { T, B, I, k, p, content, art };

// ── defs: the image carries only what it refers to ──
const named = { ...sharedDefs(), ...heroDefs(art) };
const lookup = (id) => named[id] || T.def(id) || I.def(id);
/** The defs an SVG fragment refers to (href="#id" / url(#id)), and what those refer to in turn. */
function defsFor(svg) {
  const seen = new Set();
  const out = [];
  const queue = [svg];
  while (queue.length) {
    for (const m of queue.pop().matchAll(/(?:href="#|url\(#)([\w-]+)/g)) {
      if (seen.has(m[1])) continue;
      seen.add(m[1]);
      const d = lookup(m[1]);
      if (d) {
        out.push(d);
        queue.push(d);
      }
    }
  }
  return out.join('');
}

// ── the card: the panels, top to bottom, GAP apart ──
const ai = content.algoinsight;
const FILE = 'profile-card.svg';
const GAP = 20;

fs.mkdirSync(at('assets'), { recursive: true });
for (const f of fs.readdirSync(at('assets'))) if (f.endsWith('.svg') && f !== FILE) fs.rmSync(at('assets', f)); // retired images

let y = 0;
let parts = '';
let css = '';
const alts = [];
for (const section of [hero, about, stack, reach]) {
  const out = section(ctx);
  // Each panel is drawn from y = 0; this shifts it into place. (Animated
  // classes sit on elements inside, never on this group: lib/kit.mjs.)
  parts += y ? `<g transform="translate(0 ${y})">${out.svg}</g>` : out.svg;
  css += out.css || '';
  alts.push(out.alt);
  y += out.h + GAP;
}
const H = y - GAP;
const alt = alts.join(' ') + ` Explore the portfolio: ${SITE_URL}`;
const body = await B.render(parts, defsFor);
const svg =
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(alt)}">` +
  `<title>${esc(alt)}</title><style>${CSS}${css}</style><defs>${defsFor(body)}</defs>${body}</svg>`;
fs.writeFileSync(at('assets', FILE), svg);
T.warnMissing();
console.log(`assets/${FILE}  ${W} x ${H}  ${(Buffer.byteLength(svg) / 1024).toFixed(0)} KB`);

// ── README: the card, linked to the portfolio, and one row of links it can't hold ──
const link = (text, href) => `<a href="${href}">${esc(text)}</a>`;
const socials = p.socials.filter((s) => s.label !== 'GitHub');
const readme = `<div align="center">

<a href="${SITE_URL}"><img src="${RAW_BASE}assets/${FILE}" alt="${esc(alt)}" width="100%"></a>

${[link('Portfolio', SITE_URL), link(ai.name, ai.url), ...socials.map((s) => link(s.label, s.href))].join(' &nbsp;·&nbsp; ')}

</div>
`;
fs.writeFileSync(at('README.md'), readme);
console.log('README.md');
