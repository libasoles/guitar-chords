# Screenshots for Chrome Web Store

Required size: **1280×800** or **640×400** (same ratio). PNG or JPEG.

| File | What it shows |
|---|---|
| `01-search.png` | Searching "C" — chord diagram visible |
| `02-pinned.png` | G, D7 and Am pinned while searching Cmaj7 |
| `03-strings.png` | The by-strings search open, with the shape of C |
| `promo-small-440x280.png`, `promo-marquee-1400x560.png` | Store tiles |

The Spanish, Portuguese and German sets live in `es/`, `pt/` and `de/`.

## How to generate

The popup is 780 px wide. `npm run build:ext:chords && node scripts/capture-chords.js` captures the
real popup in English, Spanish, Portuguese and German (`capture-{1,2,3}.png`, `es|pt|de/capture-{1,2,3}.png`, 2×);
`node scripts/promo-chords.js` composes both sets of store images from them. Edit the texts in
`scripts/promo-chords.html`.

## OG image for the site

Also save a **1200×630** screenshot as `src/site/og-image.png` — the build script
copies it to `dist/site/assets/og-image.png` for og:image / Twitter card.

## README promotion

`promo-readme.png` combines fresh captures of the built popup: chord search
and pinned favorites. Regenerate with `npm run build:ext:chords` followed by
`node scripts/promo-chords-readme.js`. The captures are composed in memory;
only the final 1400 × 820 image is saved.
