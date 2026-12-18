/**
 * Brand logos, each defined once in <defs> and placed with <use>.
 *
 * Most come from simple-icons (CC0 path data, 24 x 24 box). AWS and LinkedIn
 * are no longer in simple-icons, so they are drawn here as plain badges.
 * Names are simple-icons export names without the "si" prefix ("Nodedotjs").
 */
import * as si from 'simple-icons';

/** Brand colours this dark (Next.js, Express, GitHub...) vanish on the dark panels: near-white instead. */
function onDark(hex) {
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum < 0.1 ? '#e4e4e7' : '#' + hex;
}

/** @param T text kit (lib/text.mjs): the badges letter their names with it. */
export function createIconKit(T) {
  const defs = new Map(); // name -> svg

  // Hand-drawn badges, in the same 24 x 24 box, with their own colours.
  const custom = {
    Aws: {
      hex: 'FF9900',
      svg: () =>
        T.run('aws', { font: 'j', size: 10.5, x: 12, y: 12.5, anchor: 'middle', fill: '#ffffff', track: -0.02 }) +
        '<path d="M4.6 15.6c4.5 2.8 10.3 2.8 14.8 0" fill="none" stroke="#FF9900" stroke-width="1.7" stroke-linecap="round"/>' +
        '<path d="M17.2 14.3l2.4 1.2-1 2.4" fill="none" stroke="#FF9900" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
    },
    Linkedin: {
      hex: '0A66C2',
      svg: () =>
        '<rect x="1.5" y="1.5" width="21" height="21" rx="4.5" fill="#0A66C2"/>' +
        T.run('in', { font: 'j', size: 14, x: 12.4, y: 17.4, anchor: 'middle', fill: '#ffffff', track: -0.04 }),
    },
  };

  function get(name) {
    if (custom[name]) {
      if (!defs.has(name)) defs.set(name, `<g id="i-${name}">${custom[name].svg()}</g>`);
      return { id: `i-${name}`, color: '#' + custom[name].hex, custom: true };
    }
    const icon = si['si' + name];
    if (!icon) throw new Error(`simple-icons has no "${name}"`);
    if (!defs.has(name)) defs.set(name, `<path id="i-${name}" d="${icon.path}"/>`);
    return { id: `i-${name}`, color: onDark(icon.hex), custom: false };
  }

  /** Logo centred on (cx, cy), `size` px square. Badges keep their own colours; `fill` overrides the rest. */
  function draw(name, cx, cy, size, fill) {
    const ic = get(name);
    const s = Math.round((size / 24) * 1e4) / 1e4;
    const at = `translate(${Math.round((cx - size / 2) * 100) / 100} ${Math.round((cy - size / 2) * 100) / 100}) scale(${s})`;
    return `<use href="#${ic.id}" transform="${at}"${ic.custom ? '' : ` fill="${fill || ic.color}"`}/>`;
  }

  /** One logo's def by id ("i-React"), or null. */
  const def = (id) => defs.get(id.replace(/^i-/, '')) || null;

  /** A logo's colour on the dark panels. */
  const color = (name) => get(name).color;

  return { draw, color, def };
}
