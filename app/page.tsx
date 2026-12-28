"use client"

import * as React from "react"
import { toast } from "@/components/ui/toast"
import {
  ArrowUpRightIcon,
  BellIcon,
  PlusIcon,
  UsersIcon,
  ActivityIcon,
  FolderKanbanIcon,
  TrendingUpIcon,
} from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { AppMark } from "@/components/ui/app-mark"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Field,
  FieldContent,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { CarouselGutter, useCarouselKeys, useCarouselSwipe } from "@/components/ui/carousel"
import { SectionCard } from "@/components/ui/section-card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Checkbox } from "@/components/ui/checkbox"
import {
  RadioGroup,
  RadioGroupCard,
  RadioGroupItem,
} from "@/components/ui/radio-group"
import { Switch } from "@/components/ui/switch"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control"
import { AppSidebar } from "@/components/app-sidebar"
import { ThemeLab } from "@/components/theme-lab"
import { ThemeToggle } from "@/components/theme-toggle"

const stats = [
  {
    label: "Team members",
    value: "24",
    change: "+3 this month",
    icon: UsersIcon,
  },
  {
    label: "Active projects",
    value: "12",
    change: "+2 this month",
    icon: FolderKanbanIcon,
  },
  {
    label: "Tasks completed",
    value: "318",
    change: "+18% vs last month",
    icon: ActivityIcon,
  },
  {
    label: "Avg. velocity",
    value: "42 pts",
    change: "+6 pts",
    icon: TrendingUpIcon,
  },
]

type Member = {
  name: string
  email: string
  role: string
  status: "Active" | "Invited" | "Away"
}

const initialMembers: Member[] = [
  { name: "Ava Chen", email: "ava@acme.dev", role: "Engineering", status: "Active" },
  { name: "Marcus Lee", email: "marcus@acme.dev", role: "Design", status: "Active" },
  { name: "Priya Nair", email: "priya@acme.dev", role: "Product", status: "Away" },
  { name: "Diego Santos", email: "diego@acme.dev", role: "Engineering", status: "Invited" },
]

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
}

function statusVariant(status: Member["status"]) {
  if (status === "Active") return "default"
  if (status === "Invited") return "secondary"
  return "outline"
}

const revenue = [
  { month: "Jan", realised: 1934, booked: 0, prior: 2364 },
  { month: "Feb", realised: 3797, booked: 0, prior: 3387 },
  { month: "Mar", realised: 1400, booked: 0, prior: 410 },
  { month: "Apr", realised: 556, booked: 0, prior: 1063 },
  { month: "May", realised: 2363, booked: 0, prior: 1880 },
  { month: "Jun", realised: 1775, booked: 0, prior: 1893 },
  { month: "Jul", realised: 4760, booked: 0, prior: 2276 },
  { month: "Aug", realised: 6282, booked: 0, prior: 4544 },
  { month: "Sep", realised: 0, booked: 2217, prior: 785 },
  { month: "Oct", realised: 0, booked: 1912, prior: 3199 },
  { month: "Nov", realised: 0, booked: 890, prior: 2153 },
  { month: "Dec", realised: 0, booked: 0, prior: 2183 },
]

// `realised` and `booked` share a stack; `prior` gets its own, so it renders
// beside the stack rather than inside it. That grouped-and-stacked shape is the
// one a revenue chart actually needs.
const revenueConfig = {
  realised: { label: "Realised", color: "var(--chart-1)" },
  booked: { label: "Booked", color: "var(--chart-2)" },
  prior: { label: "Prior year", color: "var(--chart-4)" },
}

export default function Home() {
  const [members, setMembers] = React.useState<Member[]>(initialMembers)
  const [open, setOpen] = React.useState(false)
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [role, setRole] = React.useState("")

  function handleAddMember(event: React.FormEvent) {
    event.preventDefault()
    if (!name || !email || !role) {
      toast.error("Fill out every field before adding a member.")
      return
    }

    setMembers((prev) => [
      ...prev,
      { name, email, role, status: "Invited" },
    ])
    toast.success(`Invited ${name} to the team`)
    setName("")
    setEmail("")
    setRole("")
    setOpen(false)
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-4" />
          <span className="text-sm font-medium">Dashboard</span>

          <div className="ml-auto flex items-center gap-2">
            {/* Shell needs a page of its own, so the v0.3.0 components are shown there. */}
            <a href="/release"
               className="inline-flex h-8 items-center rounded-md border border-input px-3 text-sm font-medium hover:bg-accent">
              v0.3.0: Shell, DataTable, StatTile, Combobox
            </a>
            <Button variant="ghost" size="icon">
              <BellIcon className="size-4" />
              <span className="sr-only">Notifications</span>
            </Button>

            <ThemeLab />
            <ThemeToggle />

            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button variant="ghost" className="h-8 gap-2 px-2">
                    <Avatar className="size-6">
                      <AvatarImage src="" alt="Jaime" />
                      <AvatarFallback>JB</AvatarFallback>
                    </Avatar>
                    <span className="hidden text-sm sm:inline">Jaime</span>
                  </Button>
                }
              />
              <DropdownMenuContent align="end">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>My Account</DropdownMenuLabel>
                  <DropdownMenuItem>Profile</DropdownMenuItem>
                  <DropdownMenuItem>Settings</DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem>Log out</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <div className="w-full flex-1 space-y-8 px-6 py-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
            <p className="text-sm text-muted-foreground">
              An overview of your team&apos;s activity this month.
            </p>
          </div>

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger
              render={
                <Button>
                  <PlusIcon className="size-4" />
                  Add member
                </Button>
              }
            />
            <DialogContent className="sm:max-w-md">
              <form onSubmit={handleAddMember}>
                <DialogHeader>
                  <DialogTitle>Add team member</DialogTitle>
                  <DialogDescription>
                    Invite someone new to Acme Team. They&apos;ll get an email
                    with instructions to join.
                  </DialogDescription>
                </DialogHeader>

                <FieldGroup className="py-4">
                  <Field>
                    <FieldLabel htmlFor="member-name">Full name</FieldLabel>
                    <FieldContent>
                      <Input
                        id="member-name"
                        placeholder="Jordan Rivera"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                    </FieldContent>
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="member-email">Email</FieldLabel>
                    <FieldContent>
                      <Input
                        id="member-email"
                        type="email"
                        placeholder="jordan@acme.dev"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </FieldContent>
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="member-role">Team</FieldLabel>
                    <FieldContent>
                      <Select
                        value={role}
                        onValueChange={(value) => setRole(value ?? "")}
                      >
                        <SelectTrigger id="member-role" className="w-full">
                          <SelectValue placeholder="Select a team" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Engineering">Engineering</SelectItem>
                          <SelectItem value="Design">Design</SelectItem>
                          <SelectItem value="Product">Product</SelectItem>
                          <SelectItem value="Marketing">Marketing</SelectItem>
                        </SelectContent>
                      </Select>
                    </FieldContent>
                  </Field>
                </FieldGroup>

                <DialogFooter>
                  <DialogClose
                    render={
                      <Button variant="outline" type="button">
                        Cancel
                      </Button>
                    }
                  />
                  <Button type="submit">Send invite</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.label}>
              <CardHeader>
                <CardDescription>{stat.label}</CardDescription>
                <CardTitle className="text-3xl">{stat.value}</CardTitle>
                <CardAction>
                  <stat.icon className="size-5 text-muted-foreground" />
                </CardAction>
              </CardHeader>
              <CardFooter>
                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                  <ArrowUpRightIcon className="size-3 text-emerald-500" />
                  {stat.change}
                </p>
              </CardFooter>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Revenue</CardTitle>
            <CardDescription>
              Realised and booked stacked together, against the prior year.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={revenueConfig} className="h-[260px] w-full">
              <BarChart data={revenue} accessibilityLayer>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={64}
                  tickFormatter={(v) => `$${v.toLocaleString()}`}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar dataKey="realised" stackId="a" fill="var(--color-realised)" radius={2} maxBarSize={22} isAnimationActive={false} />
                <Bar dataKey="booked" stackId="a" fill="var(--color-booked)" radius={2} maxBarSize={22} isAnimationActive={false} />
                <Bar dataKey="prior" stackId="b" fill="var(--color-prior)" radius={2} maxBarSize={22} isAnimationActive={false} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Tabs defaultValue="team">
          <TabsList>
            <TabsTrigger value="team">Team</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
          </TabsList>

          <TabsContent value="team">
            <Card>
              <CardHeader>
                <CardTitle>Team members</CardTitle>
                <CardDescription>
                  Everyone with access to this workspace.
                </CardDescription>
              </CardHeader>
              <Separator />
              <CardContent className="pt-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Member</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {members.map((member) => (
                      <TableRow key={member.email}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="size-8">
                              <AvatarFallback>
                                {initials(member.name)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="text-sm font-medium leading-none">
                                {member.name}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {member.email}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{member.role}</TableCell>
                        <TableCell>
                          <Badge variant={statusVariant(member.status)}>
                            {member.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="activity">
            <Card>
              <CardHeader>
                <CardTitle>Activity</CardTitle>
                <CardDescription>
                  Nothing wired up here yet — swap in real data whenever
                  you&apos;re ready.
                </CardDescription>
              </CardHeader>
            </Card>
          </TabsContent>
        </Tabs>

        {/* App marks (UX Designer Decisions (146)): every mark at every size it ships at, in the
            page's accent. Each app shows its own in its own accent. */}
        <Card className="mt-4">
          <CardHeader>
            <CardTitle>App marks</CardTitle>
            <CardDescription>
              AppMark: a tinted hollow tile with the filled mark at 28px and up, a solid tile with
              the outline mark at 16px. AppMarkGlyph is the mark alone, for Shell&apos;s brand tile.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {(["expenses", "chalet", "lego"] as const).map((mark) => (
              <div key={mark} className="flex flex-wrap items-end gap-5">
                <span className="w-20 self-center text-sm font-medium capitalize">{mark}</span>
                {[16, 28, 36, 60, 120].map((size) => (
                  <div key={size} className="flex flex-col items-center gap-1.5">
                    <AppMark mark={mark} size={size} surface="var(--card)" />
                    <span className="text-xs text-muted-foreground tabular-nums">{size}</span>
                  </div>
                ))}
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="mt-4">
          <CardHeader>
            <CardTitle>Buttons</CardTitle>
            <CardDescription>
              One solid button per screen. Accent outline is the main action repeated on each of
              several equal cards, and only on a card.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-3">
            <Button>Solid</Button>
            <Button variant="outline-primary">Accent outline</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">Delete</Button>
            <Button variant="link">Link</Button>
          </CardContent>
        </Card>

        <CarouselCard />

        <Card className="mt-4">
          <CardHeader>
            <CardTitle>Section card</CardTitle>
            <CardDescription>
              A detail view&apos;s sections: the title inside the card with no line under it, one thing
              at its right, and a closed one that opens from its title bar.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <SectionCard title="Payout" aside="Dec 9"><p className="text-sm">Owner payout, $3,125.36</p></SectionCard>
            <SectionCard title="History" collapsible aside="2 entries"><p className="text-sm">Accepted, Dec 22</p></SectionCard>
          </CardContent>
        </Card>

        {/* Added 2026-09-09 with the four wrappers over primitives base-ui already
            shipped. The showcase demos what the package exports; a component that
            ships and is not shown here is one no consuming app discovers. */}
        <Card className="mt-4">
          <CardHeader>
            <CardTitle>Checkbox, Switch, Segmented control, Popover</CardTitle>
            <CardDescription>
              Wrappers over base-ui primitives that were already a dependency.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-start gap-8">
            <div className="flex flex-col gap-2.5">
              <span className="text-xs text-muted-foreground">Checkbox</span>
              <label className="flex items-center gap-2 text-sm">
                <Checkbox defaultChecked /> Checked
              </label>
              <label className="flex items-center gap-2 text-sm">
                <Checkbox /> Unchecked
              </label>
              <label className="flex items-center gap-2 text-sm">
                <Checkbox indeterminate /> Indeterminate
              </label>
              <label className="flex items-center gap-2 text-sm opacity-60">
                <Checkbox disabled /> Disabled
              </label>
            </div>

            <div className="flex flex-col gap-2.5">
              <span className="text-xs text-muted-foreground">Switch</span>
              <label className="flex items-center gap-2 text-sm">
                <Switch defaultChecked /> On
              </label>
              <label className="flex items-center gap-2 text-sm">
                <Switch /> Off
              </label>
              <label className="flex items-center gap-2 text-sm opacity-60">
                <Switch disabled /> Disabled
              </label>
            </div>

            <div className="flex flex-col gap-2.5">
              <span className="text-xs text-muted-foreground">Segmented control</span>
              <SegmentedControl defaultValue={["essential"]}>
                <SegmentedControlItem value="essential">Essential</SegmentedControlItem>
                <SegmentedControlItem value="travel">Travel</SegmentedControlItem>
                <SegmentedControlItem value="all">All</SegmentedControlItem>
              </SegmentedControl>
            </div>

            <div className="flex flex-col gap-2.5">
              <span className="text-xs text-muted-foreground">Radio group</span>
              <RadioGroup defaultValue="daily" className="flex-col gap-2">
                <label className="flex items-center gap-2 text-sm">
                  <RadioGroupItem value="daily" /> Daily
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <RadioGroupItem value="weekly" /> Weekly
                </label>
              </RadioGroup>
              <span className="mt-2 text-xs text-muted-foreground">Swatches</span>
              <RadioGroup defaultValue="neutral">
                {[
                  ["neutral", "oklch(0.205 0 0)"],
                  ["blue", "oklch(0.55 0.19 258)"],
                  ["green", "oklch(0.54 0.148 150)"],
                  ["teal", "oklch(0.54 0.092 205)"],
                  ["violet", "oklch(0.55 0.2 300)"],
                  ["magenta", "oklch(0.55 0.19 340)"],
                ].map(([key, swatch]) => (
                  <RadioGroupCard key={key} value={key} aria-label={key} className="size-9">
                    <span
                      className="size-5 rounded-full"
                      style={{ background: swatch }}
                    />
                  </RadioGroupCard>
                ))}
              </RadioGroup>
            </div>

            <div className="flex flex-col gap-2.5">
              <span className="text-xs text-muted-foreground">Popover</span>
              <Popover>
                <PopoverTrigger
                  render={<Button variant="outline">Open popover</Button>}
                />
                <PopoverContent className="w-56 p-3">
                  <p className="text-sm">
                    Arbitrary content — a filter list, a form, a summary. Outside-click,
                    Escape and collision flipping come from the primitive.
                  </p>
                </PopoverContent>
              </Popover>
            </div>
          </CardContent>
        </Card>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

/** Carousel (UX Designer Decisions (154), (198)): gutters and ← → on a desktop, a swipe on a
 *  phone; stops at the ends, no counter. */
function CarouselCard() {
  const items = ["Mon 12/14, 2:00 PM", "Sun 12/13, 2:00 PM", "Sat 12/12, 2:00 PM", "Fri 12/11, 2:00 PM"]
  const [at, setAt] = React.useState(0)
  const can = { prev: at > 0, next: at < items.length - 1 }
  const step = React.useCallback((d: 1 | -1) => setAt((i) => Math.min(items.length - 1, Math.max(0, i + d))), [items.length])
  const [focus, setFocus] = React.useState(false)
  useCarouselKeys(focus, step)
  const swipe = useCarouselSwipe(true, can, step)
  return (
    <Card className="mt-4">
      <CardHeader>
        <CardTitle>Carousel</CardTitle>
        <CardDescription>
          Stepping through a list from a detail view: gutters with a hover chevron (desktop), the
          arrow keys while it has the pointer, a swipe on a phone. Stops at the ends; no counter.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex h-40 overflow-hidden rounded-lg border" onPointerEnter={() => setFocus(true)} onPointerLeave={() => setFocus(false)}>
          <CarouselGutter side="prev" disabled={!can.prev} onStep={() => step(-1)} label="Previous run" />
          <div ref={swipe} className="flex flex-1 touch-pan-y items-center justify-center text-sm">{items[at]}</div>
          <CarouselGutter side="next" disabled={!can.next} onStep={() => step(1)} label="Next run" />
        </div>
      </CardContent>
    </Card>
  )
}
