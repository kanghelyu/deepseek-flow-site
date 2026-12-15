# DeepSeek Flow Website

Static site for <https://deepseekflow.kanghelyu.org>, served from `main` by GitHub Pages. There is no build step and no runtime dependency.

## Structure

- `index.html` — the whole landing page. Every string has a `.lang-zh` / `.lang-en` span; there is no separate English HTML file.
- `404.html` — themed bilingual 404 page.
- `assets/site.css` — the Ink & Ember design system (dark + light themes, responsive layout, reduced-motion handling).
- `assets/site.js` — language, theme and profile switches, copy buttons, reveal/autoplay observers and the film dialog.
- `assets/fonts/` — subset variable TrueType fonts (Noto Serif SC, Noto Sans SC, Playfair Display) and JetBrains Mono Medium, with their OFL licenses.
- `media/` — focus clips, posters and the full v0.7.1 baseline demo film.
- `shots/` — real v0.9.0 captures from DeepSeek Harness + DeepSeek Flow (formatted views use the `*-v09.png` files).
- `CNAME` and `.nojekyll` — required by GitHub Pages.

## Local preview

```powershell
python -m http.server 8765 --bind 127.0.0.1
# open http://127.0.0.1:8765/
```

## Regenerating subset fonts

The fonts are subset to the characters used by `index.html`, `404.html`, `assets/site.js` and `assets/site.css`. If you add new copy, re-run the subset so the new glyphs render:

```powershell
# use any Python with fonttools installed
python -m fontTools.subset <source-font>.ttf --text-file=chars.txt --output-file=assets/fonts/<name>.ttf `
  --layout-features=kern,liga,clig,calt,ccmp,locl,mark,mkmk `
  --name-IDs=* --name-languages=* --glyph-names --symbol-cmap --legacy-cmap `
  --notdef-glyph --notdef-outline --recommended-glyphs
```

The source fonts and OFL notices live in the author's local font cache; the subset files checked in here are what the site loads.

## Deploy

Push to `main`. GitHub Pages builds and serves the site automatically; check `https://deepseekflow.kanghelyu.org/` after the deployment settles.
