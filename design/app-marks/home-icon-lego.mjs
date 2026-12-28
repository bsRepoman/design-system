// Builds home-icon-lego.html: three blues for LegoDB's home-screen icon, each beside the built
// Expenses and PBJ Chalet icons (UX 238). Blue peaks at a lower lightness than magenta or green,
// so the vivid rule (same lightness, full chroma) leaves it pastel.
//   node design/app-marks/home-icon-lego.mjs      (from shadcn-demo, after package:build)
import { execFileSync } from "child_process"
import { writeFileSync } from "fs"
import { dirname, join } from "path"
import { fileURLToPath } from "url"
import { appMarkSvg } from "../../dist/app-marks.js"

const here = dirname(fileURLToPath(import.meta.url))
const HUE = (258 * Math.PI) / 180 // the blue accent's hue
function rgb(L, C) {
  const a = C * Math.cos(HUE), b = C * Math.sin(HUE)
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]
}
function peak(L) {
  let C = 0
  while (rgb(L, C + 0.0005).every((x) => x >= 0 && x <= 1)) C += 0.0005
  const lin = rgb(L, C)
  const hex = "#" + lin.map((x) => Math.round(255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055)).toString(16).padStart(2, "0")).join("")
  return { hex, C, contrast: (0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2] + 0.05) / 0.05 }
}
const svg = (mark, accent, id) => appMarkSvg(mark, { size: 180, style: "touch", id, light: { accent, onAccent: "#fff", tint: "#000" } })
const img = (s) => `<img alt="" src="data:image/svg+xml;base64,${Buffer.from(s).toString("base64")}">`
const today = execFileSync("git", ["-C", join(here, "../../../../LegoDB"), "show", "47e0aad:static/apple-touch-icon.png"]).toString("base64")
const others = [["PBJ Expenses", img(svg("expenses", "#ff56d2", "e"))], ["PBJ Chalet", img(svg("chalet", "#00c55b", "c"))]]
const VARIANTS = [
  { name: "Today", note: "LegoDB's shipped icon", icon: `<img alt="" src="data:image/png;base64,${today}">` },
  ...[["A. Same rule", 0.72], ["B. Deeper", 0.65], ["C. Deepest", 0.6]].map(([name, L]) => {
    const p = peak(L)
    console.log(name, L, p.hex, `chroma ${p.C.toFixed(3)}`, `${p.contrast.toFixed(1)}:1 on black`)
    return { name, note: p.hex, icon: img(svg("lego", p.hex, "l")) }
  }),
]
const row = (v, cls) => `<div class="cell ${cls}">${[...others, ["LegoDB", v.icon]].map(([l, i]) => `<figure><div class="icon">${i}</div><figcaption>${l}</figcaption></figure>`).join("")}</div>`
writeFileSync(join(here, "home-icon-lego.html"), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>LegoDB's home-screen icon: which blue</title>
<style>
*{box-sizing:border-box}body{margin:0;padding:32px;background:#f4f4f5;color:#18181b;font:15px/1.5 -apple-system,system-ui,sans-serif}
main{max-width:1000px;margin:0 auto}h1{font-size:24px;margin:0 0 4px}p{margin:0;color:#52525b}
.v{display:grid;grid-template-columns:150px 1fr 1fr 120px;gap:16px;align-items:center;margin-top:20px}.v b{display:block}.v span{color:#52525b;font-size:14px}
.cell{border-radius:16px;padding:20px 8px;display:flex;justify-content:center;gap:16px}
.dark{background:linear-gradient(160deg,#3b3550,#59463f 55%,#2b2f3d);color:#fff}.light{background:linear-gradient(160deg,#cfe0f2,#f1dfd2 55%,#d9e6d8)}
figure{margin:0;width:78px;text-align:center}figcaption{font-size:12px;margin-top:6px;white-space:nowrap}
.icon{position:relative;width:60px;height:60px;margin:0 auto;border-radius:22.5%;overflow:hidden;background:#000}.icon img{display:block;width:100%;height:100%}
.cell .icon::after{content:"";position:absolute;inset:0;background:linear-gradient(rgb(0 0 0/0) 2%,rgb(0 0 0/.05) 28%,rgb(0 0 0/.12) 63%)}
.big{width:120px;height:120px}.foot{margin-top:28px}
@media(max-width:860px){body{padding:16px}.v{grid-template-columns:1fr}.big{margin:0}}
</style></head><body><main>
<h1>LegoDB's home-screen icon: which blue</h1><p>Phone size on two wallpapers, with the iPhone's estimated dimming. At the right, twice the size in the exact file color.</p>
${VARIANTS.map((v) => `<section class="v"><div><b>${v.name}</b><span>${v.note}</span></div>${row(v, "dark")}${row(v, "light")}<div class="icon big">${v.icon}</div></section>`).join("\n")}
<p class="foot">Real: every mark is the package's own drawing, and Today is the shipped file. Mocked: the wallpapers, the corners and the dimming.</p>
</main></body></html>
`)
