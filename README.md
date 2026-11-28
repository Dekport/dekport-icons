# DekPort Icons

DekPort's own SVG icon set: 229 icons on a 24px grid, drawn in the chunky, rounded style of the DekPort logo. Every icon comes in three styles from one drawing:

- **color**: the DekPort look. The navy outline of the wordmark filled with the logo's colours (sun-yellow folder, sky-blue papers, orange sparkle), with one darker shade per shape like the site's category illustrations.
- **duo**: one colour plus a fill behind the line.
- **line**: follows `currentColor`, for buttons, menus and meta rows.

Also:

- SVG files, an SVG sprite and React components from one source
- Every lucide icon the DekPort site uses has a same-named export, so moving off `lucide-react` is an import-path change
- Every colour is a CSS variable, so a page can re-tint the set or switch it to dark mode
- Zero runtime dependencies; React is an optional peer

Open `preview/index.html` for the searchable gallery, or run `npm run build` to regenerate it.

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
| `strokeWidth` | `2` | on the 24px grid |
| `absoluteStrokeWidth` | `false` | keep the stroke at `strokeWidth` screen pixels at any size |
| `variant` | `"line"` | `"color"` for the DekPort colours, `"duo"` for one fill colour behind the line |
| `duoColor` | | solid colour for the duo fill |
| `title` | | accessible name; without it (or `aria-label`) the icon is `aria-hidden` |

Any other SVG prop (`className`, `style`, `onClick`, `ref`…) passes through. Components have no hooks or state, so they work in React Server Components.

Category icons also export under DekPort's own words: `Competition` = `Trophy`, `Internship` = `Briefcase`, `Scholarship` = `Certificate`, `Tent` = `Camp`, and so on (see `aliases` in `icons.json`).

### Moving off lucide-react

```diff
- import { Loader2, MapPin, type LucideIcon } from "lucide-react"
+ import { Loader2, MapPin, type LucideIcon } from "@dekport/icons/lucide"
```

`@dekport/icons/lucide` exports every mapped lucide name, its `…Icon` form (`ImageIcon`) and the `LucideIcon` type.

## Color style

The outline is `var(--dki-outline, #0a1a4f)` and each fill is `var(--dki-<name>, <logo colour>)`. The palette is exported as `palette` and listed in `dist/icons.json`:

| Variable | Default | From the logo |
| --- | --- | --- |
| `--dki-outline` | `#0a1a4f` | wordmark outline |
| `--dki-sun` / `--dki-sun2` | `#ffba55` / `#f29b38` | folder, folder shade |
| `--dki-sky` / `--dki-sky2` | `#60b6ff` / `#3d95ef` | middle paper, paper shade |
| `--dki-sea` | `#0f6b99` | back paper |
| `--dki-ice` / `--dki-ice2` | `#e7f3fb` / `#c8dcee` | paper lines, paper shade |
| `--dki-flare` | `#f47820` | sparkle |
| `--dki-cream`, `--dki-white` | `#fff6e0`, `#ffffff` | highlights |
| `--dki-mint`, `--dki-rose`, `--dki-lilac` (+ `2` shades) | | added for status, nature, hearts and help |

On dark pages, flip the outline and the paper:

```css
.dark {
  --dki-outline: #e9eefb;
  --dki-ice: #263650;
  --dki-ice2: #1d2a40;
}
```

## Duo style

Shapes marked as fill areas get `fill: var(--dki-duo, currentColor)` at `fill-opacity: var(--dki-duo-opacity, .2)`. Set the two variables anywhere above the icon, or pass `duoColor`:

```css
.category-tile { --dki-duo: #ffba55; --dki-duo-opacity: 1; color: #0b2a55; }
```

## Plain SVG and sprite

```html
<img src="node_modules/@dekport/icons/dist/svg/trophy.svg" alt="" width="24" height="24">

<svg width="24" height="24"><use href="/sprite.svg#dk-trophy"/></svg>
<svg width="24" height="24"><use href="/sprite.svg#dk-trophy-duo"/></svg>
<svg width="24" height="24"><use href="/sprite.svg#dk-trophy-color"/></svg>
```

Files: `dist/svg/*.svg`, `dist/svg-duo/*.svg`, `dist/svg-color/*.svg`, `dist/sprite.svg`, `dist/icons.json` (names, tags, categories, aliases, lucide names, palette and element data).

## Style rules

1. 24 × 24 grid, 2px clear edge. `npm run check` fails if a path point leaves the grid.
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

## Adding an icon

1. Draw it on the 24 grid and save `icons/<kebab-name>.svg` with the standard header (copy any existing file).
2. Give it colours with the markers above (keys from the palette table), and check it in the preview's color style.
3. Add a line to `icons.json`: category, tags (Thai tags help search), optional `aliases` and `lucide` names.
4. `npm test` validates the sources, builds `dist/`, regenerates `preview/index.html` and renders every component.

## License

MIT © DekPort
