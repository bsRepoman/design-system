"use client"

import * as React from "react"
import { CheckIcon } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import { RadioGroup, RadioGroupCard } from "@/components/ui/radio-group"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { useAppearance } from "@/lib/theme/react"
import { ACCENTS, APPEARANCE_COPY, MODES, type Accent, type Mode, type Theme } from "@/lib/theme/runtime"

/** The Appearance card every app carries on Settings (UX Designer Decisions (108)). Give it the
 *  app's `createTheme` result. */
function AppearanceCard({ theme, className }: { theme: Theme; className?: string }) {
  const { accent, mode, setAccent, setMode } = useAppearance(theme)
  return (
    <Card className={className}>
      <CardContent className="flex flex-col gap-5">
        <div>
          <div className="text-sm font-medium">{APPEARANCE_COPY.heading}</div>
          <p className="mt-0.5 text-xs text-muted-foreground">{APPEARANCE_COPY.description}</p>
        </div>
        <div>
          <div className="mb-2 text-xs text-muted-foreground">{APPEARANCE_COPY.themeLabel}</div>
          {/* A segmented control, not Tabs: there is no panel to point at. */}
          <SegmentedControl value={mode} onValueChange={(v) => setMode(v as Mode)}>
            {MODES.map((m) => (
              <SegmentedControlItem key={m.key} value={m.key}>{m.label}</SegmentedControlItem>
            ))}
          </SegmentedControl>
        </div>
        <div>
          <div className="mb-2 text-xs text-muted-foreground">{APPEARANCE_COPY.accentLabel}</div>
          {/* A real radio group: one of a few exclusive values, and the option IS the colour. */}
          <RadioGroup value={accent} onValueChange={(v) => setAccent(v as Accent)}>
            {ACCENTS.map((a) => (
              <RadioGroupCard key={a.key} value={a.key} aria-label={a.label} title={a.label} className="size-9">
                <span className="flex size-5 items-center justify-center rounded-full" style={{ background: a.swatch }}>
                  {a.key === accent && <CheckIcon className="size-3 text-background" />}
                </span>
              </RadioGroupCard>
            ))}
          </RadioGroup>
          <p className="mt-2.5 text-xs text-muted-foreground">{APPEARANCE_COPY.footnote}</p>
        </div>
      </CardContent>
    </Card>
  )
}

export { AppearanceCard }
