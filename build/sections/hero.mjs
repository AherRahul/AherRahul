/**
 * The card's top panel, the part that shows first: who he is, and the way on
 * to the portfolio.
 *
 *   left   the photo, in a scanned HUD frame
 *   right  "Hi, I'm ── role", the name, his three roles typing in turn, the
 *          tagline, what he is building now (AlgoInsight), three stats, and
 *          the call to action: the portfolio's address
 *
 * The whole card is one link (README.md points it at the portfolio).
 */
import { C, X1, PX, PW, BURST, r1 } from '../lib/kit.mjs';
import { PORTRAIT, SITE_URL } from '../config.mjs';

const H = 560;
const FRAME = { x: 56, y: 84, w: 340, h: 440 }; // portrait frame, left
const TX = 452; // text column x (right of the portrait)
const TW = X1 - TX; // text column width

export function hero(ctx) {
  const { T, k, p, content } = ctx;
  let s = k.panel('hero', H, [
    [230, 150, 340, 'g-bi'],
    [860, 80, 300, 'g-bw'],
    [820, 500, 260, 'g-bp'],
  ]).svg;
  const handle = new URL(p.socials.find((x) => x.label === 'GitHub').href).pathname.slice(1);

  // ── header bar: monogram, handle, the portfolio's three-word descriptor, availability ──
  s += `<g class="fi" style="--d:0s">`;
  s += `<rect x="28" y="16" width="30" height="30" rx="8" fill="url(#g-acc)"/>`;
  s += T.run(initials(p.name.full), { font: 'd', size: 12, x: 43, y: 35.5, anchor: 'middle', fill: '#fff', track: 0.02 });
  s += T.run(handle, { font: 'd', size: 15, x: 70, y: 36, fill: C.ink });
  if (content.loader?.descriptor) s += T.run(content.loader.descriptor, { font: 'h', size: 12, x: 70 + T.width(handle, 'd', 15) + 12, y: 36, fill: C.dim });
  if (p.available) s += statusPill(ctx, content.hero.availableLabel.toUpperCase(), X1, 31);
  s += `</g><rect x="${PX}" y="62" width="${PW}" height="1" fill="url(#g-hr)"/>`;

  // ── "Hi, I'm ──── Senior Software Engineer" ──
  const greet = content.hero.greeting || "Hi, I'm";
  const gw = T.width(greet, 'd', 16);
  s += `<g class="fi" style="--d:.1s">`;
  s += T.run(greet, { font: 'd', size: 16, x: TX, y: 108, fill: C.ink });
  s += `<rect x="${r1(TX + gw + 12)}" y="102.5" width="36" height="1.6" fill="${C.indigo}"/>`;
  s += T.run(p.roles.short, { font: 'h', size: 13.5, x: TX + gw + 60, y: 108, fill: C.aod, track: 0.01 });
  s += `</g>`;

  // ── the name on one line, as large as the column allows; the surname in indigo-to-pink ──
  const space = 0.24; // word gap, in em
  const fit = (size) => T.width(p.name.first, 'd', size, -0.03) + size * space + T.width(p.name.last, 'd', size, -0.03);
  let size = 78;
  while (fit(size) > TW - 8) size -= 2;
  s += bigWord(ctx, p.name.first, { x: TX - 3, y: 186, size, delay: 0.15 });
  s += bigWord(ctx, p.name.last, { x: TX - 3 + T.width(p.name.first, 'd', size, -0.03) + size * space, y: 186, size, delay: 0.35, accent: true });

  // ── his three roles, typed one after another ──
  const roles = p.roles.detailed.split(/\s*·\s*/);
  s += `<g class="fi" style="--d:.7s">${T.run('>', { font: 'n', size: 17, x: TX, y: 230, fill: C.pink })}</g>`;
  const tw = typewriter(T, roles, { x: TX + 21, y: 230, size: 17, fill: C.aod });
  s += tw.svg;

  // ── tagline, the portfolio's highlight in indigo ──
  const tag = k.para(p.tagline, {
    x: TX, y: 268, size: 16, lh: 23, maxW: TW, fill: C.soft, font: 'e',
    phrases: [{ text: content.hero.taglineHighlight, fill: C.aod }],
  });
  s += `<g class="fu" style="--d:.6s">${tag.svg}</g>`;

  // ── what he is building now, the stats, and the way on to the portfolio ──
  const nowY = 268 + tag.h + 6;
  s += nowBuilding(ctx, content.algoinsight, nowY);

  const statY = nowY + 76;
  const sw = (TW - 2 * 12) / 3;
  p.stats.forEach((st, j) => {
    s += k.stat(st, TX + j * (sw + 12), statY, sw, 64, 0.8 + j * 0.1, { size: 24, labelSize: 9, pad: 14, accent: [C.accent, C.pink, C.teal][j % 3] });
  });

  s += cta(ctx, FRAME.y + FRAME.h - 44);

  // ── portrait ──
  s += portrait(ctx);

  const ai = content.algoinsight;
  const alt = `${p.name.full}: ${p.roles.short}. ${p.roles.detailed}. ${p.tagline} Building ${ai.name}: ${ai.headline} ` +
    p.stats.map((st) => `${st.value} ${st.label.toLowerCase()}`).join(", ") + ".";
  return { h: H, svg: s, css: tw.css, alt };
}

// ────────────────────────────────────────────────────────────────────────────

const initials = (full) => full.split(/\s+/).map((w) => w[0]).join('').toUpperCase();

/**
 * "Now building" strip: the AlgoInsight mark, its name with a FOUNDER tag, its
 * address, and its one-line pitch (content.algoinsight, the portfolio's own).
 */
function nowBuilding(ctx, ai, y) {
  const { T, k } = ctx;
  const h = 62;
  const tx = TX + 66;
  let s = `<g class="fu" style="--d:.75s">`;
  s += `<rect x="${TX}" y="${y}" width="${TW}" height="${h}" rx="14" fill="rgba(255,255,255,.03)" stroke="rgba(255,255,255,.08)"/>`;
  // The AlgoInsight mark: a violet tile with "</>".
  s += `<rect x="${TX + 12}" y="${y + 11}" width="40" height="40" rx="10" fill="url(#g-ai)"/>`;
  s += `<path transform="translate(${TX + 32} ${y + 31})" d="M-5.5,-6L-11,0L-5.5,6M5.5,-6L11,0L5.5,6M2.6,-8.5L-2.6,8.5" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
  // Name, the FOUNDER tag, the address.
  const nw = T.width(ai.name, 'd', 17, -0.01);
  s += T.run(ai.name, { font: 'd', size: 17, x: tx, y: y + 27, fill: C.ink, track: -0.01 });
  const tagText = 'FOUNDER';
  const tagW = T.width(tagText, 'j', 8.5, 0.18) + 14;
  s += `<rect x="${r1(tx + nw + 10)}" y="${y + 14}" width="${r1(tagW)}" height="17" rx="8.5" fill="rgba(165,180,252,.1)" stroke="${C.aod}" stroke-opacity=".45"/>`;
  s += T.run(tagText, { font: 'j', size: 8.5, x: tx + nw + 17, y: y + 25.6, fill: C.aod, track: 0.18 });
  s += T.run(ai.urlLabel, { font: 'm', size: 11.5, x: X1 - 16, y: y + 26, fill: C.aod, anchor: 'end' });
  // The pitch, its highlight in indigo.
  s += k.para(ai.headline, { x: tx, y: y + 47, size: 12.5, lh: 18, maxW: X1 - 16 - tx, fill: C.mute, phrases: [{ text: ai.headlineHighlight, fill: C.aod }] }).svg;
  return s + '</g>';
}

/**
 * The call to action, bottom of the text column: an indigo-to-pink button
 * ("Explore my portfolio ->", a light sweeping across it once per burst),
 * and beside it the portfolio's address and what is there.
 */
function cta(ctx, y) {
  const { T } = ctx;
  const h = 44;
  const label = 'Explore my portfolio';
  const lw = T.width(label, 'j', 14.5);
  const bw = lw + 66;
  const cy = y + h / 2;
  let s = `<g class="fu" style="--d:1.1s">`;
  s += `<clipPath id="cta"><rect x="${TX}" y="${y}" width="${r1(bw)}" height="${h}" rx="${h / 2}"/></clipPath>`;
  s += `<rect x="${TX}" y="${y}" width="${r1(bw)}" height="${h}" rx="${h / 2}" fill="url(#g-acc)"/>`;
  s += `<g clip-path="url(#cta)"><rect class="sweep" style="--sx:${r1(bw + 160)}px;--d:${BURST.at + 0.6}s" x="${TX - 120}" y="${y}" width="110" height="${h}" fill="url(#g-shine)"/></g>`;
  s += T.run(label, { font: 'j', size: 14.5, x: TX + 24, y: cy + 5.2, fill: '#fff' });
  // The arrow is drawn: none of the portfolio's fonts has "→" in its Latin subset.
  const ax = TX + 24 + lw + 12;
  s += `<path d="M${r1(ax)} ${cy}H${r1(ax + 15)}M${r1(ax + 9)} ${cy - 5.5}L${r1(ax + 15)} ${cy}L${r1(ax + 9)} ${cy + 5.5}" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
  // The address, and what is behind it.
  const ix = TX + bw + 18;
  s += T.run(SITE_URL.replace(/^https?:\/\//, ''), { font: 'n', size: 13, x: ix, y: cy - 2, fill: C.ink });
  s += T.run('PROJECTS · CAREER · WRITING', { font: 'j', size: 9, x: ix, y: cy + 15, fill: C.dim, track: 0.16 });
  return s + '</g>';
}

/** "● AVAILABLE FOR WORK" pill, right edge at x, centred on cy. The dot pings once per burst. */
function statusPill(ctx, text, xRight, cy) {
  const { T, k } = ctx;
  const tw = T.width(text, 'j', 10, 0.16);
  const w = tw + 44;
  const x = xRight - w;
  let s = `<rect x="${r1(x)}" y="${cy - 14}" width="${r1(w)}" height="28" rx="14" fill="rgba(34,197,94,.08)" stroke="${C.green}" stroke-opacity=".45"/>`;
  s += `<circle cx="${r1(x + 16)}" cy="${cy}" r="4" fill="${C.green}"/>`;
  s += k.ping(x + 16, cy, 4, 11, C.green);
  s += T.run(text, { font: 'j', size: 10, x: x + 29, y: cy + 3.6, fill: C.green, track: 0.16 });
  return s;
}

/**
 * A big word in Space Grotesk 700: a pre-blurred glow underneath (it flickers
 * once per burst), the letters rising in one by one on top. `accent` paints it
 * in the portfolio's indigo-to-pink instead of white.
 */
function bigWord(ctx, str, { x, y, size, delay, accent = false }) {
  const { T, B } = ctx;
  const track = -0.03; // the portfolio sets its name at -0.03em
  const w = T.width(str, 'd', size, track);
  const glowColor = accent ? C.pink : C.accent;
  const halo = B.glow(T.run(str, { font: 'd', size, x, y, track, fill: glowColor }), { x, y: y - size * 0.74, w, h: size * 0.76 }, { blur: 12 });
  // The accent word steps from indigo to pink letter by letter. (A gradient
  // can't span the word: each glyph is its own <use>, with its own user space,
  // and a mask would be redrawn on every animation frame.)
  const n = [...str].length;
  const tint = (i) => (accent ? ` fill="${mix(C.aod, C.pink, n > 1 ? i / (n - 1) : 0)}"` : '');
  const letter = (i) => `class="ltr" style="--d:${(delay + i * 0.05).toFixed(2)}s"${tint(i)}`;
  const body = T.run(str, { font: 'd', size, x, y, track, letter, fill: C.ink });
  return `<g class="fi" style="--d:${(delay + 0.3).toFixed(2)}s"><g class="flk" style="--d:${BURST.at + 0.4}s" opacity=".55">${halo}</g></g>${body}`;
}

/** The colour `t` of the way from hex a to hex b. */
function mix(a, b, t) {
  const ch = (hex, i) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return '#' + [0, 1, 2].map((i) => Math.round(ch(a, i) + (ch(b, i) - ch(a, i)) * t).toString(16).padStart(2, '0')).join('');
}

/**
 * Types his roles, one per burst: at each burst the line clears and the next
 * role types in, letter by letter, then holds until the next burst.
 *
 * All CSS, with stepped timing: Chrome redraws the image on every frame while
 * any SMIL animation is active, even one that holds, but draws nothing while
 * a CSS animation holds. So every change lands inside a burst and shares its
 * frames.
 *  - each role sits in a gate group, shown for its own `period` of the cycle
 *  - each letter turns on at its moment and stays on for a period, so it
 *    turns off again inside the next burst, while its gate is already shut
 *  - the cursor steps along with the letters (Geist Mono: every letter has
 *    the same advance)
 * Returns the drawing and the CSS it needs.
 */
function typewriter(T, roles, { x, y, size, fill }) {
  const P = BURST.period;
  const total = roles.length * P;
  const longest = Math.max(...roles.map((r) => r.length));
  const step = Math.min(0.055, (BURST.on - 0.3) / longest); // typing fits in the burst
  const cw = T.width('M', 'n', size); // one monospaced advance
  const start = (i) => BURST.at + i * P; // when role i starts typing
  const pc = (t) => r1((t / total) * 1e5) / 1e3; // seconds into the cycle -> keyframe %
  let s = '';
  roles.forEach((role, i) => {
    const letter = (c) => `class="tw" style="--d:${(start(i) + (c + 1) * step).toFixed(3)}s"`;
    s += `<g class="tw" style="--d:${start(i)}s">${T.run(role, { font: 'n', size, x, y, fill, letter })}</g>`;
  });
  // The cursor: steps to the end of each letter as it appears, back to the start at each role.
  const stops = [];
  roles.forEach((role, i) => {
    stops.push([i * P, 0]);
    for (let c = 1; c <= role.length; c++) stops.push([i * P + c * step, c]);
  });
  const tx = (c) => `{transform:translateX(${r1(c * cw)}px)}`;
  const css =
    `.tw{opacity:0;animation:tw ${total}s steps(1,end) infinite;animation-delay:var(--d)}` +
    `@keyframes tw{0%{opacity:1}${pc(P)}%,100%{opacity:0}}` +
    `.twc{animation:twc ${total}s step-end infinite;animation-delay:${BURST.at}s}` +
    `@keyframes twc{${stops.map(([t, c]) => `${pc(t)}%${tx(c)}`).join('')}100%${tx(stops.at(-1)[1])}}` +
    // Reduced motion: the first role, typed, the cursor after it.
    `@media (prefers-reduced-motion:reduce){.tw{opacity:1}g.tw~g.tw{opacity:0}.twc${tx(roles[0].length)}}`;
  s += `<g class="twc"><rect class="blink" x="${r1(x + 2)}" y="${r1(y - size * 0.78)}" width="${r1(cw * 0.55)}" height="${r1(size * 0.95)}" fill="${C.pink}"/></g>`;
  return { svg: s, css };
}

/**
 * Portrait: the photo (its tint, vignette and fade are baked in by sync.mjs),
 * a scan bar that sweeps down once per burst, a rare glitch, a face box that
 * locks on, HUD brackets, and a name plate.
 */
function portrait(ctx) {
  const { T, k, p } = ctx;
  const { x, y, w, h } = FRAME;
  let s = `<g class="fi" style="--d:.2s">`;
  // The photo is defined once (heroDefs) and reused by the glitch slices.
  s += `<clipPath id="pf"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16"/></clipPath>`;
  s += `<g clip-path="url(#pf)">`;
  s += `<use href="#ph" x="${x}" y="${y}"/>`;
  // Glitch: two thin slices of the photo jump sideways for a moment, inside the burst.
  [
    [130, 10, BURST.at + 0.9],
    [300, 14, BURST.at + 1.2],
  ].forEach(([sy, sh, gd], i) => {
    s += `<clipPath id="gs${i}"><rect x="${x}" y="${y + sy}" width="${w}" height="${sh}"/></clipPath>`;
    s += `<g class="gl" style="--d:${gd}s"><g clip-path="url(#gs${i})"><use href="#ph" x="${x}" y="${y}"/><rect x="${x}" y="${y + sy}" width="${w}" height="${sh}" fill="${i % 2 ? C.pink : C.indigo}" opacity=".22"/></g></g>`;
  });
  s += `<rect class="scanb" style="--h:${h + 70}px;--d:${BURST.at}s" x="${x}" y="${y - 70}" width="${w}" height="70" fill="url(#g-scanbar)"/>`;
  s += `</g>`;
  s += `<rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}" rx="15.5" fill="none" stroke="${C.aod}" stroke-opacity=".3"/>`;
  s += k.brackets(x, y, w, h, 24, 7, C.aod, 2);
  s += `</g>`;

  // Face box: locks onto the face and is tagged beside it.
  const f = { x: x + PORTRAIT.face.x, y: y + PORTRAIT.face.y, w: PORTRAIT.face.w, h: PORTRAIT.face.h };
  s += `<g class="fi" style="--d:1.1s">${k.brackets(f.x, f.y, f.w, f.h, 14, 0, C.pink, 1.6)}</g>`;
  const tagText = 'FACE.ID  MATCH';
  const tagW = T.width(tagText, 'j', 8.5, 0.16) + 16;
  s += `<g class="fi" style="--d:1.4s"><rect x="${f.x + f.w + 8}" y="${f.y}" width="${r1(tagW)}" height="16" rx="4" fill="${C.pink}"/>${T.run(tagText, { font: 'j', size: 8.5, x: f.x + f.w + 16, y: f.y + 11, fill: '#1f0614', track: 0.16 })}</g>`;

  // ID tag, top left.
  const idText = `ID // ${p.name.full.toUpperCase().replace(/\s+/g, '.')}`;
  const idW = T.width(idText, 'n', 9.5, 0.08) + 18;
  s += `<g class="fi" style="--d:.5s"><rect x="${x + 12}" y="${y + 12}" width="${r1(idW)}" height="20" rx="5" fill="rgba(10,10,12,.82)" stroke="${C.aod}" stroke-opacity=".35"/>${T.run(idText, { font: 'n', size: 9.5, x: x + 21, y: y + 25.5, fill: C.aod, track: 0.08 })}</g>`;
  // LIVE dot, top right.
  s += `<g class="fi" style="--d:.5s"><rect x="${x + w - 64}" y="${y + 12}" width="52" height="20" rx="5" fill="rgba(10,10,12,.82)"/><circle class="blink" cx="${x + w - 52}" cy="${y + 22}" r="4" fill="${C.red}"/>${T.run('LIVE', { font: 'j', size: 9.5, x: x + w - 42, y: y + 25.5, fill: C.ink, track: 0.2 })}</g>`;

  // Name plate.
  const loc = `${p.location.based} · ${p.location.availability}`.toUpperCase();
  s += `<g class="fu" style="--d:.6s">`;
  s += T.run(p.name.full, { font: 'd', size: 20, x: x + 20, y: y + h - 44, fill: C.ink, track: -0.01 });
  s += T.run(p.roles.short.toUpperCase(), { font: 'j', size: 9.5, x: x + 20, y: y + h - 24, fill: C.aod, track: 0.16 });
  s += T.run(loc, { font: 'h', size: 9, x: x + w - 20, y: y + h - 24, fill: C.mute, track: 0.12, anchor: 'end' });
  s += `</g>`;
  return s;
}

/** Defs this panel needs: the photo itself, and the AlgoInsight mark's violet. */
export function heroDefs(art) {
  const { w, h } = FRAME;
  return {
    ph: `<image id="ph" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" href="data:image/webp;base64,${art('portrait.webp')}"/>`,
    'g-ai': `<linearGradient id="g-ai" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8b5cf6"/><stop offset="1" stop-color="${C.accent}"/></linearGradient>`,
  };
}
