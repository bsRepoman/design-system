"use client"

import * as React from "react"

import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Failed } from "@/components/ui/states"

type AppVersionInfo = { version: string; commit: string; built: string }

/** The "App version" card on Settings (UX Designer Decisions (91), (108)): what the server runs.
 *  The app fetches it; without `info` the card shows loading, or `error` with a retry. */
function AppVersionCard({ info, error, onRetry, className }: {
  info?: AppVersionInfo | null
  error?: string
  onRetry?: () => void
  className?: string
}) {
  const built = info ? new Date(info.built) : null
  const row = (label: string, value: React.ReactNode) => (
    <div className="flex justify-between gap-4 py-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right tabular-nums">{value}</dd>
    </div>
  )
  return (
    <Card className={className}>
      <CardContent className="flex flex-col gap-3">
        <div className="text-sm font-medium">App version</div>
        {info ? (
          <dl className="divide-y divide-border text-sm">
            {row("Version", info.version)}
            {row("Commit", <span className="font-mono">{info.commit.slice(0, 7)}</span>)}
            {row("Built", !built || Number.isNaN(built.getTime()) ? info.built
              : built.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }))}
          </dl>
        ) : error !== undefined ? (
          <Failed what="The app version" message={error} onRetry={onRetry} />
        ) : (
          <div className="flex flex-col gap-2">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-5" />)}</div>
        )}
      </CardContent>
    </Card>
  )
}

export { AppVersionCard }
export type { AppVersionInfo }
