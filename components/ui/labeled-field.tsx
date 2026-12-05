"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * One label and its control (UX Designer Decisions (62), (108)): the label a quiet caption
 * (13px, medium, muted) so the value reads as the content, 6px above it. `right` sits at the end
 * of the label row; `error` under the field. For richer form layouts there is `Field` and its
 * parts.
 */
function LabeledField({ label, htmlFor, optional, right, error, className, children }: {
  label: React.ReactNode
  htmlFor?: string
  optional?: boolean
  right?: React.ReactNode
  error?: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div data-slot="labeled-field" className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={htmlFor} className="flex items-center gap-1 text-13 font-medium text-muted-foreground">
          {label}{optional && <span className="font-normal opacity-70">(Optional)</span>}
        </label>
        {right}
      </div>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}

export { LabeledField }
