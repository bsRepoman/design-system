"use client"

import * as React from "react"
import { ArchiveIcon, PencilIcon, PlusIcon } from "lucide-react"

import { AppVersionCard } from "@/components/ui/app-version-card"
import { AppearanceCard } from "@/components/ui/appearance-card"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Dialog, DialogBar, DialogBody, DialogContent, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { LabeledField } from "@/components/ui/labeled-field"
import { LineTabs } from "@/components/ui/line-tabs"
import { Message } from "@/components/ui/message"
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

export function ListsPage() {
  const [tab, setTab] = React.useState("vendors")
  const [open, setOpen] = React.useState<string | null>(null)
  return (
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
  )
}

export function SettingsPage() {
  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <AppearanceCard theme={theme} />
      <AppVersionCard info={{ version: "v0.7.0", commit: "059f7cb0000", built: "2026-12-04T19:00:00Z" }} />
    </div>
  )
}
