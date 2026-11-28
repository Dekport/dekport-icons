<p align="center">
  <a href="https://github.com/Dekport/dekport-icons">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Dekport/dekport-icons/main/.github/assets/banner-dark.png">
      <img src="https://raw.githubusercontent.com/Dekport/dekport-icons/main/.github/assets/banner-light.png" alt="DekPort Icons: icons drawn for DekPort. npm i @dekport/icons" width="100%">
    </picture>
  </a>
</p>

<h3 align="center">DekPort Icons</h3>
<p align="center">229 rounded icons drawn for <a href="https://dekport.com">DekPort</a>, in the colours of our logo</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@dekport/icons"><img src="https://img.shields.io/npm/v/@dekport/icons?style=flat&labelColor=0a1a4f&color=ffba55&label=npm" alt="npm version"></a>
  <img src="https://img.shields.io/badge/icons-229-60b6ff?style=flat&labelColor=0a1a4f" alt="229 icons">
  <img src="https://img.shields.io/badge/styles-color%20%C2%B7%20duo%20%C2%B7%20line-55c992?style=flat&labelColor=0a1a4f" alt="color, duo and line styles">
  <a href="https://github.com/Dekport/dekport-icons/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-ab92ff?style=flat&labelColor=0a1a4f" alt="MIT license"></a>
</p>

<p align="center">
  <a href="#install">Install</a> | <a href="#react">React</a> | <a href="#plain-svg-and-sprite">SVG and sprite</a> | <a href="#colours-and-dark-mode">Colours</a> | <a href="#moving-off-lucide-react">From lucide</a>
</p>

<br>

<p align="center">Every icon sits on a 24 px grid with the round, 2 px outline of the DekPort wordmark, and comes in three styles from one drawing. Use them as React components, plain SVG files or one sprite. Every lucide icon the DekPort site uses has a same-named export, so switching is an import-path change.</p>

<br>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Dekport/dekport-icons/main/.github/assets/icons-dark.png">
    <img src="https://raw.githubusercontent.com/Dekport/dekport-icons/main/.github/assets/icons-light.png" alt="All 229 DekPort icons in the color style" width="100%">
  </picture>
</p>

## Three styles, one drawing

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Dekport/dekport-icons/main/.github/assets/styles-dark.png">
    <img src="https://raw.githubusercontent.com/Dekport/dekport-icons/main/.github/assets/styles-light.png" alt="The color, duo and line styles side by side, and the palette" width="100%">
  </picture>
</p>

- **Color**: the navy outline of the wordmark filled with the logo's colours (sun-yellow folder, sky-blue papers, orange sparkle), with one darker shade per shape.
- **Duo**: one colour plus a fill behind the line.
- **Line**: follows `currentColor`, for buttons, menus and meta rows.

Zero runtime dependencies. React is an optional peer, and the components have no hooks or state, so they work in React Server Components.

## Install

```sh
npm i @dekport/icons
```

Or straight from GitHub: `npm i github:Dekport/dekport-icons` (it builds itself on install, since `dist/` is not committed).

## React

```tsx
import { Trophy, Camp, MapPin } from "@dekport/icons"

<Trophy variant="color" size={40} />
<Trophy className="size-4" />
<Camp variant="duo" duoColor="#ffba55" size={32} />
<MapPin title="สถานที่" />
```

| Prop | Default | |
| --- | --- | --- |
| `size` | `24` | width and height |
| `variant` | `"line"` | `"color"` for the DekPort colours, `"duo"` for one fill colour behind the line |
| `strokeWidth` | `2` | on the 24 px grid |
| `absoluteStrokeWidth` | `false` | keep the stroke at `strokeWidth` screen pixels at any size |
| `duoColor` | | solid colour for the duo fill |
| `title` | | accessible name; without it (or `aria-label`) the icon is `aria-hidden` |

Any other SVG prop (`className`, `style`, `onClick`, `ref`…) passes through.

Category icons also export under DekPort's own words: `Competition` = `Trophy`, `Internship` = `Briefcase`, `Scholarship` = `Certificate`, `Tent` = `Camp`, and so on (see `aliases` in `icons.json`).

### Moving off lucide-react

```diff
- import { Loader2, MapPin, type LucideIcon } from "lucide-react"
+ import { Loader2, MapPin, type LucideIcon } from "@dekport/icons/lucide"
```

`@dekport/icons/lucide` exports every mapped lucide name, its `…Icon` form (`ImageIcon`) and the `LucideIcon` type. The 228 lucide icons dekport.com imports are all covered.

## Plain SVG and sprite

```html
<img src="node_modules/@dekport/icons/dist/svg-color/trophy.svg" alt="" width="24" height="24">

<svg width="24" height="24"><use href="/sprite.svg#dk-trophy"/></svg>
<svg width="24" height="24"><use href="/sprite.svg#dk-trophy-duo"/></svg>
<svg width="24" height="24"><use href="/sprite.svg#dk-trophy-color"/></svg>
```

| Path | |
| --- | --- |
| `dist/svg/*.svg` | line style |
| `dist/svg-duo/*.svg` | duo style |
| `dist/svg-color/*.svg` | color style |
| `dist/sprite.svg` | every icon in all three styles, as `dk-<name>`, `dk-<name>-duo`, `dk-<name>-color` |
| `dist/icons.json` | names, tags (Thai included), categories, aliases, lucide names, palette and element data |

## Colours and dark mode

In the color style the outline is `var(--dki-outline, #0a1a4f)` and each fill is `var(--dki-<name>, <logo colour>)`, so a page can re-tint the whole set from CSS. The palette is exported as `palette`:

| Variable | Default | From the logo |
| --- | --- | --- |
| `--dki-outline` | `#0a1a4f` | wordmark outline |
| `--dki-sun` / `--dki-sun2` | `#ffba55` / `#f29b38` | folder, folder shade |
| `--dki-sky` / `--dki-sky2` | `#60b6ff` / `#3d95ef` | middle paper, paper shade |
| `--dki-sea` | `#0f6b99` | back paper |
| `--dki-ice` / `--dki-ice2` | `#e7f3fb` / `#c8dcee` | paper lines, paper shade |
| `--dki-flare` | `#f47820` | sparkle |
| `--dki-cream`, `--dki-white` | `#fff6e0`, `#ffffff` | highlights |
| `--dki-mint`, `--dki-rose`, `--dki-lilac` (+ `2` shades) | | status, nature, hearts and help |

On dark pages, flip the outline and the paper:

```css
.dark {
  --dki-outline: #e9eefb;
  --dki-ice: #263650;
  --dki-ice2: #1d2a40;
}
```

The duo fill is `var(--dki-duo, currentColor)` at `var(--dki-duo-opacity, .2)`. Set both anywhere above the icon, or pass `duoColor`:

```css
.category-tile { --dki-duo: #ffba55; --dki-duo-opacity: 1; color: #0b2a55; }
```

## Contributing

`npm test` validates the sources, builds `dist/`, regenerates the searchable gallery at `preview/index.html` and renders every component in all three styles. `npm run assets` redraws the images in this README (needs Chrome).

<details>
<summary><b>Style rules</b></summary>

1. 24 × 24 grid, 2 px clear edge. `npm run check` fails if a path point leaves the grid.
2. Stroke 2, round caps, round joins.
3. Corner radius 3–4 on boxes, 1–2 on small parts.
4. No hex colours inside icons. Lines follow `currentColor`; fills name a palette key, and the build rejects unknown keys.
5. Colour markers on elements:
   - `data-fill="sun"`: the line plus a fill (the duo tint, or the named colour in color).
   - `data-duo="sun"`: a fill with no line, in duo and color (the sand in `hourglass`).
   - `data-color="sun2"`: a fill that exists only in color. Placed right after a `data-fill` shape, it is drawn between that shape's fill and its line, which is how the shades work.
   - `data-color="sun" data-outline=""`: a color-only shape with a line.
   - `data-line=""`: a detail drawn only in line and duo, for parts the color style replaces with fills (the paint dots in `palette`).
6. Color fills are flat with at most one darker shade, on the right half of the main shape.
7. The four-point sparkle, the yellow folder and the blue papers come from the DekPort logo; reuse them rather than inventing new brand marks.

</details>

<details>
<summary><b>Adding an icon</b></summary>

1. Draw it on the 24 grid and save `icons/<kebab-name>.svg` with the standard header (copy any existing file).
2. Give it colours with the markers above, and check it in the gallery's color style.
3. Add a line to `icons.json`: category, tags (Thai tags help search), optional `aliases` and `lucide` names.
4. Run `npm test`.

</details>

## License

MIT © [DekPort](https://dekport.com)
