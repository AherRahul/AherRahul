# Profile card build

The repo's root `README.md` is the GitHub profile page, so the notes live here.

```bash
npm install
npm run sync    # copy data/ from ../portfolio-v2 and crop the photo into art/
npm run build   # write assets/profile-card.svg and README.md
```

- **One card, then the portfolio.** The profile says who he is; what he has done (projects, career, writing) stays on the portfolio. The card is one image of four panels:
  - **hero**: the photo, name and roles, the tagline, what he is building now (AlgoInsight), three stats, and an "Explore my portfolio" button
  - **about**: the bio and how he works, beside his profile facts (role, where he works, focus, experience, base, timezone, what he is open to, where he teaches)
  - **stack**: his stack by group, and two rows of logo pills that step along once per burst
  - **reach**: AlgoInsight's channels and articles with their public counts, a pill per personal profile, and a line pointing on to the portfolio

  The whole image links to the portfolio. Below it, one row of text links covers what a single image link can't (AlgoInsight and the socials).
- **Content** comes from `data/profile.json` and `data/content.json`, copies of the portfolio's, so the card follows the portfolio after `sync` + `build`. `config.mjs` holds only what the card adds: where things are, the photo crop and face box, the bio's highlighted words, the stack's groups and logo rows, and the social logos. Every stack name must appear in the portfolio data; the build warns about any that doesn't.
- **Photo.** The original goes in `art/source/` (git-ignored, so it is never published). `sync` crops it, grades it, bakes in the tint, vignette and fade, and saves it as WebP at 1.5x its drawn size (about 12 KB).
- **Logos** come from simple-icons (CC0 path data), drawn by `lib/icons.mjs`, each defined once and reused. AWS and LinkedIn are no longer in simple-icons, so they are drawn as small badges.
- **Fonts** are the portfolio's: Space Grotesk, Geist and Geist Mono (all SIL OFL, from @fontsource). None of them has "→" in its Latin subset, so arrows are drawn as paths.
- **GitHub limits.** README images are shown through `<img>`: no scripts, web fonts or external files. So `lib/text.mjs` draws every letter as a path, the photo is base64-inlined, and all motion is CSS keyframes (plus SMIL for one-shot intros).
- **Keep frames cheap.** A browser redraws an animated SVG image completely on every frame in which anything in it changes, and draws nothing while it is all still.
  - All ambient motion runs in one short burst (`BURST` in `lib/kit.mjs`: 1.8 s in every 10 s), so the card rests most of the time. Even the blinks (the cursor, the LIVE dot) blink only inside the burst. Measured at rest: 0 frames a second, against about 50 for the old hero.
  - Loops are CSS, never SMIL. While a SMIL animation is active, Chrome redraws every frame, even through a stretch where its value holds. That is why the typewriter is per-letter CSS steps and not an animated clip.
  - No live `filter` (blur), masks or full-panel patterns. Soft static things (the name's glow, the panel background) are pre-rendered at low resolution by `lib/bake.mjs`.
- **The panels** are `sections/hero.mjs`, `about.mjs`, `stack.mjs` and `reach.mjs`. Each returns `{ h, svg, css, alt }` drawn from y = 0; `build.mjs` stacks them 20 px apart, joins their alt text, and gives the image only the defs (letters, logos, gradients) it uses.
- **Cache.** The README links the image on raw.githubusercontent.com (5 minute cache). If an old image sticks after a push, rename the file in `build.mjs`.
