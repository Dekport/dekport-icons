#!/usr/bin/env node
// Writes preview/index.html: a self-contained gallery of the built icons, in the
// DekPort site's design language (warm canvas, white sheets, pills, glass nav).
// `--fragment <file>` also writes the page body without the document shell.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const { expand, ...data } = JSON.parse(readFileSync(join(ROOT, 'dist', 'icons.json'), 'utf8'))
const fragIdx = process.argv.indexOf('--fragment')
const P = data.palette
const REPO = 'https://github.com/Dekport/dekport-icons'
const NPM = 'https://www.npmjs.com/package/@dekport/icons'
const INSTALL = 'npm i @dekport/icons'

const CATS = [
  ['brand', 'DekPort'], ['category', 'Categories'], ['interface', 'Interface'], ['arrows', 'Arrows'],
  ['status', 'Status'], ['time', 'Time'], ['communication', 'Messages'], ['people', 'People'],
  ['places', 'Places'], ['files', 'Files'], ['media', 'Media'], ['editing', 'Editing'], ['education', 'Learning'],
  ['devices', 'Devices'], ['charts', 'Charts'], ['nature', 'Nature'], ['objects', 'Objects'],
]
const SWATCHES = [
  ['outline', 'Wordmark outline'], ['sun', 'Folder'], ['sun2', 'Folder shade'], ['sky', 'Middle paper'], ['sky2', 'Paper shade'],
  ['sea', 'Back paper'], ['ice', 'Paper lines'], ['ice2', 'Paper shade'], ['flare', 'Sparkle'], ['cream', 'Highlight'],
  ['mint', 'Success, nature'], ['mint2', 'Mint shade'], ['rose', 'Hearts, alerts'], ['rose2', 'Rose shade'], ['lilac', 'Help, chat'], ['lilac2', 'Lilac shade'],
]
const CATEGORY_TILES = [['trophy', 'งานแข่ง'], ['camp', 'ค่าย'], ['activity', 'กิจกรรม'], ['sport', 'กีฬา'], ['briefcase', 'ฝึกงาน'], ['volunteer', 'จิตอาสา'], ['workshop', 'เวิร์คช็อป'], ['university', 'มหาวิทยาลัย']]
// hero orbit: [icon, left %, top %, rotation deg, delay ms]
const ORBIT = [
  ['trophy', 7, 16, -6, 40], ['camp', 15, 42, 4, 120], ['volunteer', 5, 60, -3, 200], ['lightbulb', 25, 88, 7, 280],
  ['graduation-cap', 21, 14, 5, 80], ['map-pin', 80, 12, 6, 60], ['deadline', 92, 42, -5, 160], ['rocket', 83, 52, -7, 240],
  ['heart', 94, 74, 4, 100], ['school', 79, 84, -4, 320], ['sparkles', 93, 18, 3, 180], ['bell', 74, 30, -4, 260],
]
const STRIP = ['trophy', 'camp', 'volunteer', 'map-pin', 'deadline', 'rocket']
const THEMES = ['check-circle', 'alert-triangle', 'calendar', 'bell', 'map-pin', 'folder', 'search', 'message-circle', 'user', 'star']
const ic = (name, variant = 'color', size) => `<span data-icon="${name}" data-variant="${variant}"${size ? ` data-size="${size}"` : ''}></span>`
const GITHUB_MARK = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.7 5.38-5.27 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z"/></svg>'

const body = String.raw`<title>DekPort Icons</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Google+Sans:wght@400..700&family=IBM+Plex+Sans+Thai:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Playpen+Sans:wght@400;500&display=swap">
<style>
/* DekPort's site language: warm canvas, white sheets (r32), pills for anything
   you can press, quiet 500-weight type, one near-black. The page is light unless
   its own switch says dark (html[data-page-theme="dark"]). */
:root {
  --canvas: #f5f5f3; --sheet: #ffffff; --shell: #f5f6f7; --ink: #2b313b; --strong: #131922;
  --muted: #50555e; --line: #e4e8ef; --chip: #eff2f7; --chip-hover: #e6eaf1; --blue: #0066cc; --blue-tint: #e8f1fc;
  --navy: #0b2a55; --sun: #ffba55; --ok: #15803d; --warn: #b45309; --focus: #0569ff;
  --glass: rgb(255 255 255 / .72); --note: #ffe299; --note-ink: #3b2f12;
  --deep: #131922; --deep-2: #1c2430; --on-deep: #ffffff; --on-deep-2: rgb(255 255 255 / .8);
  --shadow: 0 2px 4px rgb(0 0 0 / .05), 0 4px 12px rgb(0 0 0 / .10);
  --icon: var(--strong); --dki-duo: currentColor; --dki-duo-opacity: .2;
  --ease: cubic-bezier(.16, 1, .3, 1);
  --font-ui: "Google Sans", "IBM Plex Sans Thai", ui-sans-serif, system-ui, sans-serif;
  --font-code: "JetBrains Mono", ui-monospace, "Cascadia Code", Consolas, monospace;
  --font-hand: "Playpen Sans", "IBM Plex Sans Thai", cursive;
  color-scheme: light;
}
:root[data-page-theme="dark"] {
  --canvas: #0d1118; --sheet: #151b26; --shell: #111722; --ink: #d5dae2; --strong: #f2f4f7;
  --muted: #a3acba; --line: #263142; --chip: #1c2433; --chip-hover: #243044; --blue: #6aa5ff; --blue-tint: #16243b;
  --navy: #c9dcff; --sun: #f5b93a; --ok: #4ade80; --warn: #fbbf24; --focus: #6aa5ff;
  --glass: rgb(21 27 38 / .72); --note: #4a3d1c; --note-ink: #ffe7a8;
  --deep: #090c12; --deep-2: #141b26;
  --shadow: 0 2px 4px rgb(0 0 0 / .3), 0 4px 12px rgb(0 0 0 / .45);
  --dki-outline: #e9eefb; --dki-ice: #263650; --dki-ice2: #1d2a40;
  color-scheme: dark;
}
.on-light { --dki-outline: ${P.outline}; --dki-ice: ${P.ice}; --dki-ice2: ${P.ice2}; background: #ffffff; color: #131922 }
.on-dark, .deep { --dki-outline: #e9eefb; --dki-ice: #263650; --dki-ice2: #1d2a40 }
.on-dark { background: #1c2430; color: #f2f4f7 }

* { box-sizing: border-box }
[hidden] { display: none !important }
html { scroll-behavior: smooth }
body { background: var(--canvas); color: var(--ink); font: 16px/1.5 var(--font-ui); -webkit-font-smoothing: antialiased; overflow-x: clip }
body::before { content: ""; position: fixed; inset: 0 0 auto; height: env(safe-area-inset-top, 0px); z-index: 50; background: var(--canvas) }
.wrap { max-width: 1280px; margin: 0 auto; padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); padding-block: 12px 24px; display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px }
h1, h2, h3 { color: var(--strong); margin: 0; text-wrap: balance; font-weight: 500 }
h2 { font-size: clamp(1.9rem, 3.4vw, 2.75rem); line-height: 1.15; letter-spacing: -.02em }
h3 { font-size: 1.0625rem; line-height: 1.35 }
p { margin: 0; text-wrap: pretty }
a { color: inherit }
code, pre, .mono { font-family: var(--font-code) }
button { font: inherit; color: inherit }
:focus-visible { outline: 2px solid var(--focus); outline-offset: 3px }
.sheet { background: var(--sheet); border-radius: 32px; padding: clamp(24px, 4vw, 56px) clamp(20px, 4vw, 56px); position: relative }
.kicker { font: 400 .75rem/1rem var(--font-code); text-transform: uppercase; letter-spacing: .04em; color: var(--muted) }
.lede { color: var(--muted); max-width: 60ch }
.lede b { color: var(--strong); font-weight: 500 }
.head { display: grid; gap: 12px; max-width: 760px }

/* pills */
.btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 48px; padding: 0 22px; border-radius: 999px; border: 0; cursor: pointer; white-space: nowrap; text-decoration: none; font-weight: 500; font-size: 1rem; background: var(--strong); color: var(--sheet); transition: transform .125s var(--ease), background-color .125s }
.btn:active { transform: scale(.98) }
.btn svg { width: 18px; height: 18px; flex: none }
.btn.sm { height: 40px; padding: 0 16px; font-size: .875rem }
.btn.chip { background: var(--chip); color: var(--strong) }

/* ring CTA: a dark pill whose rim is a slow orbit of the logo colours */
@property --spin { syntax: "<angle>"; inherits: false; initial-value: 0deg }
.cta { position: relative; display: inline-flex; padding: 2px; border-radius: 999px; text-decoration: none; background: conic-gradient(from var(--spin), ${P.sky}, ${P.sun}, ${P.flare}, ${P.rose}, ${P.lilac}, ${P.sky}); transition: transform .6s cubic-bezier(.44, 0, .56, 1) }
.cta:hover { transform: scale(1.04) }
.cta span { display: inline-flex; align-items: center; gap: 8px; height: 48px; padding: 0 24px; border-radius: 999px; background: var(--strong); color: var(--sheet); font-weight: 500 }
.cta svg { width: 18px; height: 18px }

.install { display: inline-flex; align-items: center; gap: 10px; height: 52px; padding: 0 8px 0 20px; border-radius: 999px; background: var(--chip); font: 500 .9375rem var(--font-code); color: var(--strong); border: 0; cursor: pointer }
.install:hover { background: var(--chip-hover) }
.install i { font-style: normal; color: var(--muted) }
.install .cp { display: inline-grid; place-items: center; width: 36px; height: 36px; border-radius: 999px; background: var(--sheet); color: var(--strong) }
.install .cp svg { width: 16px; height: 16px }
.install-msg { font-size: .8125rem; color: var(--ok); min-height: 1.2em }

/* glass nav pill */
.nav { position: sticky; top: calc(env(safe-area-inset-top, 0px) + 12px); z-index: 40; width: min(984px, 100%); margin: 0 auto -80px; height: 64px; border-radius: 32px; background: var(--glass); -webkit-backdrop-filter: blur(20px); backdrop-filter: blur(20px); box-shadow: 0 0 0 1px var(--line); display: flex; align-items: center; gap: 4px; padding: 8px 8px 8px 16px; transition: transform .32s var(--ease), opacity .28s var(--ease) }
.nav.hide { transform: translateY(calc(-100% - 24px)); opacity: 0; pointer-events: none }
.nav .brand { display: inline-flex; align-items: center; gap: 10px; font-weight: 600; color: var(--strong); text-decoration: none; margin-right: 8px; white-space: nowrap }
.nav .links { display: flex; gap: 2px }
.nav .links a { height: 40px; padding: 0 14px; border-radius: 999px; display: inline-flex; align-items: center; text-decoration: none; font-size: .9375rem; color: var(--ink) }
.nav .links a:hover { background: var(--chip) }
.nav .sp { flex: 1 }
.nav .acts { display: flex; gap: 6px; align-items: center }
.round { width: 44px; height: 44px; border-radius: 999px; border: 0; background: var(--chip); color: var(--strong); display: inline-grid; place-items: center; cursor: pointer; text-decoration: none }
.round:hover { background: var(--chip-hover) }
.round svg { width: 18px; height: 18px }

/* hero */
.hero { min-height: min(780px, 94svh); display: grid; place-items: center; overflow: clip; padding-top: 120px }
.hero-copy { position: relative; z-index: 2; display: grid; justify-items: center; gap: 22px; text-align: center; max-width: 660px }
.hero h1 { font-size: clamp(2.6rem, 6vw, 4.5rem); line-height: 1.06; letter-spacing: -.03em; display: grid; justify-items: center }
.hero h1 > span { white-space: nowrap }
.hero h1 .mark { position: relative; display: inline-block }
.hero h1 .mark svg { position: absolute; left: -2%; width: 104%; bottom: -.16em; height: .32em; overflow: visible }
.hero h1 .mark path { stroke: var(--sun); stroke-width: 7; fill: none; stroke-linecap: round; stroke-dasharray: 420; stroke-dashoffset: 420; animation: draw 1s var(--ease) .6s forwards }
@keyframes draw { to { stroke-dashoffset: 0 } }
.hero .lede { max-width: 52ch; font-size: 1.0625rem }
.ctas { display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; align-items: center }
.facts { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px 18px; font-size: .875rem; color: var(--muted) }
.facts b { color: var(--strong); font-weight: 500 }
.orbit { position: absolute; inset: 0; z-index: 1; pointer-events: none }
.orb { position: absolute; width: clamp(64px, 6.4vw, 88px); aspect-ratio: 1; border-radius: 22px; background: var(--sheet); box-shadow: 0 0 0 1px var(--line), var(--shadow); display: grid; place-items: center; transform: translate(-50%, -50%) rotate(var(--r)); animation: orb-in 1.1s var(--ease) var(--d) both }
.orb b { display: grid; place-items: center; width: 54%; animation: bob 5s ease-in-out calc(var(--d) * 3) infinite }
.orb svg { width: 100%; height: auto }
@keyframes orb-in { from { opacity: 0; filter: blur(14px); transform: translate(-50%, -30%) rotate(0deg) scale(.6) } }
@keyframes bob { 0%, 100% { transform: translateY(0) } 50% { transform: translateY(-6px) } }
.strip { display: none; gap: 10px; justify-content: center; flex-wrap: wrap }
.strip span { width: 56px; height: 56px; border-radius: 18px; background: var(--shell); display: grid; place-items: center }
.strip svg { width: 30px; height: 30px }

/* hand-made accents */
.note { position: absolute; z-index: 3; width: 172px; padding: 14px 14px 16px; background: var(--note); color: var(--note-ink); font: 400 .9375rem/1.35 var(--font-hand); border-radius: 4px 4px 14px 4px; box-shadow: 0 8px 18px -10px rgb(0 0 0 / .35); transform: rotate(var(--r, -3deg)) }
.note svg { display: block; margin-top: 6px; width: 46px; height: 24px; stroke: currentColor; fill: none; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round }

/* device shell */
.shell { background: var(--shell); border-radius: 28px; padding: 8px }
.stack { display: grid; grid-template-columns: minmax(0, 1fr); gap: 28px }
.stack > *, .wrap > * { min-width: 0 }

/* styles */
.styles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px }
.style { background: var(--sheet); border-radius: 22px; padding: 22px; display: grid; gap: 14px; align-content: start; min-width: 0 }
.style .row { display: flex; gap: 14px; flex-wrap: wrap; color: var(--strong) }
.style .row svg { width: 36px; height: 36px }
.style p { font-size: .9375rem; color: var(--muted) }
.style h3 { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; font-size: 1.25rem }
.style h3 code { font-size: .75rem; color: var(--muted); font-weight: 400; background: var(--chip); padding: 3px 8px; border-radius: 999px }
.style.brand .row { --dki-duo: var(--sun); --dki-duo-opacity: 1; color: var(--navy) }

/* deep sheet: white and dark */
.deep { background: var(--deep); color: var(--on-deep) }
.deep h2 { color: #fff }
.deep .lede, .deep .kicker { color: var(--on-deep-2) }
.themes { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px }
.tpanel { border-radius: 24px; padding: 22px; display: grid; gap: 16px }
.tpanel .lbl { font: 400 .75rem var(--font-code); text-transform: uppercase; letter-spacing: .04em; opacity: .75 }
.tpanel .row { display: flex; flex-wrap: wrap; gap: 12px }
.tpanel .row svg { width: 32px; height: 32px }
.tpanel .ui { display: flex; flex-wrap: wrap; gap: 8px }
.tag { display: inline-flex; align-items: center; gap: 6px; height: 36px; padding: 0 14px; border-radius: 999px; font-size: .8125rem; font-weight: 500 }
.on-light .tag { background: #eff2f7 } .on-dark .tag { background: #273242 }
.tag svg { width: 18px; height: 18px }

/* site demos */
.demos { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px }
.demo { background: var(--sheet); border-radius: 22px; padding: 20px; display: grid; gap: 14px; align-content: start; min-width: 0 }
.demo.wide { grid-column: 1 / -1 }
.demo .cap { font: 400 .75rem var(--font-code); text-transform: uppercase; letter-spacing: .04em; color: var(--muted) }
.tiles { display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 8px }
.tile { border-radius: 20px; padding: 16px 6px 12px; display: grid; justify-items: center; gap: 8px; background: var(--shell); text-align: center; min-width: 0 }
.tile b { color: var(--strong); font-size: .8125rem; font-weight: 500 }
.tile svg { width: 46px; height: 46px }
.cats { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 4px }
.pill { flex: none; display: inline-flex; align-items: center; gap: 8px; height: 40px; padding: 0 16px; border-radius: 999px; color: #fff; font-weight: 500; font-size: .875rem; white-space: nowrap }
.pill svg { width: 16px; height: 16px }
.g1 { background: linear-gradient(90deg, #facc15, #f97316) } .g2 { background: linear-gradient(90deg, #60a5fa, #2563eb) }
.g3 { background: linear-gradient(90deg, #4ade80, #10b981) } .g4 { background: linear-gradient(90deg, #f87171, #ec4899) }
.g5 { background: linear-gradient(90deg, #c084fc, #6366f1) } .g6 { background: linear-gradient(90deg, #f472b6, #f43f5e) }
.g7 { background: linear-gradient(90deg, #22d3ee, #14b8a6) } .g8 { background: linear-gradient(90deg, #a78bfa, #a855f7) }
.g9 { background: linear-gradient(90deg, #38bdf8, #6366f1) } .g10 { background: linear-gradient(90deg, #e879f9, #7c3aed) }
.navbar { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; background: var(--shell); border-radius: 999px; padding: 6px }
.navbar .logo { display: inline-flex; align-items: center; gap: 8px; padding: 0 10px; font-weight: 600; color: var(--strong) }
.navlink { display: inline-flex; align-items: center; gap: 6px; height: 36px; padding: 0 12px; border-radius: 999px; font-size: .875rem; color: var(--ink) }
.navlink.on { background: var(--sheet); color: var(--strong); font-weight: 500 }
.navlink svg, .iconbtn svg { width: 18px; height: 18px }
.navsp { flex: 1 }
.iconbtn { width: 36px; height: 36px; border-radius: 999px; display: inline-grid; place-items: center; color: var(--ink) }
.kbd { display: inline-flex; align-items: center; gap: 8px; height: 36px; padding: 0 8px 0 12px; border-radius: 999px; background: var(--sheet); color: var(--muted); font-size: .8125rem }
.kbd kbd { font: 500 .6875rem var(--font-code); border: 1px solid var(--line); border-radius: 6px; padding: 1px 5px; color: var(--muted) }
.kbd svg { width: 16px; height: 16px }
.card { display: grid; grid-template-columns: 112px minmax(0, 1fr); gap: 16px; align-items: start }
.poster { aspect-ratio: 3 / 4; max-width: 100%; border-radius: 16px; background: var(--blue-tint); display: grid; place-items: center }
.poster svg { width: 58px; height: 58px }
.meta { display: grid; gap: 6px; font-size: .875rem; color: var(--muted); margin-top: 8px }
.meta span { display: flex; align-items: center; gap: 8px }
.meta svg { width: 18px; height: 18px; flex: none }
.chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px }
.chip { display: inline-flex; align-items: center; gap: 5px; font-size: .75rem; font-weight: 500; padding: 4px 10px; border-radius: 999px; background: var(--chip); color: var(--ink) }
.chip svg { width: 14px; height: 14px }
.chip.ok { color: var(--ok) } .chip.warn { color: var(--warn) }
.actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px }
.notes { display: grid; gap: 8px }
.notice { display: flex; gap: 12px; align-items: flex-start; padding: 12px 14px; border-radius: 16px; font-size: .875rem; background: var(--shell) }
.notice svg { width: 22px; height: 22px; flex: none }

/* gallery */
.index { display: flex; flex-wrap: wrap; gap: 4px 22px; font-size: clamp(1.4rem, 2.6vw, 2.1rem); line-height: 1.25; letter-spacing: -.02em; font-weight: 500 }
.index button { border: 0; background: none; padding: 0; cursor: pointer; color: var(--strong); text-align: left; font-weight: 500 }
.index button sup { font: 400 .75rem var(--font-code); color: var(--muted); margin-left: 3px; letter-spacing: 0 }
.index button:hover { color: var(--blue) }
.index button[disabled] { color: var(--muted); opacity: .45; cursor: default }
.bar { position: sticky; top: calc(env(safe-area-inset-top, 0px) + 88px); z-index: 30; background: var(--glass); -webkit-backdrop-filter: blur(20px); backdrop-filter: blur(20px); border-radius: 999px; padding: 6px; display: flex; flex-wrap: wrap; gap: 6px; align-items: center; box-shadow: 0 0 0 1px var(--line) }
.search { flex: 1 1 220px; display: flex; align-items: center; gap: 8px; height: 44px; padding: 0 16px; border-radius: 999px; background: var(--chip); min-width: 0; color: var(--muted) }
.search svg { width: 18px; height: 18px; flex: none }
.search input { flex: 1; min-width: 0; border: 0; background: transparent; font: inherit; font-size: .9375rem; color: var(--strong); outline: none }
.seg { display: inline-flex; background: var(--chip); border-radius: 999px; padding: 3px }
.seg button { border: 0; background: transparent; height: 38px; padding: 0 14px; border-radius: 999px; font-size: .875rem; color: var(--muted); cursor: pointer; display: inline-flex; align-items: center; gap: 6px }
.seg button[aria-pressed="true"] { background: var(--sheet); color: var(--strong); font-weight: 500; box-shadow: 0 1px 2px rgb(0 0 0 / .12) }
.seg .lbl { font: 400 .6875rem var(--font-code); text-transform: uppercase; color: var(--muted); padding: 0 6px 0 10px; align-self: center }
.swatch { width: 22px; height: 22px; border-radius: 999px; border: 2px solid var(--sheet); box-shadow: 0 0 0 1px var(--line) }
.count { font-size: .8125rem; color: var(--muted); padding: 0 10px; font-variant-numeric: tabular-nums }
.browse { display: grid; grid-template-columns: minmax(0, 1fr) 340px; gap: 20px; align-items: start }
.gallery { display: grid; gap: 30px }
.group { display: grid; gap: 12px; scroll-margin-top: 170px }
.group h3 { display: flex; align-items: baseline; gap: 8px; font-size: 1.25rem }
.group h3 small { font: 400 .75rem var(--font-code); color: var(--muted) }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(104px, 1fr)); gap: 8px }
.ic { border: 0; background: var(--shell); border-radius: 20px; padding: 18px 6px 12px; display: grid; justify-items: center; gap: 10px; cursor: pointer; color: var(--icon); min-width: 0; transition: background-color .2s, box-shadow .2s, transform .2s var(--ease) }
.ic:hover { background: var(--sheet); box-shadow: 0 0 0 1px var(--line), var(--shadow); transform: translateY(-2px) }
.ic[aria-pressed="true"] { background: var(--blue-tint); box-shadow: inset 0 0 0 2px var(--blue) }
.ic span { font: 400 .6875rem/1.3 var(--font-code); color: var(--muted); max-width: 100%; overflow-wrap: anywhere; text-align: center }
.empty { padding: 40px 20px; text-align: center; color: var(--muted); background: var(--shell); border-radius: 22px }
.detail { position: sticky; top: calc(env(safe-area-inset-top, 0px) + 160px); display: grid; gap: 16px; padding: 10px 10px 18px; border-radius: 28px; background: var(--shell) }
.detail > :not(.big) { margin-inline: 10px }
.big { display: grid; grid-template-columns: 1.4fr 1fr; grid-template-rows: 1fr 1fr; gap: 6px }
.big figure { margin: 0; background: var(--sheet); border-radius: 20px; display: grid; place-items: center; color: var(--icon); position: relative; min-height: 0 }
.big figure:first-child { grid-row: 1 / 3; aspect-ratio: 1; max-width: 100% }
.big figure svg { width: 56%; height: auto }
.big figure:not(:first-child) svg { width: 44% }
.big figure.bd { --dki-duo: var(--sun); --dki-duo-opacity: 1; color: var(--navy) }
.big figcaption { position: absolute; left: 12px; top: 9px; font: 400 .625rem var(--font-code); color: var(--muted); text-transform: uppercase; letter-spacing: .04em }
.dname { font: 500 1.375rem var(--font-code); color: var(--strong); overflow-wrap: anywhere }
.kv { display: grid; grid-template-columns: 70px minmax(0, 1fr); gap: 6px 10px; font-size: .8125rem; margin: 0 }
.kv dt { color: var(--muted) } .kv dd { margin: 0; color: var(--ink); overflow-wrap: anywhere }
.kv code { font-size: .75rem; background: var(--sheet); padding: 1px 6px; border-radius: 6px }
.kv .dot { display: inline-block; width: 10px; height: 10px; border-radius: 99px; margin-right: 4px; vertical-align: -1px; box-shadow: 0 0 0 1px rgb(0 0 0 / .15) }
.copyrow { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px }
.copyrow button { height: 40px; border-radius: 999px; border: 0; background: var(--sheet); font-size: .8125rem; font-weight: 500; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 6px; color: var(--strong) }
.copyrow button svg { width: 15px; height: 15px }
.copyrow button:hover { box-shadow: inset 0 0 0 1px var(--blue); color: var(--blue) }
pre { margin: 0; background: var(--chip); border-radius: 16px; padding: 14px 16px; font-size: .75rem; line-height: 1.65; overflow-x: auto; color: var(--ink) }
.detail pre { background: var(--sheet) }
.toast { font-size: .8125rem; color: var(--ok); min-height: 1.2em }

/* rules + palette */
.rules { display: grid; grid-template-columns: minmax(0, 320px) minmax(0, 1fr); gap: 36px; align-items: start }
.keyline { background: var(--shell); border-radius: 24px; padding: 16px; color: var(--strong) }
.keyline svg { width: 100%; height: auto; display: block }
.rulelist { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 22px 28px; margin: 0; padding: 0; list-style: none; counter-reset: r }
.rulelist li { display: grid; gap: 4px; font-size: .9375rem; color: var(--muted); counter-increment: r }
.rulelist li::before { content: "0" counter(r); font: 400 .75rem var(--font-code); color: var(--muted) }
.rulelist b { color: var(--strong); font-weight: 500; font-size: 1.0625rem }
.palette { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 8px }
.sw { display: grid; grid-template-columns: 38px minmax(0, 1fr); gap: 0 10px; align-items: center; padding: 8px; border-radius: 18px; background: var(--shell) }
.sw i { grid-row: 1 / 3; width: 38px; height: 38px; border-radius: 12px; box-shadow: inset 0 0 0 1px rgb(0 0 0 / .1) }
.sw b { font: 500 .75rem var(--font-code); color: var(--strong) }
.sw span { font-size: .75rem; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis }

/* use */
.usage { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px }
.usage > div { background: var(--sheet); border-radius: 22px; padding: 20px; display: grid; gap: 10px; align-content: start; min-width: 0 }
.usage p { font-size: .9375rem; color: var(--muted) }

/* footer */
.foot { display: grid; gap: 22px; justify-items: center; text-align: center; padding-block: clamp(48px, 8vw, 96px) }
.foot > svg { width: 64px; height: 64px }
.foot h2 { font-size: clamp(2rem, 5vw, 3.5rem) }
.foot .install { background: var(--deep-2); color: #fff }
.foot .install:hover { background: #222c3a }
.foot .install i { color: rgb(255 255 255 / .6) }
.foot .install .cp { background: #fff; color: #131922 }
.foot .install-msg { color: #4ade80; margin-top: -12px }
.foot .links { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center }
.foot .btn.ghost { background: transparent; color: #fff; box-shadow: inset 0 0 0 1px rgb(255 255 255 / .22) }
.foot .btn.ghost:hover { box-shadow: inset 0 0 0 1px rgb(255 255 255 / .5) }
.foot .btn.light { background: #eff2f7; color: #131922 }
.foot small { color: var(--on-deep-2); font-size: .8125rem }

/* reveal */
.reveal { opacity: 0; filter: blur(12px); transform: translateY(16px); transition: opacity .7s var(--ease), filter .7s var(--ease), transform .7s var(--ease) }
.reveal.in { opacity: 1; filter: none; transform: none }

@media (max-width: 1000px) {
  .browse { grid-template-columns: 1fr }
  .detail { position: static; order: -1 }
  .rules { grid-template-columns: 1fr }
  .styles { grid-template-columns: 1fr }
  .tiles { grid-template-columns: repeat(4, minmax(0, 1fr)) }
  .orbit, .note.hero-note { display: none }
  .strip { display: flex }
  .hero { min-height: 0; padding-block: 112px 48px }
}
@media (max-width: 860px) {
  .bar { position: static; border-radius: 26px }
  .group { scroll-margin-top: 90px }
  .nav .links { display: none }
}
@media (max-width: 720px) {
  .demos, .usage, .rulelist, .themes { grid-template-columns: 1fr }
  .card { grid-template-columns: 84px minmax(0, 1fr) }
  .grid { grid-template-columns: repeat(auto-fill, minmax(86px, 1fr)) }
  .note { position: static; transform: none; width: auto; margin-bottom: 4px }
  .nav { height: 56px; padding: 6px 6px 6px 12px; margin-bottom: -72px }
  .round { width: 40px; height: 40px }
  .nav .btn.sm { padding: 0 12px }
  .install { font-size: .8125rem; height: 48px; padding-left: 16px }
}
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto }
  .reveal { opacity: 1; filter: none; transform: none; transition: none }
  .orb, .orb b, .hero h1 .mark path { animation: none }
  .hero h1 .mark path { stroke-dashoffset: 0 }
  .cta, .ic, .nav { transition: none }
}
@media (prefers-reduced-motion: no-preference) {
  .cta { animation: spin 6s linear infinite }
  @keyframes spin { to { --spin: 360deg } }
}
</style>

<div class="wrap">
  <nav class="nav" id="nav" aria-label="Page">
    <a class="brand" href="#top">${ic('dekport', 'color', 30)}<span>DekPort Icons</span></a>
    <div class="links"><a href="#styles">Styles</a><a href="#icons">Icons</a><a href="#rules">Rules</a><a href="#use">Use</a></div>
    <span class="sp"></span>
    <div class="acts">
      <button type="button" class="round" id="themeBtn" aria-label="Switch to dark theme"></button>
      <a class="round" href="${REPO}" target="_blank" rel="noopener" aria-label="Source on GitHub">${GITHUB_MARK}</a>
      <a class="btn sm" href="${NPM}" target="_blank" rel="noopener">npm</a>
    </div>
  </nav>

  <main class="stack" id="top">
  <header class="sheet hero">
    <div class="orbit" aria-hidden="true">${ORBIT.map(([n, x, y, r, d]) => `<span class="orb" style="left:${x}%;top:${y}%;--r:${r}deg;--d:${d}ms"><b>${ic(n)}</b></span>`).join('')}</div>
    <div class="note hero-note" style="left:3%;top:73%;--r:-4deg" aria-hidden="true">Colours sampled from our own logo<svg viewBox="0 0 46 24"><path d="M4 20c12 2 26-2 36-14"/><path d="M33 5l7 1 0 7"/></svg></div>
    <div class="hero-copy">
      <span class="kicker">@dekport/icons · v${data.version} · MIT</span>
      <h1><span>Icons drawn</span><span>for <span class="mark">DekPort<svg viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true"><path d="M4 13C48 5 120 3 196 10"/></svg></span></span></h1>
      <p class="lede">${data.icons.length} icons on a 24px grid, in three styles from one drawing. The <b>color</b> style wears the logo: navy outline, sun-yellow folder, sky-blue papers, orange sparkle.</p>
      <div class="ctas">
        <a class="cta" href="#icons"><span>Browse ${data.icons.length} icons${ic('arrow-down', 'line')}</span></a>
        <button type="button" class="install" data-install><i>$</i>${INSTALL}<span class="cp">${ic('copy', 'line')}</span></button>
      </div>
      <div class="install-msg" role="status"></div>
      <div class="strip" aria-hidden="true">${STRIP.map((n) => `<span>${ic(n)}</span>`).join('')}</div>
      <div class="facts"><span><b>${data.icons.length}</b> icons</span><span><b>3</b> styles</span><span><b>${Object.keys(P).length}</b> colour variables</span><span><b>228 / 228</b> lucide icons the site uses</span></div>
    </div>
  </header>

  <section class="sheet reveal" id="styles" aria-labelledby="styles-h">
    <div class="stack">
      <div class="head"><span class="kicker">Three styles, one drawing</span><h2 id="styles-h">Pick the style by how loud the spot is</h2></div>
      <div class="shell"><div class="styles">
        <div class="style"><h3>Color <code>variant="color"</code></h3><div class="row">${['trophy', 'camp', 'volunteer', 'map-pin', 'bell'].map((n) => ic(n)).join('')}</div><p>Category tiles, empty states, onboarding, posters. Anything that should feel like DekPort at a glance. Works from 20px up.</p></div>
        <div class="style brand"><h3>Duo <code>variant="duo"</code></h3><div class="row">${['trophy', 'camp', 'volunteer', 'map-pin', 'bell'].map((n) => ic(n, 'duo')).join('')}</div><p>One colour plus one fill. For coloured backgrounds, or a page that already has a lot going on.</p></div>
        <div class="style"><h3>Line <code>default</code></h3><div class="row">${['trophy', 'camp', 'volunteer', 'map-pin', 'bell'].map((n) => ic(n, 'line')).join('')}</div><p>Buttons, menus, form fields, meta rows. Follows the text colour, the way lucide does today.</p></div>
      </div></div>
    </div>
  </section>

  <section class="sheet deep reveal" aria-labelledby="theme-h">
    <div class="stack">
      <div class="head"><span class="kicker">White and dark</span><h2 id="theme-h">Same icons on both themes</h2><p class="lede">On a dark page the color style flips two variables: the outline turns light and the paper goes deep blue. The rest stays the logo's colours.</p></div>
      <div class="themes">
        ${[['on-light', 'White theme'], ['on-dark', 'Dark theme']].map(([cls, label]) => `<div class="tpanel ${cls}"><span class="lbl">${label}</span>
          <div class="row">${THEMES.map((n) => ic(n)).join('')}</div>
          <div class="ui"><span class="tag">${ic('calendar', 'line')}12 ธ.ค.</span><span class="tag">${ic('map-pin', 'line')}กรุงเทพฯ</span><span class="tag">${ic('badge-check', 'color')}ผู้จัดยืนยัน</span></div></div>`).join('')}
      </div>
    </div>
  </section>

  <section class="sheet reveal" aria-labelledby="site-h">
    <div class="stack">
      <div class="head"><span class="kicker">On the site</span><h2 id="site-h">How they sit in DekPort's UI</h2><p class="lede">Components from dekport.com rebuilt with the new set. The card text is sample copy.</p></div>
      <div class="shell"><div class="demos">
        <div class="demo wide"><span class="cap">Category tiles · color</span>
          <div class="tiles">${CATEGORY_TILES.map(([n, t]) => `<div class="tile">${ic(n)}<b>${t}</b></div>`).join('')}</div>
        </div>
        <div class="demo wide"><span class="cap">Category bar · original gradients, white line icons</span>
          <div class="cats">
            ${[['g1', 'trophy', 'งานแข่ง'], ['g2', 'camp', 'ค่าย'], ['g3', 'activity', 'กิจกรรม'], ['g4', 'sport', 'กีฬา'], ['g5', 'briefcase', 'ฝึกงาน'], ['g6', 'volunteer', 'จิตอาสา'], ['g7', 'workshop', 'เวิร์คช็อป'], ['g8', 'calendar-days', 'ปฏิทิน'], ['g9', 'university', 'มหาวิทยาลัย'], ['g10', 'news', 'บทความ']].map(([g, n, t]) => `<span class="pill ${g}">${ic(n, 'line')}${t}</span>`).join('')}
          </div>
        </div>
        <div class="demo wide"><span class="cap">Navigation · line icons, color logo</span>
          <div class="navbar">
            <span class="logo">${ic('dekport', 'color', 28)}DekPort</span>
            <span class="navlink on">${ic('home', 'line')}หน้าแรก</span>
            <span class="navlink">${ic('compass', 'line')}กิจกรรม</span>
            <span class="navlink">${ic('portfolio', 'line')}เตรียมพอร์ต</span>
            <span class="navlink">${ic('graduation-cap', 'line')}หามหาลัย</span>
            <span class="navsp"></span>
            <span class="kbd">${ic('search', 'line')}ค้นหา <kbd>Ctrl K</kbd></span>
            <span class="iconbtn">${ic('bell', 'line')}</span>
            <span class="iconbtn">${ic('user', 'line')}</span>
          </div>
        </div>
        <div class="demo"><span class="cap">Event card · sample copy</span>
          <div class="card">
            <div class="poster">${ic('camp')}</div>
            <div style="min-width:0">
              <h3>ค่ายตัวอย่าง: เตรียมพอร์ตสายวิศวะ</h3>
              <div class="meta">
                <span>${ic('calendar')}12–14 ธ.ค. 2569</span>
                <span>${ic('map-pin')}กรุงเทพฯ · ออนไซต์</span>
                <span>${ic('users')}ม.4 – ม.6</span>
                <span>${ic('coin')}ฟรี</span>
              </div>
              <div class="chips">
                <span class="chip ok">${ic('badge-check', 'line')}ผู้จัดยืนยันแล้ว</span>
                <span class="chip warn">${ic('hourglass', 'line')}ปิดรับใน 5 วัน</span>
              </div>
              <div class="actions">
                <span class="btn sm">ไปหน้าสมัคร${ic('arrow-up-right', 'line')}</span>
                <span class="btn sm chip" aria-label="บันทึก">${ic('bookmark', 'line')}</span>
                <span class="btn sm chip" aria-label="แชร์">${ic('share', 'line')}</span>
              </div>
            </div>
          </div>
        </div>
        <div class="demo"><span class="cap">Notices · color</span>
          <div class="notes">
            <div class="notice">${ic('check-circle')}<span>ส่งข้อมูลกิจกรรมเรียบร้อยแล้ว ทีมงานจะตรวจสอบภายใน 24 ชั่วโมง</span></div>
            <div class="notice">${ic('alert-triangle')}<span>วันปิดรับสมัครยังไม่ได้รับการยืนยันจากผู้จัด</span></div>
            <div class="notice">${ic('info')}<span>ข้อมูลนี้มาจากประกาศทางการของผู้จัด</span></div>
            <div class="notice">${ic('lightbulb')}<span>เคล็ดลับ: แนบผลงานที่เกี่ยวกับคณะที่อยากเข้า</span></div>
          </div>
        </div>
      </div></div>
    </div>
  </section>

  <section class="sheet" id="icons" aria-labelledby="icons-h">
    <div class="stack">
      <div class="head"><span class="kicker">The set</span><h2 id="icons-h">All ${data.icons.length} icons</h2></div>
      <nav class="index" id="index" aria-label="Jump to a group"></nav>
      <div class="bar" role="toolbar" aria-label="Gallery options">
        <label class="search" for="q">${ic('search', 'line')}<input id="q" type="search" placeholder="Search icons, tags, lucide names, ภาษาไทย" autocomplete="off"></label>
        <div class="seg" id="variant" aria-label="Style"><button type="button" data-v="color" aria-pressed="true">Color</button><button type="button" data-v="duo" aria-pressed="false">Duo</button><button type="button" data-v="line" aria-pressed="false">Line</button></div>
        <div class="seg" id="stroke"><span class="lbl">Stroke</span><button type="button" data-v="1.5" aria-pressed="false">1.5</button><button type="button" data-v="2" aria-pressed="true">2</button><button type="button" data-v="2.5" aria-pressed="false">2.5</button></div>
        <div class="seg" id="size"><span class="lbl">Size</span><button type="button" data-v="24" aria-pressed="false">24</button><button type="button" data-v="32" aria-pressed="true">32</button><button type="button" data-v="40" aria-pressed="false">40</button></div>
        <div class="seg" id="tone" aria-label="Line colour"><button type="button" data-v="ink" aria-pressed="true" aria-label="Ink"><span class="swatch" style="background:var(--strong)"></span></button><button type="button" data-v="blue" aria-pressed="false" aria-label="DekPort blue"><span class="swatch" style="background:var(--blue)"></span></button><button type="button" data-v="brand" aria-pressed="false" aria-label="Navy with sun fill"><span class="swatch" style="background:linear-gradient(135deg,var(--navy) 50%,var(--sun) 50%)"></span></button></div>
        <span class="count" id="count" aria-live="polite"></span>
      </div>
      <div class="browse">
        <div class="gallery" id="gallery"></div>
        <aside class="detail" id="detail" aria-live="polite"></aside>
      </div>
    </div>
  </section>

  <section class="sheet reveal" id="rules" aria-labelledby="rules-h">
    <div class="stack">
      <div class="head"><span class="kicker">Style rules</span><h2 id="rules-h">What keeps them one family</h2></div>
      <div class="rules">
        <div class="keyline" id="keyline"></div>
        <ol class="rulelist">
          <li><b>24 × 24 grid, 2px clear edge</b>Shapes live inside 2–22. The build fails if a path point leaves the grid.</li>
          <li><b>Stroke 2, round caps and joins</b>The same chunky, rounded line as the outline of the DekPort wordmark.</li>
          <li><b>Flat fills, one shade</b>Fills are flat. The main shape gets one darker shade on its right half, the way the site's category art is lit.</li>
          <li><b>Outline on top</b>Fills sit under the line, so the outline reads at 20px and at 96px.</li>
          <li><b>Logo details</b>The four-point sparkle, the yellow folder and the tilted blue papers come from the logo. Reuse them; don't invent new marks.</li>
          <li><b>Colours are variables</b>Every colour is <code>--dki-&lt;name&gt;</code> with the logo value as fallback, so a page can re-tint the set without new files.</li>
        </ol>
      </div>
      <div class="head"><h3>Palette, sampled from the logo</h3></div>
      <div class="palette">${SWATCHES.map(([k, src]) => `<div class="sw"><i style="background:${P[k]}"></i><b>--dki-${k}</b><span>${P[k]} · ${src}</span></div>`).join('')}</div>
    </div>
  </section>

  <section class="sheet reveal" id="use" aria-labelledby="use-h">
    <div class="stack">
      <div class="head"><span class="kicker">Use it</span><h2 id="use-h">Four ways in</h2></div>
      <div class="note" style="right:clamp(20px,5vw,64px);top:clamp(28px,4vw,52px);--r:-4deg" aria-hidden="true">Swap the import path, keep your JSX</div>
      <div class="shell"><div class="usage">
        <div><h3>React</h3><p>Same props as lucide plus <code>variant</code> and <code>duoColor</code>. Server-component safe.</p>
<pre>import { Trophy, Camp } from "@dekport/icons"

&lt;Trophy variant="color" size={40} /&gt;
&lt;Camp className="size-4" /&gt;            // line
&lt;Camp variant="duo" duoColor="#ffba55" /&gt;</pre></div>
        <div><h3>Swap out lucide</h3><p>Every lucide name the DekPort site imports is exported under the same name.</p>
<pre>- import { Loader2, MapPin } from "lucide-react"
+ import { Loader2, MapPin } from "@dekport/icons/lucide"</pre></div>
        <div><h3>Dark mode</h3><p>Two variables flip the color style for dark pages. Any other colour overrides the same way.</p>
<pre>.dark {
  --dki-outline: #e9eefb;
  --dki-ice: #263650;
  --dki-ice2: #1d2a40;
}</pre></div>
        <div><h3>SVG files and sprite</h3><p>One folder per style. Sprite symbols end in <code>-duo</code> or <code>-color</code>.</p>
<pre>@dekport/icons/svg-color/trophy.svg
@dekport/icons/svg/trophy.svg

&lt;svg width="24" height="24"&gt;
  &lt;use href="sprite.svg#dk-trophy-color" /&gt;
&lt;/svg&gt;</pre></div>
      </div></div>
    </div>
  </section>

  <footer class="sheet deep foot">
    ${ic('dekport', 'color', 64)}
    <h2>Use them today.</h2>
    <button type="button" class="install" data-install><i>$</i>${INSTALL}<span class="cp">${ic('copy', 'line')}</span></button>
    <div class="install-msg" role="status"></div>
    <div class="links">
      <a class="btn light" href="${REPO}" target="_blank" rel="noopener">${GITHUB_MARK}Dekport/dekport-icons</a>
      <a class="btn ghost" href="${NPM}" target="_blank" rel="noopener">npm package</a>
      <a class="btn ghost" href="https://dekport.com" target="_blank" rel="noopener">dekport.com</a>
    </div>
    <small>MIT licence · v${data.version}</small>
  </footer>
  </main>
</div>

<script>
const DATA = ${JSON.stringify(data)};
const CATS = ${JSON.stringify(CATS)};
const PAL = DATA.palette;
const byName = new Map(DATA.icons.map((i) => [i.name, i]));
const pascal = (s) => s.replace(/(^|-)([a-z0-9])/g, (_, __, c) => c.toUpperCase());
const S = { q: '', variant: 'color', stroke: '2', size: '32', tone: 'ink', theme: 'light', sel: 'dekport' };
try { Object.assign(S, JSON.parse(localStorage.getItem('dk-icons-preview-v3') || '{}'), { q: '' }) } catch (e) {}
if (!byName.has(S.sel)) S.sel = 'dekport';
const save = () => { try { localStorage.setItem('dk-icons-preview-v3', JSON.stringify(S)) } catch (e) {} };

// the same expand function the package uses
${expand}

function paint(p, k) {
  if (p === 'st') return 'fill:var(--dki-duo,currentColor);fill-opacity:var(--dki-duo-opacity,.2)';
  if (p === 't') return 'fill:var(--dki-duo,currentColor);fill-opacity:var(--dki-duo-opacity,.2);stroke:none';
  if (p === 'f') return 'fill:var(--dki-' + k + ',' + PAL[k] + ');stroke:none';
  if (p === 'sf') return 'fill:var(--dki-' + k + ',' + PAL[k] + ')';
  return '';
}
function inner(icon, variant, sep) {
  return dkExpand(icon.nodes, variant).map(function (n) {
    let s = (sep || '') + '<' + n[0];
    for (const k in n[1]) s += ' ' + k + '="' + n[1][k] + '"';
    const st = paint(n[2], n[3]);
    return s + (st ? ' style="' + st + '"' : '') + '/>';
  }).join('');
}
const OUTLINE = 'stroke:var(--dki-outline,' + PAL.outline + ')';
function svg(name, variant, size, stroke) {
  const icon = byName.get(name);
  if (!icon) return '';
  variant = variant || 'line';
  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + (size || 24) + '" height="' + (size || 24) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (stroke || 2) + '" stroke-linecap="round" stroke-linejoin="round"' + (variant === 'color' ? ' style="' + OUTLINE + '"' : '') + ' aria-hidden="true" focusable="false">' + inner(icon, variant) + '</svg>';
}
function exportSvg(name, variant) {
  return '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"' + (variant === 'color' ? ' style="' + OUTLINE + '"' : '') + '>' + inner(byName.get(name), variant, '\n  ') + '\n</svg>';
}
function jsx(name, variant) {
  const C = pascal(name);
  return variant === 'line' ? '<' + C + ' />' : '<' + C + ' variant="' + variant + '" />';
}
function hydrate(root) {
  (root || document).querySelectorAll('[data-icon]').forEach((el) => {
    el.outerHTML = svg(el.dataset.icon, el.dataset.variant, el.dataset.size);
  });
}

const themeBtn = document.getElementById('themeBtn');
function applyTheme() {
  document.documentElement.setAttribute('data-page-theme', S.theme);
  const dark = S.theme === 'dark';
  themeBtn.innerHTML = svg(dark ? 'sun' : 'moon', 'line', 18);
  themeBtn.setAttribute('aria-label', dark ? 'Switch to white theme' : 'Switch to dark theme');
}
themeBtn.addEventListener('click', () => { S.theme = S.theme === 'dark' ? 'light' : 'dark'; save(); applyTheme(); });

function toneVars() {
  const c = S.tone === 'blue' ? 'var(--blue)' : S.tone === 'brand' ? 'var(--navy)' : 'var(--strong)';
  for (const el of [document.getElementById('gallery'), document.getElementById('detail')]) {
    el.style.setProperty('--icon', c);
    el.style.setProperty('--dki-duo', S.tone === 'brand' ? 'var(--sun)' : 'currentColor');
    el.style.setProperty('--dki-duo-opacity', S.tone === 'brand' ? '1' : '.2');
  }
  document.getElementById('tone').hidden = S.variant === 'color';
}

function match(icon, q) {
  if (!q) return true;
  const hay = [icon.name, pascal(icon.name)].concat(icon.aliases || [], icon.tags || [], icon.lucide || []).join(' ').toLowerCase();
  return q.toLowerCase().split(/\s+/).every((w) => hay.includes(w));
}

function renderGallery() {
  const g = document.getElementById('gallery');
  let html = '', shown = 0, idx = '';
  for (const [cat, label] of CATS) {
    const list = DATA.icons.filter((i) => i.category === cat && match(i, S.q));
    idx += '<button type="button" data-cat="' + cat + '"' + (list.length ? '' : ' disabled') + '>' + label + '<sup>' + list.length + '</sup></button>';
    if (!list.length) continue;
    shown += list.length;
    html += '<section class="group" id="cat-' + cat + '"><h3>' + label + ' <small>' + list.length + '</small></h3><div class="grid">' +
      list.map((i) => '<button type="button" class="ic" data-name="' + i.name + '" aria-pressed="' + (i.name === S.sel) + '" title="' + i.name + '">' + svg(i.name, S.variant, S.size, S.stroke) + '<span>' + i.name + '</span></button>').join('') +
      '</div></section>';
  }
  g.innerHTML = shown ? html : '<div class="empty">No icon matches "' + S.q.replace(/[<&"]/g, '') + '". Try a lucide name like MapPin, or a Thai word like ค่าย.</div>';
  document.getElementById('index').innerHTML = idx;
  document.getElementById('count').textContent = shown === DATA.icons.length ? DATA.icons.length + ' icons' : shown + ' of ' + DATA.icons.length;
}

function renderDetail() {
  const i = byName.get(S.sel);
  const C = pascal(i.name);
  const used = [...new Set(i.nodes.filter((n) => n[3]).map((n) => n[3]))];
  const rows = [
    ['React', '<code>' + C + '</code>' + (i.aliases ? ' · ' + i.aliases.map((a) => '<code>' + pascal(a) + '</code>').join(' ') : '')],
    i.lucide ? ['lucide', i.lucide.map((l) => '<code>' + l + '</code>').join(' ')] : null,
    used.length ? ['Colours', used.map((k) => '<span class="dot" style="background:' + PAL[k] + '"></span>' + k).join(' ')] : null,
    ['Tags', i.tags.join(', ')],
  ].filter(Boolean);
  document.getElementById('detail').innerHTML =
    '<div class="big"><figure><figcaption>Color</figcaption>' + svg(i.name, 'color', 120, S.stroke) + '</figure>' +
    '<figure class="bd"><figcaption>Duo</figcaption>' + svg(i.name, 'duo', 64, S.stroke) + '</figure>' +
    '<figure><figcaption>Line</figcaption>' + svg(i.name, 'line', 64, S.stroke) + '</figure></div>' +
    '<div class="dname">' + i.name + '</div>' +
    '<dl class="kv">' + rows.map(([k, v]) => '<dt>' + k + '</dt><dd>' + v + '</dd>').join('') + '</dl>' +
    '<div class="copyrow"><button type="button" data-copy="svg">' + svg('copy', 'line', 15) + 'SVG</button><button type="button" data-copy="jsx">' + svg('code', 'line', 15) + 'JSX</button><button type="button" data-copy="import">' + svg('download', 'line', 15) + 'Import</button></div>' +
    '<pre id="snippet">import { ' + C + ' } from "@dekport/icons"\n\n' + jsx(i.name, S.variant).replace(/</g, '&lt;') + '</pre><div class="toast" id="toast"></div>';
}

function keyline() {
  const u = 10, n = 24, pad = 2;
  let lines = '';
  for (let k = 0; k <= n; k++) {
    const o = k === 0 || k === n ? .5 : .18;
    lines += '<line x1="' + k * u + '" y1="0" x2="' + k * u + '" y2="' + n * u + '" stroke="currentColor" stroke-opacity="' + o + '" stroke-width="1"/>';
    lines += '<line x1="0" y1="' + k * u + '" x2="' + n * u + '" y2="' + k * u + '" stroke="currentColor" stroke-opacity="' + o + '" stroke-width="1"/>';
  }
  document.getElementById('keyline').innerHTML =
    '<svg viewBox="-12 -12 264 278" role="img" aria-label="Trophy icon in the color style on the 24 by 24 grid with a 2 pixel clear edge">' +
    '<rect x="0" y="0" width="240" height="240" fill="var(--sheet)"/>' +
    '<rect x="' + pad * u + '" y="' + pad * u + '" width="' + (n - 2 * pad) * u + '" height="' + (n - 2 * pad) * u + '" fill="var(--blue-tint)" stroke="var(--blue)" stroke-dasharray="4 4"/>' +
    lines +
    '<g transform="scale(10)" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="' + OUTLINE + '">' + inner(byName.get('trophy'), 'color') + '</g>' +
    '<text x="0" y="258" font-size="11" fill="var(--muted)" font-family="var(--font-code)">24 × 24 · stroke 2 · clear edge 2</text></svg>';
}

function setSeg(id, key) {
  const el = document.getElementById(id);
  el.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === S[key])));
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    S[key] = b.dataset.v;
    el.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    save(); toneVars(); renderGallery(); renderDetail();
  });
}

function selectText(el) {
  const r = document.createRange(); r.selectNodeContents(el);
  const s = getSelection(); s.removeAllRanges(); s.addRange(r);
}
async function copy(text, msgEl, fallbackEl) {
  try { await navigator.clipboard.writeText(text); msgEl.textContent = 'Copied to clipboard.'; return true; }
  catch (e) {
    if (fallbackEl) { fallbackEl.textContent = text; selectText(fallbackEl); }
    msgEl.textContent = 'Clipboard is blocked here. The text is selected: press Ctrl+C.';
    return false;
  }
}

document.querySelectorAll('[data-install]').forEach((b) => b.addEventListener('click', () => {
  copy('${INSTALL}', b.nextElementSibling, null).then((ok) => { if (!ok) selectText(b); });
}));
document.getElementById('index').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-cat]');
  if (!b || b.disabled) return;
  const sec = document.getElementById('cat-' + b.dataset.cat);
  if (sec) sec.scrollIntoView({ block: 'start' });
});
document.getElementById('gallery').addEventListener('click', (e) => {
  const b = e.target.closest('.ic');
  if (!b) return;
  document.querySelectorAll('.ic[aria-pressed="true"]').forEach((x) => x.setAttribute('aria-pressed', 'false'));
  b.setAttribute('aria-pressed', 'true');
  S.sel = b.dataset.name; save(); renderDetail();
  if (matchMedia('(max-width: 1000px)').matches) document.getElementById('detail').scrollIntoView({ block: 'start' });
});
document.getElementById('detail').addEventListener('click', (e) => {
  const b = e.target.closest('[data-copy]');
  if (!b) return;
  const kind = b.dataset.copy;
  copy(kind === 'svg' ? exportSvg(S.sel, S.variant) : kind === 'jsx' ? jsx(S.sel, S.variant) : 'import { ' + pascal(S.sel) + ' } from "@dekport/icons"', document.getElementById('toast'), document.getElementById('snippet'));
});
const q = document.getElementById('q');
q.addEventListener('input', () => { S.q = q.value.trim(); renderGallery(); });
document.addEventListener('keydown', (e) => {
  if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && document.activeElement !== q)) { e.preventDefault(); q.focus(); q.select(); }
});

// nav hides while scrolling down, comes back on the way up
const nav = document.getElementById('nav');
let lastY = scrollY;
addEventListener('scroll', () => {
  const y = scrollY;
  if (y > 240 && y > lastY + 4) nav.classList.add('hide');
  else if (y < lastY - 4 || y <= 240) nav.classList.remove('hide');
  lastY = y;
}, { passive: true });

// blur-to-focus reveals
const reveals = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
  reveals.forEach((el) => io.observe(el));
} else reveals.forEach((el) => el.classList.add('in'));

applyTheme();
hydrate();
setSeg('variant', 'variant'); setSeg('stroke', 'stroke'); setSeg('size', 'size'); setSeg('tone', 'tone');
toneVars(); renderGallery(); renderDetail(); keyline();
</script>
`

mkdirSync(join(ROOT, 'preview'), { recursive: true })
const doc = `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n</head>\n<body>\n${body}</body>\n</html>\n`
writeFileSync(join(ROOT, 'preview', 'index.html'), doc)
if (fragIdx > -1) writeFileSync(process.argv[fragIdx + 1], body)
console.log(`preview/index.html written (${(doc.length / 1024).toFixed(0)} KB)`)
