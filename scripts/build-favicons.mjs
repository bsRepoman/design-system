// Writes an app's icon files from its mark (UX Designer Decisions (146)), so no app hand-syncs
// a favicon with its sidebar mark again:
//   favicon.svg           16px: the filled mark alone, its details cut through (BS 2026-12-09), switching
//                          between the light and dark accent with the OS's colour scheme.
//   apple-touch-icon.png  180px tile for a phone's home screen, in one theme (a PNG can't
//                          switch). Default vivid: a larger mark on a full black square, no
//                          ring, in the dark accent at full sRGB chroma, because iOS dims icons
//                          (BS 2026-12-28). The others are the hollow tile (D2) with its ring;
//                          black was the default until then (UX (148)).
//
// Colours are read from app/globals.css (the accent's --primary and --primary-foreground, the
// base --background) and converted from oklch to hex, because icon files can't read tokens and
// the PNG rasteriser doesn't know oklch.
//
// Run after `npm run package:build` (it imports dist/app-marks.js):
//   node scripts/build-favicons.mjs --mark expenses --accent magenta --out ../../ExpenseSystem/web/public
//   [--touch-theme vivid|black|dark|light]   default vivid
//   [--touch-lightness 0.6]   vivid only: the oklch lightness to use instead of the accent's.
//                             Blue needs it: at the dark accent's .72 it is pastel even at full
//                             chroma, so LegoDB's icon uses 0.6 (UX (238)).

import { readFileSync, writeFileSync, mkdirSync } from "fs"
import { join, resolve } from "path"
import sharp from "sharp"
import { appMarkSvg, APP_MARK_NAMES } from "../dist/app-marks.js"

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, a, i, all) => {
  if (a.startsWith("--")) acc.push([a.slice(2), all[i + 1]])
  return acc
}, []))
const { mark, accent, out } = args
const touchTheme = args["touch-theme"] ?? "vivid"
if (!APP_MARK_NAMES.includes(mark) || !accent || !out) {
  console.error(`Usage: --mark ${APP_MARK_NAMES.join("|")} --accent <name> --out <dir> [--touch-theme vivid|black|dark|light] [--touch-lightness 0-1]`)
  process.exit(1)
}
const touchLightness = args["touch-lightness"] === undefined ? undefined : Number(args["touch-lightness"])
if (touchLightness !== undefined && !(touchLightness > 0 && touchLightness < 1 && touchTheme === "vivid")) {
  console.error("--touch-lightness must be between 0 and 1, and needs --touch-theme vivid")
  process.exit(1)
}

const css = readFileSync("app/globals.css", "utf8")
function block(selector) {
  const start = css.indexOf(`${selector} {`)
  if (start === -1) throw new Error(`No "${selector} {" in app/globals.css`)
  return css.slice(start, css.indexOf("}", start))
}
function token(selector, name) {
  const m = block(selector).match(new RegExp(`${name}:\\s*(oklch\\([^)]*\\))`))
  if (!m) throw new Error(`No ${name} in ${selector}`)
  return m[1]
}

// oklch -> oklab -> linear sRGB -> hex (Björn Ottosson's matrices)
function oklab(str) {
  const [L, C, h] = str.match(/oklch\(([^)]*)\)/)[1].trim().split(/\s+/).map(Number)
  const r = (h * Math.PI) / 180
  return [L, C * Math.cos(r), C * Math.sin(r)]
}
function linear([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
}
function hex(lab) {
  return "#" + linear(lab).map((x) => {
    const v = x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055
    return Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, "0")
  }).join("")
}
// The same hue at the most chroma sRGB holds, at the accent's lightness unless told otherwise. A grey accent has no hue, so it stays grey.
function vivid([accentL, a, b], L = accentL) {
  const c = Math.hypot(a, b)
  if (c < 0.02) return [L, a, b]
  const at = (chroma) => [L, (a / c) * chroma, (b / c) * chroma]
  const fits = (chroma) => linear(at(chroma)).every((x) => x >= 0 && x <= 1)
  let lo = 0, hi = 0.4
  for (let i = 0; i < 20; i++) {
    const mid = (lo + hi) / 2
    if (fits(mid)) lo = mid
    else hi = mid
  }
  return at(lo)
}
// color-mix(in oklab, accent 14%, background)
const mix = (x, y, t) => x.map((v, i) => v * t + y[i] * (1 - t))

function colors(theme) {
  const sel = theme === "dark" ? `html.dark[data-color="${accent}"]` : `html[data-color="${accent}"]`
  const primary = oklab(token(sel, "--primary"))
  const background = oklab(token(theme === "dark" ? ".dark" : ":root", "--background"))
  return { accent: hex(primary), vivid: hex(vivid(primary, touchLightness)), onAccent: hex(oklab(token(sel, "--primary-foreground"))), tint: hex(mix(primary, background, 0.14)) }
}

const light = colors("light"), dark = colors("dark")
const dir = resolve(out)
mkdirSync(dir, { recursive: true })

writeFileSync(join(dir, "favicon.svg"), appMarkSvg(mark, { size: 16, style: "bare", light, dark }) + "\n")
const black = { ...dark, tint: "#000000" }
const touchColors = { light, dark, black, vivid: { ...black, accent: dark.vivid } }[touchTheme]
if (!touchColors) { console.error(`--touch-theme must be vivid, black, dark or light`); process.exit(1) }
const touch = appMarkSvg(mark, { size: 180, style: touchTheme === "vivid" ? "touch" : "tinted", light: touchColors })
await sharp(Buffer.from(touch)).png().toFile(join(dir, "apple-touch-icon.png"))

console.log(`${mark} (${accent}): favicon.svg, apple-touch-icon.png (${touchTheme}) -> ${dir}`)
console.log(`  light ${JSON.stringify(light)}\n  dark  ${JSON.stringify(dark)}`)
