/**
 * Stack panel:
 *
 *   TECH STACK  his stack by group (config STACK), as key ..... value rows in
 *               two columns lined up with the panels above
 *   then        two rows of logo pills (config STREAM) that slide one step
 *               along in every burst, in opposite directions, and rest
 *               in between
 *
 * Every name is checked against the portfolio data: the build warns about any
 * name the portfolio doesn't list.
 */
import { C, PX, PW, BURST, r1 } from '../lib/kit.mjs';
import { STACK, STREAM } from '../config.mjs';

const COLS = [
  { x: 56, w: 364, keyW: 116 }, // under the photo
  { x: 452, w: 500, keyW: 128 }, // under the top panel's text
];
const TOP = 54;
const PILL = { h: 44, gap: 14, logo: 20 };
const ROW_GAP = 14;

export function stack(ctx) {
  const { T, k, p, content } = ctx;
  checkNames(p, content);
  let s = k.label('Tech stack', COLS[0].x, TOP, 0.1);

  // ── the groups, half in each column ──
  const half = Math.ceil(STACK.length / 2);
  let end = 0;
  [STACK.slice(0, half), STACK.slice(half)].forEach((groups, ci) => {
    const c = COLS[ci];
    const rows = groups.map((g) => ({ k: g.group, v: g.items.join(', ') }));
    const kv = k.kv(rows, { x: c.x, y: TOP + 36, w: c.w, keyW: c.keyW, size: 14, lh: 22, gap: 11 });
    s += `<g class="fu" style="--d:${(0.2 + ci * 0.1).toFixed(1)}s">${kv.svg}</g>`;
    end = Math.max(end, TOP + 36 + kv.h - 22);
  });

  // ── the logo rows ──
  const y0 = end + 34;
  let rowsSvg = '';
  let css = '';
  STREAM.forEach((row, i) => {
    const r = streamRow(ctx, row, { y: y0 + i * (PILL.h + ROW_GAP), dir: i % 2 ? 1 : -1, x0: i % 2 ? -70 : -18, idx: i });
    rowsSvg += r.svg;
    css += r.css;
  });
  const H = Math.ceil(y0 + STREAM.length * (PILL.h + ROW_GAP) - ROW_GAP + 34);

  const panel = k.panel('stack', H, [
    [860, 70, 260, 'g-bi'],
    [140, H - 30, 260, 'g-bp'],
  ]);
  // The rows run edge to edge, cut off by the panel's own rounded edge.
  s += `<g class="fi" style="--d:.45s"><g clip-path="url(#${panel.clip})">${rowsSvg}</g></g>`;

  const alt = 'Tech stack: ' + STACK.map((g) => `${g.group}: ${g.items.join(', ')}`).join('. ') + '.';
  return { h: H, svg: panel.svg + s, css, alt };
}

/**
 * One row of logo pills, repeated so that it always fills the panel's width,
 * sliding by a pill's width or so in each burst. After a whole pass (one copy
 * of the row) it is back where it started, so the loop has no seam.
 * dir -1 slides left, +1 right.
 *
 * Motion stays inside the burst window (it starts BURST.at + .2 s in and moves
 * for 1.2 s of each period). Between moves each keyframe holds its value, so
 * the image draws nothing (lib/kit.mjs, "Performance rules").
 */
function streamRow(ctx, row, { y, dir, x0, idx }) {
  const { T, I } = ctx;
  const pills = row.map(([name, icon]) => ({ name, icon, w: PILL.logo + 38 + T.width(name, 'h', 14) }));
  const pass = pills.reduce((a, pl) => a + pl.w + PILL.gap, 0); // one copy's width
  const copies = Math.ceil((PX + PW - x0 + pass) / pass);

  let s = '';
  let x = x0;
  for (let c = 0; c < copies; c++) {
    for (const pl of pills) {
      const col = I.color(pl.icon);
      s += `<rect x="${r1(x)}" y="${y}" width="${r1(pl.w)}" height="${PILL.h}" rx="${PILL.h / 2}" fill="${col}" fill-opacity=".06" stroke="${col}" stroke-opacity=".32"/>`;
      s += I.draw(pl.icon, x + 16 + PILL.logo / 2, y + PILL.h / 2, PILL.logo);
      s += T.run(pl.name, { font: 'h', size: 14, x: x + 26 + PILL.logo, y: y + PILL.h / 2 + 5, fill: C.ink });
      x += pl.w + PILL.gap;
    }
  }

  // One step per burst; N steps make one pass.
  const P = BURST.period;
  const N = Math.max(3, Math.round(pass / 170));
  const step = pass / N;
  const move = 1.2;
  const total = N * P;
  const pc = (t) => r1((t / total) * 1e5) / 1e3;
  const pos = (i) => r1(dir < 0 ? -i * step : -pass + i * step);
  const tx = (i) => `transform:translateX(${pos(i)}px)`;
  let kf = '';
  for (let i = 0; i < N; i++) {
    kf += `${pc(i * P)}%{${tx(i)};animation-timing-function:cubic-bezier(.45,0,.25,1)}`;
    kf += `${pc(i * P + move)}%{${tx(i + 1)};animation-timing-function:step-end}`;
  }
  kf += `100%{${tx(N)}}`;
  const css = `.sr${idx}{animation:sr${idx} ${total}s infinite;animation-delay:${BURST.at + 0.2}s}@keyframes sr${idx}{${kf}}`;
  return { svg: `<g class="sr${idx}">${s}</g>`, css };
}

/** Warn about any stack name the portfolio data doesn't list (jobs, core stack, AlgoInsight's stack, skills). */
function checkNames(p, content) {
  const norm = (s) => s.toLowerCase().replace(/\.js\b/g, '').replace(/[^a-z0-9]/g, '');
  const pool = [
    ...p.experience.flatMap((e) => e.tech || []),
    ...(content.hero.stack || []),
    ...(content.hero.pills || []),
    ...(content.algoinsight.stack || []).flatMap((g) => g.items),
    ...(p.skills || []),
  ].map(norm);
  const names = [...STACK.flatMap((g) => g.items), ...STREAM.flat().map(([name]) => name)];
  const unknown = [...new Set(names)].filter((n) => !pool.some((d) => d === norm(n) || d.startsWith(norm(n))));
  if (unknown.length) console.warn('  ! stack names the portfolio data does not list:', unknown.join(', '));
}

