# Profile HUD build

The repo's root `README.md` is the GitHub profile page, so the notes live here.

```bash
npm install
npm run sync    # copy data/ + art/ from ../portfolio-v2 (after the portfolio changes)
npm run build   # write assets/hud.svg and README.md
```

- **Content** comes from `data/profile.json` and `data/content.json` (copies of the portfolio's). `config.mjs` holds only what the HUD adds: the one-line job highlights, the orbit rings and the portrait crop.
- **GitHub limits.** README images are shown through `<img>`: no scripts, web fonts or external files. So `lib/text.mjs` draws every letter as a path (JetBrains Mono and Orbitron, both SIL OFL), pictures are base64-inlined, and all motion is CSS keyframes or SMIL.
- **Sections** are in `sections/`, one file each, stacked top to bottom by `build.mjs`. Each returns `{ h, svg }` drawn from y = 0.
- **Logos** come from simple-icons (CC0). AWS and LinkedIn are drawn in `lib/icons.mjs`.
- **Cache.** If GitHub keeps showing an old image after a push, give the file a new name (for example `hud-2.svg`) in `build.mjs`.
