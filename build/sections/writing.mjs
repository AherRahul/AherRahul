/**
 * 05 - Writing: the Medium articles as a terminal listing, newest first.
 * The command types itself, then each line slides in.
 */
import { C, X0, X1, r1 } from '../lib/kit.mjs';

export function writing(ctx) {
  const { T, k, p } = ctx;
  const posts = [...p.publications].sort((a, b) => b.year - a.year);
  const medium = p.socials.find((x) => x.label === 'Medium');
  const handle = medium ? new URL(medium.href).pathname.slice(1) : '';
  const rowH = 27;
  const top = 72;
  // Rows start 56 below the top; the resting cursor gets a row of its own.
  const cursorY = top + 56 + posts.length * rowH;
  const H = cursorY + 14 + 22;

  let s = k.panel('writing', H, [[880, H, 220, 'g-bp']]).svg;
  s += k.label('05', 'WRITING.LOG', X0, 44);
  if (handle) s += k.meta(`MEDIUM  ·  ${handle.toUpperCase()}`, 44);

  // Terminal well.
  s += `<rect x="${X0}" y="${top}" width="${X1 - X0}" height="${H - top - 22}" rx="10" fill="rgba(0,0,0,.28)" stroke="${C.line}"/>`;

  // The command, typed out (JetBrains Mono: every character is .6em wide).
  const cmd = '$ ls ~/medium --sort=newest';
  const size = 13;
  const cw = 0.6 * size;
  const cy = top + 26;
  const steps = cmd.length;
  const times = Array.from({ length: steps + 1 }, (_, i) => (i / steps).toFixed(4)).join(';');
  const widths = Array.from({ length: steps + 1 }, (_, i) => r1(i * cw + 1)).join(';');
  s += `<clipPath id="wcmd"><rect x="${X0 + 15}" y="${cy - 14}" width="0" height="20"><animate attributeName="width" values="${widths}" keyTimes="${times}" calcMode="discrete" dur="1s" begin=".2s" fill="freeze"/></rect></clipPath>`;
  s += `<g clip-path="url(#wcmd)">${T.run(cmd, { font: 'b', size, x: X0 + 16, y: cy, fill: C.ink, marks: [{ from: 0, to: 1, fill: C.pink }, { from: 2, to: 13, fill: C.cyan }] })}</g>`;

  // One line per article: year, title, dotted leader, platform.
  posts.forEach((post, i) => {
    const y = cy + 30 + i * rowH;
    const titleMax = X1 - X0 - 16 - 60 - 110;
    let title = post.title;
    while (T.width(title, 'm', 13) > titleMax) title = title.replace(/\s*\S+$/, '') + '...';
    const tEnd = X0 + 76 + T.width(title, 'm', 13);
    let row = `<g class="fu" style="--d:${(1.1 + i * 0.1).toFixed(2)}s">`;
    row += T.run(post.year, { font: 'b', size: 12, x: X0 + 16, y, fill: C.pink, track: 0.04 });
    row += T.run(title, { font: 'm', size: 13, x: X0 + 76, y, fill: C.soft });
    row += `<line x1="${r1(tEnd + 10)}" y1="${y - 4}" x2="${X1 - 96}" y2="${y - 4}" stroke="${C.dim}" stroke-dasharray="1 5" stroke-linecap="round"/>`;
    row += T.run(post.platform.toUpperCase(), { font: 'b', size: 10, x: X1 - 16, y, fill: C.cyan, track: 0.18, anchor: 'end' });
    s += row + '</g>';
  });
  // Resting cursor after the list.
  s += `<g class="fi" style="--d:1.6s"><rect class="blink" x="${X0 + 16}" y="${cursorY - 11}" width="7" height="14" fill="${C.cyan}"/></g>`;
  return { h: H, svg: s };
}
