#!/usr/bin/env node
// Builds dist/ from icons/*.svg + icons.json. No dependencies: plain Node 18+.
//
//   dist/svg/<name>.svg        line style, ready to paste or <img src>
//   dist/svg-duo/<name>.svg    duo style (soft tint behind the line)
//   dist/svg-color/<name>.svg  color style (navy outline + DekPort logo colours)
//   dist/sprite.svg            <symbol id="dk-<name>">, "dk-<name>-duo", "dk-<name>-color"
//   dist/react/index.js|d.ts   React components (ESM, tree-shakable)
//   dist/react/lucide.js|d.ts  the same components under lucide-react names
//   dist/icons.json            names, tags, categories, aliases, element data
//
// `node scripts/build.mjs --check` validates the sources without writing.

import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const CHECK_ONLY = process.argv.includes('--check')
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'))
const meta = JSON.parse(readFileSync(join(ROOT, 'icons.json'), 'utf8'))

const ROOT_ATTRS = 'xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'
const TAGS = new Set(['path', 'circle', 'rect', 'line', 'polyline', 'ellipse'])
const ATTRS = new Set(['d', 'cx', 'cy', 'r', 'rx', 'ry', 'x', 'y', 'width', 'height', 'x1', 'y1', 'x2', 'y2', 'points', 'transform', 'opacity', 'data-fill', 'data-duo', 'data-color', 'data-outline', 'data-line'])
// Colours come from the DekPort logo. Each is a CSS variable (--dki-<key>) so a page can retheme it.
const PALETTE = {
  outline: '#0a1a4f', sun: '#ffba55', sun2: '#f29b38', sky: '#60b6ff', sky2: '#3d95ef', ice: '#e7f3fb', ice2: '#c8dcee',
  sea: '#0f6b99', flare: '#f47820', cream: '#fff6e0', mint: '#55c992', mint2: '#33a874', rose: '#ff7d96', rose2: '#e85b76',
  lilac: '#ab92ff', lilac2: '#8b6ff0', white: '#ffffff',
}
// Shared by the build, the React components and the preview: turns source nodes into painted
// nodes for one style. Node = [tag, attrs, layer, colourKey]. Layers: 0 line, 1 line + fill,
// 2 fill shown in duo and color, 3 color-only fill, 4 color-only fill + line, 5 line shown only in
// line and duo (a detail the color style replaces with fills). In color, a layer-1
// shape is split so the color-only fills listed right after it sit between its fill and its line.
const EXPAND_SRC = `function dkExpand(nodes, variant) {
  var out = [];
  for (var i = 0; i < nodes.length; i++) {
    var n = nodes[i], tag = n[0], a = n[1], layer = n[2] || 0, key = n[3];
    if (variant === 'line' || !variant) { if (layer <= 1 || layer === 5) out.push([tag, a, 's']); continue; }
    if (variant === 'duo') {
      if (layer === 0 || layer === 5) out.push([tag, a, 's']);
      else if (layer === 1) out.push([tag, a, 'st']);
      else if (layer === 2) out.push([tag, a, 't']);
      continue;
    }
    if (layer === 0) out.push([tag, a, 's']);
    else if (layer === 1) {
      out.push([tag, a, 'f', key]);
      while (i + 1 < nodes.length && nodes[i + 1][2] === 3) { i++; out.push([nodes[i][0], nodes[i][1], 'f', nodes[i][3]]); }
      out.push([tag, a, 's']);
    } else if (layer === 5) continue;
    else if (layer === 4) out.push([tag, a, 'sf', key]);
    else out.push([tag, a, 'f', key]);
  }
  return out;
}`
const dkExpand = new Function(EXPAND_SRC + '; return dkExpand')()
const CATEGORIES = ['brand', 'category', 'interface', 'arrows', 'status', 'time', 'communication', 'people', 'places', 'files', 'media', 'editing', 'education', 'devices', 'charts', 'nature', 'objects']

const errors = []
const fail = (name, msg) => errors.push(`${name}: ${msg}`)

// ---- path sanity: every absolute point of a path must sit on the 24 grid with 0.5 margin
function pathPoints(d) {
  const toks = d.match(/[a-zA-Z]|-?(?:\d*\.\d+|\d+)(?:e-?\d+)?/g) || []
  const counts = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 }
  const pts = []
  let i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0
  while (i < toks.length) {
    if (/[a-zA-Z]/.test(toks[i])) cmd = toks[i++]
    const lc = cmd.toLowerCase(), rel = cmd !== cmd.toUpperCase()
    if (!(lc in counts)) throw new Error(`unknown path command ${cmd}`)
    if (lc === 'z') { x = sx; y = sy; continue }
    const a = toks.slice(i, i + counts[lc]).map(Number)
    if (a.length < counts[lc] || a.some(Number.isNaN)) throw new Error(`bad arguments for ${cmd}`)
    i += counts[lc]
    const bx = rel ? x : 0, by = rel ? y : 0
    if (lc === 'h') { x = bx + a[0] } else if (lc === 'v') { y = by + a[0] } else if (lc === 'a') {
      x = bx + a[5]; y = by + a[6]
    } else {
      for (let k = 0; k < a.length; k += 2) pts.push([bx + a[k], by + a[k + 1]])
      x = bx + a[a.length - 2]; y = by + a[a.length - 1]
    }
    pts.push([x, y])
    if (lc === 'm') { sx = x; sy = y; cmd = rel ? 'l' : 'L' }
  }
  return pts
}

function parseIcon(name, src) {
  const m = src.match(/^<svg ([^>]*)>([\s\S]*)<\/svg>\s*$/)
  if (!m) { fail(name, 'not a single <svg> element'); return [] }
  if (m[1].trim() !== ROOT_ATTRS) fail(name, 'root <svg> attributes differ from the standard header')
  const nodes = []
  const body = m[2].replace(/\s+/g, ' ').trim()
  const re = /<([a-z]+)((?:\s+[a-z-]+="[^"]*")*)\s*\/>/g
  let rest = body.replace(re, '').trim()
  if (rest) fail(name, `unexpected markup: ${rest.slice(0, 60)}`)
  for (const el of body.matchAll(re)) {
    const [, tag, attrStr] = el
    if (!TAGS.has(tag)) fail(name, `<${tag}> is not allowed`)
    const attrs = {}
    let layer = 0, key = '', outline = false
    for (const [, k, v] of attrStr.matchAll(/([a-z-]+)="([^"]*)"/g)) {
      if (!ATTRS.has(k)) { fail(name, `attribute ${k} on <${tag}> is not allowed (colours come from currentColor or the palette)`); continue }
      if (k === 'data-fill') { layer = 1; key = v } else if (k === 'data-duo') { layer = 2; key = v } else if (k === 'data-color') { layer = 3; key = v } else if (k === 'data-outline') outline = true
      else if (k === 'data-line') layer = 5
      else attrs[k] = v
    }
    if (outline) { if (layer !== 3) fail(name, 'data-outline only goes with data-color'); else layer = 4 }
    if (layer && layer !== 5 && !(key in PALETTE)) fail(name, `colour "${key}" on <${tag}> is not in the palette (${Object.keys(PALETTE).join(', ')})`)
    if (tag === 'path') {
      if (!attrs.d) fail(name, '<path> without d')
      else if (!attrs.transform) {
        try {
          for (const [px, py] of pathPoints(attrs.d)) {
            if (px < 0.5 || px > 23.5 || py < 0.5 || py > 23.5) { fail(name, `point ${+px.toFixed(2)},${+py.toFixed(2)} is outside the 24px grid`); break }
          }
        } catch (e) { fail(name, e.message) }
      }
    }
    nodes.push(layer ? [tag, attrs, layer, key] : [tag, attrs])
  }
  if (!nodes.length) fail(name, 'empty icon')
  return nodes
}

// ---- load + validate
const files = readdirSync(join(ROOT, 'icons')).filter((f) => f.endsWith('.svg')).map((f) => f.slice(0, -4)).sort()
const icons = {}
for (const name of files) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) fail(name, 'file name must be kebab-case')
  if (!meta[name]) fail(name, 'missing from icons.json')
  icons[name] = parseIcon(name, readFileSync(join(ROOT, 'icons', `${name}.svg`), 'utf8'))
}
const taken = new Map(files.map((n) => [n, n]))
const lucideTaken = new Map()
for (const [name, m] of Object.entries(meta)) {
  if (!icons[name]) { fail(name, 'listed in icons.json but icons/' + name + '.svg is missing'); continue }
  if (!CATEGORIES.includes(m.category)) fail(name, `unknown category "${m.category}"`)
  if (!Array.isArray(m.tags) || !m.tags.length) fail(name, 'needs at least one tag')
  for (const a of m.aliases || []) {
    if (taken.has(a)) fail(name, `alias "${a}" already used by ${taken.get(a)}`)
    taken.set(a, name)
  }
  for (const l of m.lucide || []) {
    if (lucideTaken.has(l)) fail(name, `lucide name ${l} already mapped to ${lucideTaken.get(l)}`)
    lucideTaken.set(l, name)
  }
}
const pascal = (s) => s.replace(/(^|-)([a-z0-9])/g, (_, __, c) => c.toUpperCase())
const pascalTaken = new Map()
for (const n of taken.keys()) {
  const p = pascal(n)
  if (pascalTaken.has(p)) fail(n, `component name ${p} collides with ${pascalTaken.get(p)}`)
  pascalTaken.set(p, n)
}

if (errors.length) {
  console.error(`dekport-icons: ${errors.length} problem(s)\n  ` + errors.join('\n  '))
  process.exit(1)
}
const names = Object.keys(icons)
console.log(`dekport-icons: ${names.length} icons, ${taken.size - names.length} aliases, ${lucideTaken.size} lucide names — sources OK`)
if (CHECK_ONLY) process.exit(0)

// ---- emit
const DIST = join(ROOT, 'dist')
rmSync(DIST, { recursive: true, force: true })
for (const d of ['svg', 'svg-duo', 'svg-color', 'react']) mkdirSync(join(DIST, d), { recursive: true })

const TINT = 'fill:var(--dki-duo,currentColor);fill-opacity:var(--dki-duo-opacity,.2)'
const paintStyle = (p, k) => p === 'st' ? TINT : p === 't' ? TINT + ';stroke:none' : p === 'f' ? `fill:var(--dki-${k},${PALETTE[k]});stroke:none` : p === 'sf' ? `fill:var(--dki-${k},${PALETTE[k]})` : ''
const attrStr = (a) => Object.entries(a).map(([k, v]) => ` ${k}="${v}"`).join('')
function svgBody(nodes, variant) {
  return dkExpand(nodes, variant).map(([tag, a, p, k]) => {
    const st = paintStyle(p, k)
    return `<${tag}${attrStr(a)}${st ? ` style="${st}"` : ''}/>`
  }).join('')
}
const COLOR_ROOT = `style="stroke:var(--dki-outline,${PALETTE.outline})"`
const header = `<!-- ${pkg.name} v${pkg.version} | ${pkg.license} -->`
let sprite = `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">\n`
for (const name of names) {
  const line = svgBody(icons[name], 'line')
  const duo = svgBody(icons[name], 'duo')
  const color = svgBody(icons[name], 'color')
  writeFileSync(join(DIST, 'svg', `${name}.svg`), `<svg ${ROOT_ATTRS} class="dk-icon dk-icon-${name}">${line}</svg>\n`)
  writeFileSync(join(DIST, 'svg-duo', `${name}.svg`), `<svg ${ROOT_ATTRS} class="dk-icon dk-icon-${name}">${duo}</svg>\n`)
  writeFileSync(join(DIST, 'svg-color', `${name}.svg`), `<svg ${ROOT_ATTRS} class="dk-icon dk-icon-${name}" ${COLOR_ROOT}>${color}</svg>\n`)
  const sym = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'
  sprite += `<symbol id="dk-${name}" ${sym}>${line}</symbol>\n<symbol id="dk-${name}-duo" ${sym}>${duo}</symbol>\n<symbol id="dk-${name}-color" ${sym} ${COLOR_ROOT}>${color}</symbol>\n`
}
sprite += '</svg>\n'
writeFileSync(join(DIST, 'sprite.svg'), header + '\n' + sprite)

// React: one shared factory + one const per icon, so bundlers drop the unused ones.
const factory = `import { createElement as h, forwardRef } from 'react'

export const palette = ${JSON.stringify(PALETTE)}
const TINT = { fill: 'var(--dki-duo, currentColor)', fillOpacity: 'var(--dki-duo-opacity, .2)' }
const TINT_ONLY = { fill: 'var(--dki-duo, currentColor)', fillOpacity: 'var(--dki-duo-opacity, .2)', stroke: 'none' }
const PAINT = {}
for (const k in palette) {
  PAINT['f' + k] = { fill: 'var(--dki-' + k + ', ' + palette[k] + ')', stroke: 'none' }
  PAINT['sf' + k] = { fill: 'var(--dki-' + k + ', ' + palette[k] + ')' }
}
${EXPAND_SRC}

export function createDekIcon(name, displayName, nodes) {
  const Icon = forwardRef(function DekIcon(
    { size = 24, strokeWidth = 2, absoluteStrokeWidth, variant = 'line', duoColor, title, className, style, children, ...rest },
    ref,
  ) {
    const labelled = Boolean(title || rest['aria-label'] || rest['aria-labelledby'])
    const sw = absoluteStrokeWidth ? (Number(strokeWidth) * 24) / Number(size) : strokeWidth
    const kids = []
    if (title) kids.push(h('title', { key: 't' }, title))
    const painted = dkExpand(nodes, variant)
    for (let i = 0; i < painted.length; i++) {
      const [tag, attrs, p, k] = painted[i]
      const st = p === 'st' ? TINT : p === 't' ? TINT_ONLY : p === 'f' || p === 'sf' ? PAINT[p + k] : undefined
      kids.push(h(tag, st ? { key: i, ...attrs, style: st } : { key: i, ...attrs }))
    }
    if (children) kids.push(children)
    return h(
      'svg',
      {
        ref,
        xmlns: 'http://www.w3.org/2000/svg',
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: sw,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': labelled ? undefined : 'true',
        role: labelled ? 'img' : undefined,
        focusable: 'false',
        ...rest,
        className: 'dk-icon dk-icon-' + name + (className ? ' ' + className : ''),
        style: variant === 'color' || duoColor
          ? { ...(variant === 'color' ? { stroke: 'var(--dki-outline, ' + palette.outline + ')' } : null), ...(duoColor ? { '--dki-duo': duoColor, '--dki-duo-opacity': 1 } : null), ...style }
          : style,
      },
      kids,
    )
  })
  Icon.displayName = displayName
  return Icon
}
`
let js = `// ${pkg.name} v${pkg.version} — generated by scripts/build.mjs, do not edit.\n${factory}\n`
let dts = `// ${pkg.name} v${pkg.version} — generated by scripts/build.mjs, do not edit.
import type { ForwardRefExoticComponent, RefAttributes, SVGProps, ReactNode } from 'react'

export interface DekIconProps extends Omit<SVGProps<SVGSVGElement>, 'ref' | 'children'> {
  /** Width and height. Default 24. */
  size?: number | string
  /** Stroke width on the 24px grid. Default 2. */
  strokeWidth?: number | string
  /** Keep the stroke at strokeWidth screen pixels whatever the size. */
  absoluteStrokeWidth?: boolean
  /** "line" (default), "duo" (soft tint behind the line) or "color" (navy outline + DekPort colours). */
  variant?: 'line' | 'duo' | 'color'
  /** Solid colour for the duo fill (sets --dki-duo and an opacity of 1). */
  duoColor?: string
  /** Accessible name. Without title or aria-label the icon is aria-hidden. */
  title?: string
  children?: ReactNode
}
export type DekIcon = ForwardRefExoticComponent<DekIconProps & RefAttributes<SVGSVGElement>>
export type DekIconName = ${names.map((n) => JSON.stringify(n)).join(' | ')}
export declare const iconNames: readonly DekIconName[]
/** Default colours of the color style; each one is also the CSS variable --dki-<key>. */
export declare const palette: Readonly<Record<${Object.keys(PALETTE).map((k) => JSON.stringify(k)).join(' | ')}, string>>
export declare function createDekIcon(name: string, displayName: string, nodes: unknown[]): DekIcon
`
for (const name of names) {
  const C = pascal(name)
  js += `export const ${C} = /*#__PURE__*/ createDekIcon(${JSON.stringify(name)}, ${JSON.stringify(C)}, ${JSON.stringify(icons[name])})\n`
  dts += `/** ${name} — ${meta[name].tags.join(', ')} */\nexport declare const ${C}: DekIcon\n`
  for (const a of meta[name].aliases || []) {
    js += `export const ${pascal(a)} = ${C}\n`
    dts += `/** Alias of ${C}. */\nexport declare const ${pascal(a)}: DekIcon\n`
  }
}
js += `export const iconNames = ${JSON.stringify(names)}\n`
writeFileSync(join(DIST, 'react', 'index.js'), js)
writeFileSync(join(DIST, 'react', 'index.d.ts'), dts)

let ljs = `// lucide-react names for ${pkg.name}: swap the import path, keep the JSX.\n`
let ldts = `import type { DekIcon } from './index.js'\nexport type { DekIcon, DekIconProps } from './index.js'\n/** Drop-in for lucide-react's LucideIcon type. */\nexport type LucideIcon = DekIcon\n`
const lucideRows = [...lucideTaken.entries()].sort(([a], [b]) => a.localeCompare(b))
const exported = new Set()
for (const [lname, name] of lucideRows) {
  // lucide-react also exports every icon as <Name>Icon (ImageIcon is the usual one)
  const outNames = [lname, `${lname}Icon`].filter((x) => !exported.has(x) && (x === lname || !lucideTaken.has(x)))
  outNames.forEach((x) => exported.add(x))
  ljs += `export { ${outNames.map((x) => `${pascal(name)} as ${x}`).join(', ')} } from './index.js'\n`
  ldts += outNames.map((x) => `export declare const ${x}: DekIcon\n`).join('')
}
writeFileSync(join(DIST, 'react', 'lucide.js'), ljs)
writeFileSync(join(DIST, 'react', 'lucide.d.ts'), ldts)

const out = { name: pkg.name, version: pkg.version, palette: PALETTE, expand: EXPAND_SRC, icons: names.map((n) => ({ name: n, ...meta[n], nodes: icons[n] })) }
writeFileSync(join(DIST, 'icons.json'), JSON.stringify(out))
console.log(`dist/ written: ${names.length} icons x 3 styles (svg, svg-duo, svg-color), sprite.svg, react/index.js, react/lucide.js (${lucideRows.length} names), icons.json`)
