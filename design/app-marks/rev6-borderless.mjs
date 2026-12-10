// Builds design/app-marks/rev6-borderless.html (run: node design/app-marks/rev6-borderless.mjs, after npm run package:build) from the package's real marks and tokens.
import { readFileSync, writeFileSync } from "node:fs"
const ROOT = "/Users/sullivan/Claude/Jarvis/shadcn-demo"
const M = await import(`${ROOT}/dist/app-marks.js`)
const raw = readFileSync(`${ROOT}/dist/tokens.css`, "utf8")
// Scope the theme to each panel instead of <html>, so four themes sit side by side.
const tokens = raw.replace(/html\.dark\[data-color=/g, ".panel.dark[data-color=")
  .replace(/html\[data-color=/g, ".panel[data-color=")
  .replace(/(^|[\s,}])\.dark(?=[\s,{])/g, "$1.panel.dark")
  .replace(/:root/g, ".panel")

const APPS = [
  { key: "chalet", name: "PBJ Chalet" },
  { key: "expenses", name: "Expenses" },
  { key: "lego", name: "LegoDB" },
]
// Each variant: tile fill, border, mark share of the tile.
const VARIANTS = [
  { id: "now", title: "Now (rev 5, D2)", blurb: "Tinted tile, accent border, mark at 64%.",
    bg: "var(--tint)", border: true, scale: 0.64 },
  { id: "tint", title: "A. Tinted, no border", blurb: "Same tint, border gone, mark up to 72%.",
    bg: "var(--tint)", border: false, scale: 0.72 },
  { id: "contrast", title: "B. Black or white, no border", blurb: "Black tile in dark mode, white in light; mark at 72%.",
    bg: "var(--contrast)", border: false, scale: 0.72 },
]
const THEMES = [
  { cls: "dark", color: "green", label: "Green, dark" },
  { cls: "", color: "green", label: "Green, light" },
  { cls: "dark", color: "magenta", label: "Magenta, dark" },
  { cls: "", color: "magenta", label: "Magenta, light" },
]

let n = 0
function tile(app, v, size) {
  const t = M.appMarkTile(size, "tinted")
  const { w, h } = M.fitMark(app, size * v.scale)
  const box = M.appMarkBox(app)
  const sw = (t.strokePx * box.width) / w
  const id = `c${n++}`
  const b = v.border ? t.border : 0
  const inset = b / 2
  const rect = `<rect x="${inset}" y="${inset}" width="${size - b}" height="${size - b}" rx="${Math.max(0, t.radius - inset)}" ` +
    `fill="${v.bg}"${b ? ` stroke="var(--primary)" stroke-width="${b}"` : ""}/>`
  const markup = M.appMarkMarkup(app, "filled", { clipId: id, strokeWidth: +sw.toFixed(3) })
  return `<svg class="tile" style="--tbg:${v.bg}" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${rect}` +
    `<svg x="${((size - w) / 2).toFixed(2)}" y="${((size - h) / 2).toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" ` +
    `viewBox="${box.viewBox}" overflow="visible" style="color:var(--primary)">${markup}</svg></svg>`
}

function panel(theme) {
  let h = `<div class="panel ${theme.cls}" data-color="${theme.color}"><div class="plabel">${theme.label}</div>`
  for (const v of VARIANTS) {
    h += `<div class="variant"><div class="vtitle">${v.title}</div>`
    for (const a of APPS) h += `<div class="brand">${tile(a.key, v, 28)}<span>${a.name}</span></div>`
    h += `<div class="big">${APPS.map((a) => tile(a.key, v, 36)).join("")}${APPS.map((a) => tile(a.key, v, 72)).join("")}</div></div>`
  }
  return h + `</div>`
}

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>App marks rev 6: borderless tiles</title>
<style>
/* Tokens: @bsrepoman/ui dist/tokens.css, embedded whole. Marks: dist/app-marks.js (the shipped art).
   Each panel is its own theme scope, so the four themes sit side by side. */
${tokens}
body{margin:0;font-family:ui-sans-serif,system-ui,-apple-system,sans-serif;background:#888;color:#111}
header{padding:20px 24px;background:#fff}
header h1{margin:0 0 6px;font-size:20px} header p{margin:0;color:#555;font-size:14px;max-width:70ch}
.grid{display:grid;grid-template-columns:repeat(4,minmax(260px,1fr));gap:1px}
.panel{background:var(--sidebar);color:var(--sidebar-foreground);padding:16px 18px 24px;
  --tint:color-mix(in oklab,var(--primary) 14%,var(--sidebar));--contrast:#fff}
.panel.dark{--contrast:#000}
.plabel{font-size:12px;text-transform:uppercase;letter-spacing:.06em;opacity:.6;margin-bottom:8px}
.variant{padding:14px 0;border-top:1px solid var(--sidebar-border)}
.vtitle{font-size:13px;font-weight:600;margin-bottom:10px}
.brand{display:flex;align-items:center;gap:10px;height:40px;font-weight:600;font-size:15px}
.big{display:flex;align-items:center;gap:10px;margin-top:10px;flex-wrap:wrap}
.tile .k{stroke:var(--tbg)} .tile .kf{fill:var(--tbg)}
</style></head><body>
<header><h1>App marks rev 6: borderless tiles</h1>
<p>${VARIANTS.map((v) => `<b>${v.title}</b>: ${v.blurb}`).join("<br>")}<br>
Each panel: the sidebar brand row (28px), then the phone nav tile (36px) and a large tile (72px). Rev 5 stays locked in <a href="index.html">index.html</a>.</p></header>
<div class="grid">${THEMES.map(panel).join("")}</div>
</body></html>
`
writeFileSync(`${ROOT}/design/app-marks/rev6-borderless.html`, html)
console.log("wrote", html.length)
