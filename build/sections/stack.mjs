/**
 * 03 - Stack orbit + about.
 * Left: an "AI" core with three rings of logos (UI, server, cloud + AI)
 * turning at different speeds, logos kept upright by a counter-rotation.
 * Right: the bio and the focus areas from the portfolio.
 */
import { C, X0, X1, r1 } from '../lib/kit.mjs';
import { ORBIT } from '../config.mjs';

const CX = 262;
const CY = 256;
const RADII = [80, 136, 192];
const SPEEDS = [55, 80, 110]; // seconds per turn
const COL = 536; // about column x

export function stack(ctx) {
  const { T, I, k, p } = ctx;

  // ── about column first: its height decides the panel's ──
  let about = k.label('', 'ABOUT.ME', COL, 44, C.pink, 0.1);
  const bio = k.para(p.bio, {
    x: COL, y: 86, size: 13.5, lh: 22, maxW: X1 - COL, fill: C.soft,
    phrases: [
      { text: '7+ years', fill: C.cyan },
      { text: 'Vue and React', fill: C.cyan },
      { text: 'Node.js and Spring Boot', fill: C.cyan },
      { text: 'AI development', fill: C.pink },
      { text: 'LLMs', fill: C.pink },
    ],
  });
  about += `<g class="fu" style="--d:.3s">${bio.svg}</g>`;
  const fy = 86 + bio.h + 22;
  about += k.label('', 'FOCUS.AREAS', COL, fy, C.violet, 0.5);
  const tints = [C.cyan, C.violet, C.pink];
  const focus = k.chips(p.skills, COL, fy + 16, X1 - COL, { size: 11.5, h: 27, padX: 11, gap: 8 }, (i) => ({
    stroke: tints[i % 3] + '66',
    color: C.ink,
    fill: tints[i % 3] + '10',
  }));
  about += `<g class="fu" style="--d:.6s">${focus.svg}</g>`;

  const orbitBottom = CY + RADII[2] + 22 + 34; // rings + legend
  const H = Math.ceil(Math.max(orbitBottom, fy + 16 + focus.h + 36));

  let s = k.panel('stack', H, [
    [CX, CY, 260, 'g-bv', 'dr1'],
    [900, H - 60, 220, 'g-bp', 'dr2'],
  ]).svg;
  s += k.label('03', 'STACK.ORBIT', X0, 44);

  // ── rings ──
  s += `<g class="fi" style="--d:.2s">`;
  ORBIT.forEach((ring, ri) => {
    const rad = RADII[ri];
    const dur = SPEEDS[ri];
    const dir = ri % 2 ? -1 : 1;
    s += `<circle cx="${CX}" cy="${CY}" r="${rad}" fill="none" stroke="${ring.color}" stroke-opacity=".38" stroke-dasharray="2 5"/>`;
    // A bright arc riding the ring.
    const arc = r1(2 * Math.PI * rad * 0.18);
    s += `<circle cx="${CX}" cy="${CY}" r="${rad}" fill="none" stroke="${ring.color}" stroke-opacity=".7" stroke-width="1.4" stroke-linecap="round" stroke-dasharray="${arc} 2000"><animateTransform attributeName="transform" type="rotate" values="0 ${CX} ${CY};${-dir * 360} ${CX} ${CY}" dur="${dur * 0.4}s" repeatCount="indefinite"/></circle>`;

    // Logos: the ring group turns one way, each logo turns back around its own centre.
    s += `<g><animateTransform attributeName="transform" type="rotate" values="0 ${CX} ${CY};${dir * 360} ${CX} ${CY}" dur="${dur}s" repeatCount="indefinite"/>`;
    ring.icons.forEach((name, ii) => {
      const a = ((ii / ring.icons.length) * 360 + ri * 23 - 90) * (Math.PI / 180);
      const ix = r1(CX + rad * Math.cos(a));
      const iy = r1(CY + rad * Math.sin(a));
      const col = I.color(name);
      s += `<g><animateTransform attributeName="transform" type="rotate" values="0 ${ix} ${iy};${-dir * 360} ${ix} ${iy}" dur="${dur}s" repeatCount="indefinite"/>`;
      s += `<circle cx="${ix}" cy="${iy}" r="18" fill="${C.chip}" stroke="${col}" stroke-opacity=".55" stroke-width="1.2"/>`;
      s += I.draw(name, ix, iy, 19);
      s += `</g>`;
    });
    s += `</g>`;
  });
  s += `</g>`;

  // ── core ──
  s += `<radialGradient id="g-core"><stop offset="0" stop-color="${C.pink}"/><stop offset=".7" stop-color="${C.violet}"/><stop offset="1" stop-color="#3a1d8f"/></radialGradient>`;
  for (const d of [0, 1.3]) {
    s += `<circle cx="${CX}" cy="${CY}" r="38" fill="none" stroke="${C.pink}" stroke-width="1.5"><animate attributeName="r" values="38;70" dur="2.6s" begin="${d}s" repeatCount="indefinite"/><animate attributeName="opacity" values=".7;0" dur="2.6s" begin="${d}s" repeatCount="indefinite"/></circle>`;
  }
  s += `<circle cx="${CX}" cy="${CY}" r="46" fill="${C.pink}" opacity=".35" filter="url(#f-b7)"/>`;
  s += `<circle cx="${CX}" cy="${CY}" r="38" fill="url(#g-core)" stroke="#ffb3d1" stroke-opacity=".6"/>`;
  s += T.run('AI', { font: 'o', size: 24, x: CX, y: CY + 9, anchor: 'middle', fill: '#fff', track: 0.06 });

  // ── legend ──
  let lx = X0 + 8;
  const ly = H - 26;
  s += `<g class="fi" style="--d:.8s">`;
  ORBIT.forEach((ring) => {
    s += `<circle cx="${lx + 4}" cy="${ly - 3.5}" r="4" fill="none" stroke="${ring.color}" stroke-width="1.6"/>`;
    s += T.run(ring.label, { font: 'b', size: 10, x: lx + 14, y: ly, fill: C.mute, track: 0.14 });
    lx += 14 + T.width(ring.label, 'b', 10, 0.14) + 22;
  });
  s += `</g>`;

  s += about;
  return { h: H, svg: s };
}
