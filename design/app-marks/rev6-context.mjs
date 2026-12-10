// Shoots the real Chalet and Expenses sidebars (desktop) and nav sheets (phone) with each rev 6
// Needs playwright-core (npm i playwright-core in a scratch folder) and both apps on Mac dev (5180, 5191).
// tile variant applied as a CSS override, at 2x/3x, into design/app-marks/rev6-context/.
import { chromium } from "playwright-core"
import { mkdirSync, writeFileSync } from "node:fs"

const OUT = "/Users/sullivan/Claude/Jarvis/shadcn-demo/design/app-marks/rev6-context"
mkdirSync(OUT, { recursive: true })
const EXE = `${process.env.HOME}/Library/Caches/ms-playwright/chromium-1234/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing`

const APPS = [
  { key: "chalet", name: "PBJ Chalet", url: "http://localhost:5180/", color: "green" },
  { key: "expenses", name: "Expenses", url: "http://localhost:5191/overview", color: "magenta" },
]
const VARIANTS = ["now", "A", "B"]
const THEMES = [{ key: "dark", dark: true }, { key: "light", dark: false }]

function apply(page, variant, dark, color) {
  return page.evaluate(({ variant, dark, color }) => {
    const H = document.documentElement
    H.classList.toggle("dark", dark)
    H.setAttribute("data-color", color)
    let s = document.getElementById("__v")
    if (!s) { s = document.createElement("style"); s.id = "__v"; document.head.appendChild(s) }
    const T = "span:has(> [data-slot=app-mark-glyph])"
    s.textContent = variant === "now" ? "" :
      `${T}{box-shadow:none!important;${variant === "B" ? `--brand-tile-bg:${dark ? "#000" : "#fff"}!important;` : ""}}` +
      `${T} > [data-slot=app-mark-glyph]{width:72%!important}`
  }, { variant, dark, color })
}

const browser = await chromium.launch({ executablePath: EXE })
const shots = []
for (const app of APPS) {
  // Desktop: the sidebar's top.
  let ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 })
  let page = await ctx.newPage()
  await page.goto(app.url, { waitUntil: "networkidle" }).catch(() => {})
  await page.waitForSelector("[data-slot=app-mark-glyph]")
  for (const t of THEMES) for (const v of VARIANTS) {
    await apply(page, v, t.dark, app.color); await page.waitForTimeout(150)
    const f = `${app.key}-desktop-${t.key}-${v}.png`
    await page.screenshot({ path: `${OUT}/${f}`, clip: { x: 0, y: 0, width: 256, height: 300 } })
    shots.push(f)
  }
  await ctx.close()
  // Phone: the nav sheet open.
  ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true })
  page = await ctx.newPage()
  await page.goto(app.url, { waitUntil: "networkidle" }).catch(() => {})
  await page.getByRole("button", { name: "Open navigation" }).click()
  await page.waitForTimeout(500)
  for (const t of THEMES) for (const v of VARIANTS) {
    await apply(page, v, t.dark, app.color); await page.waitForTimeout(150)
    const f = `${app.key}-phone-${t.key}-${v}.png`
    await page.screenshot({ path: `${OUT}/${f}`, clip: { x: 0, y: 0, width: 390, height: 300 } })
    shots.push(f)
  }
  await ctx.close()
}
await browser.close()
writeFileSync(`${OUT}/shots.json`, JSON.stringify(shots))
console.log(shots.length, "shots")
