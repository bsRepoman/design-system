"use client"

import * as React from "react"
import { ArchiveIcon, ClipboardPasteIcon, InboxIcon, PencilIcon, PlusIcon, SettingsIcon } from "lucide-react"

import { AppVersionCard } from "@/components/ui/app-version-card"
import { AppearanceCard } from "@/components/ui/appearance-card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { type Col, DataTable, type Grouping } from "@/components/ui/data-table"
import { Dialog, DialogBar, DialogBody, DialogContent, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { LabeledField } from "@/components/ui/labeled-field"
import { LineTabs } from "@/components/ui/line-tabs"
import { Message } from "@/components/ui/message"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { TabsContent } from "@/components/ui/tabs"
import { toast } from "@/components/ui/toast"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { createTheme } from "@/lib/theme/runtime"

/** v0.7.0: the shared components. Sample data only. */
const theme = createTheme({ prefix: "showcase" })

const LISTS = [
  { value: "vendors", label: "Vendors", rows: ["Home Depot", "Lowe's", "PPL Electric"] },
  { value: "subcategories", label: "Subcategories", rows: ["General", "Electricity", "Snow removal"] },
  { value: "rules", label: "Payee rules", rows: ["PPL ELEC → PPL Electric"] },
  { value: "tags", label: "Tags", rows: ["Renovation", "Guest-ready"] },
]

function EditorDialog({ name, onClose }: { name: string; onClose: () => void }) {
  const [editing, setEditing] = React.useState(false)
  const [value, setValue] = React.useState(name)
  return (
    <Dialog open onOpenChange={(o) => { if (!o) onClose() }}>
      <TooltipProvider><DialogContent fullScreen>
        <DialogBar
          title={editing ? "Edit vendor" : name}
          onBack={editing ? () => setEditing(false) : undefined}
          action={!editing && (
            <Button variant="ghost" size="icon" className="max-[479px]:size-11" aria-label="Edit" onClick={() => setEditing(true)}>
              <PencilIcon />
            </Button>
          )}
        />
        <DialogBody>
          <Message actions={<><Button size="sm" variant="outline">Keep both</Button><Button size="sm">Merge</Button></>}>
            “{name}” looks like a vendor you already have.
          </Message>
          {editing ? (
            <>
              <LabeledField label="Name" htmlFor="v-name" error={value.trim() ? undefined : "A vendor needs a name."}>
                <Input id="v-name" className="h-10" value={value} onChange={(e) => setValue(e.target.value)} />
              </LabeledField>
              <LabeledField label="Date first used" htmlFor="v-date" optional>
                <Input id="v-date" type="date" className="h-10" defaultValue="2026-11-20" />
              </LabeledField>
              <Message tone="error" actions={<Button size="sm" variant="outline">Reload</Button>}>
                Someone else changed this vendor.
              </Message>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">12 expenses · last used Nov 20</p>
          )}
          {Array.from({ length: 14 }, (_, i) => (
            <div key={i} className="border-b border-border pb-2 text-sm">Sample history line {i + 1}</div>
          ))}
        </DialogBody>
        <DialogFooter className="flex-row justify-end">
          {editing ? (
            <>
              <Button variant="outline" onClick={() => setEditing(false)}>Cancel</Button>
              <Button onClick={() => { setEditing(false); toast.success("Saved") }}>Done</Button>
            </>
          ) : (
            <>
              <Tooltip>
                <TooltipTrigger render={<Button variant="ghost" size="icon" className="mr-auto text-muted-foreground max-[479px]:size-13" aria-label="Archive" />}>
                  <ArchiveIcon />
                </TooltipTrigger>
                <TooltipContent>Archive</TooltipContent>
              </Tooltip>
              <Button variant="outline" onClick={onClose}>Close</Button>
              <Button onClick={() => setEditing(true)}>Edit</Button>
            </>
          )}
        </DialogFooter>
      </DialogContent></TooltipProvider>
    </Dialog>
  )
}

/** v0.9.0: the working side panel, with its bar, body and optional footer. */
function PanelDemo() {
  const [open, setOpen] = React.useState<"apply" | "signin" | "done" | null>(null)
  const close = () => setOpen(null)
  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" onClick={() => setOpen("apply")}>Panel: two actions</Button>
      <Button variant="outline" onClick={() => setOpen("signin")}>Panel: three actions</Button>
      <Button variant="outline" onClick={() => setOpen("done")}>Panel: nothing to do</Button>
      <Sheet open={open !== null} onOpenChange={(o) => { if (!o) close() }}>
        <SheetContent panel>
          <DialogBar title="Hostfully Scanner" />
          <DialogBody>
            <Message>{open === "done" ? "Up to date as of 11:00 AM." : "Three changes are waiting."}</Message>
            {Array.from({ length: 16 }, (_, i) => (
              <div key={i} className="border-b border-border pb-2 text-sm">Sample result line {i + 1}</div>
            ))}
          </DialogBody>
          {open === "apply" && (
            <DialogFooter>
              <Button variant="outline" className="sm:mr-auto" onClick={close}>Discard</Button>
              <Button onClick={() => { close(); toast.success("Applied 3 changes") }}>Apply 3 changes</Button>
            </DialogFooter>
          )}
          {open === "signin" && (
            <DialogFooter>
              <Button variant="outline" className="max-[479px]:!grow-0 sm:mr-auto" onClick={close}>Cancel</Button>
              <Button variant="outline" aria-label="Paste" className="max-[479px]:w-13 max-[479px]:!grow-0 max-[479px]:px-0">
                <ClipboardPasteIcon /><span className="max-[479px]:hidden">Paste</span>
              </Button>
              <Button onClick={close}>Sign in complete</Button>
            </DialogFooter>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}

export function ListsPage() {
  const [tab, setTab] = React.useState("vendors")
  const [open, setOpen] = React.useState<string | null>(null)
  return (
    <div className="flex flex-col gap-4"><PanelDemo /><PhoneRowsDemo />
    <Card className="gap-0 py-0">
      <LineTabs value={tab} onValueChange={setTab} tabs={LISTS}
                right={<Button variant="ghost" size="icon-sm" aria-label="Add"><PlusIcon /></Button>}>
        {LISTS.map((l) => (
          <TabsContent key={l.value} value={l.value}>
            {l.rows.map((r) => (
              <button key={r} type="button" onClick={() => setOpen(r)}
                      className="block w-full border-b border-border px-4 py-3 text-left text-sm last:border-b-0 hover:bg-muted">
                {r}
              </button>
            ))}
          </TabsContent>
        ))}
      </LineTabs>
      {open && <EditorDialog name={open} onClose={() => setOpen(null)} />}
    </Card>
    </div>
  )
}

/** v0.8.0: tappable messages, and phone rows with labelled figures that follow the column
 *  order, a column under the value, a phone-only blank, and a reserved right column. */
type Month = { month: string; rent: number; charges: number; expenses: number; statement: number; delta: number }
const MONTHS8: Month[] = [
  { month: "November", rent: 4890, charges: -1737.28, expenses: -48.5, statement: 3104.22, delta: -12.4 },
  { month: "October", rent: 3581.82, charges: -1293.44, expenses: -48.5, statement: 2239.88, delta: 0 },
  { month: "September", rent: 4512, charges: -1530.93, expenses: 0, statement: 2981.07, delta: 158 },
]
const usd = (n: number) => (n < 0 ? "−$" : "$") + Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2 })
const labelled = (key: "rent" | "charges" | "expenses", label: string): Col<Month> => ({
  key, label, align: "right", render: (r) => usd(r[key]),
  phoneRender: (r) => r[key] === 0 ? null : <span className="whitespace-nowrap">{label} {usd(r[key])}</span>,
})
const COLS8: Col<Month>[] = [
  { key: "month", label: "Month", pinned: true, render: (r) => r.month },
  labelled("rent", "Rent"), labelled("charges", "Charges"), labelled("expenses", "Expenses"),
  { key: "statement", label: "Statement", align: "right", phone: "value", render: (r) => usd(r.statement),
    total: (rs) => usd(rs.reduce((a, r) => a + r.statement, 0)) },
  { key: "delta", label: "Delta", align: "right", phone: "under", render: (r) => r.delta === 0 ? "✓ agrees" : usd(r.delta),
    phoneRender: (r) => r.delta === 0 ? null : <span className={r.delta < 0 ? "text-destructive" : "text-positive"}>{usd(r.delta)}</span> },
]
const NO_GROUPS: Grouping<Month>[] = []

/** The five status tones (UX Designer Decisions (136)), each as a Message and a Badge. */
function StatusTones() {
  const tones = [
    ["info", "info", "Receipts are matched overnight."],
    ["success", "success", "Expense submitted. It is in review with Finance."],
    ["warning", "warning", "The AI isn't sure of this total. Check it against the receipt."],
    ["error", "error", "Couldn't save. Your changes are still here."],
    ["note", "note", "Tip: drop a receipt on any row to attach it."],
  ] as const
  return (
    <div className="flex flex-col gap-2">
      {tones.map(([tone, badge, words]) => (
        <div key={tone} className="flex items-start gap-2">
          <Message tone={tone} className="flex-1">{words}</Message>
          <Badge variant={badge} className="mt-3 capitalize">{tone}</Badge>
        </div>
      ))}
    </div>
  )
}

function PhoneRowsDemo() {
  const [open, setOpen] = React.useState(false)
  return (
    <div className="flex flex-col gap-3">
      <Message tone="action" icon={InboxIcon} onClick={() => toast.info("Opens Review")}>4 expenses to review</Message>
      <StatusTones />
      <Message tone="error" onClick={() => toast.info("Opens August")}>
        <b className="block font-semibold">August disputed with True North</b>$86.00 against you
      </Message>
      <Message icon={InboxIcon} onClick={() => toast.info("Opens November")}>
        <b className="block font-semibold">November is new</b>$12.40 against you
      </Message>
      <Card className="gap-0 py-0">
        <div className="flex items-center gap-2 border-b border-border px-4 py-3">
          <h2 className="flex-1 font-semibold">Statements</h2>
          <Button variant="outline" size="icon-sm" aria-label="Table controls" aria-expanded={open}
                  className="max-[479px]:size-11" onClick={() => setOpen((o) => !o)}><SettingsIcon /></Button>
        </div>
        <div className={open ? "pt-3" : undefined}>
          <DataTable rows={MONTHS8} cols={COLS8} groupings={NO_GROUPS} noun="statement" controlsOpen={open}
                     defaultSort={{ key: "month", dir: "desc" }} rowKey={(r) => r.month}
                     prefsKey="release-demo.phone-rows" phoneValueWidth="6.75rem" onRowClick={() => {}} />
        </div>
      </Card>
    </div>
  )
}

export function SettingsPage() {
  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <AppearanceCard theme={theme} />
      <AppVersionCard info={{ version: "v0.9.0", commit: "5074205", built: "2026-12-05T20:00:00Z" }} />
    </div>
  )
}
