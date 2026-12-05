"use client"

import * as React from "react"
import { AlertCircleIcon, InfoIcon } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * A note inside a page or dialog (UX Designer Decisions (108)): tinted by tone, an icon, the
 * words, and any buttons under them. An error is announced to screen readers. A whole surface
 * that failed to load is `Failed`.
 */
function Message({ tone = "info", icon, actions, className, children }: {
  tone?: "info" | "error"
  icon?: React.ElementType
  actions?: React.ReactNode
  className?: string
  children: React.ReactNode
}) {
  const Icon = icon ?? (tone === "error" ? AlertCircleIcon : InfoIcon)
  return (
    <div data-slot="message" role={tone === "error" ? "alert" : undefined}
         className={cn("flex w-full flex-col gap-2.5 rounded-lg p-3 text-sm",
                       tone === "error" ? "bg-destructive/10" : "bg-info/10", className)}>
      <div className="flex gap-2">
        <Icon className={cn("mt-0.5 size-4 shrink-0", tone === "error" ? "text-destructive" : "text-info")} />
        <div className="min-w-0">{children}</div>
      </div>
      {actions && <div className="flex flex-wrap gap-2 pl-6">{actions}</div>}
    </div>
  )
}

export { Message }
