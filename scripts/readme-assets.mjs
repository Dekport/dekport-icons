// Renders the README images (.github/assets/*.png) from the built icons with
// headless Chrome, in a light and a dark version each.
//   npm run build && node scripts/readme-assets.mjs
// Set CHROME=<path> if Chrome is not in the default place. With sharp installed
// the PNGs are also palette-compressed (about a third of the size).
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, existsSync, rmSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { execFileSync } from 'node:child_process'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, '.github', 'assets')
const meta = JSON.parse(readFileSync(join(ROOT, 'icons.json'), 'utf8'))
const { palette } = JSON.parse(readFileSync(join(ROOT, 'dist', 'icons.json'), 'utf8'))
const NAMES = Object.keys(meta)

const icon = (name, style = 'color', size = 24) =>
  readFileSync(join(ROOT, 'dist', style === 'line' ? 'svg' : `svg-${style}`, `${name}.svg`), 'utf8')
    .replace('width="24" height="24"', `width="${size}" height="${size}"`)

const THEMES = {
  light: {
    canvas: '#f5f5f3', card: '#ffffff', ink: '#2b313b', strong: '#131922', muted: '#50555e', line: '#e4e8ef',
    dot: '#d9dee6', pill: '#131922', pillInk: '#ffffff', note: '#ffe299', noteInk: '#3b2f12', sun: '#ffba55',
    shadow: '0 2px 4px rgb(0 0 0 / .05), 0 10px 28px rgb(0 0 0 / .09)', icon: '#131922', duo: '#ffba55', vars: '',
  },
  dark: {
    canvas: '#151b26', card: '#1f2836', ink: '#d5dae2', strong: '#f2f4f7', muted: '#a3acba', line: '#2c3748',
    dot: '#2c3748', pill: '#f2f4f7', pillInk: '#131922', note: '#4a3d1c', noteInk: '#ffe7a8', sun: '#f5b93a',
    shadow: '0 2px 4px rgb(0 0 0 / .3), 0 10px 28px rgb(0 0 0 / .4)', icon: '#e9eefb', duo: '#f5b93a',
    vars: '--dki-outline:#e9eefb;--dki-ice:#263650;--dki-ice2:#1d2a40;',
  },
}

const page = (t, w, h, body, css) => `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Google+Sans:wght@400..700&family=JetBrains+Mono:wght@400;500&family=Playpen+Sans:wght@400;500&display=swap">
<style>
html, body { margin: 0; width: ${w}px; height: ${h}px; background: transparent; overflow: hidden }
* { box-sizing: border-box }
body { font-family: "Google Sans", ui-sans-serif, system-ui, sans-serif; color: ${t.ink}; -webkit-font-smoothing: antialiased }
.card { position: absolute; inset: 0; border-radius: 32px; background: ${t.canvas}; overflow: hidden; color: ${t.icon}; ${t.vars} }
.mono { font-family: "JetBrains Mono", ui-monospace, monospace }
.kicker { font: 500 14px/1 "JetBrains Mono", ui-monospace, monospace; letter-spacing: .08em; text-transform: uppercase; color: ${t.muted} }
h1, h2 { margin: 0; color: ${t.strong}; font-weight: 500 }
p { margin: 0 }
svg.dk-icon { display: block }
${css}
</style></head><body><div class="card">${body}</div></body></html>`

// ---------- banner ----------
const ORBIT = [
  ['trophy', 64, 64, -8], ['graduation-cap', 232, 34, 6], ['camp', 150, 196, 4], ['volunteer', 40, 336, -5],
  ['lightbulb', 222, 372, 7], ['bell', 92, 486, -3],
  ['map-pin', 988, 44, 5], ['sparkles', 1150, 96, -6], ['deadline', 1100, 238, 8], ['rocket', 962, 296, -7],
  ['heart', 1146, 400, 6], ['school', 1000, 470, -4],
]
const banner = (t) => page(t, 1280, 600, `
  <div class="dots"></div>
  ${ORBIT.map(([n, x, y, r]) => `<div class="orb" style="left:${x}px;top:${y}px;transform:rotate(${r}deg)">${icon(n, 'color', 46)}</div>`).join('')}
  <div class="note" style="left:248px;top:486px">Colours from<br>our own logo
    <svg viewBox="0 0 46 24" width="40" height="22"><path d="M4 20c12 2 26-2 36-14"/><path d="M33 5l7 1 0 7"/></svg></div>
  <div class="hero">
    <p class="kicker">@dekport/icons</p>
    <h1>Icons drawn<br>for <span class="u">DekPort<svg viewBox="0 0 300 24" preserveAspectRatio="none"><path d="M5 15C70 7 170 5 295 11"/></svg></span></h1>
    <p class="sub">229 rounded icons in the colours of our logo.<br>Color, duo and line · React, SVG files and a sprite.</p>
    <p class="pill mono"><span>$</span> npm i @dekport/icons</p>
  </div>`, `
.dots { position: absolute; inset: 0; background-image: radial-gradient(circle, ${t.dot} 1.3px, transparent 1.6px); background-size: 24px 24px; background-position: 12px 12px;
  -webkit-mask-image: radial-gradient(ellipse 70% 75% at 50% 50%, #000 20%, transparent 78%) }
.orb { position: absolute; width: 88px; height: 88px; border-radius: 24px; background: ${t.card}; box-shadow: ${t.shadow}; display: grid; place-items: center }
.hero { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: 720px; text-align: center }
.hero h1 { margin-top: 20px; font-size: 96px; line-height: 1.02; letter-spacing: -.035em }
.u { position: relative; display: inline-block }
.u svg { position: absolute; left: -2%; width: 104%; bottom: -16px; height: 22px; overflow: visible }
.u path { fill: none; stroke: ${t.sun}; stroke-width: 7; stroke-linecap: round }
.sub { margin-top: 34px; font-size: 22px; line-height: 1.45; color: ${t.muted} }
.pill { display: inline-flex; gap: 12px; margin-top: 30px; padding: 16px 28px; border-radius: 999px; background: ${t.pill}; color: ${t.pillInk}; font-size: 19px }
.pill span { opacity: .55 }
.note { position: absolute; width: 168px; padding: 14px 16px 10px; background: ${t.note}; color: ${t.noteInk}; border-radius: 4px; transform: rotate(-4deg);
  font: 400 16px/1.3 "Playpen Sans", cursive; box-shadow: 0 6px 16px rgb(0 0 0 / .12) }
.note svg { display: block; margin-top: 4px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round }`)

// ---------- three styles + palette ----------
const STYLE_ICONS = ['trophy', 'camp', 'volunteer', 'map-pin', 'bell', 'calendar']
const STYLES = [
  ['Color', 'variant="color"', 'color', 'Category tiles, empty states, posters. Anything that should look like DekPort at a glance.'],
  ['Duo', 'variant="duo"', 'duo', 'One colour plus a fill. For coloured backgrounds, or a page that already has a lot going on.'],
  ['Line', 'default', 'line', 'Buttons, menus, form fields, meta rows. Follows the text colour, the way lucide does.'],
]
const SWATCHES = Object.entries(palette).filter(([k]) => k !== 'white')
const styles = (t) => page(t, 1280, 660, `
  <p class="kicker" style="position:absolute;left:64px;top:60px">Three styles, one drawing</p>
  <h2 style="position:absolute;left:64px;top:90px">Pick the style by how loud the spot is</h2>
  <div class="row">${STYLES.map(([name, tag, style, text]) => `
    <div class="panel">
      <div class="head"><b>${name}</b><span class="mono tag">${tag}</span></div>
      <div class="icons">${STYLE_ICONS.map((n) => icon(n, style, 40)).join('')}</div>
      <p>${text}</p>
    </div>`).join('')}</div>
  <div class="pal">
    <p class="kicker">Palette · every colour is a <span class="mono" style="text-transform:none">--dki-*</span> variable</p>
    <div class="sw">${SWATCHES.map(([k, v]) => `<div><i style="background:${v}"></i><span class="mono">${k}</span></div>`).join('')}</div>
  </div>`, `
h2 { font-size: 44px; line-height: 1.15; letter-spacing: -.025em }
.row { position: absolute; left: 64px; right: 64px; top: 182px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px }
.panel { background: ${t.card}; border-radius: 24px; padding: 26px 28px 28px; box-shadow: 0 1px 2px rgb(0 0 0 / .04) }
.head { display: flex; align-items: center; justify-content: space-between }
.head b { font-weight: 500; font-size: 24px; color: ${t.strong}; letter-spacing: -.01em }
.tag { font-size: 13px; padding: 5px 10px; border-radius: 999px; background: ${t.canvas}; color: ${t.muted} }
.icons { display: flex; gap: 16px; margin: 26px 0 22px; --dki-duo: ${t.duo}; --dki-duo-opacity: 1 }
.panel p { font-size: 17px; line-height: 1.5; color: ${t.muted} }
.pal { position: absolute; left: 64px; right: 64px; top: 470px; background: ${t.card}; border-radius: 24px; padding: 26px 28px 24px }
.sw { display: flex; justify-content: space-between; margin-top: 22px }
.sw div { display: grid; justify-items: center; gap: 10px }
.sw i { width: 40px; height: 40px; border-radius: 999px; box-shadow: inset 0 0 0 1px rgb(0 0 0 / .08) }
.sw span { font-size: 12px; color: ${t.muted} }`)

// ---------- every icon ----------
const COLS = 20, TILE = 52, GAP = 4
const rows = Math.ceil(NAMES.length / COLS)
const gridW = COLS * TILE + (COLS - 1) * GAP
const sheetH = 168 + rows * TILE + (rows - 1) * GAP + 64
const sheet = (t) => page(t, 1280, sheetH, `
  <p class="kicker" style="position:absolute;left:${(1280 - gridW) / 2}px;top:60px">The set</p>
  <h2 style="position:absolute;left:${(1280 - gridW) / 2}px;top:90px">All ${NAMES.length} icons</h2>
  <p class="kicker" style="position:absolute;right:${(1280 - gridW) / 2}px;top:108px">Color style · 24 px grid · stroke 2</p>
  <div class="grid">${NAMES.map((n) => `<div>${icon(n, 'color', 28)}</div>`).join('')}</div>`, `
h2 { font-size: 44px; line-height: 1.15; letter-spacing: -.025em }
.grid { position: absolute; left: ${(1280 - gridW) / 2}px; top: 168px; display: grid; grid-template-columns: repeat(${COLS}, ${TILE}px); gap: ${GAP}px }
.grid div { height: ${TILE}px; border-radius: 14px; background: ${t.card}; display: grid; place-items: center }`)

// ---------- render ----------
const CHROME = process.env.CHROME || [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find((p) => existsSync(p))
if (!CHROME) throw new Error('Chrome not found: set CHROME=<path to chrome>')

let sharp = null
try { sharp = (await import('sharp')).default } catch { /* optional: PNGs stay uncompressed */ }

const tmp = mkdtempSync(join(tmpdir(), 'dk-readme-'))
mkdirSync(OUT, { recursive: true })
const jobs = [['banner', 1280, 600, banner], ['styles', 1280, 660, styles], ['icons', 1280, sheetH, sheet]]
for (const [name, w, h, make] of jobs) for (const theme of ['light', 'dark']) {
  const html = join(tmp, `${name}-${theme}.html`)
  const png = join(tmp, `${name}-${theme}.png`)
  writeFileSync(html, make(THEMES[theme]))
  execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--no-first-run', '--hide-scrollbars', `--user-data-dir=${join(tmp, 'profile')}`,
    '--force-device-scale-factor=2', '--default-background-color=00000000', `--window-size=${w},${h}`,
    '--virtual-time-budget=8000', `--screenshot=${png}`, pathToFileURL(html).href], { stdio: 'ignore' })
  const dest = join(OUT, `${name}-${theme}.png`)
  // no dithering: it left banded shapes in the flat dark backgrounds
  if (sharp) await sharp(png).png({ compressionLevel: 9, palette: true, colours: 256, quality: 100, dither: 0, effort: 10 }).toFile(dest)
  else writeFileSync(dest, readFileSync(png))
  console.log(`.github/assets/${name}-${theme}.png`)
}
rmSync(tmp, { recursive: true, force: true })
