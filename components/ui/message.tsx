"use client"

import * as React from "react"
import {
  AlertCircleIcon, AlertTriangleIcon, ChevronRightIcon, CircleCheckIcon, InfoIcon, LightbulbIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"

/** The five status tones and the action notice (UX Designer Decisions (136)). A status tone
 *  is fixed: its own colour on its own fill and border, never the accent. `action` is not a
 *  status: it sends you somewhere to act ("4 expenses to review"), so it takes the accent. */
type MessageTone = "info" | "success" | "warning" | "error" | "note" | "action"

const TONE: Record<MessageTone, { box: string; mark: string; icon?: React.ElementType }> = {
  info: { box: "bg-info-surface border-info-border", mark: "text-info", icon: InfoIcon },
  success: { box: "bg-positive-surface border-positive-border", mark: "text-positive", icon: CircleCheckIcon },
  warning: { box: "bg-caution-surface border-caution-border", mark: "text-caution", icon: AlertTriangleIcon },
  error: { box: "bg-destructive-surface border-destructive-border", mark: "text-destructive", icon: AlertCircleIcon },
  note: { box: "bg-note-surface border-note-border", mark: "text-note", icon: LightbulbIcon },
  // The Expense System's review banner, made shared: a 10% accent fill and a 35% ring.
  action: { box: "bg-primary/10 border-primary/35", mark: "text-primary" },
}

/**
 * A note inside a page or dialog (UX Designer Decisions (108), (136)): a tone's fill and
 * border, its icon, the words in the normal text colour, and any buttons under them. An
 * error is announced to screen readers. With `onClick` the whole message is a button, marked
 * by an arrow, that opens what it is about ((123)); an `action` message is made for that.
 * A whole surface that failed to load is `Failed`.
 */
function Message({ tone = "info", icon, actions, onClick, className, children }: {
  tone?: MessageTone
  icon?: React.ElementType
  actions?: React.ReactNode
  onClick?: () => void
  className?: string
  children: React.ReactNode
}) {
  const t = TONE[tone] ?? TONE.info
  const Icon = icon ?? t.icon
  const mark = Icon && <Icon className={cn("size-4 shrink-0", !onClick && "mt-0.5", t.mark)} />
  return (
    <div data-slot="message" data-tone={tone} role={tone === "error" ? "alert" : undefined}
         className={cn("flex w-full flex-col gap-2.5 rounded-lg border text-sm", !onClick && "p-3", t.box, className)}>
      {onClick ? (
        <button type="button" onClick={onClick}
                className="flex min-h-11 w-full items-center gap-3 rounded-lg px-4 py-2.5 text-left
                           focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {mark}
          <span className={cn("min-w-0 flex-1", tone === "action" && "font-medium")}>{children}</span>
          <ChevronRightIcon className={cn("size-4 shrink-0", tone === "action" ? "text-primary" : "text-muted-foreground")} />
        </button>
      ) : (
        // The words fill the row, so a button inside them can sit at the right edge (UX (215)).
        <div className="flex gap-2">{mark}<div className="min-w-0 flex-1">{children}</div></div>
      )}
      {actions && <div className={cn("flex flex-wrap gap-2", onClick ? "px-4 pb-3 pl-11" : mark ? "pl-6" : "")}>{actions}</div>}
    </div>
  )
}

export { Message, type MessageTone }
