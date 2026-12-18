/**
 * Reach panel, the last one:
 *
 *   WHERE I TEACH AND SHARE  a card per AlgoInsight channel (the portfolio's
 *                            presence data: handle, what is there, public
 *                            counts) and one for the articles
 *   then                     a pill per personal profile (GitHub, LinkedIn...)
 *   last                     a line pointing on to the portfolio
 *
 * Nothing in an image can be clicked: README.md repeats these as links.
 */
import { C, X1, r1 } from '../lib/kit.mjs';
import { SITE_URL, SOCIAL } from '../config.mjs';

const X = 56; // left edge, as the panels above
const SPAN = X1 - X;
const TOP = 54;

export function reach(ctx) {
  const { T, k, p, content } = ctx;
  const pr = content.presence;
  let s = k.label(pr.title, X, TOP, 0.1);
  if (p.presence.asOf) {
    s += `<g class="fi" style="--d:.2s">${T.run(`${pr.asOfLabel} ${p.presence.asOf}`.toUpperCase(), { font: 'j', size: 9, x: X1, y: TOP, fill: C.dim, track: 0.16, anchor: 'end' })}</g>`;
  }

  // ── the channel cards ──
  const ai = content.algoinsight;
  const topics = [...new Set(p.publications.map((x) => x.topic))].map((t) => (t === t.toUpperCase() ? t : t.toLowerCase()));
  const cards = [
    ...p.presence.algoinsight.map((c) => ({
      icon: SOCIAL[c.platform]?.icon, kicker: c.platform, handle: c.handle, about: c.about, stats: c.stats,
    })),
    {
      mark: true, kicker: pr.articlesCountLabel, handle: ai.urlLabel,
      about: `On ${listJoin(topics)}.`,
      stats: [{ value: p.articles.count, label: pr.articlesCountLabel }],
    },
  ];
  const gap = 16;
  const cw = (SPAN - gap * (cards.length - 1)) / cards.length;
  const cy = TOP + 24;
  const drawn = cards.map((c, i) => card(ctx, c, X + i * (cw + gap), cy, cw));
  const ch = Math.max(...drawn.map((d) => d.h));
  drawn.forEach((d, i) => {
    const x = X + i * (cw + gap);
    s += `<g class="fu" style="--d:${(0.2 + i * 0.1).toFixed(1)}s"><rect x="${r1(x)}" y="${cy}" width="${r1(cw)}" height="${ch}" rx="14" fill="rgba(255,255,255,.03)" stroke="rgba(255,255,255,.08)"/>${d.svg}</g>`;
  });

  // ── a pill per personal profile (the AlgoInsight channels are in the cards) ──
  const channelHrefs = new Set(p.presence.algoinsight.map((c) => c.href.replace(/\/$/, '')));
  const mine = p.socials.filter((so) => SOCIAL[so.label] && !channelHrefs.has(so.href.replace(/\/$/, '')));
  const py = cy + ch + 16;
  s += pills(ctx, mine, py);

  // ── the way on ──
  const ly = py + 48 + 34;
  s += `<rect x="${X}" y="${ly}" width="${SPAN}" height="1" fill="url(#g-hr)" opacity=".7"/>`;
  const url = SITE_URL.replace(/^https?:\/\//, '');
  const by = ly + 36;
  s += `<g class="fi" style="--d:.6s">`;
  s += T.run('Projects, career and writing are on my portfolio.', { font: 'g', size: 14, x: X, y: by, fill: C.mute });
  s += T.run(url, { font: 'n', size: 13.5, x: X1 - 30, y: by, fill: C.ink, anchor: 'end' });
  s += arrow(X1, by - 4.5, C.aod);
  s += `</g>`;
  const H = by + 30;

  const panel = k.panel('reach', H, [
    [500, H, 380, 'g-bi'],
    [80, 40, 220, 'g-bw'],
  ]).svg;

  const alt =
    `${pr.title}: ` + cards.map((c) => `${c.kicker} ${c.handle}, ${c.stats.map((st) => `${st.value} ${st.label.toLowerCase()}`).join(', ')}`).join('; ') +
    `. Find me on ${mine.map((so) => so.label).join(', ')}. Projects, career and writing: ${SITE_URL}`;
  return { h: H, svg: panel + s, alt };
}

/** "a, b and c" */
const listJoin = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);

/** A small right-pointing arrow ending at (x, y). Drawn: none of the fonts has "→". */
const arrow = (x, y, color) =>
  `<path d="M${r1(x - 13)} ${r1(y)}H${r1(x)}M${r1(x - 5)} ${r1(y - 5)}L${r1(x)} ${r1(y)}L${r1(x - 5)} ${r1(y + 5)}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;

/**
 * One channel card's contents (its box is drawn by the caller, at the tallest
 * card's height): logo tile, platform, handle, what is there, public counts.
 */
function card(ctx, c, x, y, w) {
  const { T, I, k } = ctx;
  let s = '';
  // Tile: the brand's logo on a tint of its colour, or AlgoInsight's "</>" mark.
  if (c.mark) {
    s += `<rect x="${r1(x + 18)}" y="${y + 18}" width="40" height="40" rx="11" fill="url(#g-ai)"/>`;
    s += `<path transform="translate(${r1(x + 38)} ${y + 38})" d="M-5.5,-6L-11,0L-5.5,6M5.5,-6L11,0L5.5,6M2.6,-8.5L-2.6,8.5" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
  } else {
    const col = I.color(c.icon);
    s += `<rect x="${r1(x + 18)}" y="${y + 18}" width="40" height="40" rx="11" fill="${col}" fill-opacity=".14" stroke="${col}" stroke-opacity=".4"/>`;
    s += I.draw(c.icon, x + 38, y + 38, 20);
  }
  s += T.run(c.kicker.toUpperCase(), { font: 'j', size: 9.5, x: x + 72, y: y + 33, fill: C.mute, track: 0.16 });
  s += T.run(c.handle, { font: 'd', size: 16, x: x + 72, y: y + 53, fill: C.ink, track: -0.01 });
  const about = k.para(c.about, { x: x + 18, y: y + 86, size: 13, lh: 19, maxW: w - 36, fill: C.mute });
  s += about.svg;
  // Counts, as the top panel's stats: the number, its label in small capitals under it.
  let sx = x + 18;
  const sy = y + 86 + about.h + 18;
  c.stats.forEach((st) => {
    const lab = st.label.toUpperCase();
    s += T.run(st.value, { font: 'd', size: 18, x: sx, y: sy, fill: C.ink });
    s += T.run(lab, { font: 'j', size: 8.5, x: sx, y: sy + 16, fill: C.mute, track: 0.14 });
    sx += Math.max(T.width(st.value, 'd', 18), T.width(lab, 'j', 8.5, 0.14)) + 24;
  });
  return { svg: s, h: sy + 16 - y + 20 };
}

/**
 * A pill per profile, sharing the row: logo, handle, and what to do there
 * ("FOLLOW"). Each pill is as wide as its contents plus an equal share of
 * what is left of the row.
 */
function pills(ctx, socials, y) {
  const { T, I } = ctx;
  const h = 48;
  const gap = 12;
  const items = socials.map((so) => {
    const seg = new URL(so.href).pathname.split('/').filter(Boolean).at(-1);
    const handle = so.label === 'Instagram' && !seg.startsWith('@') ? '@' + seg : seg;
    const verb = SOCIAL[so.label].verb.toUpperCase();
    const natural = 48 + T.width(handle, 'm', 13) + 18 + T.width(verb, 'j', 8.5, 0.16) + 20;
    return { so, handle, verb, natural };
  });
  const spare = Math.max(0, SPAN - gap * (items.length - 1) - items.reduce((a, it) => a + it.natural, 0));
  let x = X;
  let s = '';
  items.forEach((it, i) => {
    const w = it.natural + spare / items.length;
    s += `<g class="fu" style="--d:${(0.45 + i * 0.06).toFixed(2)}s">`;
    s += `<rect x="${r1(x)}" y="${y}" width="${r1(w)}" height="${h}" rx="${h / 2}" fill="rgba(255,255,255,.03)" stroke="rgba(255,255,255,.1)"/>`;
    s += I.draw(SOCIAL[it.so.label].icon, x + 27, y + h / 2, 20);
    s += T.run(it.handle, { font: 'm', size: 13, x: x + 48, y: y + h / 2 + 4.5, fill: C.ink });
    s += T.run(it.verb, { font: 'j', size: 8.5, x: x + w - 20, y: y + h / 2 + 3, fill: C.aod, track: 0.16, anchor: 'end' });
    s += `</g>`;
    x += w + gap;
  });
  return s;
}
