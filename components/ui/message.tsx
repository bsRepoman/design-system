"use client"

import * as React from "react"
import { AlertCircleIcon, ChevronRightIcon, InfoIcon } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * A note inside a page or dialog (UX Designer Decisions (108)): tinted by tone, an icon, the
 * words, and any buttons under them. An error is announced to screen readers. With `onClick`
 * the whole message is a button, marked by an arrow, that opens what it is about ((123)).
 * A whole surface that failed to load is `Failed`.
 */
function Message({ tone = "info", icon, actions, onClick, className, children }: {
  tone?: "info" | "error"
  icon?: React.ElementType
  actions?: React.ReactNode
  onClick?: () => void
  className?: string
  children: React.ReactNode
}) {
  const Icon = icon ?? (tone === "error" ? AlertCircleIcon : InfoIcon)
  const mark = <Icon className={cn("size-4 shrink-0", !onClick && "mt-0.5", tone === "error" ? "text-destructive" : "text-info")} />
  return (
    <div data-slot="message" role={tone === "error" ? "alert" : undefined}
         className={cn("flex w-full flex-col gap-2.5 rounded-lg text-sm", !onClick && "p-3",
                       tone === "error" ? "bg-destructive/10" : "bg-info/10", className)}>
      {onClick ? (
        <button type="button" onClick={onClick}
                className="flex min-h-11 w-full items-center gap-3 rounded-lg px-4 py-2.5 text-left
                           focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {mark}
          <span className="min-w-0 flex-1">{children}</span>
          <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" />
        </button>
      ) : (
        <div className="flex gap-2">{mark}<div className="min-w-0">{children}</div></div>
      )}
      {actions && <div className={cn("flex flex-wrap gap-2", onClick ? "px-4 pb-3 pl-11" : "pl-6")}>{actions}</div>}
    </div>
  )
}

export { Message }
