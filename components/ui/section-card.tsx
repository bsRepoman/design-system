import * as React from "react"
import { ChevronRightIcon } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * One section of a detail view: a card with its title inside, top left, and no line under it
 * (UX Designer Decisions (239)). `aside` is the one thing that may sit at the title's right: a
 * count, a figure or a control. `collapsible` turns the title bar into the button that opens it,
 * closed until then, so its `aside` must be plain text. Text, rows and table columns share the
 * 16px inset; `flush` is for a table or list that brings its own.
 *
 *   <SectionCard title="Stays" flush><Table>…</Table></SectionCard>
 *   <SectionCard title="History" collapsible aside="3 entries">…</SectionCard>
 *
 * A view's first card, its summary, has no title: `<SectionCard>` with none is that card.
 */
function SectionCard({
  title, aside, collapsible = false, defaultOpen = false, flush = false, className, children, ...props
}: Omit<React.ComponentProps<"section">, "title"> & {
  title?: React.ReactNode
  aside?: React.ReactNode
  collapsible?: boolean
  defaultOpen?: boolean
  flush?: boolean
}) {
  const [open, setOpen] = React.useState(!collapsible || defaultOpen)
  const id = React.useId()
  const bar = "flex min-h-12 w-full items-center gap-2.5 px-4 text-left"
  const heading = "text-base font-semibold max-[479px]:text-lg"
  const side = aside !== undefined && (
    <span className="ml-auto shrink-0 text-sm font-normal text-muted-foreground tabular-nums">{aside}</span>
  )
  return (
    <section
      data-slot="section-card"
      aria-labelledby={title !== undefined ? id : undefined}
      className={cn("min-w-0 overflow-hidden rounded-xl bg-card text-card-foreground ring-1 ring-border", className)}
      {...props}
    >
      {title !== undefined && (collapsible ? (
        <h3 className={heading}>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={`${id}-body`}
            onClick={() => setOpen(!open)}
            className={cn(bar, "cursor-pointer outline-none hover:bg-foreground/[0.04] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset")}
          >
            <span id={id} className="min-w-0">{title}</span>
            {side}
            <ChevronRightIcon className={cn("size-4 shrink-0 text-muted-foreground transition-transform", !side && "ml-auto", open && "rotate-90")} />
          </button>
        </h3>
      ) : (
        <div className={bar}>
          <h3 id={id} className={cn("min-w-0", heading)}>{title}</h3>
          {side}
        </div>
      ))}
      <div id={`${id}-body`} hidden={!open} className={flush ? undefined : title !== undefined ? "px-4 pb-3" : "p-4"}>
        {open && children}
      </div>
    </section>
  )
}

export { SectionCard }
