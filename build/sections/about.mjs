/**
 * About panel, under the top one:
 *
 *   left   ABOUT ME: the portfolio's bio, then HOW I WORK (its three points)
 *   right  PROFILE: the facts, as key ..... value rows (role, where he works,
 *          AlgoInsight, focus, experience, base, timezone, what he is open
 *          to, where he teaches, the portfolio's address)
 *
 * The columns line up with the top panel's: the left one under the photo, the
 * right one under the text.
 */
import { C, X1 } from '../lib/kit.mjs';
import { SITE_URL, BIO_MARKS } from '../config.mjs';

const L = { x: 56, w: 340 }; // under the photo
const R = { x: 452, w: X1 - 452 }; // under the top panel's text
const TOP = 54; // labels' baseline
const BOTTOM = 46; // space under the longer column

export function about(ctx) {
  const { T, k, p, content } = ctx;
  let s = '';

  // ── left: the bio, and how he works ──
  s += k.label('About me', L.x, TOP, 0.1);
  const bio = k.para(p.bio, {
    x: L.x, y: TOP + 36, size: 14, lh: 22.5, maxW: L.w, fill: C.soft,
    phrases: BIO_MARKS.map((text) => ({ text, fill: C.aod })),
  });
  s += `<g class="fu" style="--d:.2s">${bio.svg}</g>`;

  let y = TOP + 36 + bio.h + 26;
  s += k.label('How I work', L.x, y, 0.3);
  y += 34;
  p.workWithMe.howIWork.forEach((it, i) => {
    s += `<g class="fu" style="--d:${(0.35 + i * 0.08).toFixed(2)}s">`;
    s += T.run('>', { font: 'n', size: 13, x: L.x, y, fill: C.pink });
    s += T.run(it.title, { font: 'h', size: 14, x: L.x + 17, y, fill: C.ink });
    const t = k.para(it.text, { x: L.x + 17, y: y + 20, size: 13, lh: 19, maxW: L.w - 17, fill: C.mute });
    s += t.svg + '</g>';
    y += 20 + t.h + 12;
  });
  const leftEnd = y - 12 - 19; // the last line's baseline

  // ── right: the facts ──
  s += k.label('Profile', R.x, TOP, 0.15);
  const now = p.experience.find((e) => /present/i.test(e.periodEnd || '')) || p.experience[0];
  const ai = content.algoinsight;
  const stat = (re) => p.stats.find((st) => re.test(st.label))?.value;
  const teaches = p.presence.algoinsight.map((c) => c.platform).join(', ');
  const rows = [
    { k: 'Role', v: p.roles.short },
    { k: 'Now at', v: now.company },
    { k: 'Founder', v: ai.name, after: { text: ai.urlLabel } },
    { k: 'Focus', v: content.hero.pills.join(', ') },
    { k: 'Experience', v: `${stat(/year/i)} years · ${stat(/compan/i)} companies` },
    { k: 'Based', v: `${p.location.based} · remote, ${p.location.availability.toLowerCase()}` },
    { k: 'Timezone', v: p.workWithMe.timezone },
    { k: 'Open to', v: p.workWithMe.openTo, bullets: true },
    { k: 'Teaches on', v: `${teaches} and ${p.articles.count} articles` },
    { k: 'Portfolio', v: SITE_URL.replace(/^https?:\/\//, ''), font: 'm', fill: C.aod },
  ];
  const facts = k.kv(rows, { x: R.x, y: TOP + 36, w: R.w, keyW: 128, size: 14, lh: 22, gap: 11 });
  s += `<g class="fu" style="--d:.25s">${facts.svg}</g>`;
  const rightEnd = TOP + 36 + facts.h - 22;

  const H = Math.ceil(Math.max(leftEnd, rightEnd) + BOTTOM);
  const panel = k.panel('about', H, [
    [120, H - 40, 280, 'g-bi'],
    [940, 60, 240, 'g-bp'],
  ]).svg;

  const alt = `About: ${p.bio} ` + rows.map((r) => `${r.k}: ${[].concat(r.v).join('; ')}`).join('. ') + '.';
  return { h: H, svg: panel + s, alt };
}
