/**
 * 06 - Footer: the portfolio's closing line over a synthwave horizon
 * (striped sun, a grid floor rolling towards you), and the social handles.
 */
import { C, X0, X1, PX, PW, r1 } from '../lib/kit.mjs';
import { SOCIAL_ICONS } from '../config.mjs';

const H = 324;
const HZ = 228; // horizon
const VX = 500; // vanishing point x

export function footer(ctx) {
  const { T, I, B, k, p, content } = ctx;
  const panel = k.panel('footer', H);
  let s = panel.svg;

  // ── scene, clipped to the panel ──
  s += `<g clip-path="url(#${panel.clip})">`;
  // Sky glow along the horizon.
  s += `<rect x="${PX}" y="${HZ - 120}" width="${PW}" height="120" fill="url(#g-sky)"/>`;
  // Sun: gradient disc cut into bands, above the horizon only (a static clip; an animated mask is costly).
  s += `<clipPath id="sunclip"><rect x="0" y="0" width="1000" height="${HZ}"/></clipPath>`;
  s += `<g clip-path="url(#sunclip)">${k.halo(VX, HZ, 150, 'g-dp', 'opacity=".45"')}</g>`;
  // Bands: solid at the top, then strips with gaps that widen towards the horizon.
  let bands = `<rect x="0" y="0" width="1000" height="${HZ - 96}"/>`;
  let by = HZ - 96;
  for (let i = 8; i >= 0; i--) {
    const gapY = HZ - 6 - i * 11;
    const gapH = r1(Math.max(0.5, 5.5 - i * 0.65));
    if (gapY > by) bands += `<rect x="0" y="${r1(by)}" width="1000" height="${r1(gapY - by)}"/>`;
    by = gapY + gapH;
  }
  s += `<clipPath id="sunbands">${bands}</clipPath>`;
  s += `<g clip-path="url(#sunbands)"><circle cx="${VX}" cy="${HZ}" r="80" fill="url(#g-sun)"/></g>`;

  // Floor.
  s += `<rect x="${PX}" y="${HZ}" width="${PW}" height="${H - HZ}" fill="url(#g-floor)"/>`;
  for (let i = -11; i <= 11; i++) {
    s += `<line x1="${r1(VX + i * 22)}" y1="${HZ}" x2="${r1(VX + i * 150)}" y2="${H}" stroke="${C.pink}" stroke-opacity=".45" stroke-width="1"/>`;
  }
  // Rolling lines: each one eases from the horizon to the bottom; staggered starts keep the floor full.
  const N = 7;
  const loop = 3.2;
  const samples = 16;
  const ys = Array.from({ length: samples + 1 }, (_, j) => r1((H - HZ) * (j / samples) ** 2.3)).map((v) => `0 ${v}`).join(';');
  for (let i = 0; i < N; i++) {
    s += `<g><line x1="${PX}" y1="${HZ}" x2="${PX + PW}" y2="${HZ}" stroke="${C.pink}" stroke-width="1.2" stroke-opacity=".7"/>`;
    s += `<animateTransform attributeName="transform" type="translate" values="${ys}" dur="${loop}s" begin="-${r1((i / N) * loop)}s" repeatCount="indefinite"/></g>`;
  }
  s += `<rect x="${PX}" y="${HZ - 4}" width="${PW}" height="8" fill="${C.pink}" opacity=".18"/><rect x="${PX}" y="${HZ - 1}" width="${PW}" height="2" fill="${C.pink}"/>`;
  s += `</g>`;

  // ── closing line (portfolio footer.ctaLines + ctaAccent) ──
  const f = content.footer;
  const words = [...f.ctaLines.join(' ').split(' '), f.ctaAccent];
  const half = Math.ceil(words.length / 2);
  const l1 = words.slice(0, half).join(' ');
  const l2 = words.slice(half).join(' ');
  s += k.label('06', f.eyebrow.toUpperCase(), X0, 44, C.cyan);
  s += `<g class="fu" style="--d:.1s">${T.run(l1, { font: 'p', size: 27, x: VX, y: 86, anchor: 'middle', fill: C.ink, track: 0.03 })}</g>`;
  // Second line: the accent word ("alive.") is a flickering pink neon.
  const plain = l2.slice(0, l2.length - f.ctaAccent.length).trim();
  const fullW = T.width(l2, 'p', 27, 0.03);
  const x0 = VX - fullW / 2;
  const accX = x0 + fullW - T.width(f.ctaAccent, 'p', 27, 0.03);
  s += `<g class="fu" style="--d:.2s">`;
  s += T.run(plain, { font: 'p', size: 27, x: x0, y: 122, fill: C.ink, track: 0.03 });
  const accW = T.width(f.ctaAccent, 'p', 27, 0.03);
  const accHalo = T.run(f.ctaAccent, { font: 'p', size: 27, x: accX, y: 122, fill: C.pink, track: 0.03, attrs: `stroke="${C.pink}" stroke-width="60"` });
  s += `<g class="flk" style="--d:1.2s">${B.glow(accHalo, { x: accX, y: 100, w: accW, h: 26 }, { blur: 6 })}</g>`;
  s += T.run(f.ctaAccent, { font: 'p', size: 27, x: accX, y: 122, fill: '#ffe6f0', track: 0.03 });
  s += `</g>`;

  // ── socials ──
  const pills = p.socials
    .filter((sc) => SOCIAL_ICONS[sc.label])
    .map((sc) => {
      const u = new URL(sc.href);
      let handle = u.pathname.replace(/^\/(in\/)?/, '').replace(/\/$/, '');
      if (sc.label === 'Instagram') handle = '@' + handle;
      return { icon: SOCIAL_ICONS[sc.label], handle };
    });
  const pw = pills.map((pl) => 40 + T.width(pl.handle, 'm', 12));
  const gap = 10;
  let px = VX - (pw.reduce((a, b) => a + b, 0) + gap * (pills.length - 1)) / 2;
  const py = 262;
  s += `<g class="fu" style="--d:.3s">`;
  pills.forEach((pl, i) => {
    const col = I.color(pl.icon);
    s += `<rect x="${r1(px)}" y="${py}" width="${r1(pw[i])}" height="34" rx="17" fill="rgba(7,11,26,.9)" stroke="${col}" stroke-opacity=".7"/>`;
    s += I.draw(pl.icon, px + 19, py + 17, 15);
    s += T.run(pl.handle, { font: 'm', size: 12, x: px + 32, y: py + 21.5, fill: C.ink });
    px += pw[i] + gap;
  });
  s += `</g>`;
  return { h: H, svg: s };
}

/** Gradients this section needs, by id. */
export function footerDefs() {
  const list = [
    `<linearGradient id="g-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.pink}" stop-opacity="0"/><stop offset="1" stop-color="${C.pink}" stop-opacity=".22"/></linearGradient>`,
    `<linearGradient id="g-sun" x1="0" y1="0" x2="0" y2="1"><stop offset=".05" stop-color="${C.sun}"/><stop offset=".55" stop-color="#ff7a59"/><stop offset=".9" stop-color="${C.pink}"/></linearGradient>`,
    `<linearGradient id="g-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a0b3d"/><stop offset="1" stop-color="#08061a"/></linearGradient>`,
  ];
  return Object.fromEntries(list.map((s) => [s.match(/id="([^"]+)"/)[1], s]));
}
