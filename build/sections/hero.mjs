/**
 * 01 - Hero: header bar, neon-sign name, typewriter roles, tagline, rolling
 * stat counters, and the portrait in a scanned HUD frame.
 */
import { C, X0, X1, r1 } from '../lib/kit.mjs';

const H = 560;
const FRAME = { x: 604, y: 84, w: 340, h: 440 }; // portrait frame

export function hero(ctx) {
  const { T, k, p, content } = ctx;
  const panel = k.panel('hero', H, [
    [780, 130, 320, 'g-bp', 'dr1'],
    [170, 470, 280, 'g-bc', 'dr2'],
  ]);
  let s = panel.svg;
  const handle = new URL(p.socials.find((x) => x.label === 'GitHub').href).pathname.slice(1);

  // ── header bar ──
  s += `<g class="fi" style="--d:.05s">`;
  s += `<path d="${hexagon(44, 30, 16)}" fill="rgba(34,228,255,.08)" stroke="${C.cyan}" stroke-width="1.4"/>`;
  s += T.run(initials(p.name.full), { font: 'o', size: 10.5, x: 44, y: 34, anchor: 'middle', fill: C.cyan, track: 0.04 });
  s += T.run(handle, { font: 'b', size: 15, x: 72, y: 35, fill: C.ink });
  s += T.run('~/profile.sys', { font: 'm', size: 13, x: 72 + T.width(handle, 'b', 15) + 10, y: 35, fill: C.dim });
  if (p.available) s += statusPill(T, content.hero.availableLabel.toUpperCase(), X1, 30);
  s += `</g><rect x="12" y="58" width="976" height="1" fill="url(#g-hr)"/>`;

  // ── prompt + neon name ──
  s += `<g class="fi" style="--d:.2s">${T.run('~/rahul $ whoami', {
    font: 'b', size: 14, x: X0, y: 106, fill: C.ink,
    marks: [{ from: 0, to: 7, fill: C.cyan }, { from: 7, to: 10, fill: C.pink }],
  })}</g>`;
  s += neonWord(T, p.name.first.toUpperCase(), { x: X0 - 3, y: 196, size: 82, core: '#fff3f8', glow: C.pink, delay: 0.35 });
  s += neonWord(T, p.name.last.toUpperCase(), { x: X0 - 3, y: 282, size: 82, core: '#aef6ff', glow: C.cyan, delay: 0.75, tube: true });

  // ── typewriter: the short role, then the hero pills ──
  const roles = [p.roles.short, ...content.hero.pills];
  s += `<g class="fi" style="--d:1.3s">${T.run('>', { font: 'b', size: 20, x: X0, y: 334, fill: C.pink })}</g>`;
  s += typewriter(T, roles, { x: X0 + 24, y: 334, size: 20, fill: C.cyan, begin: 1.6 });

  // ── tagline, with the portfolio's highlight word in pink ──
  const tag = k.para(p.tagline, {
    x: X0, y: 380, size: 15, lh: 24, maxW: 520, fill: C.mute,
    phrases: [{ text: content.hero.taglineHighlight, fill: C.pink }],
  });
  s += `<g class="fu" style="--d:1.5s">${tag.svg}</g>`;

  // ── stats ──
  p.stats.forEach((st, j) => {
    s += statBox(T, st, X0 + j * 170, 430, 156, 84, 1.8 + j * 0.15);
  });

  // ── portrait ──
  s += portrait(ctx);

  return { h: H, svg: s };
}

// ────────────────────────────────────────────────────────────────────────────

const initials = (full) => full.split(/\s+/).map((w) => w[0]).join('').toUpperCase();

/** Pointy-top hexagon path. */
function hexagon(cx, cy, rad) {
  const pts = [0, 1, 2, 3, 4, 5].map((i) => {
    const a = ((-90 + 60 * i) * Math.PI) / 180;
    return `${r1(cx + rad * Math.cos(a))} ${r1(cy + rad * Math.sin(a))}`;
  });
  return `M${pts.join('L')}Z`;
}

/** "● AVAILABLE FOR WORK" pill, right edge at x, centred on cy. The dot pings. */
function statusPill(T, text, xRight, cy) {
  const tw = T.width(text, 'b', 10.5, 0.14);
  const w = tw + 46;
  const x = xRight - w;
  let s = `<rect x="${r1(x)}" y="${cy - 14}" width="${r1(w)}" height="28" rx="14" fill="rgba(61,255,168,.07)" stroke="${C.lime}" stroke-opacity=".45"/>`;
  s += `<circle cx="${r1(x + 17)}" cy="${cy}" r="4" fill="${C.lime}"/>`;
  s += `<circle cx="${r1(x + 17)}" cy="${cy}" r="4" fill="none" stroke="${C.lime}"><animate attributeName="r" values="4;11" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;0" dur="1.8s" repeatCount="indefinite"/></circle>`;
  s += T.run(text, { font: 'b', size: 10.5, x: x + 30, y: cy + 4, fill: C.lime, track: 0.14 });
  return s;
}

/**
 * A word as a neon sign: a blurred copy underneath is the halo (it flickers),
 * the sharp copy on top is the tube. Letters drop in one by one.
 * `tube` draws outlined letters instead of filled ones.
 */
function neonWord(T, str, { x, y, size, core, glow, delay, tube = false }) {
  const letter = (i) => `class="ltr" style="--d:${(delay + i * 0.07).toFixed(2)}s"`;
  const sw = r1(2.2 / (size / 1000)); // stroke in font units = 2.2px
  const paint = (color) => (tube ? `fill="rgba(34,228,255,.06)" stroke="${color}" stroke-width="${sw}" stroke-linejoin="round"` : `fill="${color}"`);
  const halo = T.run(str, { font: 'o', size, x, y, track: 0.06, letter, attrs: tube ? `fill="none" stroke="${glow}" stroke-width="${sw * 2.5}"` : `fill="${glow}"` });
  const body = T.run(str, { font: 'o', size, x, y, track: 0.06, letter, attrs: paint(core) });
  return `<g class="flk" style="--d:${delay + 2.4}s" filter="url(#f-b7)" opacity=".95">${halo}</g><g filter="url(#f-glow)">${body}</g>`;
}

/**
 * Types each role, holds it, erases it, then the next: SMIL, discrete steps.
 * JetBrains Mono advances exactly .6em, so a clip rect `chars * .6 * size`
 * wide shows exactly that many characters, and the cursor sits at its end.
 */
function typewriter(T, roles, { x, y, size, fill, begin, slot = 3.6 }) {
  const cw = 0.6 * size;
  const typeStep = 0.055;
  const eraseStep = 0.022;
  const total = roles.length * slot;
  const kt = (t) => (t / total).toFixed(5);
  const cursor = [[0, 0]];
  let s = '';
  roles.forEach((role, i) => {
    const t0 = i * slot;
    const n = role.length;
    const ev = [];
    for (let c = 1; c <= n; c++) ev.push([t0 + c * typeStep, c]);
    const holdEnd = t0 + slot - n * eraseStep - 0.3;
    for (let c = n - 1; c >= 0; c--) ev.push([holdEnd + (n - c) * eraseStep, c]);
    cursor.push(...ev);
    const pts = [[0, 0], ...ev];
    const id = `tw${i}`;
    s += `<clipPath id="${id}"><rect x="${x - 1}" y="${y - size}" width="0" height="${size * 1.4}">`;
    s += `<animate attributeName="width" begin="${begin}s" dur="${total}s" repeatCount="indefinite" calcMode="discrete" keyTimes="${pts.map((e) => kt(e[0])).join(';')}" values="${pts.map((e) => r1(e[1] * cw + 1)).join(';')}"/>`;
    s += `</rect></clipPath>`;
    s += `<g clip-path="url(#${id})">${T.run(role, { font: 'b', size, x, y, fill })}</g>`;
  });
  s += `<rect class="blink" x="${x}" y="${y - size * 0.78}" width="${r1(cw * 0.55)}" height="${r1(size * 0.95)}" fill="${C.pink}">`;
  s += `<animate attributeName="x" begin="${begin}s" dur="${total}s" repeatCount="indefinite" calcMode="discrete" keyTimes="${cursor.map((e) => kt(e[0])).join(';')}" values="${cursor.map((e) => r1(x + e[1] * cw + 2)).join(';')}"/></rect>`;
  return s;
}

/**
 * Stat box with an odometer: each digit is a column of numerals that rolls up
 * (one full turn, then on to its value) behind a one-digit clip window.
 */
function statBox(T, st, x, y, w, h, d) {
  let s = `<g class="fu" style="--d:${d}s">`;
  s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="rgba(255,255,255,.025)" stroke="${C.line}"/>`;
  s += `<path d="M${x} ${y + 14}V${y + 3}a3 3 0 0 1 3-3H${x + 14}M${x + w - 14} ${y + h}H${x + w - 3}a3 3 0 0 0 3-3V${y + h - 14}" fill="none" stroke="${C.cyan}" stroke-width="1.6"/>`;
  s += '</g>';

  const size = 32;
  const L = 40; // numeral row height
  const base = y + 44;
  const digits = st.value.match(/\d/g) || [];
  const suffix = st.value.replace(/\d/g, '');
  const colW = Math.max(...'0123456789'.split('').map((n) => T.width(n, 'o', size)));
  let cx = x + 18;
  digits.forEach((dg, ci) => {
    const target = +dg;
    const strip = [...Array(10).keys(), ...Array.from({ length: target + 1 }, (_, i) => i)];
    const id = `odo-${x}-${ci}`;
    s += `<clipPath id="${id}"><rect x="${r1(cx - 2)}" y="${base - size}" width="${r1(colW + 4)}" height="${L}"/></clipPath>`;
    s += `<g clip-path="url(#${id})"><g>`;
    s += `<animateTransform attributeName="transform" type="translate" values="0 0;0 -${(strip.length - 1) * L}" keyTimes="0;1" calcMode="spline" keySplines=".2 .75 .25 1" dur="1.9s" begin="${(d + 0.3 + ci * 0.18).toFixed(2)}s" fill="freeze"/>`;
    strip.forEach((n, ri) => {
      s += T.run(String(n), { font: 'o', size, x: cx + colW / 2, y: base + ri * L, anchor: 'middle', fill: C.ink });
    });
    s += `</g></g>`;
    cx += colW + 1;
  });
  if (suffix) s += `<g class="fi" style="--d:${d + 1.6}s">${T.run(suffix, { font: 'o', size, x: cx + 2, y: base, fill: C.pink })}</g>`;
  s += `<g class="fi" style="--d:${d + 0.2}s">${T.run(st.label.toUpperCase(), { font: 'b', size: 10, x: x + 18, y: y + 68, fill: C.mute, track: 0.14 })}</g>`;
  return s;
}

/**
 * Portrait: photo + scanlines + a cyan scan bar, occasional glitch slices,
 * a face-ID box that locks on, HUD brackets, and a name plate.
 */
function portrait(ctx) {
  const { T, k, p } = ctx;
  const { x, y, w, h } = FRAME;
  let s = `<g class="fi" style="--d:.6s">`;
  // The photo is defined once (in this section's defs) and reused by the glitch slices.
  s += `<clipPath id="pf"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14"/></clipPath>`;
  s += `<g clip-path="url(#pf)">`;
  s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${C.bg}"/>`;
  s += `<use href="#ph" x="${x}" y="${y}"/>`;
  // Neon wash: cyan from the left (his face side), pink from the bottom right.
  s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#g-pwash)"/>`;
  s += `<rect x="${x}" y="${y + h - 150}" width="${w}" height="150" fill="url(#g-pfade)"/>`;
  s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#p-scan)" opacity=".5"/>`;
  // Glitch: three slices of the photo jump sideways for a moment.
  [
    [118, 14, 0.4],
    [212, 8, 2.6],
    [300, 18, 4.3],
  ].forEach(([sy, sh, gd], i) => {
    s += `<clipPath id="gs${i}"><rect x="${x}" y="${y + sy}" width="${w}" height="${sh}"/></clipPath>`;
    s += `<g class="gl" style="--d:${gd}s"><g clip-path="url(#gs${i})"><use href="#ph" x="${x}" y="${y}"/><rect x="${x}" y="${y + sy}" width="${w}" height="${sh}" fill="${i % 2 ? C.pink : C.cyan}" opacity=".22"/></g></g>`;
  });
  s += `<rect class="scan" style="--h:${h + 70}px" x="${x}" y="${y - 70}" width="${w}" height="70" fill="url(#g-scanbar)"/>`;
  s += `</g>`;
  s += `<rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}" rx="14" fill="none" stroke="${C.cyan}" stroke-opacity=".35"/>`;
  s += k.brackets(x, y, w, h, 24, 7, C.cyan, 2);
  s += `</g>`;

  // Face-ID box: corners close in on the face, then the label appears.
  const f = { x: x + 18, y: y + 96, w: 200, h: 214 };
  s += `<g class="fi" style="--d:2.2s">`;
  s += `<g opacity=".9">${k.brackets(f.x, f.y, f.w, f.h, 16, 0, C.pink, 1.6)}</g>`;
  s += `<animate attributeName="opacity" values="1;.35;1" dur="2.6s" begin="3s" repeatCount="indefinite"/>`;
  s += `</g>`;
  const tagW = T.width('FACE.ID  MATCH', 'b', 9, 0.16) + 16;
  s += `<g class="fi" style="--d:2.8s"><rect x="${f.x}" y="${f.y - 22}" width="${r1(tagW)}" height="16" rx="3" fill="${C.pink}"/>${T.run('FACE.ID  MATCH', { font: 'b', size: 9, x: f.x + 8, y: f.y - 11, fill: '#14051a', track: 0.16 })}</g>`;

  // ID tag, top left.
  const idText = `ID // ${p.name.full.toUpperCase().replace(/\s+/g, '.')}`;
  const idW = T.width(idText, 'b', 9.5, 0.16) + 18;
  s += `<g class="fi" style="--d:1s"><rect x="${x + 12}" y="${y + 12}" width="${r1(idW)}" height="20" rx="4" fill="rgba(7,11,26,.82)" stroke="${C.cyan}" stroke-opacity=".4"/>${T.run(idText, { font: 'b', size: 9.5, x: x + 21, y: y + 25.5, fill: C.cyan, track: 0.16 })}</g>`;
  // REC dot, top right.
  s += `<g class="fi" style="--d:1s"><circle class="blink" cx="${x + w - 52}" cy="${y + 22}" r="4" fill="${C.pink}"/>${T.run('LIVE', { font: 'b', size: 9.5, x: x + w - 42, y: y + 25.5, fill: C.ink, track: 0.2 })}</g>`;

  // Name plate.
  const loc = `${p.location.based} · ${p.location.availability}`.toUpperCase();
  s += `<g class="fu" style="--d:1.2s">`;
  s += T.run(p.name.full.toUpperCase(), { font: 'p', size: 17, x: x + 20, y: y + h - 44, fill: C.ink, track: 0.1 });
  s += T.run(p.roles.short.toUpperCase(), { font: 'b', size: 10, x: x + 20, y: y + h - 24, fill: C.cyan, track: 0.12 });
  s += T.run(loc, { font: 'm', size: 9.5, x: x + w - 20, y: y + h - 24, fill: C.mute, track: 0.1, anchor: 'end' });
  s += `</g>`;
  return s;
}

/** Defs this section needs: the photo itself and its colour washes. */
export function heroDefs(art) {
  const { w, h } = FRAME;
  return [
    `<image id="ph" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" href="data:image/jpeg;base64,${art('portrait.jpg')}"/>`,
    `<linearGradient id="g-pwash" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.cyan}" stop-opacity=".16"/><stop offset=".45" stop-color="${C.violet}" stop-opacity="0"/><stop offset="1" stop-color="${C.pink}" stop-opacity=".22"/></linearGradient>`,
    `<linearGradient id="g-pfade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.bg}" stop-opacity="0"/><stop offset=".55" stop-color="${C.bg}" stop-opacity=".8"/><stop offset="1" stop-color="${C.bg}" stop-opacity=".96"/></linearGradient>`,
  ].join('');
}
