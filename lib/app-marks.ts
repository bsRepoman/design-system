/**
 * App marks (UX Designer Decisions (146)): one drawing per app, kept here once and used by the
 * React tile (components/ui/app-mark.tsx) and by the favicon generator
 * (scripts/build-favicons.mjs), so a favicon is never hand-synced with the sidebar.
 *
 * Two variants per mark:
 * - "filled": a solid shape with its details cut out in the tile colour. Used at 28px and up,
 *   in a tinted hollow tile (D2).
 * - "outline": strokes only, on a solid accent tile (A2) at 16px in the app.
 * The tab favicon is neither tile: the filled mark alone, its details cut through ("bare").
 *
 * Knockouts (details cut out of a filled shape, the stud's face) carry class "k" (stroke) or
 * "kf" (fill); the caller colours them with the tile's own background.
 *
 * No React and no DOM here: plain strings, safe to import from Node.
 */

export type AppMarkName = "expenses" | "chalet" | "lego"
export type AppMarkVariant = "filled" | "outline"
export const APP_MARK_NAMES: AppMarkName[] = ["expenses", "chalet", "lego"]

const p = (d: string, extra = "") => `<path d="${d}"${extra}/>`
const FILL = ' fill="currentColor" stroke="none"'

/* Expenses: a receipt torn across the bottom; the $ inside sits at 70% scale with its top at
   y 6.2, so the tear (y 14.5 to 16) leaves 67-78% of it showing. */
const RECEIPT = "M5 16V4.5A1.5 1.5 0 0 1 6.5 3H17.5A1.5 1.5 0 0 1 19 4.5V16L17.25 14.5L15.5 16L13.75 14.5L12 16L10.25 14.5L8.5 16L6.75 14.5Z"
const DOLLAR = "M16.5 7.4C15.9 5.9 14.2 5 12 5C9.3 5 7.6 6.4 7.6 8.4C7.6 13 16.5 10.8 16.5 15.6C16.5 17.7 14.6 19 12 19C9.6 19 7.9 18 7.3 16.4"
const DOLLAR_SCALE = 0.7
const dollar = (cls: string) =>
  `<clipPath id="{CLIP}"><path d="${RECEIPT}"/></clipPath><g clip-path="url(#{CLIP})"${cls}>` +
  `<g transform="translate(3.6 4.24) scale(${DOLLAR_SCALE})"{DS}>${p(DOLLAR)}${p("M12 2.8V21.2")}</g></g>`

/* PBJ Chalet: the house's roofline (UX 28). */
const CHALET = ["M2.1 9.9L3.9 8.7H11.65", "M10.7 9.76L13.85 5.5L17.06 9.57", "M15.8 8.7H19.9V6.3H21.2V11.3",
  "M6.35 12.4L13.93 8.55L22 12.2", "M3.06 10V17.2", "M7.65 12.9V17.2", "M21.4 12.5V17.2", "M3 17.2H21.4",
  "M2 13.65L3.06 13H4.9"]
const CHALET_SMALL = ["M2.1 9.9L3.9 8.7H11.65", "M10.7 9.76L13.85 5.5L17.06 9.57", "M6.35 12.4L13.93 8.55L22 12.2",
  "M3.06 10V17.2", "M21.4 12.5V17.2", "M3 17.2H21.4"]
const CHALET_SILHOUETTE = "M3.06 17.2V10L2.1 9.9L3.9 8.7H10.75L13.85 5.5L16.7 9.1H19.9V6.3H21.2V12.5L22 12.2V17.2Z"

/* LegoDB: a 1x1 brick in three-quarter view, one round stud. */
const CUBE = "M12 6L19 9.5V17.5L12 21L5 17.5V9.5Z"
const CUBE_EDGES = p("M5 9.5L12 13L19 9.5") + p("M12 13V21")
const STUD_SIDE = "M8.8 8.4V10A3.2 1.6 0 0 0 15.2 10V8.4"
const STUD_TOP = '<ellipse cx="12" cy="8.4" rx="3.2" ry="1.6"/>'

type Art = { viewBox: [number, number, number, number]; outline: string; outlineSmall?: string; filled: string }

const ART: Record<AppMarkName, Art> = {
  expenses: {
    viewBox: [4.2, 2.2, 15.6, 14.6],
    outline: p(RECEIPT) + dollar(""),
    outlineSmall: p(RECEIPT), // the $ blurs at 16px (146): the torn receipt alone
    filled: p(RECEIPT, FILL) + dollar(' class="k"'),
  },
  chalet: {
    viewBox: [1.7, 5.2, 20.6, 12.2],
    outline: CHALET.map((d) => p(d)).join(""),
    outlineSmall: CHALET_SMALL.map((d) => p(d)).join(""),
    filled: p(CHALET_SILHOUETTE, FILL) + `<g class="k">${p("M6.35 12.4L13.93 8.55L21.4 11.9")}${p("M7.65 13.4V17.2")}</g>`,
  },
  lego: {
    viewBox: [4, 5.2, 16, 17.2],
    outline: p(CUBE) + CUBE_EDGES + `<path class="kf" d="${STUD_SIDE}"/>` + STUD_TOP.replace("<ellipse", '<ellipse class="kf"'),
    filled: p(CUBE, FILL) + `<g class="k">${CUBE_EDGES}${p(STUD_SIDE)}${STUD_TOP}</g>`,
  },
}

/** The mark's viewBox and width / height. */
export function appMarkBox(name: AppMarkName) {
  const vb = ART[name].viewBox
  return { viewBox: vb.join(" "), width: vb[2], height: vb[3], aspect: vb[2] / vb[3] }
}

/**
 * The mark's inner SVG markup, wrapped in a group that strokes in currentColor.
 * - `clipId`: unique per rendered mark (the Expenses $ is clipped by its receipt).
 * - `strokeWidth`: in viewBox units, or in CSS pixels when `nonScaling` is set (the stroke then
 *   stays that many pixels whatever size the mark renders at).
 */
export function appMarkMarkup(name: AppMarkName, variant: AppMarkVariant, opts: {
  clipId: string; strokeWidth: number; small?: boolean; nonScaling?: boolean
}) {
  const art = ART[name]
  let inner = variant === "filled" ? art.filled : (opts.small && art.outlineSmall) || art.outline
  // The $ is drawn at 70% scale: restore its line weight, unless strokes don't scale anyway.
  inner = inner.replaceAll("{CLIP}", opts.clipId)
    .replaceAll("{DS}", opts.nonScaling ? "" : ` stroke-width="${(opts.strokeWidth / DOLLAR_SCALE).toFixed(3)}"`)
  if (opts.nonScaling) inner = inner.replace(/<(path|ellipse) /g, '<$1 vector-effect="non-scaling-stroke" ')
  return `<g fill="none" stroke="currentColor" stroke-width="${opts.strokeWidth}" stroke-linecap="round" stroke-linejoin="round">${inner}</g>`
}

/* ---- the tile ---------------------------------------------------------------------------- */

/** "bare": no tile, the filled mark alone with its details cut through (the tab favicon, UX (146), BS 2026-12-09).
 *  "touch": a phone's home-screen icon, a full square with no border and the filled mark at 72% (the phone rounds the corners; BS 2026-12-28). */
export type AppMarkTileStyle = "tinted" | "solid" | "bare" | "touch"

/** The tile a size uses: A2 (solid, outline) at 16px and under, D2 (tinted, filled) above. */
export const tileStyleFor = (size: number): AppMarkTileStyle => (size <= 16 ? "solid" : "tinted")

/**
 * Geometry for a tile, in pixels, as locked in mock rev 5 (design/app-marks/index.html).
 * The mark's line and the tile's border hold at tile sizes and grow on big icons, so a 120px
 * icon isn't spindly; at 16px the line thins a little.
 */
export function appMarkTile(size: number, style: AppMarkTileStyle = tileStyleFor(size)) {
  if (style === "bare") {
    // Edge to edge; the cut-outs are 1.3px at 16px so the $ survives, growing with the icon.
    return { style, radius: 0, border: 0, scale: 1, variant: "filled" as AppMarkVariant, strokePx: Math.max(1.3, size * 0.08) }
  }
  if (style === "touch") {
    // The line keeps the tinted tile's weight at 180px, grown with the mark (64% to 72%).
    return { style, radius: 0, border: 0, scale: 0.72, variant: "filled" as AppMarkVariant, strokePx: size * 0.028125 }
  }
  const base = style === "solid" ? 2 : 1.5
  const strokePx = size <= 16 ? Math.max(1.25, base * 0.8) : Math.max(base, (base * size / 36) * 0.6)
  return {
    style,
    radius: size <= 16 ? 4 : size <= 28 ? 8 : size <= 36 ? 10 : +(size * 0.225).toFixed(2),
    border: style === "solid" ? 0 : size <= 36 ? 1.5 : +(size * 0.035).toFixed(2),
    /** The mark's longer side, as a share of the tile. */
    scale: style === "solid" ? 0.84 : 0.64,
    variant: (style === "solid" ? "outline" : "filled") as AppMarkVariant,
    strokePx,
  }
}

/** The mark's rendered width and height inside a box of `box` pixels. */
export function fitMark(name: AppMarkName, box: number) {
  const { aspect } = appMarkBox(name)
  const w = aspect >= 1 ? box : box * aspect
  return { w, h: w / aspect }
}

export type AppMarkColors = {
  /** The accent (--primary). */
  accent: string
  /** Text on the accent (--primary-foreground): the outline mark on a solid tile. */
  onAccent: string
  /** The tinted tile's fill: 14% accent over the page. */
  tint: string
}

/**
 * A complete, standalone SVG of a tile, for favicons and touch icons. Colours are literal
 * (an icon file can't read the app's tokens). With `dark`, the file switches with the OS's
 * colour scheme.
 */
export function appMarkSvg(name: AppMarkName, opts: {
  size: number; style?: AppMarkTileStyle; light: AppMarkColors; dark?: AppMarkColors; id?: string
}) {
  const { size } = opts
  const t = appMarkTile(size, opts.style ?? tileStyleFor(size))
  const { w, h } = fitMark(name, size * t.scale)
  const box = appMarkBox(name)
  const sw = (t.strokePx * box.width) / w
  const id = opts.id ?? `m-${name}`
  const rule = (c: AppMarkColors) => t.style === "solid"
    ? `.tile{fill:${c.accent}}.mark{color:${c.onAccent}}.k{stroke:${c.accent}}.kf{fill:${c.accent}}`
    : t.style === "bare" ? `.mark{color:${c.accent}}`
    : `.tile{fill:${c.tint}${t.border ? `;stroke:${c.accent}` : ""}}.mark{color:${c.accent}}.k{stroke:${c.tint}}.kf{fill:${c.tint}}`
  const css = rule(opts.light) + (opts.dark ? `@media (prefers-color-scheme:dark){${rule(opts.dark)}}` : "")
  const pos = `x="${((size - w) / 2).toFixed(2)}" y="${((size - h) / 2).toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" viewBox="${box.viewBox}" overflow="visible"`
  const markup = (clip: string) => appMarkMarkup(name, t.variant, { clipId: clip, strokeWidth: +sw.toFixed(3), small: size <= 16 })
  if (t.style === "bare") {
    // The details are cut with a mask, so whatever the icon sits on (the tab bar) shows through.
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">` +
      `<style>${css}.cut{color:#fff}.cut .k{stroke:#000}.cut .kf{fill:#000}</style>` +
      `<mask id="${id}-cut" maskUnits="userSpaceOnUse" x="0" y="0" width="${size}" height="${size}">` +
      `<rect width="${size}" height="${size}" fill="#fff"/><svg class="cut" ${pos}>${markup(`${id}-clip-m`)}</svg></mask>` +
      `<g mask="url(#${id}-cut)"><svg class="mark" ${pos}>${markup(`${id}-clip`)}</svg></g></svg>`
  }
  const inset = t.border / 2
  const rect = `<rect class="tile" x="${inset}" y="${inset}" width="${size - t.border}" height="${size - t.border}" ` +
    `rx="${Math.max(0, t.radius - inset)}"${t.border ? ` stroke-width="${t.border}"` : ""}/>`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">` +
    `<style>${css}</style>${rect}<svg class="mark" ${pos}>${markup(`${id}-clip`)}</svg></svg>`
}

/* ---- the live favicon -------------------------------------------------------------------- */

/**
 * Keeps the tab's favicon in step with the page's live accent and theme (BS, UX Designer
 * Decisions (146): "follow"). Draws the 16px favicon (the filled mark alone, its details cut through, BS 2026-12-09) from
 * the page's --primary and --primary-foreground, points the tab's icon at it, and redraws
 * whenever the theme changes (the `dark` class, `data-color`, or the inline colour scheme on
 * <html>). The app's static favicon.svg stays as first paint and the no-script fallback.
 * Returns a function that stops watching. No-op outside a browser.
 */
export function syncFavicon(name: AppMarkName): () => void {
  if (typeof document === "undefined") return () => {}
  const root = document.documentElement
  let last = ""
  const draw = () => {
    const css = getComputedStyle(root)
    const accent = css.getPropertyValue("--primary").trim()
    const onAccent = css.getPropertyValue("--primary-foreground").trim()
    if (!accent || !onAccent) return
    const svg = appMarkSvg(name, { size: 16, style: "bare", light: { accent, onAccent, tint: accent }, id: `fav-${name}` })
    if (svg === last) return
    last = svg
    // Every icon link, so the browser can't fall back to a stale one it prefers.
    const links = [...document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]')]
    if (!links.length) {
      const link = document.createElement("link")
      link.rel = "icon"
      document.head.appendChild(link)
      links.push(link)
    }
    const href = `data:image/svg+xml,${encodeURIComponent(svg)}`
    for (const link of links) {
      link.type = "image/svg+xml"
      link.href = href
    }
  }
  draw()
  const observer = new MutationObserver(draw)
  observer.observe(root, { attributes: true, attributeFilter: ["class", "data-color", "style"] })
  return () => observer.disconnect()
}
