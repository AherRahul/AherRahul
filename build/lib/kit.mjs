/**
 * The card's shared look: the portfolio's fonts and colours, panel geometry,
 * gradients, the animation CSS, and the small drawing helpers the card uses.
 *
 * The card is one SVG image, 1000 wide, with its panel filling the image.
 *
 * Look: the portfolio's (portfolio-v2 app/globals.css and its dark sections):
 * near-black with an indigo glow and a faint grid, Space Grotesk headings,
 * Geist text, small tracked uppercase labels in light indigo.
 *
 * Performance rules. A browser redraws an animated SVG image completely on
 * every frame in which something in it moves, and draws nothing while all of
 * it is still (measured: a dot moving all the time costs ~740 ms of raster a
 * second; the same dot moving 1 s in every 20 costs nothing while it rests).
 *  - Ambient motion comes in short bursts with long rests, all in one shared
 *    window so they share frames (see BURST below).
 *  - No live filters (blur) and no full-panel pattern or overlay layers;
 *    soft static pieces are pre-rendered by lib/bake.mjs.
 *  - Blinks and typing are discrete steps: a frame only when they change.
 *    Even blinks keep to the burst (twice, then they hold): a steady blink
 *    would redraw the whole tall card about twice a second.
 *  - Loops are CSS, never SMIL: while a SMIL animation is active, Chrome
 *    redraws every frame, even through a stretch where its value holds
 *    (measured: ~50 frames a second for one resting ring). SMIL is used only
 *    for one-shot intros that end (fill="freeze").
 * Animation rule: a CSS `transform` animation overrides an element's transform
 * attribute, so animated classes always go on a wrapper with no transform.
 */

export const W = 1000;
export const PX = 1; // panel inset inside its image
export const PW = 998;
export const X0 = 48; // content column
export const X1 = 952;

/**
 * Font keys (build.mjs loads them), the portfolio's fonts:
 *   d  Space Grotesk 700   headings, names, numbers
 *   e  Space Grotesk 500   the tagline
 *   g  Geist 400           text
 *   h  Geist 600           small labels
 *   j  Geist 700           tracked uppercase labels, the button
 *   m  Geist Mono 400      addresses
 *   n  Geist Mono 600      the typed roles, the portfolio's address
 * Keys are single letters because they prefix every glyph id ("d37").
 */

/** The portfolio's palette on dark (globals.css). */
export const C = {
  bg: '#0a0a0c',
  ink: '#f5f5f5',
  soft: '#d4d4d8',
  mute: '#a1a1aa',
  dim: '#71717a',
  accent: '#6366f1', // --accent
  indigo: '#818cf8',
  aod: '#a5b4fc', // --accent-on-dark: labels, links, small type
  teal: '#2dd4bf',
  pink: '#f472b6',
  green: '#22c55e', // --status-available
  red: '#f87171',
};

/**
 * All ambient motion runs on one cycle: it moves during the first `on`
 * seconds of every `period`, starting `at` seconds in (after the intro), and
 * rests for the remainder. The card times its loops from this.
 */
export const BURST = { at: 3, period: 10, on: 1.8 };

export const r1 = (n) => Math.round(n * 10) / 10;
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Keyframe percent at which a burst of `sec` seconds ends within the cycle.
const pct = (sec) => r1((sec / BURST.period) * 100);

export const CSS = `
.fu{opacity:0;animation:fu .7s cubic-bezier(.2,.7,.2,1) forwards;animation-delay:var(--d,0s)}
@keyframes fu{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
.fi{opacity:0;animation:fi .8s ease forwards;animation-delay:var(--d,0s)}
@keyframes fi{to{opacity:1}}
.ltr{opacity:0;animation:ltr .7s cubic-bezier(.2,.8,.2,1) forwards;animation-delay:var(--d,0s)}
@keyframes ltr{from{opacity:0;transform:translateY(36px)}60%{opacity:1}to{opacity:1;transform:none}}
.blink{animation:blink ${BURST.period}s steps(1) infinite;animation-delay:var(--d,${BURST.at}s)}
@keyframes blink{${pct(0.45)}%,${pct(1.35)}%{opacity:0}${pct(0.9)}%,${pct(1.8)}%{opacity:1}}
.flk{animation:flk ${BURST.period}s linear infinite;animation-delay:var(--d,0s)}
@keyframes flk{0%,${pct(0.3)}%,${pct(0.9)}%,100%{opacity:1}${pct(0.45)}%,${pct(0.6)}%{opacity:.4}${pct(0.52)}%{opacity:.8}}
.sweep{animation:sweep ${BURST.period}s cubic-bezier(.45,0,.25,1) infinite;animation-delay:var(--d,0s)}
@keyframes sweep{0%{transform:translateX(0)}${pct(1.2)}%,100%{transform:translateX(var(--sx,560px))}}
.scanb{opacity:0;animation:scanb ${BURST.period}s ease-in-out infinite;animation-delay:var(--d,0s)}
@keyframes scanb{0%{opacity:0;transform:translateY(0)}${pct(0.2)}%{opacity:1}${pct(1.6)}%{opacity:1;transform:translateY(var(--h))}${pct(1.8)}%,100%{opacity:0;transform:translateY(var(--h))}}
.ping{opacity:0;transform-box:fill-box;transform-origin:center;animation:ping ${BURST.period}s cubic-bezier(.2,.6,.3,1) infinite;animation-delay:var(--d,0s)}
@keyframes ping{0%{opacity:.9;transform:none}${pct(1.4)}%,100%{opacity:0;transform:scale(var(--s,2.5))}}
.gl{opacity:0;animation:gl ${BURST.period}s steps(1) infinite;animation-delay:var(--d,0s)}
@keyframes gl{0%{opacity:1;transform:translateX(7px)}1%{transform:translateX(-5px)}2%,100%{opacity:0;transform:none}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.fu,.fi,.ltr{opacity:1!important}.gl,.scanb,.ping{opacity:0!important}}
`.trim();

/** Gradients the card points at, by id. build.mjs includes only the ones it uses. */
export function sharedDefs() {
  const blob = (id, color, a) => `<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="${a}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;
  const list = [
    `<linearGradient id="g-panel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121217"/><stop offset="1" stop-color="#09090b"/></linearGradient>`,
    `<linearGradient id="g-edge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.indigo}" stop-opacity=".6"/><stop offset=".35" stop-color="#ffffff" stop-opacity=".08"/><stop offset=".7" stop-color="#ffffff" stop-opacity=".08"/><stop offset="1" stop-color="${C.pink}" stop-opacity=".35"/></linearGradient>`,
    `<linearGradient id="g-hr" x1="0" x2="1"><stop offset="0" stop-color="${C.indigo}" stop-opacity="0"/><stop offset=".3" stop-color="${C.indigo}" stop-opacity=".7"/><stop offset=".7" stop-color="${C.pink}" stop-opacity=".6"/><stop offset="1" stop-color="${C.pink}" stop-opacity="0"/></linearGradient>`,
    // Panel glows (baked into the background by lib/bake.mjs).
    blob('g-bi', C.accent, 0.26), // indigo
    blob('g-bw', '#c2410c', 0.13), // the portfolio's warm glow
    blob('g-bp', C.pink, 0.14),
    `<linearGradient id="g-scanbar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.aod}" stop-opacity="0"/><stop offset=".85" stop-color="${C.aod}" stop-opacity=".18"/><stop offset="1" stop-color="${C.aod}" stop-opacity=".6"/></linearGradient>`,
    `<linearGradient id="g-shine" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`,
    `<linearGradient id="g-acc" x1="0" x2="1"><stop offset="0" stop-color="${C.accent}"/><stop offset="1" stop-color="${C.pink}"/></linearGradient>`,
  ];
  return Object.fromEntries(list.map((s) => [s.match(/id="([^"]+)"/)[1], s]));
}

/**
 * @param T text kit   @param B bake kit (lib/bake.mjs)
 */
export function makeKit(T, B) {
  /**
   * Rounded panel: one pre-rendered background picture (the gradient plus soft
   * glows, `[cx, cy, r, gradientId]`), the portfolio's faint grid, and an edge.
   */
  function panel(id, h, blobs = []) {
    const cid = `pc-${id}`;
    const inner = `<rect x="${PX}" y="0" width="${PW}" height="${h}" fill="url(#g-panel)"/>` + blobs.map(([cx, cy, rad, grad]) => `<circle cx="${cx}" cy="${cy}" r="${rad}" fill="url(#${grad})"/>`).join('');
    let s = `<clipPath id="${cid}"><rect x="${PX}" y="0" width="${PW}" height="${h}" rx="22"/></clipPath>`;
    s += `<g clip-path="url(#${cid})">${B.bake(inner, { x: PX, y: 0, w: PW, h })}`;
    // Grid: one static path, every 56 px, as on the portfolio's dark pages.
    let d = '';
    for (let x = 56; x < W; x += 56) d += `M${x} 0V${h}`;
    for (let y = 56; y < h; y += 56) d += `M0 ${y}H${W}`;
    s += `<path d="${d}" stroke="#ffffff" stroke-opacity=".028" stroke-width="1"/></g>`;
    s += `<rect x="${PX + 0.5}" y=".5" width="${PW - 1}" height="${h - 1}" rx="21.5" fill="none" stroke="url(#g-edge)" stroke-width="1"/>`;
    return { svg: s, clip: cid };
  }

  /**
   * Wrapped paragraph. `phrases` = [{text, fill}] are coloured wherever they
   * occur, even across a line break.
   */
  function para(text, o) {
    const { x, y, size = 13.5, lh = 21, maxW, fill = C.mute, font = 'g', phrases = [], track = 0 } = o;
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
  function brackets(x, y, w, h, len = 18, off = 6, color = C.aod, sw = 2) {
    const [l, t, rr, b] = [x - off, y - off, x + w + off, y + h + off];
    const d = `M${l} ${t + len}V${t}H${l + len}M${rr - len} ${t}H${rr}V${t + len}M${rr} ${b - len}V${b}H${rr - len}M${l + len} ${b}H${l}V${b - len}`;
    return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="square"/>`;
  }

  /**
   * A ring that pings out from (cx, cy) once per burst, then rests. CSS, not
   * SMIL: Chrome redraws an image on every frame while a SMIL animation is
   * active, even through a stretch where its value holds (measured: ~50
   * frames a second for this one ring), but draws nothing while a CSS
   * animation holds.
   */
  const ping = (cx, cy, r0, r, color, at = BURST.at) =>
    `<circle class="ping" style="--d:${at}s;--s:${r1(r / r0)}" cx="${r1(cx)}" cy="${r1(cy)}" r="${r0}" fill="none" stroke="${color}" vector-effect="non-scaling-stroke"/>`;

  /**
   * Stat with an odometer: each digit is a column of numerals that rolls up
   * (one full turn, then on to its value) behind a one-digit clip window.
   * `st` = {value: "20+", label}. The label wraps to the box's width.
   * Options: size (numeral size), labelSize, pad, accent (the side bar).
   */
  function stat(st, x, y, w, h, d, o = {}) {
    const { size = 30, labelSize = 9.5, pad = 16, accent = C.accent } = o;
    let s = `<g class="fu" style="--d:${d}s">`;
    s += `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${h}" rx="12" fill="rgba(255,255,255,.03)" stroke="rgba(255,255,255,.08)"/>`;
    s += `<rect x="${r1(x)}" y="${r1(y + 16)}" width="2" height="${h - 32}" rx="1" fill="${accent}"/>`;
    s += '</g>';

    const L = Math.round(size * 1.25); // numeral row height
    const base = y + pad + size * 0.78;
    const digits = st.value.match(/\d/g) || [];
    const suffix = st.value.replace(/\d/g, '');
    const colW = Math.max(...'0123456789'.split('').map((n) => T.width(n, 'd', size)));
    let cx = x + pad;
    digits.forEach((dg, ci) => {
      const target = +dg;
      const strip = [...Array(10).keys(), ...Array.from({ length: target + 1 }, (_, i) => i)];
      const id = `odo-${Math.round(x)}-${Math.round(y)}-${ci}`;
      s += `<clipPath id="${id}"><rect x="${r1(cx - 2)}" y="${r1(base - size)}" width="${r1(colW + 4)}" height="${L}"/></clipPath>`;
      s += `<g clip-path="url(#${id})"><g>`;
      s += `<animateTransform attributeName="transform" type="translate" values="0 0;0 -${(strip.length - 1) * L}" keyTimes="0;1" calcMode="spline" keySplines=".2 .75 .25 1" dur="1.5s" begin="${(d + 0.1 + ci * 0.15).toFixed(2)}s" fill="freeze"/>`;
      strip.forEach((n, ri) => {
        s += T.run(String(n), { font: 'd', size, x: cx + colW / 2, y: base + ri * L, anchor: 'middle', fill: C.ink });
      });
      s += `</g></g>`;
      cx += colW;
    });
    if (suffix) s += `<g class="fi" style="--d:${(d + 1.2).toFixed(2)}s">${T.run(suffix, { font: 'd', size, x: cx + 1, y: base, fill: C.aod })}</g>`;
    const { lines } = T.wrap(st.label.toUpperCase(), 'h', labelSize, w - pad * 2, 0.12);
    s += `<g class="fi" style="--d:${(d + 0.15).toFixed(2)}s">`;
    lines.forEach((ln, i) => {
      s += T.run(ln.text, { font: 'h', size: labelSize, x: x + pad, y: base + 22 + i * Math.round(labelSize * 1.35), fill: C.mute, track: 0.12 });
    });
    return s + '</g>';
  }

  /** Section label at baseline y: a short indigo-to-pink bar, then tracked uppercase text. */
  function label(text, x, y, d = 0) {
    return (
      `<g class="fi" style="--d:${d}s"><rect x="${x}" y="${r1(y - 4.6)}" width="14" height="2" rx="1" fill="url(#g-acc)"/>` +
      T.run(text.toUpperCase(), { font: 'j', size: 10.5, x: x + 22, y, fill: C.aod, track: 0.2 }) +
      '</g>'
    );
  }

  /**
   * Fact rows: the key in Geist Mono, a dotted leader, the value in Geist,
   * wrapped to the column. First baseline at y.
   * rows = [{ k, v, font?, fill?, after?, bullets? }]
   *   v        a string, or an array of items (one line each, wrapped if long)
   *   after    { text, font, fill, size } set after the value on its first line
   *   bullets  mark each item of an array value with a small dot
   * Options: x, y, w (the column), keyW (where values start), size, lh, gap.
   * Returns { svg, h }: h counts one line height per line, like para(), so
   * y + h is one line below the last baseline.
   */
  function kv(rows, o) {
    const { x, y, w, keyW = 120, size = 14, lh = 21, gap = 10, keySize = 12.5 } = o;
    const vx = x + keyW;
    let s = '';
    let cy = y;
    rows.forEach((row) => {
      s += T.run(row.k, { font: 'n', size: keySize, x, y: cy, fill: C.aod });
      // Dots from the key to the value column: one path, round caps on zero-length dashes.
      const l0 = x + T.width(row.k, 'n', keySize) + 9;
      const l1 = vx - 12;
      if (l1 > l0) s += `<path d="M${r1(l0)} ${r1(cy - 1)}H${r1(l1)}" stroke="${C.dim}" stroke-opacity=".75" stroke-width="1.4" stroke-dasharray="0 5" stroke-linecap="round"/>`;
      const font = row.font || 'g';
      const items = Array.isArray(row.v) ? row.v : [row.v];
      const ix = row.bullets ? vx + 13 : vx;
      let n = 0;
      items.forEach((item) => {
        if (row.bullets) s += `<circle cx="${r1(vx + 3)}" cy="${r1(cy + n * lh - size * 0.33)}" r="2" fill="${C.pink}"/>`;
        const { lines } = T.wrap(item, font, size, w - (ix - x));
        lines.forEach((ln, li) => {
          const ly = cy + n * lh;
          s += T.run(ln.text, { font, size, x: ix, y: ly, fill: row.fill || C.soft });
          if (row.after && n === 0 && li === 0) {
            const a = row.after;
            s += T.run(a.text, { font: a.font || 'm', size: a.size || size - 1.5, x: ix + T.width(ln.text, font, size) + 10, y: ly, fill: a.fill || C.aod });
          }
          n++;
        });
      });
      cy += n * lh + gap;
    });
    return { svg: s, h: cy - gap - y };
  }

  return { panel, para, brackets, ping, stat, label, kv };
}
