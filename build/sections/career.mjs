/**
 * 02 - Career log: the jobs left to right, oldest first, on one neon line.
 * A light pulse runs along the line and each stop flares as it passes;
 * the current job pings and carries a NOW tag.
 */
import { C, X0, X1, r1 } from '../lib/kit.mjs';
import { HIGHLIGHTS } from '../config.mjs';

export function career(ctx) {
  const { T, k, p } = ctx;
  const jobs = [...p.experience].reverse();
  const colW = (X1 - X0 + 20) / jobs.length; // 4 columns, 20px gutter
  const textW = colW - 24;
  const lineY = 92;
  const lx0 = X0 + 6;
  const lx1 = X1;
  const loop = 6; // seconds for the pulse to cross

  // Columns first: their tallest one sets the panel height.
  let cols = '';
  let bottom = 0;
  jobs.forEach((job, i) => {
    const x = X0 + i * colW;
    const now = /present/i.test(job.periodEnd);
    let c = `<g class="fu" style="--d:${(0.3 + i * 0.15).toFixed(2)}s">`;
    c += T.run(`${job.period} - ${job.periodEnd}`.toUpperCase(), { font: 'b', size: 10.5, x, y: 130, fill: now ? C.pink : C.violet, track: 0.08 });
    c += T.run(job.companyShort, { font: 'p', size: 17, x, y: 158, fill: C.ink, track: 0.04 });
    let y = 182;
    const role = k.para(job.role, { x, y, size: 12.5, lh: 17, maxW: textW, fill: C.soft });
    c += role.svg;
    y += role.h + 6;
    const hl = k.para(HIGHLIGHTS[job.companyShort] || job.desc.split(/(?<=\.)\s/)[0], { x, y, size: 11.5, lh: 16.5, maxW: textW, fill: C.mute });
    c += hl.svg;
    y += hl.h + 2;
    const ch = k.chips(job.tech.slice(0, 3), x, y, textW, { size: 9.5, h: 19, padX: 7, gap: 5 }, () => ({ stroke: now ? 'rgba(255,61,139,.45)' : C.line }));
    c += ch.svg;
    bottom = Math.max(bottom, y + ch.h);
    cols += c + '</g>';
  });
  const H = Math.ceil(bottom + 30);

  let s = k.panel('career', H, [[860, 40, 240, 'g-bv', 'dr2']]).svg;
  s += k.label('02', 'CAREER.LOG', X0, 44);
  const first = jobs[0].period.split(' ').pop();
  s += k.meta(`${first} - PRESENT  ·  ${p.stats[0].value} YEARS`, 44);

  // The line: dim base, bright gradient on top, fading out past the last stop (what's next).
  s += `<linearGradient id="g-tl" x1="${lx0}" x2="${lx1}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${C.cyan}" stop-opacity=".6"/><stop offset=".8" stop-color="${C.pink}" stop-opacity=".8"/><stop offset="1" stop-color="${C.pink}" stop-opacity="0"/></linearGradient>`;
  s += `<rect x="${lx0}" y="${lineY - 1}" width="${lx1 - lx0}" height="2" fill="url(#g-tl)"/>`;
  // Pulse with a short tail, crossing the line on a loop.
  s += `<linearGradient id="g-tail" x1="0" x2="1"><stop offset="0" stop-color="${C.cyan}" stop-opacity="0"/><stop offset="1" stop-color="#ffffff" stop-opacity=".9"/></linearGradient>`;
  s += `<g><rect x="-90" y="${lineY - 1.5}" width="90" height="3" rx="1.5" fill="url(#g-tail)"/><circle r="4" cy="${lineY}" fill="#fff" filter="url(#f-glow)"/>`;
  s += `<animateTransform attributeName="transform" type="translate" values="${lx0} 0;${lx1} 0" dur="${loop}s" repeatCount="indefinite"/></g>`;

  // Stops.
  jobs.forEach((job, i) => {
    const nx = lx0 + i * colW;
    const now = /present/i.test(job.periodEnd);
    const col = now ? C.pink : C.cyan;
    const passAt = (((nx - lx0) / (lx1 - lx0)) * loop).toFixed(2);
    s += `<circle class="nd" style="--t:${loop}s;--d:${passAt}s" cx="${r1(nx)}" cy="${lineY}" r="13" fill="${col}" opacity=".12" filter="url(#f-b3)"/>`;
    s += `<circle cx="${r1(nx)}" cy="${lineY}" r="6" fill="${C.bg}" stroke="${col}" stroke-width="2"/><circle cx="${r1(nx)}" cy="${lineY}" r="2.2" fill="${col}"/>`;
    if (now) {
      s += `<circle cx="${r1(nx)}" cy="${lineY}" r="6" fill="none" stroke="${C.pink}"><animate attributeName="r" values="6;20" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;0" dur="1.8s" repeatCount="indefinite"/></circle>`;
      const tw = T.width('NOW', 'b', 9, 0.2) + 12;
      s += `<rect x="${r1(nx + 14)}" y="${lineY - 20}" width="${r1(tw)}" height="15" rx="3" fill="${C.pink}"/>`;
      s += T.run('NOW', { font: 'b', size: 9, x: nx + 20, y: lineY - 9.5, fill: '#14051a', track: 0.2 });
    }
  });

  s += cols;
  return { h: H, svg: s };
}
