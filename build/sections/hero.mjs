/**
 * 01 - Hero: header bar, neon-sign name, typewriter roles, tagline, rolling
 * stat counters, and the portrait in a scanned HUD frame.
 */
import { C, X1, PX, PW, r1 } from '../lib/kit.mjs';
import { PORTRAIT } from '../config.mjs';

const H = 560;
const FRAME = { x: 56, y: 84, w: 340, h: 440 }; // portrait frame, left
const TX = 452; // text column x (right of the portrait)

export function hero(ctx) {
  const { T, k, p, content } = ctx;
  let s = k.panel('hero', H, [
    [230, 150, 320, 'g-bp'],
    [820, 470, 280, 'g-bc'],
  ]).svg;
  const handle = new URL(p.socials.find((x) => x.label === 'GitHub').href).pathname.slice(1);

  // ── header bar ──
  s += `<g class="fi" style="--d:0s">`;
  s += `<path d="${hexagon(44, 30, 16)}" fill="rgba(34,228,255,.08)" stroke="${C.cyan}" stroke-width="1.4"/>`;
  s += T.run(initials(p.name.full), { font: 'o', size: 10.5, x: 44, y: 34, anchor: 'middle', fill: C.cyan, track: 0.04 });
  s += T.run(handle, { font: 'b', size: 15, x: 72, y: 35, fill: C.ink });
  s += T.run('~/profile.sys', { font: 'm', size: 13, x: 72 + T.width(handle, 'b', 15) + 10, y: 35, fill: C.dim });
  if (p.available) s += statusPill(T, content.hero.availableLabel.toUpperCase(), X1, 30);
  s += `</g><rect x="${PX}" y="58" width="${PW}" height="1" fill="url(#g-hr)"/>`;

  // ── prompt + neon name ──
  s += `<g class="fi" style="--d:.1s">${T.run('~/rahul $ whoami', {
    font: 'b', size: 14, x: TX, y: 106, fill: C.ink,
    marks: [{ from: 0, to: 7, fill: C.cyan }, { from: 7, to: 10, fill: C.pink }],
  })}</g>`;
  s += neonWord(ctx, p.name.first.toUpperCase(), { x: TX - 3, y: 196, size: 82, core: '#fff3f8', glow: C.pink, delay: 0.15 });
  s += neonWord(ctx, p.name.last.toUpperCase(), { x: TX - 3, y: 282, size: 82, core: '#aef6ff', glow: C.cyan, delay: 0.4, tube: true });

  // ── typewriter: the short role, then the hero pills ──
  const roles = [p.roles.short, ...content.hero.pills];
  s += `<g class="fi" style="--d:.7s">${T.run('>', { font: 'b', size: 20, x: TX, y: 334, fill: C.pink })}</g>`;
  s += typewriter(T, roles, { x: TX + 24, y: 334, size: 20, fill: C.cyan, begin: 0.9 });

  // ── tagline, with the portfolio's highlight word in pink ──
  const tag = k.para(p.tagline, {
    x: TX, y: 380, size: 15, lh: 24, maxW: X1 - TX, fill: C.mute,
    phrases: [{ text: content.hero.taglineHighlight, fill: C.pink }],
  });
  s += `<g class="fu" style="--d:.6s">${tag.svg}</g>`;

  // ── stats ──
  p.stats.forEach((st, j) => {
    s += statBox(T, st, TX + j * 170, 430, 156, 84, 0.7 + j * 0.1);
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
  s += `<circle cx="${r1(x + 17)}" cy="${cy}" r="4" fill="none" stroke="${C.lime}"><animate attributeName="r" values="4;11" dur="2s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;0" dur="2s" repeatCount="indefinite"/></circle>`;
  s += T.run(text, { font: 'b', size: 10.5, x: x + 30, y: cy + 4, fill: C.lime, track: 0.14 });
  return s;
}

/**
 * A word as a neon sign: a pre-blurred halo picture underneath (it flickers
 * now and then), the sharp tube on top. Letters drop in one by one.
 * `tube` draws outlined letters instead of filled ones.
 */
function neonWord(ctx, str, { x, y, size, core, glow, delay, tube = false }) {
  const { T, B } = ctx;
  const sw = r1(2.2 / (size / 1000)); // stroke in font units = 2.2px
  const track = 0.06;
  const w = T.width(str, 'o', size, track);
  // Halo: the word itself, thicker, in the glow colour, blurred at build time.
  const haloInner = T.run(str, { font: 'o', size, x, y, track, attrs: tube ? `fill="none" stroke="${glow}" stroke-width="${sw * 3}"` : `fill="${glow}" stroke="${glow}" stroke-width="${sw}"` });
  const halo = B.glow(haloInner, { x, y: y - size * 0.75, w, h: size * 0.78 }, { blur: 8 });
  const letter = (i) => `class="ltr" style="--d:${(delay + i * 0.05).toFixed(2)}s"`;
  const paint = tube ? `fill="rgba(34,228,255,.07)" stroke="${core}" stroke-width="${sw}" stroke-linejoin="round"` : `fill="${core}"`;
  const body = T.run(str, { font: 'o', size, x, y, track, letter, attrs: paint });
  return `<g class="fi" style="--d:${(delay + 0.25).toFixed(2)}s"><g class="flk" style="--d:${(delay + 2.5).toFixed(2)}s">${halo}</g></g>${body}`;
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
    s += `<animateTransform attributeName="transform" type="translate" values="0 0;0 -${(strip.length - 1) * L}" keyTimes="0;1" calcMode="spline" keySplines=".2 .75 .25 1" dur="1.5s" begin="${(d + 0.1 + ci * 0.15).toFixed(2)}s" fill="freeze"/>`;
    strip.forEach((n, ri) => {
      s += T.run(String(n), { font: 'o', size, x: cx + colW / 2, y: base + ri * L, anchor: 'middle', fill: C.ink });
    });
    s += `</g></g>`;
    cx += colW + 1;
  });
  if (suffix) s += `<g class="fi" style="--d:${(d + 1.2).toFixed(2)}s">${T.run(suffix, { font: 'o', size, x: cx + 2, y: base, fill: C.pink })}</g>`;
  s += `<g class="fi" style="--d:${(d + 0.15).toFixed(2)}s">${T.run(st.label.toUpperCase(), { font: 'b', size: 10, x: x + 18, y: y + 68, fill: C.mute, track: 0.14 })}</g>`;
  return s;
}

/**
 * Portrait: the photo (its tint, vignette, fade and scanlines are baked in by
 * sync.mjs), a cyan scan bar sweeping up and down, a rare glitch, a face-ID
 * box that locks on, HUD brackets, and a name plate.
 */
function portrait(ctx) {
  const { T, k, p } = ctx;
  const { x, y, w, h } = FRAME;
  let s = `<g class="fi" style="--d:.2s">`;
  // The photo is defined once (heroDefs) and reused by the glitch slices.
  s += `<clipPath id="pf"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14"/></clipPath>`;
  s += `<g clip-path="url(#pf)">`;
  s += `<use href="#ph" x="${x}" y="${y}"/>`;
  // Glitch: two thin slices of the photo jump sideways for a moment.
  [
    [130, 10, 1.5],
    [300, 14, 5.5],
  ].forEach(([sy, sh, gd], i) => {
    s += `<clipPath id="gs${i}"><rect x="${x}" y="${y + sy}" width="${w}" height="${sh}"/></clipPath>`;
    s += `<g class="gl" style="--d:${gd}s"><g clip-path="url(#gs${i})"><use href="#ph" x="${x}" y="${y}"/><rect x="${x}" y="${y + sy}" width="${w}" height="${sh}" fill="${i % 2 ? C.pink : C.cyan}" opacity=".2"/></g></g>`;
  });
  s += `<rect class="scan" style="--h:${h + 70}px" x="${x}" y="${y - 70}" width="${w}" height="70" fill="url(#g-scanbar)"/>`;
  s += `</g>`;
  s += `<rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}" rx="14" fill="none" stroke="${C.cyan}" stroke-opacity=".35"/>`;
  s += k.brackets(x, y, w, h, 24, 7, C.cyan, 2);
  s += `</g>`;

  // Face-ID box: locks onto the face, breathes, and is tagged beside it.
  const f = { x: x + PORTRAIT.face.x, y: y + PORTRAIT.face.y, w: PORTRAIT.face.w, h: PORTRAIT.face.h };
  s += `<g class="fi" style="--d:1.1s"><g>${k.brackets(f.x, f.y, f.w, f.h, 14, 0, C.pink, 1.6)}`;
  s += `<animate attributeName="opacity" values="1;.4;1" keyTimes="0;.5;1" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" dur="3s" begin="2s" repeatCount="indefinite"/></g></g>`;
  const tagText = 'FACE.ID  MATCH';
  const tagW = T.width(tagText, 'b', 9, 0.16) + 16;
  s += `<g class="fi" style="--d:1.4s"><rect x="${f.x + f.w + 8}" y="${f.y}" width="${r1(tagW)}" height="16" rx="3" fill="${C.pink}"/>${T.run(tagText, { font: 'b', size: 9, x: f.x + f.w + 16, y: f.y + 11, fill: '#14051a', track: 0.16 })}</g>`;

  // ID tag, top left.
  const idText = `ID // ${p.name.full.toUpperCase().replace(/\s+/g, '.')}`;
  const idW = T.width(idText, 'b', 9.5, 0.16) + 18;
  s += `<g class="fi" style="--d:.5s"><rect x="${x + 12}" y="${y + 12}" width="${r1(idW)}" height="20" rx="4" fill="rgba(7,11,26,.82)" stroke="${C.cyan}" stroke-opacity=".4"/>${T.run(idText, { font: 'b', size: 9.5, x: x + 21, y: y + 25.5, fill: C.cyan, track: 0.16 })}</g>`;
  // LIVE dot, top right.
  s += `<g class="fi" style="--d:.5s"><rect x="${x + w - 64}" y="${y + 12}" width="52" height="20" rx="4" fill="rgba(7,11,26,.82)"/><circle class="blink" cx="${x + w - 52}" cy="${y + 22}" r="4" fill="${C.pink}"/>${T.run('LIVE', { font: 'b', size: 9.5, x: x + w - 42, y: y + 25.5, fill: C.ink, track: 0.2 })}</g>`;

  // Name plate.
  const loc = `${p.location.based} · ${p.location.availability}`.toUpperCase();
  s += `<g class="fu" style="--d:.6s">`;
  s += T.run(p.name.full.toUpperCase(), { font: 'p', size: 17, x: x + 20, y: y + h - 44, fill: C.ink, track: 0.1 });
  s += T.run(p.roles.short.toUpperCase(), { font: 'b', size: 10, x: x + 20, y: y + h - 24, fill: C.cyan, track: 0.12 });
  s += T.run(loc, { font: 'm', size: 9.5, x: x + w - 20, y: y + h - 24, fill: C.mute, track: 0.1, anchor: 'end' });
  s += `</g>`;
  return s;
}

/** Defs this section needs: the photo itself. */
export function heroDefs(art) {
  const { w, h } = FRAME;
  return {
    ph: `<image id="ph" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" href="data:image/jpeg;base64,${art('portrait.jpg')}"/>`,
  };
}
