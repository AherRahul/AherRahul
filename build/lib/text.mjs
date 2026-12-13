/**
 * Text as outlines.
 *
 * GitHub shows a README image through <img>, which loads no web fonts, so a
 * <text> element would fall back to whatever font the viewer has and every
 * layout would drift. Instead each letter is drawn as a path: a glyph is
 * defined once in <defs> (in font units, baseline at y = 0), and a run of text
 * is a translated + scaled <g> of <use> references with x offsets in font units.
 * The fill and stroke set on the <g> (or on one <use>) reach the glyph.
 */
import fs from 'node:fs';
import * as ot from 'opentype.js';

const parse = ot.parse ?? ot.default?.parse;
const r2 = (n) => Math.round(n * 100) / 100;

/**
 * @param files {Record<string, string>} font key -> .woff/.ttf path. Keys are
 *   short because they become part of every glyph id (e.g. "m37").
 */
export function createTextKit(files) {
  const fonts = {};
  for (const [key, file] of Object.entries(files)) {
    const buf = fs.readFileSync(file);
    fonts[key] = parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
  }
  const glyphDefs = new Map(); // id -> path data
  const missing = new Set();

  function glyphId(key, glyph) {
    const id = key + glyph.index;
    if (!glyphDefs.has(id)) {
      const upm = fonts[key].unitsPerEm;
      // Font size = unitsPerEm gives path coordinates in font units (y down).
      glyphDefs.set(id, glyph.getPath(0, 0, upm).toPathData(0));
    }
    return id;
  }

  /** Lay a string out in font units: per-character x, with kerning and tracking (em). */
  function layout(str, key, track = 0) {
    const font = fonts[key];
    if (!font) throw new Error(`unknown font key "${key}"`);
    const upm = font.unitsPerEm;
    const items = [];
    let x = 0;
    let prev = null;
    for (const ch of str) {
      const g = font.charToGlyph(ch);
      if (g.index === 0 && !/\s/.test(ch)) missing.add(ch);
      if (prev) x += font.getKerningValue(prev, g) || 0;
      items.push({ ch, g, x });
      x += g.advanceWidth + track * upm;
      prev = g;
    }
    const w = items.length ? x - track * upm : 0; // no tracking after the last letter
    return { items, w, upm };
  }

  /** Width in px of `str` at `size`. */
  function width(str, key = 'm', size = 14, track = 0) {
    const L = layout(str, key, track);
    return (L.w * size) / L.upm;
  }

  /**
   * One line of text.
   * @param o.font    font key            @param o.size   px
   * @param o.x,o.y   baseline origin     @param o.anchor start | middle | end
   * @param o.fill    group fill          @param o.track  letter spacing in em
   * @param o.marks   [{from, to, fill}]  character ranges with their own fill
   * @param o.letter  (i, ch) => extra attributes for that letter's <use>
   * @param o.attrs   extra attributes for the group (stroke, class, ...)
   */
  function run(str, o = {}) {
    const { font = 'm', size = 14, x = 0, y = 0, fill, anchor = 'start', track = 0, marks, letter, attrs = '' } = o;
    const L = layout(str, font, track);
    const s = size / L.upm;
    const w = L.w * s;
    const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
    let uses = '';
    L.items.forEach((it, i) => {
      if (/\s/.test(it.ch)) return;
      let a = `href="#${glyphId(font, it.g)}"`;
      if (it.x) a += ` x="${Math.round(it.x)}"`;
      const m = marks && marks.find((mk) => i >= mk.from && i < mk.to);
      if (m) a += ` fill="${m.fill}"`;
      if (letter) a += ' ' + letter(i, it.ch);
      uses += `<use ${a}/>`;
    });
    return `<g transform="translate(${r2(x0)} ${r2(y)}) scale(${Math.round(s * 1e5) / 1e5})"${fill ? ` fill="${fill}"` : ''}${attrs ? ' ' + attrs : ''}>${uses}</g>`;
  }

  /**
   * Greedy word wrap. Returns lines with their start index in the normalised
   * text (single spaces), so phrase highlights can be mapped onto each line.
   */
  function wrap(text, key, size, maxW, track = 0) {
    const words = text.split(/\s+/).filter(Boolean);
    const lines = [];
    let cur = '';
    let start = 0;
    let idx = 0;
    for (const w of words) {
      const test = cur ? cur + ' ' + w : w;
      if (cur && width(test, key, size, track) > maxW) {
        lines.push({ text: cur, start });
        cur = w;
        start = idx;
      } else cur = test;
      idx += w.length + 1;
    }
    if (cur) lines.push({ text: cur, start });
    return { lines, norm: words.join(' ') };
  }

  /** One glyph's <path> by id ("m37"), or null if no such glyph was drawn. */
  const def = (id) => (glyphDefs.has(id) ? `<path id="${id}" d="${glyphDefs.get(id)}"/>` : null);

  /** All glyph paths used so far. Call after everything is drawn. */
  function defs() {
    if (missing.size) console.warn('  ! glyphs missing from the fonts:', [...missing].join(' '));
    let s = '';
    for (const [id, d] of glyphDefs) s += `<path id="${id}" d="${d}"/>`;
    return s;
  }

  const warnMissing = () => missing.size && console.warn('  ! glyphs missing from the fonts:', [...missing].join(' '));

  return { run, width, wrap, defs, def, warnMissing, layout, fonts, count: () => glyphDefs.size };
}
