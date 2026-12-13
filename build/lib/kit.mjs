/**
 * The HUD's shared look: palette, page geometry, gradients/filters, the
 * animation CSS, and small drawing helpers used by every section.
 *
 * Animation rule: a CSS `transform` animation overrides an element's
 * transform attribute, so animated classes (.fu, .dr1, .gl, ...) always go
 * on a wrapper with no transform attribute of its own.
 */

// Page: 1000 wide; panels inset 12; content runs 48..952.
export const W = 1000;
export const PX = 12;
export const PW = 976;
export const X0 = 48;
export const X1 = 952;
export const GAP = 14; // between panels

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
.fu{opacity:0;animation:fu .9s cubic-bezier(.2,.7,.2,1) forwards;animation-delay:var(--d,0s)}
@keyframes fu{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.fi{opacity:0;animation:fi 1.1s ease forwards;animation-delay:var(--d,0s)}
@keyframes fi{to{opacity:1}}
.ltr{opacity:0;animation:ltr .75s cubic-bezier(.2,.8,.2,1) forwards;animation-delay:var(--d,0s)}
@keyframes ltr{from{opacity:0;transform:translateY(-300px)}55%{opacity:1}to{opacity:1;transform:none}}
.blink{animation:blink 1.05s steps(1) infinite}@keyframes blink{50%{opacity:0}}
.pulse{animation:pulse 2.4s ease-in-out infinite;animation-delay:var(--d,0s)}@keyframes pulse{0%,100%{opacity:.35}50%{opacity:1}}
.flk{animation:flk 6.5s linear infinite;animation-delay:var(--d,0s)}
@keyframes flk{0%,17%,19.5%,22%,61%,63%,100%{opacity:1}18%,21%,62%{opacity:.2}}
.dr1{animation:dr1 19s ease-in-out infinite alternate}@keyframes dr1{to{transform:translate(-150px,60px)}}
.dr2{animation:dr2 24s ease-in-out infinite alternate}@keyframes dr2{to{transform:translate(160px,-50px)}}
.scan{animation:scan 5.5s linear infinite;animation-delay:var(--d,0s)}@keyframes scan{from{transform:translateY(0)}to{transform:translateY(var(--h))}}
.gl{opacity:0;animation:gl 6.5s steps(1) infinite;animation-delay:var(--d,0s)}
@keyframes gl{0%,90%{opacity:0;transform:none}91%{opacity:1;transform:translateX(10px)}92.5%{transform:translateX(-7px)}94%{transform:translateX(4px)}95%,100%{opacity:0;transform:none}}
.nd{opacity:.12;animation:nd var(--t) linear infinite;animation-delay:var(--d)}@keyframes nd{0%{opacity:1}30%,100%{opacity:.12}}
.shine{animation:shine 7s ease-in-out infinite;animation-delay:var(--d,0s)}@keyframes shine{0%{transform:translateX(0)}22%,100%{transform:translateX(560px)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.fu,.fi,.ltr{opacity:1!important}.gl{opacity:0!important}}
`.trim();

/** Gradients, patterns and filters every section can point at. */
export function sharedDefs() {
  return [
    `<linearGradient id="g-panel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1029"/><stop offset="1" stop-color="#060915"/></linearGradient>`,
    `<linearGradient id="g-edge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.cyan}" stop-opacity=".75"/><stop offset=".5" stop-color="${C.violet}" stop-opacity=".35"/><stop offset="1" stop-color="${C.pink}" stop-opacity=".75"/></linearGradient>`,
    `<linearGradient id="g-hr" x1="0" x2="1"><stop offset="0" stop-color="${C.cyan}" stop-opacity="0"/><stop offset=".3" stop-color="${C.cyan}" stop-opacity=".6"/><stop offset=".7" stop-color="${C.pink}" stop-opacity=".6"/><stop offset="1" stop-color="${C.pink}" stop-opacity="0"/></linearGradient>`,
    `<radialGradient id="g-bp"><stop offset="0" stop-color="${C.pink}" stop-opacity=".26"/><stop offset="1" stop-color="${C.pink}" stop-opacity="0"/></radialGradient>`,
    `<radialGradient id="g-bc"><stop offset="0" stop-color="${C.cyan}" stop-opacity=".17"/><stop offset="1" stop-color="${C.cyan}" stop-opacity="0"/></radialGradient>`,
    `<radialGradient id="g-bv"><stop offset="0" stop-color="${C.violet}" stop-opacity=".22"/><stop offset="1" stop-color="${C.violet}" stop-opacity="0"/></radialGradient>`,
    `<pattern id="p-dots" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#1a2350"/></pattern>`,
    `<pattern id="p-scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1.3" fill="#000" opacity=".55"/></pattern>`,
    `<linearGradient id="g-scanbar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.cyan}" stop-opacity="0"/><stop offset=".85" stop-color="${C.cyan}" stop-opacity=".22"/><stop offset="1" stop-color="${C.cyan}" stop-opacity=".7"/></linearGradient>`,
    `<linearGradient id="g-shine" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`,
    // Blur only: drawn under a sharp copy, it becomes the neon halo.
    `<filter id="f-b3" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="3"/></filter>`,
    `<filter id="f-b7" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="7"/></filter>`,
    `<filter id="f-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`,
  ].join('');
}

export function makeKit(T) {
  /** Rounded panel with dot grid, drifting colour blobs and a neon edge. */
  function panel(id, h, blobs = []) {
    const cid = `pc-${id}`;
    let s = `<clipPath id="${cid}"><rect x="${PX}" y="0" width="${PW}" height="${h}" rx="22"/></clipPath>`;
    s += `<rect x="${PX}" y="0" width="${PW}" height="${h}" rx="22" fill="url(#g-panel)"/>`;
    s += `<g clip-path="url(#${cid})"><rect x="${PX}" y="0" width="${PW}" height="${h}" fill="url(#p-dots)" opacity=".8"/>`;
    for (const [cx, cy, rad, grad, cls] of blobs) s += `<circle class="${cls}" cx="${cx}" cy="${cy}" r="${rad}" fill="url(#${grad})"/>`;
    s += `</g><rect x="${PX + 0.6}" y=".6" width="${PW - 1.2}" height="${h - 1.2}" rx="21.5" fill="none" stroke="url(#g-edge)" stroke-width="1.2"/>`;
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

  return { panel, label, meta, chip, chips, para, brackets };
}
