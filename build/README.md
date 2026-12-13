# Profile HUD build

The repo's root `README.md` is the GitHub profile page, so the notes live here.

```bash
npm install
npm run sync    # copy data/ from ../portfolio-v2 and crop the pictures into art/
npm run build   # write assets/1-hero.svg ... 7-footer.svg and README.md
```

- **Content** comes from `data/profile.json` and `data/content.json` (copies of the portfolio's). `config.mjs` holds only what the HUD adds: the one-line job highlights, the orbit rings, the photo crop and face box.
- **AlgoInsight panel.** `data/algoinsight.json` is kept by hand: every line in it is copied from the live home page, so update the numbers when the site's numbers change. Its picture is a dark-mode screenshot of https://algoinsight.io at a 1440 x 900 viewport (any pixel ratio, offer popup closed), saved as `art/source/algoinsight-home.png`; `sync` keeps the top 800 CSS px and fades its bottom edge.
- **Hero photo.** The original goes in `art/source/` (git-ignored, so it is never published). `sync` crops it, grades it and bakes in the tint, vignette, fade and scanlines.
- **One image per panel.** A browser redraws an animated SVG image completely on every frame, and pauses images that are out of view. Separate panel images mean only what is on screen costs anything, and the hero loads first.
- **GitHub limits.** README images are shown through `<img>`: no scripts, web fonts or external files. So `lib/text.mjs` draws every letter as a path (JetBrains Mono and Orbitron, both SIL OFL), pictures are base64-inlined, and all motion is CSS keyframes or SMIL.
- **Keep frames cheap.** No live `filter` (blur), masks or full-panel patterns. Soft static things (neon halos, panel backgrounds) are pre-rendered at low resolution by `lib/bake.mjs`. Steps animations (blinking, typing) only cost a frame when they change.
- **Sections** are in `sections/`, one file each, listed top to bottom in `PANELS` in `build.mjs`. A panel's position gives its file name (`2-algoinsight.svg`) and its "02 //" heading, so reordering needs no other change. Each returns `{ h, svg }` drawn from y = 0. `build.mjs` gives each image only the defs (letters, logos, gradients) it uses.
- **Logos** come from simple-icons (CC0). AWS and LinkedIn are drawn in `lib/icons.mjs`.
- **Cache.** The README links images on raw.githubusercontent.com (5 minute cache). If an old image sticks after a push, rename the files in `build.mjs`.
