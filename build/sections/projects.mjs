/**
 * 04 - Projects: one card per portfolio project, thumbnail on top with a
 * light sweep, then title, subtitle and the first three technologies.
 */
import { C, X0, X1, r1 } from '../lib/kit.mjs';
import path from 'node:path';

const TOP = 68;
const THUMB_H = 116;

export function projects(ctx) {
  const { T, k, p, art } = ctx;
  const n = p.projects.length;
  const gap = 12;
  const w = (X1 - X0 - gap * (n - 1)) / n;
  const tw = w - 28;
  const tints = [C.cyan, C.pink, C.violet, C.sun];

  // Card bodies first, to find the tallest.
  const bodies = p.projects.map((pr, i) => {
    const x = X0 + i * (w + gap) + 14;
    let y = TOP + THUMB_H + 26;
    const title = k.para(pr.title, { x, y, size: 13.5, lh: 18, maxW: tw, fill: C.ink, font: 'p', track: 0.02 });
    y += title.h - 2;
    const sub = k.para(pr.subtitle, { x, y, size: 11, lh: 15, maxW: tw, fill: C.mute });
    y += sub.h + 2;
    const ch = k.chips(pr.tech.slice(0, 3), x, y, tw, { size: 9.5, h: 19, padX: 7, gap: 5 }, () => ({ stroke: tints[i % 4] + '55' }));
    return { svg: title.svg + sub.svg + ch.svg, bottom: y + ch.h };
  });
  const cardBottom = Math.max(...bodies.map((b) => b.bottom)) + 16;
  const H = Math.ceil(cardBottom + 28);

  let s = k.panel('projects', H, [[140, 60, 240, 'g-bc', 'dr1']]).svg;
  s += k.label('04', 'PROJECTS.DEPLOY', X0, 44);
  // Thumbnails fade into the card, so bright screenshots don't glare against the neon.
  s += `<linearGradient id="g-tfade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.bg}" stop-opacity=".12"/><stop offset=".5" stop-color="${C.bg}" stop-opacity=".12"/><stop offset="1" stop-color="${C.bg}" stop-opacity=".62"/></linearGradient>`;
  s += k.meta(`${p.stats[1].value} DELIVERED  ·  ${n} FEATURED`, 44);

  p.projects.forEach((pr, i) => {
    const x = r1(X0 + i * (w + gap));
    const tint = tints[i % 4];
    const img = path.basename(pr.image, path.extname(pr.image)) + '.jpg';
    let c = `<g class="fu" style="--d:${(0.2 + i * 0.12).toFixed(2)}s">`;
    c += `<clipPath id="cc${i}"><rect x="${x}" y="${TOP}" width="${r1(w)}" height="${cardBottom - TOP}" rx="12"/></clipPath>`;
    c += `<rect x="${x}" y="${TOP}" width="${r1(w)}" height="${cardBottom - TOP}" rx="12" fill="rgba(255,255,255,.025)"/>`;
    c += `<g clip-path="url(#cc${i})">`;
    c += `<image x="${x}" y="${TOP}" width="${r1(w)}" height="${THUMB_H}" preserveAspectRatio="xMidYMin slice" href="data:image/jpeg;base64,${art(img)}"/>`;
    c += `<rect x="${x}" y="${TOP}" width="${r1(w)}" height="${THUMB_H}" fill="url(#p-scan)" opacity=".25"/>`;
    c += `<rect x="${x}" y="${TOP}" width="${r1(w)}" height="${THUMB_H}" fill="url(#g-tfade)"/>`;
    // Light sweep across the thumbnail, each card in turn.
    c += `<g class="shine" style="--d:${(1.5 + i * 0.9).toFixed(1)}s"><rect x="${x - 200}" y="${TOP}" width="140" height="${THUMB_H}" fill="url(#g-shine)" transform="skewX(-18)"/></g>`;
    c += `<rect x="${x}" y="${TOP + THUMB_H - 2}" width="${r1(w)}" height="2" fill="${tint}" opacity=".85"/>`;
    c += `</g>`;
    c += `<rect x="${x + 0.5}" y="${TOP + 0.5}" width="${r1(w - 1)}" height="${cardBottom - TOP - 1}" rx="11.5" fill="none" stroke="${tint}" stroke-opacity=".3"/>`;
    // Type tag on the thumbnail.
    const type = pr.type.toUpperCase();
    const ttw = T.width(type, 'b', 8.5, 0.14) + 14;
    c += `<rect x="${x + 10}" y="${TOP + 10}" width="${r1(ttw)}" height="17" rx="3" fill="rgba(7,11,26,.85)" stroke="${tint}" stroke-opacity=".6"/>`;
    c += T.run(type, { font: 'b', size: 8.5, x: x + 17, y: TOP + 21.5, fill: tint, track: 0.14 });
    c += bodies[i].svg;
    s += c + '</g>';
  });

  return { h: H, svg: s };
}
