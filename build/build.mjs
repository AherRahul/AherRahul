/**
 * Build the profile HUD: one animated SVG per panel (assets/1-hero.svg ...)
 * and README.md, which stacks them and adds the real links.
 *
 * Why one image per panel: a browser redraws an animated SVG image in full on
 * every frame, and pauses images that are scrolled out of view. As separate
 * images, only the panels on screen cost anything, and the hero shows up
 * without waiting for the rest.
 *
 * GitHub shows README images through <img>, so an SVG can't run scripts or
 * load anything: letters are drawn as outlines (lib/text.mjs), pictures are
 * base64-inlined, soft glows are pre-rendered (lib/bake.mjs), and all motion
 * is CSS keyframes or SMIL.
 *
 * Usage: npm run build   (run `npm run sync` first after the portfolio changes)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createTextKit } from './lib/text.mjs';
import { createIconKit } from './lib/icons.mjs';
import { createBakeKit } from './lib/bake.mjs';
import { makeKit, sharedDefs, CSS, W, esc } from './lib/kit.mjs';
import { SITE_URL, RAW_BASE } from './config.mjs';
import { hero, heroDefs } from './sections/hero.mjs';
import { algoinsight } from './sections/algoinsight.mjs';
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
const B = createBakeKit();
const k = makeKit(T, B);

const p = JSON.parse(fs.readFileSync(at('data/profile.json'), 'utf8'));
const content = JSON.parse(fs.readFileSync(at('data/content.json'), 'utf8'));
const ai = JSON.parse(fs.readFileSync(at('data/algoinsight.json'), 'utf8')); // kept by hand, not synced
const artCache = new Map();
const art = (name) => {
  if (!artCache.has(name)) artCache.set(name, fs.readFileSync(at('art', name)).toString('base64'));
  return artCache.get(name);
};
const ctx = { T, I, B, k, p, content, ai, art };

// ── defs: each image carries only what it refers to ──
const named = { ...sharedDefs(), ...heroDefs(art), ...footerDefs() };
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

// ── the panels, top to bottom: name, drawing, where a click goes, alt text ──
// Each is saved as assets/<n>-<name>.svg, and <n> is also its "0n //" heading.
const social = (label) => p.socials.find((s) => s.label === label)?.href || SITE_URL;
const jobs = [...p.experience].reverse();
const posts = [...p.publications].sort((a, b) => b.year - a.year);
const heroAlt = `${p.name.full}: ${p.roles.short}. ${p.roles.detailed}. ${p.tagline}`;
const aiAlt = `${ai.name} (${ai.url}), which he founded: ${ai.headline.join(' ')} ${ai.pitch} ` + ai.stats.map((st) => `${st.value} ${st.label}`).join(', ') + `. Built with ${ai.stack.map((t) => t.label).join(', ')}.`;
const PANELS = [
  { name: 'hero', draw: hero, link: SITE_URL, alt: heroAlt },
  { name: 'algoinsight', draw: algoinsight, link: ai.url, alt: aiAlt },
  { name: 'career', draw: career, link: social('LinkedIn'), alt: 'Career: ' + jobs.map((j) => `${j.role} at ${j.company} (${j.period} - ${j.periodEnd})`).join('; ') },
  { name: 'stack', draw: stack, link: SITE_URL, alt: `Stack and about: ${p.skills.join(', ')}. ${p.bio}` },
  { name: 'projects', draw: projects, link: SITE_URL, alt: 'Projects: ' + p.projects.map((pr) => `${pr.title} - ${pr.subtitle}`).join('; ') },
  { name: 'writing', draw: writing, link: social('Medium'), alt: 'Writing on Medium: ' + posts.map((a) => `${a.title} (${a.year})`).join('; ') },
  { name: 'footer', draw: footer, link: SITE_URL, alt: [...content.footer.ctaLines, content.footer.ctaAccent].join(' ') },
].map((pn, i) => ({ ...pn, num: String(i + 1).padStart(2, '0'), file: `${i + 1}-${pn.name}` }));

fs.mkdirSync(at('assets'), { recursive: true });
const wanted = new Set(PANELS.map((pn) => pn.file + '.svg'));
for (const f of fs.readdirSync(at('assets'))) if (f.endsWith('.svg') && !wanted.has(f)) fs.rmSync(at('assets', f)); // renumbered or retired panels

const kb = (n) => (n / 1024).toFixed(0).padStart(4) + ' KB';
let total = 0;
for (const pn of PANELS) {
  const out = pn.draw({ ...ctx, num: pn.num });
  const body = await B.render(out.svg, defsFor);
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${out.h}" viewBox="0 0 ${W} ${out.h}" role="img" aria-label="${esc(pn.alt)}">` +
    `<title>${esc(pn.alt)}</title><style>${CSS}</style><defs>${defsFor(body)}</defs>${body}</svg>`;
  fs.writeFileSync(at('assets', pn.file + '.svg'), svg);
  total += Buffer.byteLength(svg);
  console.log(`assets/${pn.file}.svg  ${W} x ${out.h}  ${kb(Buffer.byteLength(svg))}`);
}
T.warnMissing();
console.log(`  total ${kb(total)}`);

// ── README: the panels as linked images, then the links they can't hold ──
const link = (text, href) => `<a href="${href}">${esc(text)}</a>`;
const abs = (href) => (href.startsWith('/') ? SITE_URL + href : href);
const socials = p.socials.filter((s) => s.label !== 'GitHub');
const images = PANELS.map((pn) => `<a href="${pn.link}"><img src="${RAW_BASE}assets/${pn.file}.svg" alt="${esc(pn.alt)}" width="100%"></a>`);
const readme = `<div align="center">

${images.join('\n\n')}

${[link('Portfolio', SITE_URL), link(ai.name, ai.url), ...socials.map((s) => link(s.label, s.href))].join(' &nbsp;·&nbsp; ')}

<sub>Projects: ${p.projects.map((pr) => link(pr.title, abs(pr.link))).join(' · ')}</sub><br>
<sub>Latest article: ${link(posts[0].title, posts[0].link)}</sub>

</div>
`;
fs.writeFileSync(at('README.md'), readme);
console.log('README.md');
