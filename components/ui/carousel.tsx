import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * Stepping through a list from a detail view, like a photo carousel (UX Designer Decisions
 * (154), first built in the Expense System; moved here for PBJ Chalet's run history, (198)).
 * Gutters with a hover chevron and ← → on a desktop, a swipe on a phone. It stops at the ends
 * and shows no counter. The list's order is the caller's: these only step.
 *
 *   <DialogContent fullScreen> … <div className="flex md:flex-row">
 *     <CarouselGutter side="prev" disabled={!prev} onStep={…} label="Previous run" />
 *     <div ref={useCarouselSwipe(open, { prev, next }, step)}>…</div>
 *     <CarouselGutter side="next" … />
 */

const typing = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))

/** ← and →, unless the cursor is in a field, a menu or list is open, or another dialog is on top.
 *  Heard on the way down: a dialog stops keys on their way up. */
export function useCarouselKeys(on: boolean, step: (d: 1 | -1) => void) {
  React.useEffect(() => {
    if (!on) return
    const key = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || typing(e.target)) return
      if (document.querySelectorAll("[role=dialog]").length > 1 || document.querySelector("[role=listbox], [role=menu]")) return
      if (e.key === "ArrowRight") { e.preventDefault(); step(1) }
      if (e.key === "ArrowLeft") { e.preventDefault(); step(-1) }
    }
    window.addEventListener("keydown", key, true)
    return () => window.removeEventListener("keydown", key, true)
  }, [on, step])
}

/** A desktop gutter: 44px, the full height below the header, no line and no tint until hover,
 *  then a fill and the chevron (UX (202)). Inert, and blank, at the end of the list. Hidden on a
 *  phone, where the swipe steps. Start the content 8px past it (`md:pl-2`), so the fill never
 *  touches the text. */
export function CarouselGutter({ side, disabled, onStep, label, className }: {
  side: "prev" | "next"; disabled: boolean; onStep: () => void; label?: string; className?: string
}) {
  const Icon = side === "prev" ? ChevronLeftIcon : ChevronRightIcon
  return (
    <button type="button" aria-label={label ?? (side === "prev" ? "Previous" : "Next")} disabled={disabled}
            onClick={onStep} data-slot="carousel-gutter"
            className={cn("group/gutter relative hidden w-11 shrink-0 cursor-pointer text-muted-foreground outline-none transition-colors duration-150 md:block",
                          // A step off a tinted panel beside it; dark needs more to match light's contrast.
                          "enabled:hover:bg-foreground/[0.07] dark:enabled:hover:bg-foreground/[0.12] enabled:hover:text-foreground",
                          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset disabled:cursor-default", className)}>
      <Icon strokeWidth={2}
            className={cn("absolute top-1/2 left-1/2 size-6 -translate-1/2 opacity-0 transition-[opacity,translate] duration-150",
                          "group-enabled/gutter:group-hover/gutter:opacity-90 group-enabled/gutter:group-focus-visible/gutter:opacity-90",
                          side === "prev" ? "group-enabled/gutter:group-hover/gutter:-translate-x-[calc(50%+2px)]"
                                          : "group-enabled/gutter:group-hover/gutter:-translate-x-[calc(50%-2px)]")} />
    </button>
  )
}

/** A phone swipe on the element the returned ref is spread on: it follows the finger and commits
 *  past a third of the width or on a quick flick; at an end it stretches a little and springs
 *  back. A touch that starts on a control is left to the control; a vertical drag is a scroll.
 *  A callback ref, so it attaches whenever the element mounts: inside a dialog that is after
 *  the dialog opens, and again for each item when the element is keyed per item. */
export function useCarouselSwipe(on: boolean, can: { prev: boolean; next: boolean }, step: (d: 1 | -1) => void) {
  const [el, ref] = React.useState<HTMLDivElement | null>(null)
  React.useEffect(() => {
    if (!on || !el) return
    let x0: number | null = null, y0 = 0, dx = 0, t0 = 0, sideways = false
    const set = (x: number, anim: boolean) => {
      el.style.transition = anim ? "transform 200ms cubic-bezier(.2,.8,.2,1)" : "none"
      el.style.transform = x ? `translateX(${x}px)` : ""
    }
    const down = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return
      if ((e.target as HTMLElement).closest("button, a, input, textarea, select, [role=button]")) return
      x0 = e.clientX; y0 = e.clientY; dx = 0; t0 = performance.now(); sideways = false
    }
    const move = (e: PointerEvent) => {
      if (x0 === null) return
      dx = e.clientX - x0
      if (!sideways) {
        if (Math.abs(e.clientY - y0) > Math.abs(dx) && Math.abs(e.clientY - y0) > 8) { x0 = null; return }
        if (Math.abs(dx) < 8) return
        sideways = true
        el.setPointerCapture(e.pointerId)
      }
      const blocked = (dx < 0 && !can.next) || (dx > 0 && !can.prev)
      set(blocked ? dx / 4 : dx, false)
    }
    const up = () => {
      if (x0 === null) return
      x0 = null
      if (!sideways) return
      const d: 1 | -1 = dx < 0 ? 1 : -1
      const fast = Math.abs(dx) / (performance.now() - t0) > 0.5 && Math.abs(dx) > 30
      const ok = d > 0 ? can.next : can.prev
      if (ok && (fast || Math.abs(dx) > el.clientWidth / 3)) {
        set(-d * el.clientWidth, true)
        setTimeout(() => { step(d) }, 180)
      } else set(0, true)
    }
    el.addEventListener("pointerdown", down)
    el.addEventListener("pointermove", move)
    el.addEventListener("pointerup", up)
    el.addEventListener("pointercancel", up)
    return () => {
      el.removeEventListener("pointerdown", down)
      el.removeEventListener("pointermove", move)
      el.removeEventListener("pointerup", up)
      el.removeEventListener("pointercancel", up)
    }
  }, [on, el, can.prev, can.next, step])
  return ref
}
