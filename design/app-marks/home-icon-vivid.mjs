// Builds home-icon-vivid.html: today's phone home-screen icons beside vivid, ringless ones.
// The marks come from the package (dist/app-marks.js) and "Today" is each app's PNG as shipped
// before the change, read from its git history.
//   node design/app-marks/home-icon-vivid.mjs      (from shadcn-demo, after package:build)
import { execFileSync } from "child_process"
import { writeFileSync } from "fs"
import { dirname, join } from "path"
import { fileURLToPath } from "url"
import { appMarkBox, appMarkMarkup, fitMark } from "../../dist/app-marks.js"

const here = dirname(fileURLToPath(import.meta.url))
const claude = join(here, "../../../..")
const APPS = [
  { mark: "expenses", label: "PBJ Expenses", repo: "ExpenseSystem", rev: "54dfc81", now: "#e579c4", vivid: "#ff56d2" },
  { mark: "chalet", label: "PBJ Chalet", repo: "PBJChaletApp", rev: "e1ea8fd", now: "#53be70", vivid: "#02c55c" },
]
const VARIANTS = [
  { key: "today", name: "Today", note: "Soft accent, ring, mark at 64%" },
  { key: "a", name: "A. Vivid, no ring", note: "Same mark size, 64%", scale: 0.64 },
  { key: "b", name: "B. Vivid, no ring, larger", note: "Mark at 72%", scale: 0.72 },
]
let n = 0
function icon(app, v) {
  if (v.key === "today") {
    const png = execFileSync("git", ["-C", join(claude, app.repo), "show", `${app.rev}:web/public/apple-touch-icon.png`]).toString("base64")
    return `<img alt="" src="data:image/png;base64,${png}">`
  }
  const size = 180, { w, h } = fitMark(app.mark, size * v.scale), box = appMarkBox(app.mark)
  const px = 4.5 * (v.scale / 0.64) // the shipped 180px line, growing with the mark
  const art = appMarkMarkup(app.mark, "filled", { clipId: `c${n++}`, strokeWidth: +((px * box.width) / w).toFixed(3) })
  return `<svg viewBox="0 0 180 180" aria-hidden="true"><rect width="180" height="180"/><svg class="mark" style="color:${app.vivid}" ` +
    `x="${(size - w) / 2}" y="${(size - h) / 2}" width="${w}" height="${h}" viewBox="${box.viewBox}" overflow="visible">${art}</svg></svg>`
}
const pair = (v, cls) => APPS.map((a) => `<figure class="app ${cls}"><div class="icon">${icon(a, v)}</div><figcaption>${a.label}</figcaption></figure>`).join("")
const cols = (cls, wrap) => VARIANTS.map((v) => `<div class="cell ${wrap}">${pair(v, cls)}</div>`).join("")

writeFileSync(join(here, "home-icon-vivid.html"), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Home-screen icons: vivid, no ring</title>
<style>
*{box-sizing:border-box}
body{margin:0;padding:32px;background:#f4f4f5;color:#18181b;font:15px/1.5 -apple-system,system-ui,sans-serif}
main{max-width:1080px;margin:0 auto}
h1{font-size:24px;margin:0 0 4px}h2{font-size:16px;margin:32px 0 12px}p{margin:0;color:#52525b}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.head b{display:block}.head span{color:#52525b;font-size:14px}
.cell{border-radius:16px;padding:24px 12px;display:flex;justify-content:center;gap:28px}
.dark{background:linear-gradient(160deg,#3b3550,#59463f 55%,#2b2f3d)}
.light{background:linear-gradient(160deg,#cfe0f2,#f1dfd2 55%,#d9e6d8)}
.plain{background:#fff}
.app{margin:0;text-align:center}.app figcaption{font-size:12px;margin-top:6px;white-space:nowrap}
.dark figcaption{color:#fff}
.icon{position:relative;width:60px;height:60px;margin:0 auto;border-radius:22.5%;overflow:hidden;background:#000}
.icon>*{display:block;width:100%;height:100%}
.big .icon{width:120px;height:120px}
.ios .icon::after{content:"";position:absolute;inset:0;background:linear-gradient(rgb(0 0 0/0) 2%,rgb(0 0 0/.05) 28%,rgb(0 0 0/.12) 63%)}
.k{stroke:#000}.kf{fill:#000}
table{border-collapse:collapse;margin-top:12px}td,th{text-align:left;padding:6px 20px 6px 0;font-weight:400}th{color:#52525b}
.sw{display:inline-block;width:28px;height:16px;border-radius:4px;vertical-align:-3px;margin-right:8px}
@media(max-width:760px){body{padding:16px}.grid{gap:8px}.cell{flex-direction:column;align-items:center;gap:16px;padding:16px 4px}.big .icon{width:88px;height:88px}}
</style></head><body><main>
<h1>Home-screen icons: vivid, no ring</h1>
<p>Only the home-screen icons change. The accents inside the apps stay as they are.</p>
<h2>Phone size, with the iPhone's dimming</h2>
<div class="grid head">${VARIANTS.map((v) => `<div><b>${v.name}</b><span>${v.note}</span></div>`).join("")}</div>
<div class="grid" style="margin-top:12px">${cols("ios", "dark")}${cols("ios", "light")}</div>
<h2>Twice the size, exact file colors</h2>
<div class="grid">${cols("big", "plain")}</div>
<h2>Colors</h2>
<table><tr><th></th><th>Today</th><th>Vivid</th></tr>${APPS.map((a) => `<tr><td>${a.label}</td>${[a.now, a.vivid].map((c) => `<td><i class="sw" style="background:${c}"></i>${c}</td>`).join("")}</tr>`).join("")}</table>
<h2>Real and mocked</h2>
<p>Real: today's icons are the shipped files, and the new ones use the same drawings. Mocked: the wallpapers, the corner shape and the dimming, which is estimated from your screenshot. The iPhone's own edge highlight isn't drawn.</p>
</main></body></html>
`)
