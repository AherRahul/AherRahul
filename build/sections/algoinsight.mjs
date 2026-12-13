/**
 * AlgoInsight, the product he founded: the live home page in a browser
 * window (the address types in, the page loads, a cursor clicks around), the
 * wordmark, the site's own headline and pitch, its main features, the stages
 * it takes you through, its numbers on odometers, and what it is built with.
 *
 * Everything written here comes from data/algoinsight.json, which is taken
 * from the live site: no claim in this panel is made up for it.
 */
import { C, X0, X1, r1 } from '../lib/kit.mjs';

// Browser window, left: 470 wide, a 30 px bar, then the screenshot (1440 x 800 CSS px, scaled).
const BW = { x: X0, y: 70, w: 470, bar: 30 };
const SCALE = BW.w / 1440;
const SCREEN = { x: BW.x, y: BW.y + BW.bar, w: BW.w, h: Math.round(800 * SCALE) };
const RX = BW.x + BW.w + 30; // right column
const RW = X1 - RX;

// Where the cursor clicks, in the page's CSS px: "Start for free", then the tour video's play button.
const CLICKS = [
  [199, 562],
  [927, 359],
];

const VIOLET_SOFT = '#b89dff';

export function algoinsight(ctx) {
  const { T, B, k, ai, num } = ctx;
  const screenBottom = SCREEN.y + SCREEN.h;
  const bandY = screenBottom + 50; // stats + stack band
  const H = bandY + 82 + 28;

  let s = k.panel('algoinsight', H, [
    [900, 90, 300, 'g-bv'],
    [170, bandY + 40, 260, 'g-bp'],
  ]).svg;
  s += k.label(num, 'FOUNDER.BUILD', X0, 44);
  s += k.meta(`${new URL(ai.url).host.toUpperCase()}  ·  LIVE`, 44);

  s += browser(ctx);
  s += stages(ctx, screenBottom + 28);

  // ── right column: logo + wordmark ──
  const ly = 70;
  let r = `<g class="fu" style="--d:.15s">`;
  r += B.glow(`<rect x="${RX}" y="${ly}" width="38" height="38" rx="10" fill="${C.violet}"/>`, { x: RX, y: ly, w: 38, h: 38 }, { blur: 7 });
  r += `<linearGradient id="g-ai" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6c6cf6"/><stop offset="1" stop-color="#a04df0"/></linearGradient>`;
  r += `<rect x="${RX}" y="${ly}" width="38" height="38" rx="10" fill="url(#g-ai)"/>`;
  r += `<path d="M${RX + 13} ${ly + 13}l-5 6 5 6M${RX + 21} ${ly + 10.5}l-4 17M${RX + 25} ${ly + 13}l5 6-5 6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
  r += `</g>`;
  const wx = RX + 52;
  const wy = ly + 30;
  const split = 4; // "Algo" | "Insight"
  const wordW = T.width(ai.name, 'o', 30, 0.02);
  const halo = B.glow(T.run(ai.name, { font: 'o', size: 30, x: wx, y: wy, track: 0.02, fill: C.violet }), { x: wx, y: wy - 24, w: wordW, h: 26 }, { blur: 8 });
  r += `<g class="fi" style="--d:.35s"><g class="flk" style="--d:3s">${halo}</g></g>`;
  r += `<g class="fu" style="--d:.2s">${T.run(ai.name, { font: 'o', size: 30, x: wx, y: wy, track: 0.02, fill: C.ink, marks: [{ from: split, to: ai.name.length, fill: VIOLET_SOFT }] })}</g>`;

  // ── role + what it is ──
  const role = ai.role.toUpperCase();
  const kind = `${role}  ·  ${ai.kind.toUpperCase()}`;
  r += `<g class="fi" style="--d:.45s">${T.run(kind, { font: 'b', size: 9.5, x: RX, y: 136, fill: C.mute, track: 0.14, marks: [{ from: 0, to: role.length, fill: C.pink }] })}</g>`;

  // ── the site's headline, its accent words coloured like the site's gradient ──
  ai.headline.forEach((line, i) => {
    const at = line.indexOf(ai.headlineAccent.split(' ')[0]);
    const marks = [];
    if (at >= 0) {
      const lastWord = ai.headlineAccent.split(' ').pop();
      const pinkFrom = line.lastIndexOf(lastWord);
      marks.push({ from: at, to: pinkFrom, fill: VIOLET_SOFT }, { from: pinkFrom, to: line.length, fill: C.pink });
    }
    r += `<g class="fu" style="--d:${(0.5 + i * 0.08).toFixed(2)}s">${T.run(line, { font: 'p', size: 21, x: RX, y: 174 + i * 29, fill: C.ink, marks })}</g>`;
  });
  // Underline under the accent, drawn in once.
  const accLine = ai.headline[ai.headline.length - 1];
  const accAt = accLine.indexOf(ai.headlineAccent.split(' ')[0]);
  if (accAt >= 0) {
    const ux = RX + T.width(accLine.slice(0, accAt), 'p', 21);
    const uw = T.width(ai.headlineAccent, 'p', 21);
    const uy = 174 + (ai.headline.length - 1) * 29 + 8;
    r += `<linearGradient id="g-ul" x1="0" x2="1"><stop offset="0" stop-color="${C.violet}"/><stop offset="1" stop-color="${C.pink}"/></linearGradient>`;
    r += `<rect x="${r1(ux)}" y="${uy}" width="0" height="2.5" rx="1.25" fill="url(#g-ul)"><animate attributeName="width" from="0" to="${r1(uw)}" begin=".9s" dur=".6s" calcMode="spline" keyTimes="0;1" keySplines=".3 .7 .3 1" fill="freeze"/></rect>`;
  }

  // ── pitch ──
  const pitch = k.para(ai.pitch, {
    x: RX, y: 240, size: 12.5, lh: 19.5, maxW: RW, fill: C.mute,
    phrases: [
      { text: ai.pitchHighlights[0], fill: C.cyan },
      { text: ai.pitchHighlights[1], fill: C.pink },
    ],
  });
  r += `<g class="fu" style="--d:.7s">${pitch.svg}</g>`;

  // ── features: two columns, a neon bullet each ──
  const fy = 240 + pitch.h + 14;
  const tints = [C.cyan, C.pink, C.violet, C.lime, C.sun, C.cyan];
  const colW = RW / 2;
  ai.features.forEach((f, i) => {
    const x = RX + (i % 2) * colW;
    const y = fy + Math.floor(i / 2) * 22;
    r += `<g class="fu" style="--d:${(0.85 + i * 0.06).toFixed(2)}s">`;
    r += `<rect x="${x + 1}" y="${y - 7}" width="6" height="6" fill="${tints[i % tints.length]}" transform="rotate(45 ${x + 4} ${y - 4})"/>`;
    r += T.run(f, { font: 'm', size: 12, x: x + 16, y, fill: C.soft });
    r += `</g>`;
  });
  s += r;

  // ── band: the site's numbers (left), what it is built with (right) ──
  const sw = (BW.w - 3 * 10) / 4;
  ai.stats.forEach((st, j) => {
    s += k.stat(st, BW.x + j * (sw + 10), bandY, sw, 82, 0.9 + j * 0.1, { size: 25, labelSize: 8.5, pad: 14, accent: j % 2 ? C.pink : C.cyan });
  });
  s += stackChips(ctx, bandY);

  return { h: H, svg: s };
}

// ────────────────────────────────────────────────────────────────────────────

/**
 * The browser window: bar with the address typing in, a load bar, then the
 * screenshot, a light sweep now and then, and a cursor that clicks twice.
 */
function browser(ctx) {
  const { T, B, k, ai, art } = ctx;
  const { x, y, w, bar } = BW;
  const h = bar + SCREEN.h;
  let s = '';
  // A soft violet glow around the window (pre-rendered).
  s += `<g class="fi" style="--d:.1s">${B.glow(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="none" stroke="${C.violet}" stroke-width="8"/>`, { x, y, w, h }, { blur: 12 })}</g>`;
  s += `<g class="fi" style="--d:.1s">`;
  s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="#0a0e24"/>`;
  // Bar: three lights and the address.
  [C.pink, C.sun, C.lime].forEach((col, i) => {
    s += `<circle cx="${x + 16 + i * 14}" cy="${y + bar / 2}" r="4" fill="${col}" opacity=".85"/>`;
  });
  const ux = x + 66;
  const uw = w - 66 - 12;
  s += `<rect x="${ux}" y="${y + 6}" width="${uw}" height="18" rx="9" fill="rgba(255,255,255,.04)" stroke="${C.line}"/>`;
  // Padlock.
  s += `<path d="M${ux + 10} ${y + 15}v-2a2.5 2.5 0 0 1 5 0v2" fill="none" stroke="${C.lime}" stroke-width="1.3"/><rect x="${ux + 8.5}" y="${y + 14.5}" width="8" height="6" rx="1.2" fill="${C.lime}"/>`;
  s += `</g>`;
  // The address types in, one character at a time (mono: .6em per character).
  const host = new URL(ai.url).host;
  const tx = ux + 24;
  const cw = 0.6 * 10.5;
  const widths = Array.from({ length: host.length + 1 }, (_, i) => r1(i * cw + 1));
  s += `<clipPath id="ai-url"><rect x="${tx - 1}" y="${y + 6}" width="0" height="18"><animate attributeName="width" begin=".35s" dur="${(host.length * 0.05).toFixed(2)}s" calcMode="discrete" values="${widths.join(';')}" fill="freeze"/></rect></clipPath>`;
  s += `<g clip-path="url(#ai-url)">${T.run(host, { font: 'm', size: 10.5, x: tx, y: y + 18.6, fill: C.ink })}</g>`;

  // Load bar along the bottom of the bar, then gone.
  s += `<rect x="${x}" y="${y + bar - 2}" width="0" height="2" fill="url(#g-hr)">`;
  s += `<animate attributeName="width" from="0" to="${w}" begin=".45s" dur=".9s" calcMode="spline" keyTimes="0;1" keySplines=".4 0 .2 1" fill="freeze"/>`;
  s += `<animate attributeName="opacity" from="1" to="0" begin="1.35s" dur=".4s" fill="freeze"/></rect>`;

  // The page.
  const { x: sx, y: sy, w: sw, h: sh } = SCREEN;
  s += `<clipPath id="ai-scr"><path d="M${sx} ${sy}H${sx + sw}V${sy + sh - 12}a12 12 0 0 1-12 12H${sx + 12}a12 12 0 0 1-12-12Z"/></clipPath>`;
  s += `<g clip-path="url(#ai-scr)">`;
  s += `<g class="fi" style="--d:.95s"><image x="${sx}" y="${sy}" width="${sw}" height="${sh}" preserveAspectRatio="none" href="data:image/jpeg;base64,${art('algoinsight.jpg')}"/></g>`;
  // Light sweep: a skewed band that starts left of the page and ends right of it.
  const tan = Math.tan((18 * Math.PI) / 180);
  const bandW = 150;
  const x0 = sx - bandW + tan * sy - 10; // fully left of the page at the top edge
  const travel = Math.ceil(sx + sw + tan * (sy + sh) + 10 - x0); // fully right of it at the bottom edge
  s += `<g class="shine" style="--d:2.4s;--sx:${travel}px"><rect x="${r1(x0)}" y="${sy}" width="${bandW}" height="${sh}" fill="url(#g-shine)" transform="skewX(-18)"/></g>`;
  s += cursor(sx, sy);
  s += `</g>`;
  s += `<rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}" rx="11.5" fill="none" stroke="${C.violet}" stroke-opacity=".5"/>`;
  s += `<rect x="${x}" y="${y + bar}" width="${w}" height="1" fill="${C.line}"/>`;
  s += k.brackets(x, y, w, h, 18, 7, C.violet, 1.6);
  return s;
}

/**
 * A cursor that glides to "Start for free", clicks, glides to the tour's play
 * button, clicks, and drifts back: one SMIL timeline, repeating.
 */
function cursor(sx, sy) {
  const dur = 9;
  const begin = 2.2;
  const home = [sx + 395, sy + 225];
  const pts = CLICKS.map(([cx, cy]) => [r1(sx + cx * SCALE), r1(sy + cy * SCALE)]);
  // [time, point] stops; moves ease, holds stay put.
  const stops = [
    [0, home],
    [1.4, pts[0]],
    [2.8, pts[0]],
    [4.2, pts[1]],
    [6.0, pts[1]],
    [7.6, home],
    [dur, home],
  ];
  const kt = (t) => (t / dur).toFixed(4);
  const move = '.45 0 .25 1';
  const hold = '0 0 1 1';
  const splines = stops.slice(1).map(([, p], i) => (p === stops[i][1] ? hold : move));
  let s = `<g class="fi" style="--d:${begin}s"><g>`;
  s += `<path d="M0 0V15l4-3.5 3 6.5 2.5-1-3-6.5H12Z" fill="#fff" stroke="#0a0e24" stroke-width="1" stroke-linejoin="round"/>`;
  s += `<animateTransform attributeName="transform" type="translate" begin="${begin}s" dur="${dur}s" repeatCount="indefinite" calcMode="spline" keyTimes="${stops.map(([t]) => kt(t)).join(';')}" values="${stops.map(([, p]) => p.join(' ')).join(';')}" keySplines="${splines.join(';')}"/>`;
  s += `</g></g>`;
  // A ripple at each click.
  [1.5, 4.3].forEach((t, i) => {
    const [cx, cy] = pts[i];
    const times = `0;${kt(t)};${kt(t + 0.01)};${kt(t + 0.6)};1`;
    s += `<circle cx="${cx}" cy="${cy}" r="5" fill="none" stroke="#fff" stroke-width="1.6" opacity="0">`;
    s += `<animate attributeName="r" begin="${begin}s" dur="${dur}s" repeatCount="indefinite" keyTimes="${times}" values="5;5;5;17;17"/>`;
    s += `<animate attributeName="opacity" begin="${begin}s" dur="${dur}s" repeatCount="indefinite" keyTimes="${times}" values="0;0;.9;0;0"/></circle>`;
  });
  return s;
}

/** The stages the site takes you through, under the window; each lights up in turn. */
function stages(ctx, y) {
  const { T, ai } = ctx;
  const size = 9.5;
  const track = 0.2;
  const sep = 26;
  const widths = ai.stages.map((st) => T.width(st, 'b', size, track));
  const total = widths.reduce((a, b) => a + b, 0) + sep * (ai.stages.length - 1);
  let x = BW.x + (BW.w - total) / 2;
  const n = ai.stages.length;
  const step = 1.2; // seconds each stage stays lit
  let s = `<g class="fi" style="--d:1.1s">`;
  ai.stages.forEach((st, i) => {
    s += T.run(st, { font: 'b', size, x, y, fill: C.dim, track });
    // The lit copy: shown for its slot, then hidden (discrete, so it costs nothing in between).
    s += `<g opacity="0">${T.run(st, { font: 'b', size, x, y, fill: C.cyan, track })}`;
    s += `<animate attributeName="opacity" begin="${(2 + i * step).toFixed(1)}s" dur="${n * step}s" repeatCount="indefinite" calcMode="discrete" keyTimes="0;${(1 / n).toFixed(4)}" values="1;0"/></g>`;
    if (i < n - 1) s += `<circle cx="${r1(x + widths[i] + sep / 2 - 1)}" cy="${y - 3.5}" r="1.6" fill="${C.dim}"/>`;
    x += widths[i] + sep;
  });
  return s + '</g>';
}

/** "BUILT WITH" and a logo chip per technology, flowing in the right column. */
function stackChips(ctx, top) {
  const { T, I, ai } = ctx;
  let s = `<g class="fi" style="--d:1s">`;
  s += `<rect x="${RX}" y="${top + 3}" width="6" height="6" fill="${C.violet}" transform="rotate(45 ${RX + 3} ${top + 6})"/>`;
  s += T.run('BUILT WITH', { font: 'b', size: 10, x: RX + 16, y: top + 10, fill: C.mute, track: 0.2 });
  s += `</g>`;
  const h = 24;
  const gap = 6;
  let x = RX;
  let y = top + 22;
  ai.stack.forEach((t, i) => {
    const w = 30 + T.width(t.label, 'm', 10.5);
    if (x > RX && x + w > X1) {
      x = RX;
      y += h + gap;
    }
    const col = I.color(t.icon);
    s += `<g class="fu" style="--d:${(1.05 + i * 0.04).toFixed(2)}s">`;
    s += `<rect x="${r1(x)}" y="${y}" width="${r1(w)}" height="${h}" rx="${h / 2}" fill="rgba(7,11,26,.6)" stroke="${col}" stroke-opacity=".45"/>`;
    s += I.draw(t.icon, x + 14, y + h / 2, 13);
    s += T.run(t.label, { font: 'm', size: 10.5, x: x + 25, y: y + 16, fill: C.soft });
    s += `</g>`;
    x += w + gap;
  });
  return s;
}
