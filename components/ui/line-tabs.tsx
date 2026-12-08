"use client"

import * as React from "react"

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

/**
 * Underline tabs as a card's top row (UX Designer Decisions (106), (107), (108)): the active tab
 * underlined in primary, the underline on the row's divider. No counts in the labels (59).
 * `children` are the `TabsContent` panels; `right` sits at the row's end.
 */
function LineTabs({ value, onValueChange, tabs, right, children, className }: {
  value: string
  onValueChange: (value: string) => void
  tabs: readonly { value: string; label: React.ReactNode }[]
  right?: React.ReactNode
  children?: React.ReactNode
  className?: string
}) {
  return (
    <Tabs value={value} onValueChange={(v) => onValueChange(String(v))} className={cn("gap-0", className)}>
      <div data-slot="line-tabs" className="flex items-end gap-2 border-b border-border px-4 pt-[9px] max-[479px]:px-3 max-[479px]:pt-2">
        {/* The list reaches 1px over the divider, so the scrolling phone row doesn't clip the
            underline. A phone: 15px labels in 48px targets, grouped at the start like desktop
            (UX 145, superseding (107)'s spread), 24px apart; a narrower one scrolls the row,
            never the page. */}
        <TabsList variant="line" className="-mb-px min-w-0 flex-1 justify-start gap-4 pb-px group-data-horizontal/tabs:h-auto max-[479px]:gap-6 max-[479px]:overflow-x-auto max-[479px]:overflow-y-hidden max-[479px]:px-0 max-[479px]:[scrollbar-width:none]">
          {tabs.map((t) => (
            <TabsTrigger key={t.value} value={t.value}
                         className="h-9 flex-none cursor-pointer group-data-horizontal/tabs:after:bottom-[-2px] data-active:after:bg-primary max-[479px]:h-12 max-[479px]:px-0 max-[479px]:text-15 max-[479px]:after:!h-[3px]">
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {right && <div className="mb-1.5 flex items-center gap-2">{right}</div>}
      </div>
      {children}
    </Tabs>
  )
}

export { LineTabs }
