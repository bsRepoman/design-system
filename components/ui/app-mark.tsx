"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import {
  appMarkBox, appMarkMarkup, appMarkTile, fitMark, syncFavicon,
  type AppMarkName, type AppMarkTileStyle, type AppMarkVariant,
} from "@/lib/app-marks"

/**
 * An app's mark alone, sized to its container: pass it as `Shell`'s `brand.icon`. Shell's
 * brand tile is already the tinted hollow tile (D2, UX Designer Decisions (146)) and sets
 * `--brand-tile-bg`, which the mark's cut-out details take. By default the mark fills 64% of
 * the tile's longer side, as locked; `className` or `style` can override the width.
 */
function AppMarkGlyph({ mark, variant = "filled", strokeWidth, small, className, style }: {
  mark: AppMarkName
  variant?: AppMarkVariant
  /** CSS pixels; 1.5 for the filled mark's cut-outs, 2 for an outline. */
  strokeWidth?: number
  /** The 16px cut, without the details that blur at that size. */
  small?: boolean
  className?: string
  style?: React.CSSProperties
}) {
  const clipId = React.useId().replace(/:/g, "")
  const box = appMarkBox(mark)
  const markup = appMarkMarkup(mark, variant, {
    clipId: `am-${clipId}`, strokeWidth: strokeWidth ?? (variant === "filled" ? 1.5 : 2), small, nonScaling: true,
  })
  return (
    <svg viewBox={box.viewBox} aria-hidden="true" data-slot="app-mark-glyph"
         className={cn("shrink-0 overflow-visible [&_.k]:stroke-(--brand-tile-bg) [&_.kf]:fill-(--brand-tile-bg)", className)}
         // Inline size: the sidebar's own CSS forces any svg in a menu button to 16px (UX 28).
         style={{ width: `${(64 * Math.min(1, box.aspect)).toFixed(1)}%`, height: "auto", ...style }}
         dangerouslySetInnerHTML={{ __html: markup }} />
  )
}

/**
 * An app's mark on its own tile, at any size: a tinted hollow tile with the filled mark at 28px
 * and up (D2), a solid accent tile with the outline mark at 16px (A2). Colours come from the
 * theme, so it follows the app's accent in both themes. `surface` is the colour the tile sits
 * on (the tint is mixed over it).
 */
function AppMark({ mark, size, tile, surface = "var(--background)", label, className }: {
  mark: AppMarkName
  size: number
  /** Override the tile the size would pick. */
  tile?: AppMarkTileStyle
  surface?: string
  /** An accessible name; the mark is decorative without one. */
  label?: string
  className?: string
}) {
  const t = appMarkTile(size, tile)
  const { w } = fitMark(mark, size * t.scale)
  // "bare" (the favicon's style) has no tile: its cut-outs take the surface colour here.
  const bg = t.style === "solid" ? "var(--primary)" : t.style === "bare" ? surface : `color-mix(in oklab, var(--primary) 14%, ${surface})`
  return (
    <span role={label ? "img" : undefined} aria-label={label} data-slot="app-mark"
          className={cn("inline-flex shrink-0 items-center justify-center", className)}
          style={{
            width: size, height: size, borderRadius: t.radius, background: t.style === "bare" ? undefined : bg,
            color: t.style === "solid" ? "var(--primary-foreground)" : "var(--primary)",
            boxShadow: t.border ? `inset 0 0 0 ${t.border}px var(--primary)` : undefined,
            ["--brand-tile-bg" as string]: bg,
          }}>
      <AppMarkGlyph mark={mark} variant={t.variant} strokeWidth={t.strokePx} small={size <= 16} style={{ width: w }} />
    </span>
  )
}

/**
 * Keeps the tab's favicon in the app's live accent and theme (UX Designer Decisions (146)).
 * Call once, in the app's root component.
 */
function useAppMarkFavicon(mark: AppMarkName) {
  React.useEffect(() => syncFavicon(mark), [mark])
}

export { AppMark, AppMarkGlyph, useAppMarkFavicon }
export type { AppMarkName }
