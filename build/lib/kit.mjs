/**
 * The HUD's shared look: palette, panel geometry, gradients, the animation
 * CSS, and small drawing helpers used by every section.
 *
 * Each section is its own SVG image (see build.mjs), 1000 wide, with its
 * panel filling the image.
 *
 * Performance rules (a browser redraws an animated SVG image completely on
 * every frame, so every layer is paid 60 times a second):
 *  - no live filters (blur) and no full-panel pattern or overlay layers;
 *    soft static pieces are pre-rendered by lib/bake.mjs;
 *  - animate opacity and transforms of small things only.
 * Animation rule: a CSS `transform` animation overrides an element's transform
 * attribute, so animated classes always go on a wrapper with no transform.
 */

export const W = 1000;
export const PX = 1; // panel inset inside its image
export const PW = 998;
export const X0 = 48; // content column
export const X1 = 952;

export const C = {
  bg: '#070b1a',
  ink: '#eef2ff',
  soft: '#c3cbe6',
  mute: '#8a94b8',
  dim: '#4f5a86',
  line: '#1d2652',
  chip: '#0b1130',
  cyan: '#22e4ff',
  pink: '#ff3d8b',
  violet: '#9b6bff',
  lime: '#3dffa8',
  sun: '#ffc857',
};

export const r1 = (n) => Math.round(n * 10) / 10;
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const CSS = `
.fu{opacity:0;animation:fu .7s cubic-bezier(.2,.7,.2,1) forwards;animation-delay:var(--d,0s)}
@keyframes fu{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
.fi{opacity:0;animation:fi .8s ease forwards;animation-delay:var(--d,0s)}
@keyframes fi{to{opacity:1}}
.ltr{opacity:0;animation:ltr .6s cubic-bezier(.2,.8,.2,1) forwards;animation-delay:var(--d,0s)}
@keyframes ltr{from{opacity:0;transform:translateY(-300px)}55%{opacity:1}to{opacity:1;transform:none}}
.blink{animation:blink 1.1s steps(1) infinite}@keyframes blink{50%{opacity:0}}
.flk{animation:flk 7s ease-in-out infinite;animation-delay:var(--d,0s)}
@keyframes flk{0%,16%,21%,64%,68%,100%{opacity:1}17.5%,19.5%{opacity:.45}18.5%{opacity:.8}66%{opacity:.5}}
.scan{animation:scan 4.6s ease-in-out infinite alternate;animation-delay:var(--d,0s)}@keyframes scan{from{transform:translateY(0)}to{transform:translateY(var(--h))}}
.gl{opacity:0;animation:gl 9s steps(1) infinite;animation-delay:var(--d,0s)}
@keyframes gl{0%,94%{opacity:0;transform:none}94.6%{opacity:1;transform:translateX(7px)}95.6%{transform:translateX(-5px)}96.6%,100%{opacity:0;transform:none}}
.nd{opacity:.15;animation:nd var(--t) ease-out infinite;animation-delay:var(--d)}@keyframes nd{0%{opacity:1}35%,100%{opacity:.15}}
.shine{animation:shine 8s ease-in-out infinite;animation-delay:var(--d,0s)}@keyframes shine{0%{transform:translateX(0)}20%,100%{transform:translateX(var(--sx,560px))}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.fu,.fi,.ltr{opacity:1!important}.gl{opacity:0!important}}
`.trim();

/** Gradients any section can point at, by id. build.mjs includes only the ones an image uses. */
export function sharedDefs() {
  const dot = (id, color) => `<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity=".95"/><stop offset=".35" stop-color="${color}" stop-opacity=".45"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;
  const list = [
    `<linearGradient id="g-panel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1029"/><stop offset="1" stop-color="#060915"/></linearGradient>`,
    `<linearGradient id="g-edge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.cyan}" stop-opacity=".75"/><stop offset=".5" stop-color="${C.violet}" stop-opacity=".35"/><stop offset="1" stop-color="${C.pink}" stop-opacity=".75"/></linearGradient>`,
    `<linearGradient id="g-hr" x1="0" x2="1"><stop offset="0" stop-color="${C.cyan}" stop-opacity="0"/><stop offset=".3" stop-color="${C.cyan}" stop-opacity=".6"/><stop offset=".7" stop-color="${C.pink}" stop-opacity=".6"/><stop offset="1" stop-color="${C.pink}" stop-opacity="0"/></linearGradient>`,
    `<radialGradient id="g-bp"><stop offset="0" stop-color="${C.pink}" stop-opacity=".26"/><stop offset="1" stop-color="${C.pink}" stop-opacity="0"/></radialGradient>`,
    `<radialGradient id="g-bc"><stop offset="0" stop-color="${C.cyan}" stop-opacity=".17"/><stop offset="1" stop-color="${C.cyan}" stop-opacity="0"/></radialGradient>`,
    `<radialGradient id="g-bv"><stop offset="0" stop-color="${C.violet}" stop-opacity=".22"/><stop offset="1" stop-color="${C.violet}" stop-opacity="0"/></radialGradient>`,
    // Soft glowing dots (instead of blurred circles).
    dot('g-dc', C.cyan),
    dot('g-dp', C.pink),
    dot('g-dw', '#ffffff'),
    `<linearGradient id="g-scanbar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.cyan}" stop-opacity="0"/><stop offset=".85" stop-color="${C.cyan}" stop-opacity=".2"/><stop offset="1" stop-color="${C.cyan}" stop-opacity=".65"/></linearGradient>`,
    `<linearGradient id="g-shine" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`,
  ];
  return Object.fromEntries(list.map((s) => [s.match(/id="([^"]+)"/)[1], s]));
}

/**
 * @param T text kit   @param B bake kit (lib/bake.mjs)
 */
export function makeKit(T, B) {
  /**
   * Rounded panel: one pre-rendered background picture (the gradient plus soft
   * colour blobs, `[cx, cy, r, gradientId]`) and a neon edge.
   */
  function panel(id, h, blobs = []) {
    const cid = `pc-${id}`;
    const inner = `<rect x="${PX}" y="0" width="${PW}" height="${h}" fill="url(#g-panel)"/>` + blobs.map(([cx, cy, rad, grad]) => `<circle cx="${cx}" cy="${cy}" r="${rad}" fill="url(#${grad})"/>`).join('');
    let s = `<clipPath id="${cid}"><rect x="${PX}" y="0" width="${PW}" height="${h}" rx="22"/></clipPath>`;
    s += `<g clip-path="url(#${cid})">${B.bake(inner, { x: PX, y: 0, w: PW, h })}</g>`;
    s += `<rect x="${PX + 0.6}" y=".6" width="${PW - 1.2}" height="${h - 1.2}" rx="21.5" fill="none" stroke="url(#g-edge)" stroke-width="1.2"/>`;
    return { svg: s, clip: cid };
  }

  /** Section heading: diamond, "02 //", NAME in tracked mono. */
  function label(num, text, x, y, color = C.cyan, d = 0) {
    let s = `<g class="fi" style="--d:${d}s">`;
    s += `<rect x="${x}" y="${y - 8}" width="6" height="6" fill="${color}" transform="rotate(45 ${x + 3} ${y - 5})"/>`;
    let cx = x + 16;
    if (num) {
      s += T.run(`${num} //`, { font: 'b', size: 11.5, x: cx, y, fill: C.dim, track: 0.12 });
      cx += T.width(`${num} //`, 'b', 11.5, 0.12) + 9;
    }
    s += T.run(text, { font: 'b', size: 11.5, x: cx, y, fill: color, track: 0.22 });
    return s + '</g>';
  }

  /** Small right-aligned meta text for a section heading line. */
  const meta = (text, y, d = 0) =>
    `<g class="fi" style="--d:${d}s">${T.run(text, { font: 'b', size: 10.5, x: X1, y, fill: C.dim, track: 0.16, anchor: 'end' })}</g>`;

  /** Pill chip at (x, y top). Returns its width so callers can flow chips. */
  function chip(text, x, y, o = {}) {
    const { size = 11, h = 22, padX = 9, stroke = C.line, color = C.soft, fill = 'rgba(255,255,255,.03)', font = 'm', track = 0 } = o;
    const w = T.width(text, font, size, track) + padX * 2;
    let s = `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${h}" rx="${h / 2}" fill="${fill}" stroke="${stroke}" stroke-width="1"/>`;
    s += T.run(text, { font, size, x: x + padX, y: y + h / 2 + size * 0.36, fill: color, track });
    return { svg: s, w };
  }

  /** Chips flowing left to right, wrapping at maxW. `style(i)` gives per-chip options. */
  function chips(list, x, y, maxW, o = {}, style = () => ({})) {
    const gap = o.gap ?? 7;
    const h = o.h ?? 22;
    let cx = x;
    let cy = y;
    let s = '';
    list.forEach((t, i) => {
      const opts = { ...o, ...style(i) };
      const w = T.width(t, opts.font || 'm', opts.size || 11, opts.track || 0) + (opts.padX ?? 9) * 2;
      if (cx > x && cx + w > x + maxW) {
        cx = x;
        cy += h + gap;
      }
      s += chip(t, cx, cy, opts).svg;
      cx += w + gap;
    });
    return { svg: s, h: cy + h - y };
  }

  /**
   * Wrapped paragraph. `phrases` = [{text, fill}] are coloured wherever they
   * occur, even across a line break.
   */
  function para(text, o) {
    const { x, y, size = 14, lh = 22, maxW, fill = C.soft, font = 'm', phrases = [], track = 0 } = o;
    const { lines, norm } = T.wrap(text, font, size, maxW, track);
    const ranges = [];
    for (const ph of phrases) {
      let at = norm.indexOf(ph.text);
      while (at >= 0) {
        ranges.push({ from: at, to: at + ph.text.length, fill: ph.fill });
        at = norm.indexOf(ph.text, at + 1);
      }
    }
    let s = '';
    lines.forEach((ln, i) => {
      const marks = ranges
        .filter((rg) => rg.to > ln.start && rg.from < ln.start + ln.text.length)
        .map((rg) => ({ from: rg.from - ln.start, to: rg.to - ln.start, fill: rg.fill }));
      s += T.run(ln.text, { font, size, x, y: y + i * lh, fill, marks, track });
    });
    return { svg: s, h: lines.length * lh, n: lines.length };
  }

  /** HUD corner brackets around a box, `off` px outside it. */
  function brackets(x, y, w, h, len = 18, off = 6, color = C.cyan, sw = 2) {
    const [l, t, rr, b] = [x - off, y - off, x + w + off, y + h + off];
    const d = `M${l} ${t + len}V${t}H${l + len}M${rr - len} ${t}H${rr}V${t + len}M${rr} ${b - len}V${b}H${rr - len}M${l + len} ${b}H${l}V${b - len}`;
    return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="square"/>`;
  }

  /** A soft glowing dot (radial gradient, no filter): `g` = g-dc | g-dp | g-dw. */
  const halo = (cx, cy, rad, g, attrs = '') => `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${rad}" fill="url(#${g})"${attrs ? ' ' + attrs : ''}/>`;

  /**
   * Stat box with an odometer: each digit is a column of numerals that rolls up
   * (one full turn, then on to its value) behind a one-digit clip window.
   * `st` = {value: "640+", label}. The label wraps to the box's width.
   * Options: size (numeral size), labelSize, pad (inner left/top), accent.
   */
  function stat(st, x, y, w, h, d, o = {}) {
    const { size = 32, labelSize = 10, pad = 18, accent = C.cyan } = o;
    let s = `<g class="fu" style="--d:${d}s">`;
    s += `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${h}" rx="10" fill="rgba(255,255,255,.025)" stroke="${C.line}"/>`;
    s += `<path d="M${r1(x)} ${r1(y + 14)}V${r1(y + 3)}a3 3 0 0 1 3-3H${r1(x + 14)}M${r1(x + w - 14)} ${r1(y + h)}H${r1(x + w - 3)}a3 3 0 0 0 3-3V${r1(y + h - 14)}" fill="none" stroke="${accent}" stroke-width="1.6"/>`;
    s += '</g>';

    const L = Math.round(size * 1.25); // numeral row height
    const base = y + pad + size * 0.8;
    const digits = st.value.match(/\d/g) || [];
    const suffix = st.value.replace(/\d/g, '');
    const colW = Math.max(...'0123456789'.split('').map((n) => T.width(n, 'o', size)));
    let cx = x + pad;
    digits.forEach((dg, ci) => {
      const target = +dg;
      const strip = [...Array(10).keys(), ...Array.from({ length: target + 1 }, (_, i) => i)];
      const id = `odo-${Math.round(x)}-${Math.round(y)}-${ci}`;
      s += `<clipPath id="${id}"><rect x="${r1(cx - 2)}" y="${r1(base - size)}" width="${r1(colW + 4)}" height="${L}"/></clipPath>`;
      s += `<g clip-path="url(#${id})"><g>`;
      s += `<animateTransform attributeName="transform" type="translate" values="0 0;0 -${(strip.length - 1) * L}" keyTimes="0;1" calcMode="spline" keySplines=".2 .75 .25 1" dur="1.5s" begin="${(d + 0.1 + ci * 0.15).toFixed(2)}s" fill="freeze"/>`;
      strip.forEach((n, ri) => {
        s += T.run(String(n), { font: 'o', size, x: cx + colW / 2, y: base + ri * L, anchor: 'middle', fill: C.ink });
      });
      s += `</g></g>`;
      cx += colW + 1;
    });
    if (suffix) s += `<g class="fi" style="--d:${(d + 1.2).toFixed(2)}s">${T.run(suffix, { font: 'o', size, x: cx + 2, y: base, fill: C.pink })}</g>`;
    const { lines } = T.wrap(st.label.toUpperCase(), 'b', labelSize, w - pad * 2, 0.14);
    s += `<g class="fi" style="--d:${(d + 0.15).toFixed(2)}s">`;
    lines.forEach((ln, i) => {
      s += T.run(ln.text, { font: 'b', size: labelSize, x: x + pad, y: base + 24 + i * Math.round(labelSize * 1.3), fill: C.mute, track: 0.14 });
    });
    return s + '</g>';
  }

  return { panel, label, meta, chip, chips, para, brackets, halo, stat };
}
