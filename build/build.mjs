/**
 * Build the profile HUD: assets/hud.svg (one self-contained animated SVG) and
 * README.md (the image plus real links, since links inside an <img> do nothing).
 *
 * GitHub shows README images through <img>, so the SVG can't run scripts or
 * load anything: fonts are drawn as outlines (lib/text.mjs), pictures are
 * base64-inlined, and all motion is CSS keyframes or SMIL.
 *
 * Usage: npm run build   (run `npm run sync` first after the portfolio changes)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createTextKit } from './lib/text.mjs';
import { createIconKit } from './lib/icons.mjs';
import { makeKit, sharedDefs, CSS, W, GAP, esc } from './lib/kit.mjs';
import { SITE_URL } from './config.mjs';
import { hero, heroDefs } from './sections/hero.mjs';
import { career } from './sections/career.mjs';
import { stack } from './sections/stack.mjs';
import { projects } from './sections/projects.mjs';
import { writing } from './sections/writing.mjs';
import { footer, footerDefs } from './sections/footer.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const at = (...p) => path.join(root, ...p);
const font = (pkg, file) => at('node_modules/@fontsource', pkg, 'files', file);

// Fonts (both SIL OFL): JetBrains Mono for the HUD, Orbitron for display.
const T = createTextKit({
  m: font('jetbrains-mono', 'jetbrains-mono-latin-400-normal.woff'),
  b: font('jetbrains-mono', 'jetbrains-mono-latin-700-normal.woff'),
  p: font('orbitron', 'orbitron-latin-700-normal.woff'),
  o: font('orbitron', 'orbitron-latin-900-normal.woff'),
});
const I = createIconKit(T);
const k = makeKit(T);

const p = JSON.parse(fs.readFileSync(at('data/profile.json'), 'utf8'));
const content = JSON.parse(fs.readFileSync(at('data/content.json'), 'utf8'));
const artCache = new Map();
const art = (name) => {
  if (!artCache.has(name)) artCache.set(name, fs.readFileSync(at('art', name)).toString('base64'));
  return artCache.get(name);
};
const ctx = { T, I, k, p, content, art };

// ── stack the sections ──
let y = 12;
let body = '';
const sizes = [];
for (const section of [hero, career, stack, projects, writing, footer]) {
  const out = section(ctx);
  body += `<g transform="translate(0 ${y})">${out.svg}</g>`;
  sizes.push(`${section.name} ${out.h}`);
  y += out.h + GAP;
}
const H = y - GAP + 12;

const label = `${p.name.full}: ${p.roles.short}. ${p.roles.detailed}. ${p.tagline}`;
const defs = sharedDefs() + heroDefs(art) + footerDefs() + I.defs() + T.defs();
const svg =
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">` +
  `<title>${esc(label)}</title><style>${CSS}</style><defs>${defs}</defs>${body}</svg>`;

fs.mkdirSync(at('assets'), { recursive: true });
fs.writeFileSync(at('assets/hud.svg'), svg);

// ── README: the image, then the links it can't hold ──
const link = (text, href) => `<a href="${href}">${text}</a>`;
const abs = (href) => (href.startsWith('/') ? SITE_URL + href : href);
const socials = p.socials.filter((s) => s.label !== 'GitHub');
const latest = [...p.publications].sort((a, b) => b.year - a.year)[0];
const readme = `<div align="center">

<img src="assets/hud.svg" alt="${esc(label)}" width="100%">

${[link('Portfolio', SITE_URL), ...socials.map((s) => link(s.label, s.href))].join(' &nbsp;·&nbsp; ')}

<sub>Projects: ${p.projects.map((pr) => link(pr.title, abs(pr.link))).join(' · ')}</sub><br>
<sub>Latest article: ${link(latest.title, latest.link)}</sub>

</div>
`;
fs.writeFileSync(at('README.md'), readme);

const kb = (n) => (n / 1024).toFixed(0) + ' KB';
console.log(`assets/hud.svg  ${W} x ${H}  ${kb(Buffer.byteLength(svg))}  (${T.count()} glyphs)`);
console.log('  sections: ' + sizes.join(', '));
console.log('README.md');
