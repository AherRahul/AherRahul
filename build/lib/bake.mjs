/**
 * Build-time rendering of the HUD's static soft pieces.
 *
 * GitHub shows the HUD through <img>, and a browser redraws an animated SVG
 * image completely on every frame. A live feGaussianBlur or a stack of big
 * gradient layers is therefore paid 60 times a second. Anything soft and
 * static is rendered once here instead, at low resolution, and placed as a
 * small inline picture stretched back to size: blurry content loses nothing
 * when it is stretched, and one picture is one cheap layer per frame.
 *
 *   glow(svg, box)  the content blurred into a halo (WebP, transparent)
 *   bake(svg, box)  the content as is, e.g. a panel background (WebP)
 *
 * WebP: a third to half the bytes of PNG/JPEG for these soft pictures, and
 * every browser that shows a GitHub profile decodes it.
 *
 * Both return an <image> with a placeholder href; `render()` fills them in.
 */
import sharp from 'sharp';

const r1 = (n) => Math.round(n * 10) / 10;

export function createBakeKit() {
  const jobs = [];

  function add(kind, inner, box, opts) {
    const id = `__BAKE${jobs.length}__`;
    jobs.push({ id, kind, inner, box, ...opts });
    const { x, y, w, h } = box;
    const extra = opts.attrs ? ' ' + opts.attrs : '';
    return `<image x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" preserveAspectRatio="none" href="${id}"${extra}/>`;
  }

  /** Blurred halo of `inner`. The box grows by 3 blur radii so nothing is cut off. */
  function glow(inner, box, { blur = 7, scale = 0.25, attrs } = {}) {
    const pad = blur * 3;
    const b = { x: box.x - pad, y: box.y - pad, w: box.w + pad * 2, h: box.h + pad * 2 };
    return add('glow', inner, b, { blur, scale, attrs });
  }

  /** `inner` rendered flat, cropped to `box`. */
  function bake(inner, box, { scale = 0.25, attrs } = {}) {
    return add('bake', inner, box, { scale, attrs });
  }

  /**
   * Render every job and return the final SVG with the placeholders replaced.
   * `defsFor(svg)` must return the <defs> content an SVG fragment refers to.
   */
  async function render(svg, defsFor) {
    let outSvg = svg;
    for (const j of jobs) {
      if (!outSvg.includes(j.id)) continue;
      const { x, y, w, h } = j.box;
      const blur = j.kind === 'glow' ? `<filter id="bk-b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${j.blur}"/></filter>` : '';
      const body = j.kind === 'glow' ? `<g filter="url(#bk-b)">${j.inner}</g>` : j.inner;
      const src = `<svg xmlns="http://www.w3.org/2000/svg" width="${r1(w)}" height="${r1(h)}" viewBox="${r1(x)} ${r1(y)} ${r1(w)} ${r1(h)}"><defs>${defsFor(j.inner)}${blur}</defs>${body}</svg>`;
      // Density 72 = one pixel per user unit, so density 72 * scale renders at that scale.
      const img = sharp(Buffer.from(src), { density: 72 * j.scale });
      // Glows keep a smooth alpha; backgrounds need a high quality, or their gradients band.
      const buf = await img.webp(j.kind === 'glow' ? { quality: 80, alphaQuality: 80, effort: 6 } : { quality: 90, effort: 6 }).toBuffer();
      const uri = `data:image/webp;base64,${buf.toString('base64')}`;
      outSvg = outSvg.split(j.id).join(uri);
    }
    return outSvg;
  }

  return { glow, bake, render };
}
