// Extracts the design tokens out of app/globals.css into two shippable
// artifacts: dist/tokens.css (raw :root/.dark custom properties, for any
// consumer — including ones with no Tailwind, like LegoDB's static site)
// and dist/theme.css (tokens.css plus the Tailwind v4 @theme inline
// mapping, for Tailwind v4 consumers like the Jarvis dashboard).
//
// globals.css's own @layer base reset is demo-only and excluded; the base
// rules consumers do need live in lib/theme/base.css and are appended to
// theme.css below.

import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "fs"

const SOURCE = "app/globals.css"
const OUT_DIR = "dist"

function extractBlock(source, selector) {
  const start = source.indexOf(`${selector} {`)
  if (start === -1) {
    throw new Error(`Could not find "${selector} {" in ${SOURCE}`)
  }
  const braceOpen = source.indexOf("{", start)
  let depth = 0
  let i = braceOpen
  for (; i < source.length; i++) {
    if (source[i] === "{") depth++
    if (source[i] === "}") {
      depth--
      if (depth === 0) break
    }
  }
  return source.slice(start, i + 1)
}

const source = readFileSync(SOURCE, "utf8")

const rootBlock = extractBlock(source, ":root")
const darkBlock = extractBlock(source, ".dark")

// --font-geist-sans/--font-geist-mono only exist in apps that load Geist via
// next/font. A consumer without that (e.g. a Vite app) would otherwise see
// these resolve to nothing and silently fall back to the browser's serif
// default — the exact bug fixed earlier in this repo's own globals.css.
// Add a generic fallback so an unset variable degrades gracefully instead.
const themeInlineBlock = extractBlock(source, "@theme inline")
  .replace(
    "var(--font-geist-sans)",
    "var(--font-geist-sans, ui-sans-serif, system-ui, sans-serif)"
  )
  .replace(
    "var(--font-geist-mono)",
    "var(--font-geist-mono, ui-monospace, monospace)"
  )

mkdirSync(OUT_DIR, { recursive: true })

// Carry over EVERY themed variant block too, not just :root and .dark. The
// accent system (html[data-color=...] and its html.dark[...] pair) and the
// preset system (html[data-preset=...]) lived only in this repo's own
// globals.css and never reached a consumer -- so an app that set data-color
// got the base neutral palette and no error. Same class of bug as the
// @custom-variant one fixed below, one layer up.
const variantBlocks = [...source.matchAll(/^html(?:\.dark)?\[data-(?:color|preset)="[^"]+"\]/gm)]
  .map((m) => extractBlock(source, m[0]))
  .join("\n\n")

const tokensCss = `/* Generated from ${SOURCE} by scripts/build-tokens.mjs. Do not edit directly. */\n\n${rootBlock}\n\n${darkBlock}\n\n${variantBlocks}\n`
writeFileSync(`${OUT_DIR}/tokens.css`, tokensCss)

// Carry over EVERY @custom-variant, not just `dark`. This used to hardcode the
// dark variant alone, so the orientation variants the components depend on
// never reached consumers - the components looked correct in this repo's own
// app and broke in anything that installed the package.
const customVariants = [...source.matchAll(/^@custom-variant .+$/gm)]
  .map((m) => m[0])
  .join("\n")

// The base rules consumers need (border colour, pointer cursor) ship as written from
// lib/theme/base.css. The rest of globals.css's @layer base stays demo-only.
const baseCss = readFileSync("lib/theme/base.css", "utf8")

// The page styles (font, background, text colour) and the self-hosted face ship to apps only.
const pageCss = readFileSync("lib/theme/page.css", "utf8")

// @source: Tailwind scans only an app's own files, so without it every class these components
// use would be stripped from the app's build. Relative to dist/theme.css.
const themeCss = `/* Generated from ${SOURCE} by scripts/build-tokens.mjs. Do not edit directly. */\n\n@import "@fontsource-variable/geist";\n@import "./tokens.css";\n\n@source "./**/*.{js,cjs}";\n\n${customVariants}\n\n${themeInlineBlock}\n\n${baseCss}\n${pageCss}`
writeFileSync(`${OUT_DIR}/theme.css`, themeCss)

// The vanilla Appearance controls are plain CSS with no source to extract from, so it
// ships as written. Consumers with no Tailwind (LegoDB) link it beside tokens.css.
copyFileSync("lib/theme/appearance.css", `${OUT_DIR}/appearance.css`)

console.log(`Wrote ${OUT_DIR}/tokens.css, ${OUT_DIR}/theme.css and ${OUT_DIR}/appearance.css`)
