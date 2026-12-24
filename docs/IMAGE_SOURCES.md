# Image Sources & Licensing

Every image stored inside `public/images/` is tracked below. No images were scraped from Google Images or unverified external websites.

## 1. Original Generated Editorial Portraits (Ready for Production)

Created specifically for HairMatch Lite Phase 1 using consistent studio lighting (deep charcoal backdrop, warm directional key light, crisp grooming texture, zero watermarks):

| Asset Path | Usage | Status |
|---|---|---|
| `public/images/hero-editorial.jpg` | Homepage Hero | Ready (Original asset) |
| `public/images/hairstyles/textured-crop.jpg` | Textured Crop | Ready (Original asset) |
| `public/images/hairstyles/french-crop.jpg` | French Crop | Ready (Original asset) |
| `public/images/hairstyles/crew-cut.jpg` | Crew Cut | Ready (Original asset) |
| `public/images/hairstyles/buzz-cut.jpg` | Buzz Cut | Ready (Original asset) |
| `public/images/hairstyles/mid-fade.jpg` | Mid Fade | Ready (Original asset) |

## 2. Temporary Placeholder SVGs (Replace With Licensed Portrait Photos)

During Phase 1 asset generation, the image-generation quota reset window paused after the 6 editorial photographs above. Rather than using broken URLs or unlicensed images, the remaining 15 hairstyles use clearly labeled, cohesive local SVG placeholders (`3:4` portrait ratio, deep charcoal + warm gold silhouette + hairstyle title + **"TEMPORARY PLACEHOLDER"** badge):

- [ ] `public/images/hairstyles/low-fade.svg` → replace with `low-fade.jpg`
- [ ] `public/images/hairstyles/high-fade.svg` → replace with `high-fade.jpg`
- [ ] `public/images/hairstyles/taper-fade.svg` → replace with `taper-fade.jpg`
- [ ] `public/images/hairstyles/classic-side-part.svg` → replace with `classic-side-part.jpg`
- [ ] `public/images/hairstyles/slick-back.svg` → replace with `slick-back.jpg`
- [ ] `public/images/hairstyles/pompadour.svg` → replace with `pompadour.jpg`
- [ ] `public/images/hairstyles/quiff.svg` → replace with `quiff.jpg`
- [ ] `public/images/hairstyles/undercut.svg` → replace with `undercut.jpg`
- [ ] `public/images/hairstyles/curly-fringe.svg` → replace with `curly-fringe.jpg`
- [ ] `public/images/hairstyles/ivy-league.svg` → replace with `ivy-league.jpg`
- [ ] `public/images/hairstyles/caesar-cut.svg` → replace with `caesar-cut.jpg`
- [ ] `public/images/hairstyles/bro-flow.svg` → replace with `bro-flow.jpg`
- [ ] `public/images/hairstyles/two-block.svg` → replace with `two-block.jpg`
- [ ] `public/images/hairstyles/spiky-hair.svg` → replace with `spiky-hair.jpg`
- [ ] `public/images/hairstyles/modern-mullet.svg` → replace with `modern-mullet.jpg`

### How to Replace a Placeholder
1. Save a properly licensed `3:4` portrait photo (e.g., Unsplash License / Pexels License / original photoshoot) into `public/images/hairstyles/<slug>.jpg`.
2. Update `imagePath`, `imageAlt`, and `imageSource` for that entry in `src/data/hairstyles/index.ts`.
3. Remove the old `.svg` placeholder file.
4. Record the exact photographer/source URL and license type in this document.
