// Smoke tests for the built package: every component renders in all three
// styles, the duo, color and accessibility props behave, the lucide names
// resolve, the files exist.
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import * as Icons from '../dist/react/index.js'
import * as Lucide from '../dist/react/lucide.js'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const meta = JSON.parse(readFileSync(join(ROOT, 'icons.json'), 'utf8'))
const pascal = (s) => s.replace(/(^|-)([a-z0-9])/g, (_, __, c) => c.toUpperCase())
const shapes = (m) => (m.match(/<(path|circle|rect)\b/g) || []).length
let n = 0
const ok = (name, fn) => { fn(); n++ }

for (const name of Icons.iconNames) {
  const C = Icons[pascal(name)]
  ok(name, () => {
    assert.equal(typeof C, 'object', `${name} export`)
    const src = readFileSync(join(ROOT, 'icons', `${name}.svg`), 'utf8')
    const count = (re) => (src.match(re) || []).length

    const line = renderToStaticMarkup(h(C))
    assert.match(line, /^<svg [^>]*viewBox="0 0 24 24"/, `${name} root`)
    assert.match(line, new RegExp(`class="dk-icon dk-icon-${name}"`))
    assert.match(line, /aria-hidden="true"/)
    assert.doesNotMatch(line, /data-|var\(--dki/, `${name} line style leaks markers or fills`)
    assert.equal(shapes(line), count(/<(path|circle|rect)\b/g) - count(/data-(duo|color)=/g), `${name} line shape count`)

    const duo = renderToStaticMarkup(h(C, { variant: 'duo' }))
    if (/data-(fill|duo)=/.test(src)) assert.match(duo, /var\(--dki-duo/, `${name} duo fill`)
    assert.doesNotMatch(duo, /var\(--dki-(?!duo)/, `${name} duo must not use palette colours`)

    const color = renderToStaticMarkup(h(C, { variant: 'color' }))
    assert.match(color, /stroke:var\(--dki-outline, #[0-9a-f]{6}\)/, `${name} color outline`)
    if (/data-(fill|duo|color)=/.test(src)) assert.match(color, /fill:var\(--dki-[a-z0-9]+, #[0-9a-f]{6}\)/, `${name} color fill`)
    // color draws a layer-1 shape twice (fill, then line) and drops line-only details
    assert.equal(shapes(color), count(/<(path|circle|rect)\b/g) + count(/data-fill=/g) - count(/data-line=/g), `${name} color shape count`)
  })
}
ok('title', () => {
  const s = renderToStaticMarkup(h(Icons.Trophy, { title: 'Competition', size: 32, className: 'w-4' }))
  assert.match(s, /role="img"/)
  assert.match(s, /<title>Competition<\/title>/)
  assert.doesNotMatch(s, /aria-hidden/)
  assert.match(s, /width="32"/)
  assert.match(s, /class="dk-icon dk-icon-trophy w-4"/)
})
ok('duoColor', () => {
  const s = renderToStaticMarkup(h(Icons.Camp, { variant: 'duo', duoColor: '#ffc94d' }))
  assert.match(s, /--dki-duo:#ffc94d/)
  assert.match(s, /--dki-duo-opacity:1/)
})
ok('color layering', () => {
  // camp: the tent's fill, then its shade, then the tent's line on top
  const s = renderToStaticMarkup(h(Icons.Camp, { variant: 'color' }))
  const fill = s.indexOf('--dki-sun,'), shade = s.indexOf('--dki-sun2,'), line = s.indexOf('d="M3.8 19.5 12 6l8.2 13.5"', shade)
  assert.ok(fill > -1 && shade > fill && line > shade, 'fill, shade, line')
  assert.ok(Object.keys(Icons.palette).length >= 10)
  assert.match(renderToStaticMarkup(h(Icons.Camp, { variant: 'color', style: { '--dki-sun': '#000' } })), /--dki-sun:#000/)
})
ok('absoluteStrokeWidth', () => {
  assert.match(renderToStaticMarkup(h(Icons.Check, { size: 48, absoluteStrokeWidth: true })), /stroke-width="1"/)
})
ok('aliases', () => {
  assert.equal(Icons.Competition, Icons.Trophy)
  assert.equal(Icons.Internship, Icons.Briefcase)
})
ok('lucide', () => {
  for (const [name, m] of Object.entries(meta)) for (const l of m.lucide || []) {
    assert.equal(Lucide[l], Icons[pascal(name)], `lucide ${l}`)
  }
  assert.equal(Lucide.Loader2, Icons.Loader)
  assert.equal(Lucide.ImageIcon, Icons.Image)
})
ok('files', () => {
  for (const dir of ['svg', 'svg-duo', 'svg-color']) assert.equal(readdirSync(join(ROOT, 'dist', dir)).length, Icons.iconNames.length, dir)
  const sprite = readFileSync(join(ROOT, 'dist', 'sprite.svg'), 'utf8')
  assert.equal((sprite.match(/<symbol /g) || []).length, Icons.iconNames.length * 3)
})
console.log(`dekport-icons: ${n} checks passed`)
